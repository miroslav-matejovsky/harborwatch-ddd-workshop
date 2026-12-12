# mise Configuration

Project toolchain and task definitions live in `.mise/config.toml` and `.mise/tasks/`.

## Files

- `config.toml`: Pinned tool versions (`node`, `pnpm`, `python`, `gh`, `antigravity-cli`, `claude-code`), shared `mise-tasks` includes, and project task definitions.
- `config.local.toml.example`: Template for private, machine-specific environment variables. Copy to `config.local.toml` (gitignored).
- `tasks/setup.py`: Installs `pnpm` dependencies, installs Playwright Chromium, optionally installs Linux OS libraries (`--with-deps`), and runs `doctor`.
- `tasks/doctor.py`: Verifies `node`, `pnpm`, `node_modules`, Playwright Chromium binary, and required Linux shared libraries (`ldd`).

## Common Tasks

- `mise run setup` (or `mise run setup --with-deps` on Linux)
- `mise run doctor`
- `mise run dev`
- `mise run build`
- `mise run test`
- `mise run test:e2e`
- `mise run verify`
- `mise run all`
