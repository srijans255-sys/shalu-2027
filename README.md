# For Shalu 🎀 — Happy New Year 2027

A little interactive love-letter website made for Shalu, with all her photos, the user's exact New Year message, soft instrumental music, and little moments to play with.

## How to open

- **Online (share this link):** https://srijans255-sys.github.io/shalu-2027/
- **Offline on this PC:** double-click `index.html` (works in Chrome / Brave). The album art and music play from local files; everything runs without a server.

## What's inside (9 stages + envelope, tap Next or the dots)

0. **The Envelope** — tap the wax seal (S) to open the letter, confetti + music start.
1. **Greet** — "Happy New Year, Shalu 🎀 meri pasandida aurat".
2. **Do you love me?** — a Yes button + a cheeky **No** button that keeps dodging away and shrinking (classic playful "say no if you can"). Yes = hearts + next.
3. **My 2026** — just the **Dec** chip; tap it and it bursts gold: *You arrived.* + days counter since **10 Dec 2026** (the day we first met).
4. **The Letter** — your message, word for word, revealed paragraph by paragraph on cream paper.
5. **Reasons I Love You 💘** — 6 colorful flip cards with funny front hints, wobbling icons and bright gradient backs (6th card is the "sheeshe me gaalo ko" punchline).
6. **Shalu 🎀** — polaroid carousel with all 7 photos + your Snapchat video. Photo 7 (the black-&-white eyes close-up) has its own **widescreen frame** (`wide: true` in config) so both eyes show naturally without tapping. Swipe or arrows; tap a photo to enlarge.
7. **Play Zone** — 3 mini things: Scratch card 🪙, Fortune wheel 🎡 (2027 predictions), Catch-the-Hearts 💘 (catch 10 in 20s).
8. **Sirf ek promise** — one single promise card: *"Main hamesha tumhare saath rahunga…"* Tap it to seal → wax seal, `Sealed 🫂` stamp, hearts + confetti.
9. **Last Wish** — press & hold the heart until the ring fills → fireworks + final declaration.

## How to edit anything

Everything editable lives in **`js/config.js`** (one `window.SITE_CONFIG = {...}` object). No build step.

- **Letter text:** `letter.paragraphs` (array of strings; first = script-style heading, last = styled sign-off).
- **Captions / photo order:** `photos.slides` (each entry: `src`, `caption`, optional `poster` + `video: true`).
- **Reasons, single promise, wheel predictions, scratch messages, final lines:** all in the same file. (`reasons.items` each take `icon`, `tag`, `hint`, `emoji`, `text`; `promises` is one card with `text`, `sealHint`, `sealedLabel`, `doneNote`.)
- **Photo frame style:** add `wide: true` to a `photos.slides` entry to show that photo in a widescreen "contain" frame instead of the 3:4 polaroid crop.
- **Photos:** replace files in `assets/photos/` keeping the same names (or change `src` in config).
- **Music:** replace `assets/music/music-aarzu.mp3` with any soft instrumental (loops automatically; plays after the seal is tapped).
- **Days-since-December counter:** `startedDecember` (currently `2026-12-10`, the day they first met).
- **Background image (stages 1–9):** `assets/photos/bg.jpg`, shown under a dark gradient from `.bg` in `css/style.css`.

## Point & Quote mode (for reporting corrections)

Open the site with **`?point=1`** appended, e.g. `https://srijans255-sys.github.io/shalu-2027/?point=1`.

- In this mode clicking/tapping anything on a stage (or the cover) does **not** trigger it — instead it highlights it and shows a pointer code like `S4 · Letter · para 3 of 12`, `S6 · Photos · caption of photo 2`, `S8 · Promise · single promise card`, `COVER · her name "Shalu"`.
- Type the problem in the box → **Copy pointer + problem** → paste in chat. Example output:

  ```
  ▸ POINTER: S4 · Letter · para 3 of 12
    QUOTE: "I genuinely want to thank you..."
    PROBLEM: change "..." to "..."
  ```

- Top bar: `◀ ▶` move through stages (works while point mode intercepts clicks), `Open` opens the envelope, `Turn off` temporarily restores normal clicking; `✕` clears the panel.
- Normal visitors (no `?point=1`) never see the bar and the site behaves exactly as before — `js/point.js` returns immediately.

Stage codes: S1 Greet · S2 Sawaal · S3 My 2026 · S4 Letter · S5 Reasons · S6 Photos · S7 Play Zone · S8 Promise · S9 Final · plus COVER.

## Notes

- Fonts (Caveat, Playfair Display, Poppins — all SIL Open Font License) are self-hosted in `assets/fonts/`, so the site works offline and needs no Google Fonts request.
- Music is a locally synthesized instrumental cover of "Aarzu" by Khan, Noor & Madhurxo (B major, 72 bpm, 90 s, circular reverb loop so the boundary is seamless) — no copyrighted recording is included.
- The site is static, has no trackers, no analytics, no cookies.
- `robots.txt` + `<meta name="robots" content="noindex, nofollow">` keep it out of search engines.

## File map

```
index.html
css/fonts.css      self-hosted font faces
css/style.css      all styling/animations
js/config.js       ALL editable content
js/app.js          stage engine, canvas FX, scratch/wheel/catch game, envelope, music
js/point.js        Point & Quote mode (only active with ?point=1 / ?fix=1)
assets/photos/     p1..p7.jpg + video_poster.jpg + bg.jpg (stage background)
assets/video/      her.mp4
assets/music/      music-aarzu.mp3
assets/fonts/      7 .woff2 files
robots.txt / .nojekyll
```
