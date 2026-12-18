import asyncio
import json
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Annotated, cast

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.encoders import jsonable_encoder
from starlette.responses import FileResponse, StreamingResponse

from ...core import operations
from ...db.models import RepoInfo, RepoSummary
from ..application.control import AppControl
from ..services.file_picker import IMAGE_SUFFIXES, FilePicker
from ..services.library import build_directory_tree, directory_key, label_distribution
from ..services.task_manager import TaskManager
from .actions import submit_task
from .models import (
    ErrorResponse,
    ImagePageResponse,
    LabelCount,
    PickPathRequest,
    PickPathResponse,
    RepoDetailResponse,
    TaskRequest,
    TaskResponse,
)
from .presenters import present_task

router = APIRouter(
    prefix="/api",
    responses={
        400: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)


def _tasks(request: Request) -> TaskManager:
    return cast("TaskManager", request.app.state.tasks)


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/repos")
def repos() -> list[RepoInfo]:
    return operations.list_repo_infos()


@router.get("/repos/summary")
def repo_summaries() -> list[RepoSummary]:
    return operations.list_repos()


@router.get("/repos/{repo_name}")
def repo_detail(repo_name: str) -> RepoDetailResponse:
    info = operations.get_repo_info(repo_name)
    images = operations.get_repo_images(repo_name)
    if info is None or images is None:
        raise HTTPException(404, f"仓库 '{repo_name}' 不存在")
    return RepoDetailResponse(
        info=info,
        directories=build_directory_tree(images.images),
        labels=[LabelCount.model_validate(item) for item in label_distribution(images.images)],
    )


@router.get("/repos/{repo_name}/images")
def repo_images(
    repo_name: str,
    directory: str = "",
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=10, le=500)] = 50,
) -> ImagePageResponse:
    result = operations.get_repo_images(repo_name)
    if result is None:
        raise HTTPException(404, f"仓库 '{repo_name}' 不存在")
    images = [image for image in result.images if directory_key(image.relative_path) == directory]
    page = min(page, max(1, (len(images) + page_size - 1) // page_size))
    start = (page - 1) * page_size
    return ImagePageResponse(items=images[start : start + page_size], total=len(images), page=page, page_size=page_size)


def _image_response(path: Path) -> FileResponse:
    if not path.is_file() or path.suffix.lower() not in IMAGE_SUFFIXES:
        raise HTTPException(404, "图片文件不存在")
    return FileResponse(path)


@router.get("/repos/{repo_name}/image")
def repo_image(repo_name: str, relative_path: str) -> FileResponse:
    info = operations.get_repo_info(repo_name)
    if info is None:
        raise HTTPException(404, f"仓库 '{repo_name}' 不存在")
    root = Path(info.path).resolve()
    path = (root / relative_path.replace("\\", "/")).resolve()
    if not path.is_relative_to(root):
        raise HTTPException(404, "图片文件不存在")
    return _image_response(path)


@router.get("/files/image")
def file_image(path: str) -> FileResponse:
    return _image_response(Path(path).expanduser().resolve())


@router.post("/files/pick")
async def pick_path(payload: PickPathRequest, request: Request) -> PickPathResponse:
    control: AppControl = request.app.state.control
    picker: FilePicker = request.app.state.file_picker
    if control.is_stopping():
        raise HTTPException(503, "服务正在关闭")
    if picker.busy:
        raise HTTPException(409, "已有文件选择框打开，请先完成选择")

    async def should_stop() -> bool:
        return control.is_stopping() or await request.is_disconnected()

    try:
        async with asyncio.timeout(600):
            path = await picker.pick(payload.mode, payload.initial_path, should_stop)
    except TimeoutError as exc:
        raise HTTPException(408, "文件选择超时，请重新打开") from exc
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    except (OSError, NotImplementedError) as exc:
        raise HTTPException(503, "无法打开系统文件选择框，请检查桌面环境和 Tk 支持，或手动输入路径") from exc
    return PickPathResponse(path=path)


@router.get("/tasks")
def tasks(request: Request) -> list[TaskResponse]:
    return [present_task(task) for task in _tasks(request).tasks]


@router.post("/tasks", status_code=202)
async def create_task(payload: TaskRequest, request: Request) -> TaskResponse:
    control: AppControl = request.app.state.control
    if control.is_stopping():
        raise HTTPException(503, "任务队列正在关闭")
    manager = _tasks(request)
    task_id = submit_task(manager, payload)
    task = manager.get(task_id)
    assert task is not None
    return present_task(task)


@router.delete("/tasks/completed")
async def clear_completed_tasks(request: Request) -> dict[str, int]:
    manager = _tasks(request)
    before = len(manager.tasks)
    manager.clear_completed()
    return {"removed": before - len(manager.tasks)}


@router.get("/tasks/events")
async def task_events(request: Request) -> StreamingResponse:
    manager = _tasks(request)
    control: AppControl = request.app.state.control

    async def stream() -> AsyncIterator[str]:
        # 每个客户端只保留最新快照，避免高频进度把慢客户端的队列撑大。
        changed = asyncio.Event()
        changed.set()
        unsubscribe = manager.subscribe(changed.set)
        loop = asyncio.get_running_loop()
        last_activity = loop.time()
        try:
            while not control.is_stopping() and not await request.is_disconnected():
                try:
                    # 短间隔检查退出状态，空闲心跳仍保持 15 秒间隔。
                    await asyncio.wait_for(changed.wait(), timeout=0.5)
                except TimeoutError:
                    if loop.time() - last_activity >= 15:
                        yield ": keepalive\n\n"
                        last_activity = loop.time()
                    continue
                changed.clear()
                data = json.dumps(jsonable_encoder([present_task(task) for task in manager.tasks]), ensure_ascii=False)
                yield f"event: snapshot\ndata: {data}\n\n"
                last_activity = loop.time()
                await asyncio.sleep(0.15)
        finally:
            unsubscribe()

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/tasks/{task_id}")
def task_detail(task_id: str, request: Request) -> TaskResponse:
    task = _tasks(request).get(task_id)
    if task is None:
        raise HTTPException(404, "任务不存在或已经清除")
    return present_task(task)
