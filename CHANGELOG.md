# Changelog

What changed for whoever uses the app, and why.

## Unreleased

### Changed

- New Frutiger Aero look: light sky with hills and rising bubbles, glass bars, gel buttons, round orbs, game cards
  with a reflection, and every dialog as a glass window with a red close button. Rules in `docs/look-and-feel.md`.
- New interface sounds from Kenney (CC0), one for each kind of action, with a switch to mute them all.

- Electron 34 to 45, Electron Forge 7 to 8.1, TypeScript 4.5 to 5.9 and React 19.0 to 19.3. The old versions had known
  vulnerabilities, and TypeScript 4.5 could no longer read the Node types.
- Node 24 for development and for the build.
- The development mode uses about 1 GB less memory.
- The list of games without image left the quick options. A button there writes it to `cache/games-without-image.txt`,
  grouped by folder, and opens it.

### Fixed

- Every known vulnerability in what ships with the app and every high one in the build tools.
- The development mode opened as a blank screen, because Electron 45 refused a module the hot reload asked for.
- An error in the interface now shows a message and a reload button, instead of an empty background.
- Favorites and play time were lost when the app ran from a folder other than the library. They are now saved in it.
- The buttons that open folders and files, and the games themselves, depended on the folder the app was started from.
  A path that cannot be opened now shows a message.
- Games with `$` in the name did not open, because a shell read the name. No shell is used anymore, so the name of a file
  can never run a command, and a runner that does not start shows a message.
- A runner that is a system command, such as `flatpak`, was looked for inside the library.
- A damaged data file no longer stops the app: it is kept with the `.broken` ending, and saving is safe against an
  unplugged USB stick.
- The assets server answered the whole local network. It now answers only this computer.
- `.npmrc` used a key npm does not read, so `npm install` failed on exFAT with a symlink error.
- The Linux launcher stops if the `bin` folder is missing, instead of running from the wrong place.

### Added

- Tips for MS-DOS and Flash in `docs/msdos-and-flash.md`, with ready entries and the Flatpak permission of DOSBox-X.
- A demo GIF and new screenshots of every screen in the README, with the table of buttons for each controller.
- CI, CodeQL, Dependabot, release automation with Linux and Windows builds, and a smoke test that opens the packaged
  app and limits its memory.
- License, security policy, accessibility notes, and contribution and support guides. The README is now in English.
