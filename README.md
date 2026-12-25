<div align="center">

# Retrostation

A console-style launcher that organizes your retro games and emulators, for Windows and Linux.

![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node-24-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

![Retrostation in use, in a simulated environment: platforms, game page, search and time played](./docs/demo.gif)

</div>

## About

Retrostation lets you search, filter and play games across platforms you configure yourself, with mouse, touch,
keyboard or gamepad.

> This frontend ships no games, images, descriptions, emulators or any proprietary data, and has no API to download
> them, for legal reasons. You add the games and images and do the setup described below. The project exists for
> backup, historical preservation and nostalgia.

> **About the images:** the GIF and the screenshots were made in a simulated environment. The game files are empty and the emulator is a fake script that only waits. The pictures on the covers come from real MS-DOS and Flash games, and belong to their owners. None of them ships with the app.

> **About piracy:** I do not support the piracy of games that can still be obtained legally or that their developers still support. Whenever possible, choose to buy your games. I do: mine come from the store of my own PS5 and from Steam. Retrostation is for the games that were left behind, such as the MS-DOS and Flash ones, and for the ones you already own.

The setup can be automated with external scripts, but that is outside the scope of this repository.

## Using it

Every platform is a tab, and "Todos" shows the whole library:

![The whole library](docs/platform.webp)

One platform at a time:

![A single platform](docs/platform-msdos.webp)

Open a game to see its description and the runners that play it:

![The page of a game](docs/game.webp)

Search works across every platform. With a gamepad or touch, there is a keyboard on the screen:

![The keyboard on the screen](docs/keyboard.webp)

![The result of a search](docs/search.webp)

The menu holds the search, the favorites, the time played, the refresh button, the sound and the settings:

![The menu](docs/menu.webp)

The time played puts the games you play the most first, with the Flash ones at the end:

![Time played](docs/time-played.webp)

| Action          | PlayStation | Xbox    | Keyboard            |
| --------------- | ----------- | ------- | ------------------- |
| Move            | D-pad       | D-pad   | Arrows or W A S D   |
| Select          | Cross       | A       | Enter               |
| Back            | Circle      | B       | Esc                 |
| Favorite        | Square      | X       | F                   |
| Search          | Triangle    | Y       | /                   |
| Change platform | L1 / R1     | LB / RB | Q / E               |
| Scroll a page   | L2 / R2     | LT / RT | Page Up / Page Down |
| Menu            | Options     | Menu    | M                   |

## Set up on a new PC

1. Install the system packages. On Ubuntu 24.04:

   ```bash
   sudo apt install git xvfb
   ```

2. Install [nvm](https://github.com/nvm-sh/nvm), then clone and install:

   ```bash
   git clone https://github.com/gabrielogregorio/retrostation.git
   cd retrostation
   nvm install
   npm ci
   node node_modules/electron/install.js
   ```

   Install scripts are off on purpose, so the Electron binary needs that last command.

3. Check that everything works:

   ```bash
   RUN_E2E=1 ./run-tests.sh
   ```

Games, emulators, images and the `assets`, `config` and `content` folders stay out of the repository. The app creates
them next to the build on its first run.

The project uses npm and not pnpm because it also has to install on a USB stick formatted as exFAT, which has no
symlinks.

## Available scripts

| Command                    | What it does                                                 |
| -------------------------- | ------------------------------------------------------------ |
| `npm run dev`              | Runs the app in development mode, on port 3010               |
| `npm run build`            | Builds and copies the result to the parent folder            |
| `npm run package`          | Builds into `out/`, after `npm run build:workers`            |
| `npm run make`             | Creates the installers                                       |
| `npm run lint`             | ESLint                                                       |
| `npm run typecheck`        | TypeScript                                                   |
| `npm run format`           | Prettier                                                     |
| `npm run unit`             | Unit tests                                                   |
| `npm run unit:coverage`    | Unit tests with the coverage floor                           |
| `npm run smoke`            | Opens the build from `out/` and checks the screen and memory |
| `npm run smoke:dev`        | Opens the development mode and checks the screen             |
| `./run-tests.sh`           | Everything above that CI runs, except the smoke test         |
| `RUN_E2E=1 ./run-tests.sh` | The same, plus the package and the smoke test                |

`RETROSTATION_DEV_PORT` and `RETROSTATION_DEV_LOGGER_PORT` change the development ports, which lets a second instance
run next to the first one.

## Tests

- **Unit:** Jest. Coverage is low, because the project grew on manual tests, so the floor in `jest.config.js` sits at
  the current value. It only goes up, and the goal is 100%.
- **Smoke:** `scripts/smoke.mts` opens the packaged app, fails if the platform tabs do not reach the screen or the page
  throws an uncaught error, walks the platform tabs and fails above 500 MB of memory (PSS of the whole app). Idle CPU
  is reported only. It clicks nothing but the platform tabs, because the other buttons open the file manager or start
  games.

## CI/CD

| Workflow                     | Runs on                  | What it does                                           |
| ---------------------------- | ------------------------ | ------------------------------------------------------ |
| `check-quality.yml`          | Push and PR              | Types, lint, format, ShellCheck, audit, pinned actions |
| `tests.yml`                  | PR to `main` and merge   | Unit tests, then the smoke test on the packaged app    |
| `codeql-analysis.yml`        | Push, PR and weekly      | CodeQL of the code and of the workflows                |
| `auto-complete-fields.yml`   | PR to `main`             | Validates release branches, assigns, labels, fills in  |
| `create-tag-and-release.yml` | Merge of `release/X.Y.Z` | Builds for Linux and Windows, then tag and release     |

Work happens on `dev`, with PRs to `main`. See [docs/release.md](docs/release.md) for how to publish.

## Running and configuring Retrostation

A runner is anything that runs your files. In retro emulation, most runners are emulators, which you download and set
up yourself.

1. [Download the release](https://github.com/gabrielogregorio/retrostation/releases).
2. Extract it and run `retrostation.bat` on Windows or `retrostation.sh` on Linux.
3. Retrostation asks for some permissions and opens with a few fake example games.

On the first run the app creates the folders below.

### assets

- `assets/games/FOLDER_NAME/`: game images
- `assets/platforms`: platform images

Examples: `assets/games/SWF_FLASH/pinguinsWars.webp` and `assets/platforms/adobeFlashPlayer.webp`.

> Optimize your images. I suggest webp with at least 80% of quality loss. Game covers can be extremely heavy and slow
> your computer down.

### bin

The Retrostation binaries. Do not touch this folder.

### config

- `descriptions.json`: descriptions of your games.
- `platforms.json`: the platforms you have, with images in `assets/platforms`.
- `runnersByFolder.json`: the runners or emulators of each folder.
- `user.json`: your favorite games and the play time of each game file.

In the menu, "Configurações" opens each of these files and folders:

![Quick options](docs/quick-options.webp)

#### Mapping files in runnersByFolder.json

This is the most common case. You choose a folder for your games in one format, with or without subfolders:

```json
[
  {
    "folder": "SWF_FLASH",
    "map": {
      "mode": "file",
      "extensionFile": ".swf",
      "ignoreFiles": ["bios.swf"]
    },
    "runners": [
      {
        "platform": "win32",
        "name": "Ruffle",
        "message": "",
        "command": "../content/runners/ruffle-nightly-2024_12_05-windows-x86_64/ruffle.exe \"$gamePath\""
      }
    ]
  }
]
```

> For Windows 11, 10, 8 and 7, 64 or 32 bit, use `"platform": "win32"`. For Linux, use `"linux"`.

This looks in `/content/games/SWF_FLASH` for any file that ends in `.swf`. Variations of the extension, such as `.SWF`,
are found too.

`ignoreFiles` skips files that contain the given text. It is useful for the dependencies of games, above all in very
old formats, where each game was made of several files.

`$gamePath` is replaced by the path of the game. Clicking play with Ruffle:

![Playing with Ruffle](docs/play-with-ruffle.webp)

turns the command into this one and runs it on your PC:

```text
../content/runners/ruffle-nightly-2024_12_05-windows-x86_64/ruffle.exe "../content/games/SWF_FLASH/Fireboy and Watergirl.swf"
```

#### Mapping folders in runnersByFolder.json

The same rules apply, with one important change:

```json
[
  {
    "folder": "EXE_MSDOS",
    "map": {
      "mode": "folder"
    },
    "runners": [
      {
        "platform": "win32",
        "name": "DOSBox-X",
        "message": "In the CLI, try running the .exe or .bat. Type the game name with the extension and press Enter.",
        "command": "../content/runners/mingw-dosbox/dosbox-x.exe -conf ../content/runners/mingw-dosbox/dosbox-x.conf -c \"mount D \\\"$gameFolder\\\"\" -c \"D:\" -c \"dir\" "
      }
    ]
  }
]
```

`$gameFolder` is replaced by the folder of the game, for platforms that have no single entry file:

```text
../content/runners/mingw-dosbox/dosbox-x.exe ../content/games/EXE_MSDOS/mygame/
```

#### MS-DOS and Flash

Ready entries for DOSBox-X and Ruffle are in [docs/msdos-and-flash.md](docs/msdos-and-flash.md). If DOSBox-X came from Flatpak and the library is on a USB stick or another disk, it opens but does not find the game until you give it access to that place.

#### What the command can use

No shell reads the command: quotes keep spaces together, but `&&`, `|`, `*` and environment variables do not work. On Windows, a `.bat` runner has to start with `cmd.exe /c`.

### cache

The result of the scan that runs when you press the refresh button, with the location, descriptions and images of the
games.

![Refresh button](docs/refresh.webp)

Common name patterns are grouped under one image and description, and each one can still be run on its own:

- `pinguinwars.swf`
- `pinguinwars (br).swf`
- `pinguinwars [v2].swf`

#### Games without image

In the menu, open "Configurações" and press "Abrir lista de games sem imagem". The app writes `cache/games-without-image.txt` and opens it. The list has one block per folder of games, with how many are missing:

```text
Games sem imagem: 3

[SFC_SUPER_NINTENDO] 1
Aero the Acro-Bat

[SWF_FLASH] 2
Another Game
Pinguin Wars
```

To fix one, put the image in `assets/games/<folder>/` with the name of the game, such as `assets/games/SWF_FLASH/Pinguin Wars.webp`, and press the refresh button. The file is written again each time you press the button, so do not edit it.

### content

Where `runners` and `games` live:

- `content/runners/mingw-dosbox/dosbox-x.exe`
- `content/runners/ruffle-nightly-2024_12_05-windows-x86_64/ruffle.exe`
- `content/games/SWF_FLASH/pinguinsWars.swf`
- `content/games/EXE_MSDOS/GAME_NAME/unknowNameExample.exe`

### retrostation.bat and retrostation.sh

The files that start the app. The Linux one passes `--no-sandbox`: see [docs/security.md](docs/security.md).

## Useful links

- [The importance of emulation in the world of games (pt-BR)](https://www.youtube.com/watch?v=XUDbvaZBX9w)
- [Flash games](https://archive.org/details/450jogos-bestgames)
- [My Abandonware](https://www.myabandonware.com), old games that are no longer sold, MS-DOS above all
- [Flash Games](https://flash-games.io/), Flash games to play in the browser, with a list of the [most played](https://flash-games.io/hot-games)
- [RetroArch cores](https://buildbot.libretro.com/nightly/windows/x86_64/latest/)
- [Flash archive](https://flashpointarchive.org/)
- [More Flash games](https://archive.org/details/softwarelibrary_flash_games)
- [Ruffle emulator](https://ruffle.rs/), which ran very well in tests on the 2024-12-05 nightly for windows-x86_64

## Technical questions

1. **Why is the binary over 200 MB?** That is Electron. A basic build alone reached 190 MB, without the language packs
   and the Chromium licenses. Moving to another technology is an option.
2. **Can I suggest other layouts?** Yes, as long as they stay minimalist.
3. **Why so much manual setup?** To stay flexible and handle many game formats. Automation is welcome, as long as it
   does not break any law.
4. **Why do the first commits already have an almost finished app?** The first version was made quickly to solve a
   personal problem with [old CDs of Flash games](https://archive.org/details/maisde500jogos). It included the games,
   so a large refactor was needed before publishing.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Never include descriptions, files, emulators or any other protected material,
even if abandoned.

## Legal notice

This project makes it easier to manage old games, such as those from Flash and MS-DOS CDs, and only shows how to set
them up, without any game, ROM, emulator or copyrighted material. The images in the examples are for demonstration
only, in low quality, taken in a simulated environment with empty game files. All use is the responsibility of the end user.

## License

[MIT](LICENSE)
