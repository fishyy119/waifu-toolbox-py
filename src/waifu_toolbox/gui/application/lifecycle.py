from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager
from typing import TYPE_CHECKING

from ... import paths as app_paths
from ...db import connection
from ..services.file_picker import FilePicker
from ..services.task_manager import TaskManager

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator, Awaitable

    from fastapi import FastAPI

    from ...db.connection import Database
    from ...paths import AppPaths

logger = logging.getLogger(__name__)

_TASK_STOP_TIMEOUT_SECONDS = 3


async def _run_shutdown_step(name: str, operation: Awaitable[None], timeout_seconds: float) -> None:
    try:
        async with asyncio.timeout(timeout_seconds):
            await operation
    except TimeoutError:
        logger.error("%s 未能在 %.1f 秒内结束，继续释放其余资源。", name, timeout_seconds)
    except Exception:
        logger.exception("%s 关闭失败，继续释放其余资源。", name)


async def shutdown_resources(manager: TaskManager, database: Database) -> None:
    """先停止任务队列，再按依赖顺序释放工作线程和数据库。"""
    try:
        try:
            await _run_shutdown_step("任务队列", manager.stop(), _TASK_STOP_TIMEOUT_SECONDS)
        finally:
            await manager.close()
    finally:
        database.close()


@asynccontextmanager
async def lifespan(app: FastAPI, *, paths: AppPaths) -> AsyncGenerator[None]:
    paths.ensure_directories()
    database = connection.Database(paths.waifu_db)
    manager = TaskManager()
    app.state.tasks = manager
    app.state.file_picker = FilePicker()
    # CLI 和 Web 服务共用模块级数据库与模型路径，服务结束时恢复原有绑定。
    previous_paths, previous_database = app_paths.PATHS, connection.database
    app_paths.PATHS, connection.database = paths, database
    try:
        yield
    finally:
        try:
            await shutdown_resources(manager, database)
        finally:
            app_paths.PATHS, connection.database = previous_paths, previous_database
