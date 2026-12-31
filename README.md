# Pollack Advertising Museum app

An installable web app for the [Pollack Advertising Museum](https://pollackmuseum.com/) that feels native on iPhone and iPad. Open it in Safari, tap **Share → Add to Home Screen**, and it launches full screen with its own icon and splash screen.

## Features

- **Today**: a full-screen object of the day, collection stats, Baranger feature, famous brands, slot machines, museum photos, the collector and press clippings.
- **Explore**: every brand and character in the collection, A to Z with a jump index, plus search across all 7,000+ pieces.
- **Object pages**: large photo with zoom, brand, model, year and size, save and share, and more from the same brand.
- **Baranger Motions**: an animated stage, the studio's story, a 1937–1959 timeline, themes, and a checklist showing how many of the 167 designs ever made are in the collection.
- **Baranger Theater**: a full-screen velvet theater with marquee lights that plays every motion one after another. Swipe up for the next, tap to pause, double-tap to save. Play any year or theme from the Baranger tab.
- **Wander**: an endless full-screen stroll through random pieces from the whole collection.
- **Play**: two ten-round games (Guess the Year for Baranger motions, Name That Brand for the advertising pieces) with personal bests.
- **Guided tours**: narrated audio tours (Mascot Legends, Behind the Bar, Whiskey Row, Coin-Op Corner). Put on headphones and the app talks you through each stop and moves on by itself.
- **Brand stories**: the history behind 35 famous brands and mascots, on their brand pages and pieces, plus a Meet the Mascots shelf on Today.
- **Audio guide**: tap Listen on any piece, brand story or the Baranger story to hear it read aloud, with a floating player to stop it.
- **Passport**: every piece you open is stamped. See how many pieces, brands and Baranger motions you've discovered and earn badges.
- **Saved**: favorites, albums saved for offline, and your passport summary.
- **About**: welcome letter, the Guinness record, a timeline, visiting info and press.
- **Studio look**: a launch intro built on the MAP seal (sunburst, gold ring, monogram) that hands off seamlessly from the iOS splash screen, a floating glass tab bar with a gliding gold lens, gold-foil display type, a cycling cinematic hero, a marquee ticker, scroll reveals, press-tilt cards, film grain and light haptics on iPhone.
- **Desktop version**: at 1100px and wider the app becomes a full website, with top navigation, wide layouts, side-by-side object pages, arrows on every shelf, click, drag and scroll-wheel zoom, and keyboard shortcuts (`/` to search, arrow keys to move between pieces, 1–4 in the games, Esc to close).
- Always-dark "museum after dark" design so the studio photographs glow, iOS-native bars, safe areas, splash screens and icon; works offline.

## How it works

No framework and nothing to compile: plain HTML, CSS and ES modules, so it loads fast and is easy to host anywhere.

| File | What it is |
| --- | --- |
| `index.html` | App shell, iOS meta tags, icons and splash screens |
| `app.js` | Router, screens, gallery viewer, offline saving |
| `content.js` | Museum copy (welcome text, history, press, Baranger story and themes). Edit this to change wording |
| `brand.js` | The MAP seal and the launch intro markup |
| `baranger.js` | The Baranger Motions section and the parser for titles like `Alice in Wonderland M-111, 1945` |
| `feed.js` | Full-screen vertical feeds: the Baranger Theater, Wander and guided tours |
| `stories.js` | Brand and mascot stories, and the guided tour lineups. Edit this to add stories or tours |
| `guide.js` | The audio guide (reads text aloud with the device's voices) |
| `play.js` | The Play tab: games and the passport |
| `styles.css` | All styling, light and dark |
| `desktop.css` | The desktop layout. Only loaded at 1100px and wider, so it can't affect phones |
| `desktop.js` | Shelf arrows, hover effects and keyboard shortcuts |
| `sw.js` | Service worker (offline + image cache) |
| `manifest.webmanifest` | Install metadata |
| `scripts/build-brand.mjs` | Writes the intro into `index.html`; with `--images` re-renders the splash screens |
| `scripts/build-catalog.mjs` | Pulls the full collection from the museum's Piwigo gallery API into `data/` |
| `scripts/refresh-catalog.mjs` | Runs the catalog build and keeps the committed copy unless something really changed |
| `scripts/build-site.mjs` | Copies the app into `dist/` and stamps the service worker version |
| `vercel.json` | Vercel build settings |

The collection catalog (`data/`) is committed. GitHub Actions rebuilds it once a day and commits it when it changed, so new photos added to pollackmuseum.com/photos show up in the app automatically. Photos themselves are loaded from pollackmuseum.com.

## Develop

```sh
npm run catalog   # build data/ from pollackmuseum.com (needs internet)
npm run dev       # serve on http://localhost:8080
npm test          # smoke test on an emulated iPhone (needs `npm i` + `npx playwright install chromium`)
```

## Deploy

The app is hosted on Vercel at **https://pollackmuseum.vercel.app**. Pushing to `main` deploys it, and every branch gets its own preview link.

The old address, https://myronastrian.github.io/MAP-Museum-App/, is still published by `.github/workflows/deploy.yml` so copies installed from there keep working and updating.

To move the app onto pollackmuseum.com later, copy the deployed files into a folder on that site (for example `/app/`). Everything uses relative paths, so it works from any folder.
