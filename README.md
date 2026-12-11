# RKM Vaulter (v1.0.0)

**Local-first browser extension for saving, organizing, searching, and restoring tabs.**

RKM Vaulter replaces Chrome's blank new-tab page with a fast, distraction-free launchpad interface—giving you one-click access to saved tab sessions, browsing history, and workspace collections without cloud dependencies.

---

## Features

* **Focused Launchpad (`newtab`):** Clean new-tab hub for quick navigation and workspace orientation.
* **Quick Popup Vault (`popup`):** Save, group, and restore active browser tabs directly from the toolbar icon.
* **Session & History Explorer (`history`):** Browse, search, and reopen previously saved sessions and pages.
* **Custom Preferences (`options`):** Configure extension behavior and local storage settings.
* **100% Local-First:** Built with Manifest V3 using native browser storage—your tabs and sessions stay private on your device.

---

## Project Structure

```text
RKM-Vaulter/
├── manifest.json       # Chrome Extension Manifest V3 configuration
├── background.js       # Service worker for tab & session events
├── newtab.html/css/js  # Custom New Tab launchpad interface
├── popup.html/css/js   # Toolbar popup for quick tab vaulting
├── history.html/css/js # Saved sessions & history view
├── options.html/js     # Extension settings page
└── README.md           # Project documentation
```

---

## Local Installation (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com
   ```
2. Open Chrome and navigate to `chrome://extensions/`.
3. Toggle **Developer mode** ON in the top-right corner.
4. Click **Load unpacked** and select the `RKM-Vaulter` directory.

---

## Version History

* **`v1.0.0`** — Clean baseline release featuring core New Tab launchpad, toolbar popup, history view, and options page.

---

## License

Developed by **Richard Muhoro** ([RKM CONSULTANCE](https://github.com)).
