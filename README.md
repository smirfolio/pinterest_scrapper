# Pinterest Scraper — Chrome Extension

A Manifest V3 Chrome extension that lets you select pins on Pinterest and download them as local images. When you browse Pinterest (boards, search results, profile pages…) a small checkbox appears on top of each pin; pick the ones you want, then trigger the download from the extension popup.

> Project ID: `516` — See `mcp_project_context.md` for the full project brief.

---

## Features

- **In-page pin selection** — circular checkboxes are injected on each pin card; toggle them to build your batch.
- **Highest-resolution fetch** — pin images are downloaded from the largest URL found in the `srcset`.
- **Popup dashboard** — React UI to view the selection, tweak settings (batch limit, filename prefix, save folder) and launch/cancel downloads.
- **Background service worker** — coordinates the downloads via the `chrome.downloads` API and broadcasts progress back to the popup.
- **Persistent state** — selections survive navigation/page refreshes through `chrome.storage.local`.

---

## Project structure

```
pinterest_scrapper/
├── public/
│   └── manifest.json            # MV3 manifest (copied to dist/)
├── scripts/
│   ├── build-all.js             # Bundles popup, content, background into dist/
│   └── postbuild.js             # Moves popup.html and copies manifest to dist/
├── constants/
│   └── pinterestSelectors.js    # CSS selectors used to detect pins
├── src/
│   ├── popup/                   # React popup UI (App, ActionBar, Settings, …)
│   ├── content/
│   │   ├── index.js             # Content script (vanilla JS — in production build)
│   │   ├── index.jsx            # Alternate React-based content script (experimental)
│   │   ├── SelectionProvider.jsx
│   │   ├── Overlay.jsx
│   │   ├── Checkbox.jsx
│   │   └── scraper.js
│   └── background/
│       └── index.js             # Service worker — orchestrates downloads
├── vite.config.js               # Vite config (multi-entry single-file)
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

The production build is driven by `scripts/build-all.js`, which builds **three** entry points separately:

| Entry              | Source                   | Output in `dist/` |
| ------------------ | ------------------------ | ----------------- |
| Popup              | `src/popup/index.html`   | `popup.html`, `popup.js` (+ `assets/*.css`) |
| Content script     | `src/content/index.js`   | `content.js`     |
| Background worker  | `src/background/index.js`| `background.js`  |

`public/manifest.json` is copied on top so that `dist/` is a complete, loadable extension.

---

## Prerequisites

- **Node.js ≥ 18** and **npm** (the project uses ES modules and modern Vite).
- A Chromium-based browser (Chrome, Edge, Brave, Arc, …) supporting **Manifest V3**.

Verify:

```bash
node -v
npm -v
```

---

## Build

```bash
npm install
npm run build
```

`npm run build` runs `node scripts/build-all.js`, which:

1. Cleans `dist/`.
2. Bundles the **content script** (`src/content/index.js`) into a single IIFE `dist/content.js`.
3. Bundles the **background service worker** (`src/background/index.js`) into a single IIFE `dist/background.js`.
4. Bundles the **popup** (`src/popup/index.html`) with React + Tailwind → `dist/popup.html` + `dist/popup.js` (+ hashed CSS in `dist/assets/`).
5. Copies `public/manifest.json` to `dist/manifest.json`.

Expected `dist/` contents:

```
dist/
├── manifest.json
├── popup.html
├── popup.js
├── background.js
├── content.js
└── assets/
    └── index-*.css
```

### Other scripts

- `npm run dev` — starts the Vite dev server (useful only for iterating on the popup UI; the extension itself won't auto-reload content/background scripts).
- `npm run preview` — serves the built popup locally.
- `npm run lint` — runs ESLint over `src/`.

---

## Load the extension in Chrome

The `dist/` folder is the unpacked extension. Don't load the project root.

1. Build it: `npm run build`.
2. Open `chrome://extensions` in your browser.
3. Toggle **Developer mode** (top-right corner).
4. Click **Load unpacked**.
5. Select the `dist/` folder produced by the build (not the project root).
6. The extension **"Pinterest Scraper"** appears in the list. Pin it to the toolbar for convenience.

> If you change the code, run `npm run build` again, then hit the **Reload** ↻ button on the extension card in `chrome://extensions`.

### Permissions requested

| Permission              | Why it's needed                                              |
| ----------------------- | ------------------------------------------------------------ |
| `activeTab`             | Access the current Pinterest tab when the user clicks the icon. |
| `storage`               | Persist the user's pin selection between page loads.         |
| `downloads`             | Save images to the user's local machine.                    |
| `*.pinterest.com`       | Inject the content script to detect and select pins.         |
| `*.pinimg.com`          | Allowed as the host for image downloads.                    |

---

## Usage

Once the extension is loaded, using it is a four-step loop — select on the page, choose a batch from the popup, download, and pick up the files.

### 1. Open the popup on a Pinterest page

Navigate to any Pinterest page — search results, a board, a profile, a section feed… Then click the **Pinterest Scraper** icon in the Chrome toolbar. The popup slides out from the right side of the page.

You should now see:

- The **Settings** card (top): `Max Pins Per Batch`, `Filename Prefix`, `Save Folder`, and `Download Mode` (default: `Individual Files`).
- An empty circular checkbox overlaid on every pin card in the grid.
- A greyed-out **Download Selected (0)** button at the bottom of the popup.

> Tip: Tweak your settings now and click **Save Settings** — they are persisted across sessions.

### 2. Select the pins you want

Click the circular checkbox in the corner of each pin card you want to download. Selected pins get a filled red circle with a white checkmark. The popup's **Download Selected** button updates in real time with your selection count (e.g. *Download Selected (4)*) and switches from greyed-out to active red.

![Selected pins with the popup open — 4 pins checked, Download Selected (4) active](docs/screenshots/selected-pins.png)

Need to start over? Click **Unselect All Pins** in the popup to clear your current batch without leaving the page.

> Note: Selections are saved in `chrome.storage.local`, so they survive page refreshes and tab navigation.

### 3. Download

Hit **Download Selected (N)** in the popup. The extension:

1. Reads up to `Max Pins Per Batch` pins (default 25) from your selection.
2. Sends them to the background service worker.
3. Fetches the highest-resolution URL from each pin's `srcset`.
4. Triggers a `chrome.downloads.download` for each one — Chrome shows its own download progress popup in the top-right, and the extension popup displays a per-file progress list ending with **✓ Download complete!**.

To cancel mid-batch, just close the Pinterest tab or click **Cancel** (if visible) on the popup.

### 4. Pick up your files

By default Chrome saves all files to its standard **Downloads** folder. Thanks to your settings in step 1, the files land in a sub-folder named after `Save Folder` (default: `pinterest-scraper`):

```
Downloads/
└── pinterest-scraper/
    ├── pinterest-scrap_<descriptive-slug>_<pinId>.jpg
    ├── pinterest-scrap_<descriptive-slug>_<pinId>.png
    └── …
```

Filenames are built as `<Filename Prefix>_<descriptive-slug>_<pinId>.<ext>` so you can search/sort them later. If you'd rather pick the destination every time, toggle Chrome's *Ask where to save each file* in `chrome://settings/downloads`.

---

## How it works

1. **Content script** (`dist/content.js`) is injected on every `https://*.pinterest.com/*` page at `document_idle`. It scans the DOM for pin elements (`div[data-test-id="pin"]`, `[data-grid-item="true"]`, `[role="listitem"]`…), extracts the highest-resolution `srcset` URL and overlays a checkbox on each card. Clicking a checkbox adds/removes the pin from `chrome.storage.local` under the `selectedPins` key.
2. **Popup** (`dist/popup.html`) reads the same storage key, renders the list, exposes settings (batch limit, filename prefix, save folder) and a **Download** / **Cancel** button. On click it sends a `START_DOWNLOAD` / `CANCEL_DOWNLOAD` message to the background worker.
3. **Background service worker** (`dist/background.js`) receives the message, picks up to `batchLimit` pins, derives filenames (`<saveFolder>/<prefix>_<slug>_<id>.<ext>`), and triggers `chrome.downloads.download`. It periodically emits `PROGRESS_UPDATE` and finally `DOWNLOAD_COMPLETE` / `DOWNLOAD_FAILED`.

---

## Troubleshooting

- **No checkboxes appear on Pinterest.** Pinterest's DOM changes frequently; if a selector breaks, update `constants/pinterestSelectors.js` (or the inline selectors in `src/content/index.js`) and rebuild.
- **Downloads go to the wrong folder.** Chrome always decides the final location based on the user's `downloads` settings; the extension only sets `saveAs: false` and a suggested folder name. Use Chrome's "Ask where to save each file" toggle if you need explicit control.
- **`chrome://extensions` shows an error on load.** Open the service worker console (`Service worker → Inspect`) or the content script console for the active tab. Most often it's a stale `dist/` — rebuild and reload the extension.
- **Extension works on `pinterest.com` but not on regional domains.** Add the missing host pattern to `host_permissions` and `content_scripts.matches` in `public/manifest.json`, then rebuild.

---

## License

ISC
