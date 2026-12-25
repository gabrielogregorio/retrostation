# CLAUDE.md - Retrostation

Rules and context for any agent that touches this project. Read it before editing. This folder is self-contained.

## What it is

An Electron launcher for retro games. The renderer is a React UI, and the main process scans the game folders, serves
images through a local Express server and runs the emulator commands from the user's configuration. It ships no games.

## Stack

Node 24, npm, Electron 45, Electron Forge 8 with webpack, React 19, Tailwind 3, TypeScript 5.9, Jest.

## Commands

- `RUN_E2E=1 ./run-tests.sh`: everything CI runs, with the package and the smoke test.
- `./run-tests.sh`: types, lint, format, unit tests with the coverage floor.
- `npm run dev`: the app in development mode, on port 3010.

Run what the change can break: lint for a config tweak, unit for logic, the smoke test for dependencies and the build.

## Rules

- No game, ROM, BIOS, emulator or copyrighted artwork in the repository, not even as a test fixture.
- `react` and `react-dom` always have the same version. Dependabot groups them, and CI fails when they differ.
- The coverage floor in `jest.config.js` only goes up. The goal is 100%.
- The memory limit of the smoke test stays at 500 MB. When it fails, find the cause, do not raise the limit.
- Files on their way out go to `./trash/`, which git ignores.
- New text is in English: UI text in Portuguese is existing debt, listed in `docs/accessibility.md`.

## CI/CD

- `check-quality.yml` runs on push and PR. `tests.yml` runs on PRs to `main` and on the merge.
- A release comes only from a PR of a `release/X.Y.Z` branch: see `docs/release.md`. Any other merge publishes nothing.
- Only the `publish` job of the release has write access, and it installs and builds nothing.

## Traps already paid for

- **exFAT has no symlinks.** The project also lives on a USB stick, so pnpm is out and `.npmrc` has `bin-links=false`.
  The key `no-bin-links` looks right and npm ignores it. Scripts call `node node_modules/...` because there is no
  `node_modules/.bin`.
- **exFAT does not keep the executable bit.** Set it in git with `git update-index --chmod=+x`.
- **`ignore-scripts=true` skips the Electron download.** Run `node node_modules/electron/install.js` after `npm ci`.
- **`npm audit fix` raised `react` and left `react-dom` behind.** The app opened as a blank screen while lint, types and
  unit tests stayed green. The smoke test exists because of this.
- **The smoke test clicks only the platform tabs.** The other buttons call `shell.openPath`, which reaches the real
  desktop through D-Bus even under Xvfb: a run that clicked every button opened dozens of file manager windows. The test
  also starts the app with `DBUS_SESSION_BUS_ADDRESS=disabled:`. Never widen that selector.
- **The smoke test waits for the platform tabs, not for a text.** It used to look for the logo, and removing the logo from
  the header broke CI with a working app.
- **The preload has its own webpack config.** The hot reload client asks for `events`, the Electron sandbox refuses it, the
  bridge does not load and `npm run dev` opens blank. The packaged app has no such client, so only `smoke:dev` sees it.
- **Forge 8 changed the main entry** to `.webpack/main/index.cjs`.
- **No `backdrop-filter` in the interface.** A 6 px blur on the top bar, over the moving bubbles, took the idle CPU of
  the smoke test from 29% to 103% of a core. Use the fake glass of `aero.css`. Look and feel rules are in
  `docs/look-and-feel.md`.
- **A build for testing does not go to the USB stick.** A cluster there is 256 KB, so `node_modules` takes 11 GB against
  about 550 MB on ext4. Validate on an internal disk.
