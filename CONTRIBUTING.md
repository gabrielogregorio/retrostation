# Contributing

Thanks for helping. Bugs, ideas and questions go through the issue templates. Security problems go through
[docs/security.md](docs/security.md), never through a public issue.

**Never add games, ROMs, BIOS files, emulators, descriptions or artwork protected by copyright, even if abandoned.**

## Set up

Follow [Set up on a new PC](README.md#set-up-on-a-new-pc) in the README.

## Make a change

1. Branch from `dev`, and open the PR to `main` when it is ready.
2. Add tests in the same PR. The coverage floor in `jest.config.js` only goes up.
3. Run `RUN_E2E=1 ./run-tests.sh` and look at the change on the screen, with keyboard and gamepad too.
4. Do not bump the version. Only a `release/X.Y.Z` branch does that: see [docs/release.md](docs/release.md).

## What CI requires

Types, ESLint, Prettier, ShellCheck, no known vulnerability in what ships with the app, no high one in the build tools,
the coverage floor, and the smoke test on the packaged app. By taking part you agree to the
[code of conduct](CODE_OF_CONDUCT.md).
