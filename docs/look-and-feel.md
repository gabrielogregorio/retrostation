# Look and feel

Retrostation uses the Frutiger Aero look of the late 2000s: a light sky, grass hills, glass panels, gel buttons, round
orbs, bubbles and interface sounds. This page holds the rules, so a change does not undo a decision that was measured.

## Where it lives

| Piece                                                    | File                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| Colors, gel, glass, orbs, focus halo, window, animations | `src/frontend/aero.css`                                                  |
| Sky, sun, rays, swoosh, hills and bubbles                | `src/frontend/components/molecules/AmbientBackdrop/`                     |
| Vista style window used by every dialog                  | `src/frontend/components/molecules/Modal/`                               |
| Sounds and the mute switch                               | `src/frontend/components/organisms/ButtonSound/sound.ts`, `SoundToggle/` |
| Controller badge and connect balloon                     | `src/frontend/components/organisms/ControllerStatus/`                    |

## Rules

- **No `backdrop-filter`.** Over the moving bubbles, a 6 px blur on the top bar took the idle CPU from 29% to 103% of a
  core in the smoke test, which runs without a GPU. The bars and cards use fake glass: a white gradient, a white
  border and a gloss in `::before`, which costs nothing.
- **Only the bubbles move.** Large layers (sky, rays, hills) stay still, because a full-width animated layer is
  expensive without a GPU. The bubbles are one sprite painted once and copied at 24 fps, and they stop while the
  window has no focus, which is the case while an emulator runs on top.
- **White text only on the dark half of a gel.** The bottom half of each gel (`--gel-blue`, `--gel-green`,
  `--gel-red`) passes WCAG AA with white text. The top half is decoration.
- **One focus halo** (`.aero-focus`) for mouse, keyboard, touch and controller. Hovering focuses the element, so all
  inputs look the same.
- **Game cards stay clean.** No floor reflection and no white gloss over the cover; the focus is a 3 px blue ring with a white
  halo, a soft glow and a 4.5% lift, readable from the couch. A Windows XP Luna restyle was tried and rejected.
- **Blue, not green.** The sky runs blue all the way down into blue water with glossy wave crests. Green hills were replaced because the screen read as mostly green.
- **One Menu window, no footer, no Menu button.** The top bar holds only the platform tabs (no logo, no scroll
  arrows). Search, Favorites, Time played, Refresh library, Sound, Settings and the controller badge live in the Menu
  window. Esc (or B) on the grid opens it, and so do ☰ and M; Y (/ on the keyboard) opens the search keyboard. Active
  filters show as chips under the tabs.
- **Bare windows.** No red close caption: a click outside or back (Esc/B) closes them. The game window shows only
  the cover, the description and the play buttons; favorite is X (F on the keyboard), shown as a passive star by the
  title.
- **Controller and keyboard stay in the game grid.** Spatial navigation is scoped to `[data-nav-root]` (the `<main>`
  grid), or to the open dialog. The tabs change with LB/RB (Q/E); they are mouse targets only.
- **Entry animations use `backwards`, never `both`.** A held last frame pins `transform` and the card no longer lifts
  on focus.
- **Reduced motion and reduced transparency are honored.** Bubbles stay still, entry animations are skipped, glass
  turns solid.
- **Fonts:** `Segoe UI` when the system has it, then `Selawik`, then the system font. Segoe UI is never embedded,
  because its license does not allow it.

## Sounds

The sounds come from Kenney's Interface Sounds pack, which is CC0 (`src/frontend/static/sounds/LICENSE-kenney.txt`).
Windows sounds cannot ship, they belong to Microsoft.

| Moment                                 | Sound                                     |
| -------------------------------------- | ----------------------------------------- |
| App opens                              | `home-open.wav`                           |
| Focus moves                            | `hover.wav`, quiet and throttled to 60 ms |
| Click                                  | `click.wav`                               |
| Platform tab                           | `tab.wav`                                 |
| Window opens and closes                | `modal-open.wav`, `modal-close.wav`       |
| Favorite on and off                    | `selection.wav`, `pop.wav`                |
| Favorites or time played screen        | `toggle.wav`                              |
| Game starts                            | `run.wav`                                 |
| Controller connects, library refreshed | `accept.wav`                              |
| Controller leaves, refresh failed      | `error.wav`                               |
| Typing in the search                   | `search-typing.wav`                       |

The orb with the speaker mutes everything, and the choice is kept in `localStorage`. Electron runs with
`autoplayPolicy: 'no-user-gesture-required'`, so the opening sound plays before the first click.

## Controller

Any controller with the standard layout works: A select, B back, X favorite, Y search, LB/RB platforms, ☰ Menu (on
the keyboard: Enter, Esc, F, /, Q/E, M). The Menu window shows which controller is plugged in. When a controller connects or leaves, a balloon shows up at the top with a sound.
