# Accessibility notes

Retrostation is built for the couch, so it is strong on input and weak on screen readers.

## What works

- **Keyboard:** the arrow keys move the focus between elements on the screen, through spatial navigation.
- **Gamepad:** standard mapping, with DualSense and Xbox controllers, for moving, confirming, going back, favorites and
  switching platforms.
- **Mouse and touch:** hovering moves the same focus ring that the keyboard and the gamepad use.
- **Text input without a keyboard:** a virtual keyboard works with the gamepad.
- **Lint:** the `airbnb` preset turns on the `jsx-a11y` rules, and `react/button-has-type` fails without a `type`.

## What does not work yet

- **Screen readers were not tested.** Only part of the controls has an `aria-label`.
- **No `lang` attribute** in `src/frontend/index.html`, so a screen reader has to guess the language.
- **`prefers-reduced-motion` is ignored.** Animations always run.
- **No axe or Lighthouse in CI.** The smoke test only proves that the screen renders.
- **The UI is in Portuguese only.** There is no i18n yet, and the Linux and Windows builds keep only the `pt-BR` locale
  of Chromium.
- **The app opens in fullscreen,** and zoom was not reviewed.

## Reporting a barrier

Open a bug report in the issues and say which input or assistive technology you use.
