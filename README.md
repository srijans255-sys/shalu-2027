# For Shalu 🎀 — Happy New Year 2027

A little interactive love-letter website made for Shalu, with all her photos, the user's exact New Year message, soft instrumental music, and little moments to play with.

## How to open

- **Online (share this link):** https://srijans255-sys.github.io/shalu-2027/
- **Offline on this PC:** double-click `index.html` (works in Chrome / Brave). The album art and music play from local files; everything runs without a server.

## What's inside (11 stages, tap Next or the dots)

1. **The Envelope** — tap the wax seal (S) to open the letter, confetti + music start.
2. **A little question** — "Kya tum ready ho 2027 ki pehli parchi padhne ke liye?"
3. **My 2026** — 12 month chips; tap **Dec** and it bursts gold: *You arrived.* + days counter since 1 Dec 2026.
4. **The Letter** — your message, word for word, revealed paragraph by paragraph on cream paper.
5. **Reasons I Love You** — 6 flip cards.
6. **Shalu 🎀** — polaroid carousel with all 7 photos + your Snapchat video. Swipe or arrows; tap a photo to enlarge.
7. **Our Timeline** — "Us, so far" (online, late-night talks, Dec 2026, 1 Jan 2027, first meet).
8. **Play Zone** — 3 mini things: Scratch card 🪙, Fortune wheel 🎡 (2027 predictions), Catch-the-Hearts 💘 (catch 10 in 20s).
9. **Promise Wall** — 6 promise notes to tap and seal.
10. **2027 Bucket List** — 8 wishes to tick / promise.
11. **Last Wish** — press & hold the heart until the ring fills → fireworks + final declaration.

## How to edit anything

Everything editable lives in **`js/config.js`** (one `window.SITE_CONFIG = {...}` object). No build step.

- **Letter text:** `letter.paragraphs` (array of strings; first = script-style heading, last = styled sign-off).
- **Captions / photo order:** `photos.slides` (each entry: `src`, `caption`, optional `poster` + `video: true`).
- **Reasons, timeline, promises, bucket list, wheel predictions, scratch messages, final lines:** all in the same file.
- **Photos:** replace files in `assets/photos/` keeping the same names (or change `src` in config).
- **Music:** replace `assets/music/music.mp3` with any soft instrumental (loops automatically; plays after the seal is tapped).
- **Days-since-December counter:** `startedDecember` (currently `2026-12-01`).

## Point & Quote mode (for reporting corrections)

Open the site with **`?point=1`** appended, e.g. `https://srijans255-sys.github.io/shalu-2027/?point=1`.

- In this mode clicking/tapping anything on a stage (or the cover) does **not** trigger it — instead it highlights it and shows a pointer code like `S4 · Letter · para 3 of 12`, `S6 · Photos · caption of photo 2`, `S9 · Promise Wall · promise note 2 of 6`, `COVER · her name "Shalu"`.
- Type the problem in the box → **Copy pointer + problem** → paste in chat. Example output:

  ```
  ▸ POINTER: S4 · Letter · para 3 of 12
    QUOTE: "I genuinely want to thank you..."
    PROBLEM: change "..." to "..."
  ```

- Top bar: `◀ ▶` move through stages (works while point mode intercepts clicks), `Open` opens the envelope, `Turn off` temporarily restores normal clicking; `✕` clears the panel.
- Normal visitors (no `?point=1`) never see the bar and the site behaves exactly as before — `js/point.js` returns immediately.

Stage codes: S1 Greet · S2 Sawaal · S3 My 2026 · S4 Letter · S5 Reasons · S6 Photos · S7 Us so far · S8 Play Zone · S9 Promise Wall · S10 Bucket List · S11 Final · plus COVER.

## Notes

- Fonts (Caveat, Playfair Display, Poppins — all SIL Open Font License) are self-hosted in `assets/fonts/`, so the site works offline and needs no Google Fonts request.
- Music is an original track generated for this site (warm pad + soft piano arpeggio, 72 bpm, 53 s seamless loop) — no copyrighted song.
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
assets/photos/     p1..p7.jpg + video_poster.jpg
assets/video/      her.mp4
assets/music/      music.mp3
assets/fonts/      7 .woff2 files
robots.txt / .nojekyll
```
