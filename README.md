# Tulasi Healthcare app launch site (v2)

A cinematic, scroll-driven launch site for the Tulasi Healthcare mobile app. It is a separate, ground-up alternative to the existing `tulasi-app-landing` site and shares no code or deployment with it.

## Creative direction: "In good hands"

The Tulasi logo shows two blue hands cupping a head. The site rebuilds those hands in real 3D, traced from the logo and lit in the brand's indigo, lilac and dawn colours, and lets them cup a 3D phone, and tells the app's story as one night-to-dawn film:

1. **Hero:** a 3D phone, playing the real mood check-in recording, sits in the logo's hands as they rise and close around it, then breathe slowly. Moving the cursor turns the phone and the hands.
2. **Everyday care (one sticky film):** the same phone travels through four chapters, and a different light sculpture answers each real feature: a mood dial with a sweeping needle (check-in), a sentence that types itself (journal), a clock ring with moon and sun (sleep), and a square that traces in, hold, out, hold (box breathing).
3. **Learn:** the Resource Library recording and the real WHO Everyday Wellbeing question.
4. **Consultations:** the real Find a doctor screen tilts into an isometric view and its six parts lift off the glass one at a time, then settle and play the booking recording.
5. **Caregivers:** threads run from the Add a Caregiver screen to each permission; only the two the account shares reach "Someone you trust".
6. **Finale:** every screen orbits in a ring, then folds into one phone held in the same 3D hands, next to the store badges.

Every screen and recording comes from the app itself (test accounts and sample data). Nothing is mocked up, and the copy makes no medical claims beyond the app's own words.

## Stack

- Static HTML, CSS and vanilla JavaScript. No build step to deploy.
- The 3D hands (`js/hands.js`) are drawn with [three.js](https://threejs.org) (MIT), bundled down to the parts used. The source is in `tools/hands/`; rebuild with `npm i --no-save three@0.187.0 esbuild && node tools/hands/build.mjs`. The hands load after the page, lower their resolution on slow devices, draw only on change where there is no GPU, and are skipped with reduced motion.
- [GSAP 3](https://gsap.com) with ScrollTrigger (vendored in `js/vendor`), and [Lenis](https://lenis.darkroom.engineering) smooth scrolling on desktop pointers only.
- CSS 3D phones with real thickness (stacked edge slices and a back face).
- Self-hosted fonts: Instrument Serif and Figtree (SIL Open Font License, see `fonts/`).
- Recordings ship as H.264 MP4 with a VP9 WebM fallback and WebP posters, and play only while on screen.

## Accessibility and fallbacks

- With `prefers-reduced-motion` or without JavaScript, the page becomes a calm stacked layout with the same content and still screens.
- Semantic landmarks, one `h1`, real lists, keyboard-reachable navigation and FAQ, visible focus, and `aria-hidden` on decorative motion.
- No horizontal scrolling at any tested width; the films use sticky positioning, not scroll-jacking.

## Run locally

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Import this repository into Vercel as a new project. Framework preset: **Other**. No build command, output directory is the repository root. `vercel.json` sets security headers (including a strict Content-Security-Policy) and long caching for media, fonts and vendored scripts.

After the first deploy, replace `https://tulasi-app-launch-v2.vercel.app` in `index.html`, `robots.txt` and `sitemap.xml` with the real production URL.

## Store links

The App Store and Google Play URLs are not public yet. Add them to `STORE_LINKS` at the top of `js/main.js`; until then the badges point to the download section.
