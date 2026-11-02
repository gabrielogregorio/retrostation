# Changelog

What changed for whoever uses the app, and why.

## Unreleased

### Changed

- Electron 34 to 45, Electron Forge 7 to 8, TypeScript 4.5 to 5.9 and React 19.0 to 19.2. The old versions had known
  vulnerabilities, and TypeScript 4.5 could no longer read the Node types.
- Node 24 for development and for the build.

### Fixed

- Every known vulnerability in what ships with the app and every high one in the build tools.
- `.npmrc` used a key npm does not read, so `npm install` failed on exFAT with a symlink error.
- The Linux launcher stops if the `bin` folder is missing, instead of running from the wrong place.

### Added

- CI, CodeQL, Dependabot, release automation with Linux and Windows builds, and a smoke test that opens the packaged
  app and limits its memory.
- License, security policy, accessibility notes, and contribution and support guides. The README is now in English.
