# Calculator

**[Open Calculator](https://peterkuo.github.io/calculator/)** · [Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy. Save the offline HTML first to keep this version. Saved files never update themselves.

A large-button calculator for iPhone, iPad, Android phones and tablets, and desktop browsers. The keypad stays in reach when you rotate your phone. No account, server-side calculation or external fonts.

## Calculate

- Enter up to 12 digits. Tap **⌫** to correct an entry, **±** to change its sign or **AC** to start over.
- Operations run **from left to right**. For example, 2 + 3 × 4 gives 20. Tap **=** again to repeat the last operation.
- **200 − 15 % =** gives 170. Addition and subtraction use a percentage of the first number. **200 × 15 % =** gives 30. Multiplication and division use 15% as 0.15.
- Tap the clock icon and choose a result to reuse it, including after an operator. AC keeps history. Clear history, reload or close the page to discard it. Only the last 30 calculations are held in memory.
- Use the number keys, decimal point or comma, +, −, * and /, %, Enter or =, Backspace, F9 for ±, and Esc or Delete for AC. Tab and Space also work on buttons.
- Exact fractions are retained between operations and in history. Results are rounded to 12 significant digits for display. Large or small results can use E notation (1E−7 means 0.0000001). The display supports exponents from −99 to 99. Division by zero and results beyond the calculation limits show an error. Start a new entry or tap AC to recover.

## Personalize the calculator

Tap the **palette** beside History. The calculator starts with its original colors and no sounds.

- **Appearance** — Switch between Classic, 12 built-in themes (Walnut, Brushed Silver, Black & Gold, Seigaiha, Ink Wash, Starry Galaxy, Royal Gold, Cyber Tech, Soul Red, Obsidian Dark, Retro 1980s, and Pastel Rainbow), or Custom Photo (up to 32 MiB). Zoom, drag the preview or use the arrow keys to frame a custom photo, then set brightness, key transparency (0–100%), and text color independently.
- **Sounds** — Select any of the 20 keys. Record with the microphone or import a browser-supported audio file (up to 10 MiB). The first five seconds are kept. A dot marks assigned keys. Listen, remove a sound, change the volume or mute all keys. Microphone access requires browser support and permission. Use the HTTPS site to record.
- **Backup** — Export a JSON file to transfer your settings between browsers or to the offline copy. It contains your photo and sounds. Share it only with people you trust. Import or reset replaces personalization after confirmation. Neither action changes the calculation or language.

## Language and privacy

Choose one of 18 languages using the globe. Automatic follows only the browser's primary language and falls back to English if unsupported. A URL such as `?lang=ja` overrides the saved choice for that visit. The language choice and personalization are stored locally. Photos and sounds are processed on your device and never uploaded by Calculator. The offline HTML download contains no personal media. Clearing site data removes saved settings. When storage is unavailable, export your settings before leaving. Calculations stay on this page.

When you open the live site online, [GoatCounter](https://www.goatcounter.com/help/privacy) counts a page view under the fixed path `/calculator/` and title `calculator`. The request excludes calculations, button presses, history and URL parameters. Local previews, offline launches and the standalone HTML skip counting. Google Search Console uses a static ownership tag. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) logs IP addresses for security when you visit the hosted site.

[English](https://peterkuo.github.io/calculator/?lang=en) · [繁體中文](https://peterkuo.github.io/calculator/?lang=zh-TW) · [简体中文](https://peterkuo.github.io/calculator/?lang=zh-CN) · [日本語](https://peterkuo.github.io/calculator/?lang=ja) · [한국어](https://peterkuo.github.io/calculator/?lang=ko) · [Español](https://peterkuo.github.io/calculator/?lang=es) · [Português](https://peterkuo.github.io/calculator/?lang=pt) · [Français](https://peterkuo.github.io/calculator/?lang=fr) · [Deutsch](https://peterkuo.github.io/calculator/?lang=de) · [Italiano](https://peterkuo.github.io/calculator/?lang=it) · [Русский](https://peterkuo.github.io/calculator/?lang=ru) · [Türkçe](https://peterkuo.github.io/calculator/?lang=tr) · [العربية](https://peterkuo.github.io/calculator/?lang=ar) · [हिन्दी](https://peterkuo.github.io/calculator/?lang=hi) · [বাংলা](https://peterkuo.github.io/calculator/?lang=bn) · [Bahasa Indonesia](https://peterkuo.github.io/calculator/?lang=id) · [Tiếng Việt](https://peterkuo.github.io/calculator/?lang=vi) · [ไทย](https://peterkuo.github.io/calculator/?lang=th)

## Offline use

Press **Ctrl+S** on Windows or Linux, **⌘S** on Mac, or **? → Download offline HTML**. Open the saved `calculator.html` by itself in a browser with JavaScript enabled. It contains the app, translations and MIT license. Download again for updates. Some mobile file viewers do not run JavaScript.

To add the hosted app to your home screen, open it online first.

- **iPhone and iPad** — In Safari, tap **Share → Add to Home Screen → Add**.
- **Android phones and tablets** — In Chrome, open **⋮** and choose **Install** or **Add to Home screen**. Follow the prompts.

Launch once online from the new icon so the browser can cache the files. Offline reopening depends on browser storage. Clearing site data removes this cache.

## Development

The suggested Home Screen name follows the current interface language. Run `node tools/offline.mjs` after editing `tools/directory-names.json` or the base manifest. Keep `home-names.js`, all 18 manifests and the offline HTML together.

Use Node.js 22.15+ or 24+ and Git. From the repository root, run

```sh
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4186
```

Open [the local preview](http://127.0.0.1:4186/). Use a fresh port to avoid a previous service worker cache when developing. Regenerate the PNGs only when changing the icon drawing. Rebuild and commit `offline.html` after changing the UI, scripts, translations, version or license. The preview serves a fixed list of local assets.

GitHub Pages serves the root of `main`. Keep the [sitemap](https://peterkuo.github.io/calculator/sitemap.xml) and language links in sync. For an authorized deployment, use the project publishing tool. Run `node tools/publish.mjs` on a clean main with the confirmed origin. It derives the version from the remote, rebuilds the offline file, runs the tests, pushes and verifies the remote commit. Check the Pages deployment, live version and new download separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

Copyright © 2026 TaiOne. [MIT License](LICENSE) · [Sources](docs/RIGHTS.md) · [Handoff](docs/HANDOFF.md)

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HISTORY.md).
