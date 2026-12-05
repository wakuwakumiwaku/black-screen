# Black Screen — wakuwakumiwaku’s night room

[Turn out the lights](https://wakuwakumiwaku.github.io/black-screen/)

![Black Screen preview](og-image.png)

One button covers the current display with pure black (`#000000`) and hides the pointer. Click, tap, or press any key to come back. It does not lock the computer, turn off the monitor, or change system settings.

The page asks for browser fullscreen on the current display. If that is unavailable, the whole tab still goes black. A screen wake lock keeps the display awake when the browser allows it. Browser and operating-system notices can still appear over the page.

## Use cases

- **OLED displays**: rest the panel with true `#000000` pixels to reduce burn-in without putting the computer to sleep.
- **Second monitor blackout**: dim an unused display while watching movies, gaming, or focusing on another screen.
- **Screen cleaning & inspection**: spot dust, smudges, backlight bleed, or bright/stuck pixels on a uniform pure black background.
- **Offline utility**: zero runtime dependencies, external fonts, analytics, or sound — open `index.html` directly to use it offline.

## More projects by wakuwakumiwaku

- **[ptouch-rs-notstupid](https://github.com/wakuwakumiwaku/ptouch-rs-notstupid)** — Brother P-Touch label printer driver, GUI designer, and CLI for Linux (PT-D600 tested, batch printing, native QR codes, zero-waste chaining).
- **[vbk-vitalsourcebookshelf-converter](https://github.com/wakuwakumiwaku/vbk-vitalsourcebookshelf-converter)** — ClinicalKey / VitalSource Bookshelf reader to offline EPUB & PDF workflow.
- **[medgemma-ecg](https://github.com/wakuwakumiwaku/medgemma-ecg)** — ECG image fine-tuning and evaluation pipeline for MedGemma 1.5.
- **[openstata](https://github.com/wakuwakumiwaku/openstata)** — Stata-inspired Python tools for clinical statistics and `.dta` workflows.

## Verification

With Node.js 22 or later, run `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. The browser tests check entry, exit, the tab fallback, and the actual pixels of the blackout.

## Original utility & license

A port of [the original Black Screen](https://voronlover.github.io/black-screen/). The site code and artwork are MIT licensed (see [LICENSE](LICENSE)); the optional [Windows topmost helper](black-screen-topmost.ahk) from the original repository is preserved unchanged for AutoHotkey v2 users and is not required or launched by the website.
