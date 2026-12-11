# RKM Vaulter

[![Release](https://shields.io)](https://github.com/releases/latest) [![Manifest V3](https://shields.io)](https://chrome.com) [![CSP Compliant](https://shields.io)](#security--architecture) [![Author](https://shields.io)](https://github.com)

**Make every tab count.** **RKM Vaulter** is a local-first Chrome extension built by **RKM CONSULTANCE** that replaces the default blank New Tab page with a focused browser launchpad, one-click tab vaulting, session restoration, and a searchable local history vault.

**[Download Latest Release (`RKM-Vaulter.zip` — v1.0.0)](https://github.com/releases/latest/download/RKM-Vaulter.zip)** | **[View Release Notes](https://github.com/releases/tag/v1.0.0)**

---

## Preview

![RKM Vaulter New Tab Launchpad](assets/newtab-preview.png)

---

## Core Features

* **Focused New Tab Launchpad (`newtab`):** Unified web search and URL bar, quick-access shortcut chips, and contextual workspace cards to resume active work immediately.
* **Toolbar Popup Vault (`popup`):** Save active tabs, vault entire browser windows, and restore previous sessions in one click from the Chrome toolbar.
* **Searchable History Vault (`history`):** Browse, filter, and reopen captured page visits stored locally on your machine.
* **Granular Extension Settings (`options`):** Configure background visit capture, local retention periods (in days), and optional RKM archive connection keys.
* **Local-First & CSP Strict:** Built on Chrome Manifest V3 with zero external script injections and full offline reliability.

---

## Quick Installation (Chrome Developer Mode)

1. Download **[`RKM-Vaulter.zip`](https://github.com/releases/latest/download/RKM-Vaulter.zip)** from the latest GitHub release and extract it to a permanent folder on your computer.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Toggle **Developer mode** ON in the top-right corner.
4. Click **Load unpacked** and select the extracted `RKM-Vaulter` folder.

---

## Security & Architecture

| Module | Files | Responsibility |
| :--- | :--- | :--- |
| **Extension Manifest** | `manifest.json` | Manifest V3 configuration, permissions (`bookmarks`, `tabGroups`, `storage`), and strict CSP rules |
| **Service Worker** | `background.js` | Background lifecycle management and local visit capture |
| **New Tab Workspace** | `newtab.html`, `newtab.css`, `newtab.js` | Distraction-free launchpad, search bar, and workspace restoration |
| **Toolbar Vault** | `popup.html`, `popup.css`, `popup.js` | Quick tab/window vaulting and session controls |
| **History Archive** | `history.html`, `history.css`, `history.js` | Local browsing history viewer and search interface |
| **Preferences** | `options.html`, `options.js` | Retention settings and optional RKM sync configuration |

---

## Author

Built and maintained by **Richard Muhoro** — **RKM CONSULTANCE** (`@rkmconsultancey-ai`).
