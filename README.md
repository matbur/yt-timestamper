<p align="center">
  <img src="icons/color-128.png" width="128" height="128" alt="YT Timestamper logo">
  <img src="icons/gray-128.png" width="128" height="128" alt="YT Timestamper logo, inactive">
</p>

# YT Timestamper (Chrome)

A Chrome extension that, in one click, reloads the current YouTube video at its current playback time. The tab goes to `https://www.youtube.com/watch?v=<id>&t=<seconds>s`, so the address bar holds a link to that exact moment.

- On `www.youtube.com` tabs the icon is colored and clickable.
- On every other tab the icon is gray and clicking it does nothing.
- On a YouTube page without a video (e.g. the home page) the click does nothing and the icon shows a red `!` for 2 s.
- Shorts (`/shorts/<id>`) are redirected to the regular `/watch?v=<id>&t=…s` page.

## Settings

Right-click the icon → **Options** (or **Details → Extension options** in `chrome://extensions`).

- **Keep the playlist in the link** (on by default): the new URL keeps `list` and `index` from the current one, e.g. `…/watch?v=<id>&list=<list>&index=4&t=30s`. When off, the URL has only `v` and `t`.

Other parameters (`pp`, `si`, the old `t`, …) are always dropped. The setting is stored in `chrome.storage.sync` and applies on the next click.

## Installation

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and pick this directory (the one with `manifest.json`).
3. Pin the extension: puzzle-piece icon in the toolbar → pin **YT Timestamper**.

No build step is needed. After changing the code, click the reload button on the extension's card in `chrome://extensions`.

## How it works

- `src/background.js` (service worker) sets a per-tab icon on `tabs.onUpdated` and on browser start/install: colored for `https://www.youtube.com/*`, gray otherwise.
- On click it runs a small function in the page (`chrome.scripting.executeScript`, `world: "MAIN"`) that reads `getCurrentTime()` and `getVideoData().video_id` from the YouTube player, falling back to the `<video>` element and the id from the tab URL.
- The values from the page are validated (11-character id, finite time ≥ 0) before the URL is built in `src/youtube.js`, then the tab is updated with `chrome.tabs.update`.

## Permissions

- `scripting`: read the playback time from the page.
- `storage`: save the settings.
- `https://www.youtube.com/*`: see the URL of YouTube tabs and run the script there. The extension has no access to other sites.

## Limitations

- Only `www.youtube.com`. `m.youtube.com`, `music.youtube.com` and players embedded on other sites are not supported.
- If an ad is playing, the time may be the ad's or 0.
- The redirect reloads the page.

## Development

```sh
make install   # npm install
make check     # ESLint + Prettier, tsc (JS with // @ts-check), vitest
make icons     # regenerate icons/*.png from assets/*.svg (needs rsvg-convert)
make zip       # dist/yt-timestamper.zip
```
