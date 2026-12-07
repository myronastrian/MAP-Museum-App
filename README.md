# Pollack Advertising Museum app

An installable web app for the [Pollack Advertising Museum](https://pollackmuseum.com/) that feels native on iPhone and iPad. Open it in Safari, tap **Share → Add to Home Screen**, and it launches full screen with its own icon and splash screen.

## Features

- **Home**: Guinness World Record hero, a daily pick from the collection (with shuffle), category cards, museum photos and press.
- **Baranger Motions**: a dedicated section for the museum's Baranger window displays: an animated stage of featured motions, the studio's story, a 1937–1959 timeline, themes, and a collector checklist by model number showing how many of the 167 designs ever made are in the collection.
- **Collection**: every album from the museum's photo gallery, with A–Z jump bar for long brand lists.
- **Viewer**: full-screen swipe gallery with pinch and double-tap zoom, swipe down to close, save and share.
- **Search**: across all album names and piece titles.
- **Saved**: heart any piece; save whole albums for offline viewing.
- **Story**: welcome letter, the world record, museum history, visiting info, press clippings.
- **Works offline**: service worker caches the app, the catalog and every photo you've viewed.
- iOS polish: standalone display, safe-area insets, black-translucent status bar, splash screens for current iPhones and iPads, dark mode, large collapsing titles, tab bar.

## How it works

No framework and no build step: plain HTML, CSS and ES modules, so it loads fast and is easy to host anywhere.

| File | What it is |
| --- | --- |
| `index.html` | App shell, iOS meta tags, icons and splash screens |
| `app.js` | Router, screens, gallery viewer, offline saving |
| `content.js` | Museum copy (welcome text, history, press, Baranger story and themes). Edit this to change wording |
| `baranger.js` | The Baranger Motions section and the parser for titles like `Alice in Wonderland M-111, 1945` |
| `styles.css` | All styling, light and dark |
| `sw.js` | Service worker (offline + image cache) |
| `manifest.webmanifest` | Install metadata |
| `scripts/build-catalog.mjs` | Pulls the full collection from the museum's Piwigo gallery API into `data/` |

The collection catalog (`data/`) is generated at deploy time, not committed. GitHub Actions rebuilds it on every push and once a day, so new photos added to pollackmuseum.com/photos show up in the app automatically. Photos themselves are loaded from pollackmuseum.com.

## Develop

```sh
npm run catalog   # build data/ from pollackmuseum.com (needs internet)
npm run dev       # serve on http://localhost:8080
npm test          # smoke test on an emulated iPhone (needs `npm i` + `npx playwright install chromium`)
```

## Deploy

Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.

To move the app onto pollackmuseum.com later, copy the deployed files into a folder on that site (for example `/app/`). Everything uses relative paths, so it works from any folder.
