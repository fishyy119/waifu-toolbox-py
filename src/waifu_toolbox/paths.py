import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True, slots=True)
class AppPaths:
    waifu_home: Path
    database_root: Path
    waifu_db: Path
    dreamsim_model_root: Path

    @classmethod
    def from_data_dir(cls, data_dir: Path | None = None) -> "AppPaths":
        root = (data_dir or Path(os.environ.get("WAIFU_HOME", Path.home() / ".waifu"))).expanduser().resolve()
        return cls(
            waifu_home=root,
            database_root=root / "database",
            waifu_db=root / "database" / "waifu.db",
            dreamsim_model_root=root / "dreamsim_models",
        )

    def ensure_directories(self) -> None:
        self.database_root.mkdir(parents=True, exist_ok=True)
        self.dreamsim_model_root.mkdir(parents=True, exist_ok=True)


PATHS = AppPaths.from_data_dir()
