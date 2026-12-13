# Tulasi Healthcare app launch site (v2)

A cinematic, scroll-driven launch site for the Tulasi Healthcare mobile app. It is a separate, ground-up alternative to the existing `tulasi-app-landing` site and shares no code or deployment with it.

## Design

A calm, mobile-first product page, composed for the phone first and widened for desktop.

- **Type:** one typeface, [Geist](https://vercel.com/font) (SIL Open Font License, self-hosted in `fonts/`), set at 600 for headings with tight tracking. No serif and no italics.
- **Colour:** the logo's deep indigo for the hero, the closing call to action and the footer; white and a pale lilac tint for the sections between.
- **Phones:** flat, face-on devices that always show the whole screen, so nothing is tilted, overlapped or cut off on a small screen.
- **The logo's hands in 3D:** they rise and cup the hero phone, and hold the app icon in the closing call to action.

Sections: hero, everyday care (check in, journal, sleep, breathe), consultations, learn and assess, caregivers and SOS, privacy and security, download, FAQ and footer.

Every screen and recording comes from the app itself (test accounts and sample data). Nothing is mocked up, and the copy makes no medical claims beyond the app's own words.

## Stack

- Static HTML, CSS and a small vanilla script (`js/main.js`): the menu, reveal on scroll, and recordings that play only while on screen.
- The 3D hands (`js/hands.js`) are drawn with [three.js](https://threejs.org) (MIT), bundled down to the parts used. The source is in `tools/hands/`; rebuild with `npm i --no-save three@0.187.0 esbuild && node tools/hands/build.mjs`. The hands lower their resolution on slow devices and draw only on change where there is no GPU or with reduced motion. Without WebGL a flat drawing of the hands shows instead.
- Recordings ship as H.264 MP4 with a VP9 WebM fallback and WebP posters.

## Accessibility and fallbacks

- With `prefers-reduced-motion`, nothing moves: no reveals, recordings stay on their poster frame, and the hands rest still.
- Without JavaScript, all content shows in the same layout.
- Semantic landmarks, one `h1`, real lists, keyboard-reachable navigation and FAQ, visible focus, and `aria-hidden` on decoration.
- No horizontal scrolling at 360, 390, 768, 1280, 1440 or 1920 pixels wide.

## Run locally

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Import this repository into Vercel as a new project. Framework preset: **Other**. No build command, output directory is the repository root. `vercel.json` sets security headers (including a strict Content-Security-Policy) and long caching for media and fonts.

The production URL, https://v2launch.vercel.app/, is set in `index.html`, `robots.txt` and `sitemap.xml`.

## Store links

The App Store and Google Play URLs are not public yet. Add them to `STORE_LINKS` at the top of `js/main.js`; until then the badges point to the download section.

## Cache

After changing anything in `css/` or `js/`, run `python3 tools/stamp.py` before committing. It gives each stylesheet and script link a new `?v=` value, so phones load the new files at once instead of mixing a new page with an older cached stylesheet.
