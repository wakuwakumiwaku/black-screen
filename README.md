# Black Screen — wakuwakumiwaku’s night room

[Turn out the lights](https://wakuwakumiwaku.github.io/black-screen/)

One button covers the current display with pure black and hides the pointer. Click, tap, or press any key to come back. It does not lock the computer, turn off the monitor, or change system settings.

The page asks for browser fullscreen on the current display. If that is unavailable, the whole tab still goes black. A screen wake lock keeps the display awake when the browser allows it. Browser and operating-system notices can still appear over the page.

The curtained window, sleeping cat, and gingham stationery are original artwork. The site has no runtime dependencies, external fonts, analytics, or sound. Open `index.html` directly to use it offline.

## Verification

With Node.js 22 or later, run `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. The browser tests check entry, exit, the tab fallback, and the actual pixels of the blackout.

## Original utility

A port of [the original Black Screen](https://voronlover.github.io/black-screen/). The optional [Windows topmost helper](black-screen-topmost.ahk) from that version is preserved unchanged for AutoHotkey v2 users; it is not required or launched by the website.
