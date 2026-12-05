# OutSystems Actions

A Chromium extension that monitors OutSystems Service Center and LifeTime and notifies users upon relevant events such as deployments, publishes, and required interventions.

## Features

- **Real-time tracking** of LifeTime deployments and Service Center publishes (solutions, applications and modules), with the status shown as a coloured dot in the tab title and in the badge on the extension icon
- **Browser notifications** when a deployment or publish finishes, with a setting for each outcome (success, warning, error, intervention, unknown) to choose which ones notify you
- **History** of recent deployments and publishes. Each card shows the type and application name, and clicking it opens the deployment
- **Interrupted deployments**: if the browser closed during a deployment, it's flagged as "Unknown" on the next start, and its real status is filled in when you reopen the deployment page
- **Settings** for history limits, notifications and appearance, plus a debug log for bug reports

## Installation

Install from the [Microsoft Edge Add-ons store](https://microsoftedge.microsoft.com/addons/detail/outsystems-actions/ilcbffhgicjjmghfcelmndbfjjilmomg) or the Chrome Web Store.

To install manually from source:

1. Clone this repository and run `npm ci && npm run build`.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the `dist/` folder.

## Usage

1. Open any OutSystems Service Center or LifeTime page. Monitoring starts automatically.
2. You get a notification when a deployment or publish finishes.
3. Click the extension icon to see the history and change settings.

## Feedback & bug reports

Bugs and feature requests are tracked in [GitHub Issues](https://github.com/ivomfrazao/outsystems-actions/issues):

- [Report a bug](https://github.com/ivomfrazao/outsystems-actions/issues/new?labels=bug)
- [Suggest a feature](https://github.com/ivomfrazao/outsystems-actions/issues/new?labels=enhancement)

The **Report a bug** and **Suggest a feature** links in Settings → About open the same forms, pre-filled with your extension version and browser.

### Attaching a debug log

Most problems come down to the extension misreading a Service Center or LifeTime page. A debug log shows what it detected and why:

1. Open Settings → About and turn on **Debug logging**.
2. Reproduce the problem (e.g. run the publish or deployment again).
3. Click **Download** and attach the `.json` file to your issue.
4. Turn debug logging off again if you like, and **Clear** the log.

The log keeps the most recent 500 entries. It records page URLs and titles, server, environment and module names, detected statuses and notification decisions, plus your extension settings. Review it before sharing if any of that is sensitive. Nothing is sent anywhere automatically.

## Development

```bash
npm ci          # install dependencies
npm run build   # full build (typecheck + compile + copy assets)
npm run watch   # rebuild on file changes
```

Source files live in `src/` (TypeScript). The `dist/` folder is the build output and is not committed.

## Releasing

```bash
npm run bump 1.1.0              # sync version in package.json, package-lock.json and src/manifest.json
git add package.json package-lock.json src/manifest.json
git commit -m "chore: bump to v1.1.0"
git tag v1.1.0
git push origin main --tags
```

Then build and package for store submission:

```bash
npm run package                 # builds and creates dist.zip (needs python3)
```

Upload `dist.zip` manually to the [Edge Add-ons Partner Center](https://partner.microsoft.com/en-us/dashboard/microsoftedge) and submit for review.

## Files

- `src/manifest.json` — extension configuration
- `src/background/` — service worker: message routing, deployment state and history, notifications, badge, debug log
- `src/content/` — content script: page detection, status detection, metadata extraction
- `src/popup.html` / `src/popup/` — popup UI: process list and settings tabs (Notifications, History, Appearance, About)
- `src/shared/` — types, messages, constants, i18n and history-limit logic shared across the above
- `src/locales/` — UI strings per language (`en.json`, `pt.json`)
- `src/icons/` — icon files (16, 32, 48, 128 px PNG)
- `scripts/bump-version.mjs` — version sync script
- `spec/` — specification documents and ADRs

## Notes

- Tested on Chromium-based browsers.
- Permissions required: notifications, storage, tabs, and host access to `/ServiceCenter/` and `/LifeTime/` pages on any domain.

## Disclaimer

This project is not affiliated with, endorsed by, or associated with OutSystems in any way. OutSystems is a trademark of OutSystems, S.A.

## License

[MIT](LICENSE)
