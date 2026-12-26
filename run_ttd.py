# -*- coding: utf-8 -*-
"""
TrickToolDev x ThZeFoy Team — Online GitHub Launcher
Tự động kéo bản mới nhất từ GitHub Raw (ưu tiên Ultra Native .so, tự fallback sang Standalone),
cache cục bộ để chạy lại cực nhanh hoặc chạy khi mất mạng.
"""
import hashlib
import os
import platform
import sys
import tempfile
import urllib.request
from pathlib import Path

RAW_BASE = "https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main"
URL_ULTRA = f"{RAW_BASE}/trick_tool_dev_ultra.py"
URL_STANDALONE = f"{RAW_BASE}/trick_tool_dev_standalone.py"
CACHE_DIR = Path.home() / ".trick_tool_dev" / "cloud_cache"


def _fetch_text(url: str, timeout: int = 12) -> str | None:
    req = urllib.request.Request(url, headers={"User-Agent": "TrickToolDev-CloudLauncher/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            return None
        return resp.read().decode("utf-8")


def _can_use_ultra() -> bool:
    return (
        sys.version_info[:2] == (3, 14)
        and platform.machine().lower() in ("aarch64", "arm64")
    )


def _sync_and_get_path() -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    prefer_ultra = _can_use_ultra()
    targets = (
        [("trick_tool_dev_ultra.py", URL_ULTRA), ("trick_tool_dev_standalone.py", URL_STANDALONE)]
        if prefer_ultra
        else [("trick_tool_dev_standalone.py", URL_STANDALONE)]
    )

    for fname, url in targets:
        dst = CACHE_DIR / fname
        try:
            print(f"[TTD x TZF] Đang kiểm tra bản mới từ GitHub ({fname})...")
            src = _fetch_text(url)
            if src:
                new_h = hashlib.sha256(src.encode("utf-8")).hexdigest()
                old_h = hashlib.sha256(dst.read_bytes()).hexdigest() if dst.exists() else ""
                if new_h != old_h:
                    fd, tmp = tempfile.mkstemp(dir=str(CACHE_DIR), prefix=".tmp_", suffix=".py")
                    os.close(fd)
                    Path(tmp).write_text(src, encoding="utf-8")
                    os.replace(tmp, dst)
                    print(f"[TTD x TZF] Đã cập nhật {fname} mới nhất!")
                else:
                    print(f"[TTD x TZF] Đã ở phiên bản mới nhất ({fname}).")
                return dst
        except Exception as exc:
            print(f"[TTD x TZF] Không tải được {fname} ({exc}), kiểm tra cache/fallback...")
            if dst.exists():
                print(f"[TTD x TZF] Chạy bản cache cục bộ: {dst}")
                return dst

    raise RuntimeError("Không tải được bản chạy từ GitHub và chưa có cache cục bộ.")


def main() -> None:
    try:
        import Crypto  # noqa: F401
        import rich  # noqa: F401
        import requests  # noqa: F401
        import pytz  # noqa: F401
        import websocket  # noqa: F401
    except ImportError as e:
        print(f"[FATAL] Thiếu thư viện: {getattr(e, 'name', e)}")
        print("Chạy: pip install rich requests pytz websocket-client pycryptodome")
        sys.exit(1)

    target = _sync_and_get_path()
    try:
        code = target.read_text(encoding="utf-8")
        exec(compile(code, str(target), "exec"), {"__name__": "__main__", "__file__": str(target)})
    except Exception as exc:
        # Nếu bản ultra lỗi nạp .so trên thiết bị khác, tự động fallback sang standalone
        if target.name == "trick_tool_dev_ultra.py":
            print(f"[TTD x TZF] Chuyển dự phòng sang standalone ({exc})...")
            sa_dst = CACHE_DIR / "trick_tool_dev_standalone.py"
            try:
                src = _fetch_text(URL_STANDALONE)
                if src:
                    sa_dst.write_text(src, encoding="utf-8")
            except Exception:
                pass
            if sa_dst.exists():
                exec(
                    compile(sa_dst.read_text(encoding="utf-8"), str(sa_dst), "exec"),
                    {"__name__": "__main__", "__file__": str(sa_dst)},
                )
                return
        raise


if __name__ == "__main__":
    main()
