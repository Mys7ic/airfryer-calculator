# Airfryer Calculator

A small, mobile-optimized web app that turns the oven temperature and time from a recipe into air fryer settings. Open it in your browser and it tells you what to set. It uses your language automatically (if supported), and you can switch between metric and imperial - Clean interface, no install needed, no account, no ads, no tracking.

**Live:** https://mys7ic.github.io/airfryer-calculator/

For a shortcut on the appliance, print the QR code from this page, or create an NFC tag and stick it on your air fryer. Scan the code or tap the tag to open the calculator with your units and language.

It is plain HTML, CSS and JavaScript on a single static page, served by GitHub Pages. No build step, no framework, no backend.

## Why

I built this for myself. I wanted a simple NFC Tag on my air fryer that opens a small page on my phone, so I can convert an oven recipe in a few seconds. No ads, no cookie banner, no account, no build tools. It should work with one hand while the oven is already heating.

The project is also where I try things with vibe coding. I add features when something is missing or when an idea sounds fun, not on a schedule. At some point it felt too useful to keep to myself, so it is online. Use it, copy it, fork it, change it. If you find a bug, want to add a language or have an idea, open a pull request. I review changes before merging and I do not merge anything I have not looked at. Since this is a hobby, a reply can take a while.

AI tools are part of the process. The logo started as an image from Google Gemini. I used it as inspiration and redesigned it from scratch as vector art with other models and MCP tools. Code and translations were built with AI assistants, then reviewed and tested by me. I am not a language expert, so new languages and corrections are welcome as pull requests.

Because the whole app is a single static page, it can live on a sticker. A QR code on the side of the air fryer or an NFC tag turns the appliance into a shortcut. Tap, and the calculator is there with the right units and language. Theme, language and units can also be set with a few GET parameters, see [Languages, units and theme](#languages-units-and-theme).

## What it does

Enter the oven temperature and time, choose top/bottom heat or convection, and read the air fryer result.

- Top/bottom heat: subtract 20 °C (metric) or 25 °F (imperial).
- Convection: temperature stays the same.
- Time: 80 % of the oven time, rounded down to the whole second.
- Temperatures are not rounded.
- After the first load, it works offline.
- Optional seconds mode for nerds.

Metric slider: 40-250 °C, default 180 °C.
Imperial slider: 170-450 °F, default 350 °F.

## Languages, units and theme

Everything is stored in the URL. No cookies, no local storage.

| Parameter | Values | Default |
|---|---|---|
| `lang` | `de` (German / Deutsch)<br>`en` (English)<br>`es` (Spanish / Español)<br>`zh` (Simplified Chinese / 中文)<br>`ja` (Japanese / 日本語)<br>`ru` (Russian / Русский) | Browser language, fallback `en` |
| `units` | `metric`, `imperial` | `metric` |
| `theme` | `dark`, `light` | System preference |

Combine them in any order:

```
https://mys7ic.github.io/airfryer-calculator/?lang=de&units=imperial&theme=dark
```

Invalid values are ignored. The URL wins over the system language. The language and units menu entries write the parameter and reload, the theme switch updates the URL without a reload.

## Keep it close

### Web app

Even though a traditional installation isn't required, the website has been set up as a web app that can be installed in popular browsers. 

After the initial load, the page works offline due to the cache. However, menu changes only apply to the current session because the project does not store cookies or local storage.

### QR code

| Bare link | German, metric, dark |
|---|---|
| ![QR code for the calculator](assets/qr-code.svg) | ![QR code with settings](assets/qr-code-settings.svg) |

Both point to the live site. GitHub Pages always serves the latest commit on the branch, so the bare link is already the latest version. There is no separate `/latest/` path. Two codes are useful when you want different defaults per sticker, for example one for the kitchen and one for a shared office.

Print at least 2 x 2 cm, keep the white margin around the code, and use a matte surface. A glossy sticker under kitchen light can be hard to scan.

Generate your own with [qrencode](https://fukuchi.org/works/qrencode/) (free, open source):

```
qrencode -t SVG -o qr.svg -s 8 -m 4 "https://mys7ic.github.io/airfryer-calculator/?lang=en"
```

Free web generators that do not expire: [goqr.me](https://goqr.me/) and [QR Code Monkey](https://www.qrcode-monkey.com/). Both create static codes without an account. Avoid trial generators that stop working after a few days.

### NFC tag

Any NTAG213, NTAG215 or NTAG216 sticker works. The URL is about 55 bytes and the smallest tag holds 137 bytes, so size is not a concern.

Free apps (examples):

- **NFC Tools** (Android, iOS): Write > Add a record > URL > paste the link > Write.
- **NXP TagWriter** (Android): Write tags > New dataset > URL > paste the link > Write.

Steps (examples):

1. Install NFC Tools.
2. Open Write, add a URL record and paste the link, including parameters if you want them.
3. Hold the top of the phone against the tag until it confirms.
4. Optional: lock the tag to read-only. This is permanent.

Place the tag on the side or back of the air fryer, **away from the air vent and the heating elements**. The outside of the housing stays cool enough for a sticker.

## Project structure

```
index.html      markup, no visible text, only data-i18n keys
script.js       i18n, settings menu, theme, calculation
style.css       layout and themes
lang/*.json     all visible text, one file per language
assets/         logo, favicons, QR codes
```

## Languages in the code

All visible text lives in `lang/<code>.json`, one file per language. English is the reference. A file alone is not enough: the code must also be listed in `AVAILABLE_LANGS` in `script.js`, otherwise the menu will not show it.

### Add or fix a language

1. Fork the repository.
2. Copy `lang/en.json` to `lang/xx.json` and translate the values.
3. Add `xx` to `AVAILABLE_LANGS` in `script.js`.
4. Add `settings.lang-xx` with flag emoji and native language name to `lang/xx.json`.
5. Start the local server (see [Run locally](#run-locally)) and check the menu, `?lang=xx` and a few calculations.
6. Open a pull request.

The menu is generated from `AVAILABLE_LANGS` at runtime, so no other change is needed. To fix an existing translation, edit the file in your fork and open a pull request. A fork is enough, you do not need write access here. I review the change and merge it if it fits.

## Run locally

The page fetches the language files, so it needs an HTTP server. Opening `index.html` from disk will not work.

```bash
uv run python -m http.server 8000
```

Then open http://localhost:8000. Any static file server works.

## License

MIT, see [LICENSE](LICENSE). Copyright 2025-2026 Anton Strilez.

The logo is an AI-generated vector graphic, inspired by a first try with Google Gemini and then redesigned from scratch with other models and MCP tools. The code is MIT-licensed, so you can use it, modify it and redistribute it.
