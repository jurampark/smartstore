# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome Extension (Manifest V3) called "Smartstore Extensions" designed for Naver Smartstore. The extension automatically refreshes product pages until a purchase/buy button becomes available.

## Architecture

```
smartstore/
├── manifest.json              # Extension manifest (MV3)
├── background.js              # Service worker - handles toggle and tab updates
├── content_scripts/
│   └── reload_until_purchase_button.js  # Injected script that checks for buy button
├── popup.html                 # Extension popup (minimal)
├── smartstore.css             # CSS styling (currently unused)
├── images/
│   └── icon.png               # Extension icon
└── third_party/
    └── jquery-3.7.1.min.js    # jQuery (currently unused)
```

## How It Works

1. User clicks the extension icon to toggle ON/OFF (badge shows state)
2. When ON, the extension listens for tab updates and injects the content script
3. Content script checks if `a[data-shp-area-id="buy"]` exists on the page
4. If buy button is missing, page reloads after 3 seconds
5. Process repeats until buy button is found

## Development

### Loading the Extension
1. Open `chrome://extensions/` in Chrome
2. Enable "Developer mode"
3. Click "Load unpacked" and select this directory

### Testing Changes
- After modifying `background.js`: Click the refresh icon on the extension card in `chrome://extensions/`
- After modifying content scripts: Simply reload the target webpage
- After modifying `manifest.json`: Reload the extension in `chrome://extensions/`

### Debugging
- Background service worker: Click "Service Worker" link on extension card in `chrome://extensions/`
- Content scripts: Use DevTools on the target page (console shows "reloading!" messages)
