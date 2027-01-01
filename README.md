# Meri Premika — Yashashwi's Little Universe

A responsive React + Vite single-page website with an animated orbital homepage, a local love-letter library, instant search, and saved appearance settings.

## Run locally

1. Install **Node.js 18 or newer** from https://nodejs.org/
2. Extract this project folder.
3. Open a terminal inside the folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL Vite prints (usually `http://localhost:5173`).

To make a production build:

```bash
npm run build
npm run preview
```

## Included

- Orbital nickname composition with touch/click interaction and subtle motion.
- Love letter creation, editing, reading, deleting, title/content/date search.
- Optional cover image upload (stored as a small data URL; 1.5 MB limit).
- Newest-first letter cards.
- Instant global search for letters and the four main sections.
- Dark/light themes and working motion/ambient toggles.
- Responsive navigation and mobile layouts.
- Reduced-motion preference support.

## Storage and privacy

Letters, theme choice, and settings are saved in this browser's `localStorage`. This is **device/browser-local storage**, not a cloud database. It will not sync automatically to Yashashwi's phone or another browser. Clearing site data or using private browsing can remove locally stored letters. Export or back up important letters separately.

The app is structured so the `saveLetter` and load logic in `src/main.jsx` can later be replaced with API calls to a backend (for example, a database plus authenticated storage). Do not put private API keys in frontend code.

## Notes

- Google Fonts are loaded from fonts.googleapis.com; system fallbacks are provided.
- No account or server is required for this first version.
