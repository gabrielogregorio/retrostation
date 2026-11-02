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

## Known weak points

Trust in this app rests on the content being local. Do not load game folders or configuration you do not trust.

| Point                                    | Why it matters                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| Commands run through a shell             | `runnersByFolder.json` is executed as a command line, so that file can run anything |
| `webSecurity: false` and CSP removed     | Needed to load local assets today, but the renderer has no second barrier           |
| Assets server listens on every interface | Anyone on the local network can read `assets` and `static` while the app is open    |
| `--no-sandbox` in the Linux launcher     | exFAT cannot hold the setuid `chrome-sandbox`, so Chromium runs without its sandbox |

## Accepted risks

Accepted by alert id, so a new alert on the same package still counts. Review date: 2027-02-01.

| Alert | Package | Severity | Why it is accepted |
| ----- | ------- | -------- | ------------------ |

None today. `npm audit` still lists low and moderate alerts in the build tools, which do not ship with the app.

## Dependency rules

- New versions wait 3 days before they can be installed.
- Every install is checked against the hashes in the lockfile.
- Install scripts are blocked. The Electron binary is downloaded by an explicit command.
- Actions are pinned to a commit hash, and CI fails when one is not.
