# Security

## Supported versions

Only the latest release gets fixes.

## Reporting a vulnerability

Do not open a public issue. Use the private form in the Security tab of this repository, under "Report a
vulnerability". Include the version, the steps and the impact.

## What protects what

- The renderer has `nodeIntegration: false` and `contextIsolation: true`, and reaches the system only through the
  bridge in `src/preload.ts`.
- Electron fuses turn off `RunAsNode`, `NODE_OPTIONS` and the Node inspect flags, and turn on asar integrity
  validation and loading the app only from the asar.
- The app loads only its own local files. It has no account, no telemetry and sends no data.
- The window opens no other window, leaves for no other address and denies every permission request.
- The assets server listens only on `127.0.0.1`, so the rest of the network cannot reach it.

## Known weak points

Trust in this app rests on the content being local. Do not load game folders or configuration you do not trust.

| Point                                | Why it matters                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| The runners file chooses programs    | `runnersByFolder.json` says which programs run, so that file can run anything. No shell is involved, and the name of a game is only an argument |
| `webSecurity: false` and CSP removed | Needed to load local assets today, but the renderer has no second barrier                                                                       |
| `--no-sandbox` in the Linux launcher | exFAT cannot hold the setuid `chrome-sandbox`, so Chromium runs without its sandbox                                                             |

## Accepted risks

Accepted by alert id, so a new alert on the same package still counts. Review date: 2027-02-01.

| Alert | Package | Severity | Why it is accepted |
| ----- | ------- | -------- | ------------------ |

None today. `npm audit` still lists moderate alerts in the build tools, which do not ship with the app.

## Overrides

`overrides` in `package.json` forces a fixed version where the parent package still asks for a vulnerable one. Each one
leaves when the parent updates.

| Package                     | Forced by                                | Who still asks for the old one             |
| --------------------------- | ---------------------------------------- | ------------------------------------------ |
| `css-select`, `htmlparser2` | GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr | `renderkid`, through `html-webpack-plugin` |
| `tar`                       | GHSA-mhqm-9wj8-w7r4 and others           | `node-gyp`                                 |
| `websocket-driver`          | GHSA-c4gv-fww2-jp3r and others           | `sockjs`, through `webpack-dev-server`     |

The first alert is in `domutils`. Forcing only `domutils` breaks `css-select` 4, so the two parents move together.

## Dependency rules

- New versions wait 3 days before they can be installed.
- Every install is checked against the hashes in the lockfile.
- Install scripts are blocked. The Electron binary is downloaded by an explicit command.
- Actions are pinned to a commit hash, and CI fails when one is not.
- No checkout keeps the repository token on disk, and CI fails when one does.
