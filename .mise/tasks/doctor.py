#!/usr/bin/env python3
#MISE description="Check local toolchain and Playwright Chromium browser readiness"
"""Verify local Node, pnpm, dependencies, and Playwright Chromium readiness."""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path


def project_root() -> Path:
    return Path(os.environ.get("MISE_PROJECT_ROOT", Path.cwd()))


def run_capture(cmd: list[str], cwd: Path) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=cwd, text=True, capture_output=True, check=False)


def check_tool(name: str, cwd: Path) -> bool:
    if shutil.which(name) is None:
        print(f"[fail] {name}: not found on PATH (run: mise install)")
        return False
    res = run_capture([name, "--version"], cwd)
    if res.returncode != 0:
        print(f"[fail] {name}: failed to run --version")
        return False
    print(f"[ok]   {name}: {res.stdout.strip()}")
    return True


def resolve_chromium_path(cwd: Path) -> Path | None:
    res = run_capture(
        [
            "pnpm",
            "exec",
            "node",
            "-e",
            "import('@playwright/test').then((m) => process.stdout.write(m.chromium.executablePath()))",
        ],
        cwd,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return None
    return Path(res.stdout.strip())


def find_missing_shared_libs(binaries: list[Path], cwd: Path) -> list[str]:
    if not sys.platform.startswith("linux") or shutil.which("ldd") is None:
        return []
    missing: set[str] = set()
    for binary in binaries:
        if not binary.is_file():
            continue
        res = run_capture(["ldd", str(binary)], cwd)
        for line in res.stdout.splitlines():
            if "=> not found" in line:
                lib_name = line.split("=>", 1)[0].strip()
                if lib_name:
                    missing.add(lib_name)
    return sorted(missing)


def collect_chromium_binaries(chromium_exe: Path) -> list[Path]:
    binaries = [chromium_exe]
    # Playwright runs headless tests with chrome-headless-shell when installed alongside chromium.
    cache_root = chromium_exe.parent.parent.parent
    if cache_root.is_dir():
        for shell_bin in sorted(cache_root.glob("chromium_headless_shell-*/**/chrome-headless-shell")):
            if shell_bin.is_file():
                binaries.append(shell_bin)
    return binaries


def main() -> int:
    root = project_root()
    ok = True

    ok = check_tool("node", root) and ok
    ok = check_tool("pnpm", root) and ok

    node_modules = root / "node_modules"
    if not node_modules.is_dir():
        print("[fail] node_modules: missing (run: mise run setup)")
        return 1
    print("[ok]   node_modules: installed")

    chromium_exe = resolve_chromium_path(root)
    if chromium_exe is None or not chromium_exe.is_file():
        print("[fail] playwright chromium: not installed (run: mise run setup)")
        return 1
    print(f"[ok]   playwright chromium: {chromium_exe}")

    missing_libs = find_missing_shared_libs(collect_chromium_binaries(chromium_exe), root)
    if missing_libs:
        print(f"[fail] chromium system libraries missing: {', '.join(missing_libs)}")
        print("       Fix: mise run setup --with-deps")
        print('       Or:  sudo env "PATH=$PATH" pnpm exec playwright install-deps chromium')
        ok = False
    elif sys.platform.startswith("linux"):
        print("[ok]   chromium system libraries: all shared libraries found")

    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
