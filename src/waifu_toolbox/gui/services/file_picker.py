from __future__ import annotations

import asyncio
import json
import subprocess
import sys
from contextlib import suppress
from pathlib import Path
from typing import TYPE_CHECKING, Literal

if TYPE_CHECKING:
    from collections.abc import Awaitable, Callable

PickerMode = Literal["directory", "file"]
IMAGE_SUFFIXES = (".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif")


def _initial_directory(initial_path: str, previous: str) -> Path:
    for value in (initial_path.strip(), previous):
        if not value:
            continue
        with suppress(OSError, ValueError, RuntimeError):
            path = Path(value).expanduser().absolute()
            if path.is_dir():
                return path
            if path.is_file():
                return path.parent
    return Path.home()


def _show_dialog(mode: PickerMode, initial_path: str, previous: str) -> str:
    from tkinter import Tk, filedialog

    directory = str(_initial_directory(initial_path, previous))
    root = Tk()
    root.withdraw()
    try:
        root.tk.call("wm", "attributes", root, "-topmost", True)
        if mode == "directory":
            return filedialog.askdirectory(parent=root, title="选择文件夹", initialdir=directory, mustexist=True)
        patterns = " ".join(f"*{suffix} *{suffix.upper()}" for suffix in IMAGE_SUFFIXES)
        return filedialog.askopenfilename(
            parent=root, title="选择图片", initialdir=directory, filetypes=[("图片文件", patterns)]
        )
    finally:
        root.destroy()


class FilePicker:
    """每个服务实例只允许一个原生对话框，取消时保留上次成功选择的目录。"""

    def __init__(self) -> None:
        self._previous = ""
        self._lock = asyncio.Lock()

    @property
    def busy(self) -> bool:
        return self._lock.locked()

    async def pick(self, mode: PickerMode, initial_path: str, should_stop: Callable[[], Awaitable[bool]]) -> str | None:
        # Tk 在独立进程的主线程运行，退出服务时无需等待用户关闭模态窗口。
        async with self._lock:
            process = await asyncio.create_subprocess_exec(
                sys.executable,
                __file__,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0,
            )
            payload = json.dumps([mode, initial_path, self._previous]).encode()
            result = asyncio.create_task(process.communicate(payload))
            try:
                while not result.done():
                    if await should_stop():
                        return None
                    await asyncio.wait([result], timeout=0.25)
                output, _ = result.result()
            finally:
                if process.returncode is None:
                    with suppress(ProcessLookupError):
                        process.kill()
                    await result
            if process.returncode:
                raise OSError("原生文件选择框启动失败")
            if not output:
                return None
            path = Path(output.decode())
            if mode == "file" and path.suffix.lower() not in IMAGE_SUFFIXES:
                raise ValueError("请选择支持的图片文件")
            self._previous = str(path if mode == "directory" else path.parent)
            return str(path)


if __name__ == "__main__":
    selected = _show_dialog(*json.load(sys.stdin.buffer))
    sys.stdout.buffer.write(selected.encode())
