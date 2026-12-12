#!/usr/bin/env python3
#MISE description="Install JS dependencies and Playwright Chromium for browser testing"
"""Bootstrap local JS dependencies and Playwright Chromium browser binaries."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path


def project_root() -> Path:
    return Path(os.environ.get("MISE_PROJECT_ROOT", Path.cwd()))


def run_step(cmd: list[str], cwd: Path, display: str | None = None) -> None:
    print(f"+ {display or ' '.join(cmd)}", flush=True)
    res = subprocess.run(cmd, cwd=cwd, check=False)
    if res.returncode != 0:
        raise SystemExit(res.returncode)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Install project dependencies and Playwright Chromium."
    )
    parser.add_argument(
        "--with-deps",
        action="store_true",
        help="On Linux, also install Chromium OS system libraries via sudo.",
    )
    args = parser.parse_args()

    root = project_root()
    run_step(["pnpm", "install"], root)
    run_step(["pnpm", "exec", "playwright", "install", "chromium"], root)

    if args.with_deps:
        if sys.platform.startswith("linux"):
            path_env = os.environ.get("PATH", "")
            run_step(
                ["sudo", "env", f"PATH={path_env}", "pnpm", "exec", "playwright", "install-deps", "chromium"],
                root,
                display='sudo env "PATH=$PATH" pnpm exec playwright install-deps chromium',
            )
        else:
            print("Note: --with-deps is only needed on Linux; skipping.")

    doctor = Path(__file__).with_name("doctor.py")
    run_step([sys.executable, str(doctor)], root)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
