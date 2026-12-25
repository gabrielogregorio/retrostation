# Tips for MS-DOS and Flash

Both formats are dead: no current system runs them on its own, and Adobe ended Flash Player at the end of 2020. Two free emulators keep them alive, and these are the settings that work with Retrostation.

| Format | Emulator                          | Folder in `content/games` | What a game is                 |
| ------ | --------------------------------- | ------------------------- | ------------------------------ |
| MS-DOS | [DOSBox-X](https://dosbox-x.com/) | `EXE_MSDOS`               | One folder, with all its files |
| Flash  | [Ruffle](https://ruffle.rs/)      | `SWF_FLASH`               | One `.swf` file                |

## Where to find games

- **MS-DOS:** [My Abandonware](https://www.myabandonware.com) keeps thousands of games that left the stores. Some of them came back: when its page points to a store, buy the game there.
- **Flash:** [Flash Games](https://flash-games.io/) runs them in the browser, with a list of the [most played](https://flash-games.io/hot-games), and [Flashpoint](https://flashpointarchive.org/) preserves them for offline use.

Abandoned does not mean without an owner. If a game is still sold or supported, buy it.

## MS-DOS

### DOSBox-X on Linux

Install it from [Flathub](https://flathub.org/apps/com.dosbox_x.DOSBox-X):

```bash
flatpak install flathub com.dosbox_x.DOSBox-X
```

The entry in `runnersByFolder.json`:

```json
{
  "folder": "EXE_MSDOS",
  "map": { "mode": "folder" },
  "runners": [
    {
      "platform": "linux",
      "name": "DOSBox-X",
      "message": "",
      "command": "flatpak run com.dosbox_x.DOSBox-X -c \"mount D \\\"$gameFolder\\\"\" -c \"D:\" -c dir"
    }
  ]
}
```

### The game folder does not open

DOSBox-X opens, but drive D does not exist or is empty. The Flatpak version only sees your home folder, so a library on a USB stick or on another disk is invisible to it. Give it access to that place, once:

```bash
flatpak override --user --filesystem=/media/YOUR_USER/YOUR_DISK com.dosbox_x.DOSBox-X
```

To check, this has to list your games:

```bash
flatpak run --command=ls com.dosbox_x.DOSBox-X /media/YOUR_USER/YOUR_DISK
```

To undo it, which removes every permission you changed for DOSBox-X:

```bash
flatpak override --user --reset com.dosbox_x.DOSBox-X
```

A library inside your home folder needs none of this. The same rule is worth checking for any other emulator installed with Flatpak.

### Starting a game

The command mounts the folder of the game as drive D and lists the files. Type the name of the `.EXE`, `.COM` or `.BAT` and press Enter. If there is a `SETUP.EXE` or an `INSTALL.EXE`, run it first to choose the sound card: Sound Blaster is the usual choice.

- `-fastlaunch` skips the opening logo.
- `-exit` closes DOSBox-X when the commands end. Use it only with a command that starts the game.
- `-conf FILE` loads a configuration file.

## Flash

Download [Ruffle](https://ruffle.rs/downloads) for the desktop and extract it into `content/runners/ruffle`. It is one file and needs no installation. The entry in `runnersByFolder.json`:

```json
{
  "folder": "SWF_FLASH",
  "map": { "mode": "file", "extensionFile": ".swf", "ignoreFiles": [] },
  "runners": [
    {
      "platform": "linux",
      "name": "Ruffle",
      "message": "",
      "command": "../content/runners/ruffle/ruffle --fullscreen \"$gamePath\""
    },
    {
      "platform": "win32",
      "name": "Ruffle",
      "message": "",
      "command": "../content/runners/ruffle/ruffle.exe --fullscreen \"$gamePath\""
    }
  ]
}
```

- Leave `--fullscreen` out to play in a window.
- A game made of several `.swf` files shows up as several games. Put part of the name of the extra files in `ignoreFiles` to hide them.
- If a game opens and misbehaves, try a newer version of Ruffle: it does not cover everything Flash did yet, and games in ActionScript 3 suffer more.
- Do not install an old Flash Player to get around it. It has had no security fixes since it ended.
