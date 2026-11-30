# Our Little Love Story 💙

A dreamy, blue, interactive birthday surprise built with **plain HTML, CSS and vanilla JavaScript** — no frameworks, no build step, no server required.

It is a small eight-chapter story:

1. **Who fell in love first?** — a playful two-button game with a crying cat.
2. **What day is it?** — a riddle that ends on today's date.
3. **How well do you know us?** — an editable seven-question quiz.
4. **The cake** — blow out five candles, make a wish, reveal the note.
5. **The flower** — three layered blue flowers that bloom in a midnight garden.
6. **The video** — a custom portrait-video player with seek, replay and sound.
7. **15 little memories** — a polaroid scrapbook with a lightbox and swipe support.
8. **The last surprise** — a typewriter letter, fireworks and an "I love you" reveal.

Everything runs locally. There are no accounts, databases, trackers, or external requests.

---

## Quick start

**Easiest:** double-click `index.html`. It works directly from your computer in Chrome, Edge, Firefox or Safari.

**Recommended for editing:** run a tiny local web server so refreshes behave predictably:

```bash
# Node.js (recommended: supports video seeking)
npx serve .

# or Python
python -m http.server 8080
```

Then open the printed local address (for example `http://localhost:8080`).

> A local server is optional. The site is written to work over `file://` as well — no ES modules, no fetch calls.

---

## Make it yours

The site ships with **placeholder media** so nothing is broken on first open. Replace these files and the experience becomes personal.

### 1. The 15 photos

Replace these files, keeping the names:

```text
assets/images/photo-01.jpg
assets/images/photo-02.jpg
...
assets/images/photo-15.jpg
```

- Any JPG works; square or portrait crops look best in the polaroids.
- To use different names or formats, edit the `PHOTOS` array at the top of `js/gallery.js`.
- The messages shown under each polaroid are in that same array.
- Photos appear in numeric order (`photo-01` first). Reorder the files or the `PHOTOS` array to change the sequence.

> The current images are your own 15 photos, resized for the web with location/EXIF metadata removed. If you swap them again, bump `PHOTO_VERSION` in `js/gallery.js` so returning visitors get the new files instead of cached copies.

### 2. The portrait video

Replace:

```text
assets/videos/birthday-portrait.mp4
```

- Best results: a vertical **9:16** MP4 (H.264 video + AAC audio).
- Export with a keyframe every 1–2 seconds and `+faststart`; this keeps seeking reliable in browsers.
- The included video is the birthday portrait, encoded for broad browser support. `assets/images/video-poster.jpg` is a still frame taken from it — replace both together if you swap the video.

### 3. The music and click sound

Replace, or keep the generated local tracks:

```text
assets/audio/birthday-music.mp3   (loops in the background)
assets/audio/click-sound.mp3      (soft UI click)
```

Keep the same filenames to avoid changing any code.

### 4. The crying cat GIF

```text
assets/gifs/crying-cat.gif
```

The included GIF is a placeholder. Replace it with your own GIF or image if you prefer. If you publish the site publicly, make sure you have the right to use the GIF you choose.

### 5. The quiz

Open `js/quiz.js`. At the top you will find a clearly marked, editable array:

```js
const QUIZ_QUESTIONS = [
  {
    question: "Where did our story begin?",
    options: ["Option one", "Option two", "Option three", "Option four"],
    answer: 0, // zero-based index of the correct option
    explanation: "A sweet line shown after answering.",
  },
  // add or remove questions freely
];
```

- `answer: 0` means the first option.
- Keep at least two options per question.
- Add or remove questions and the progress counter updates automatically.

### 6. The gallery messages

Open `js/gallery.js` and edit the `PHOTOS` array:

```js
{ file: "photo-01.jpg", message: "My favorite smile will always be yours." },
```

### 7. The final letter

Open `js/final.js`. Edit the `FINAL_LETTER` array. Each string becomes a paragraph in the typewriter letter.

### 8. The calendar date

Chapter 2 builds its calendar from the viewer's real current month and highlights today, so it is always correct when she opens it on her birthday. If you ever want a fixed date instead, edit `initCalendar()` near the bottom of `js/main.js`.

You can also edit the short lines and names in:

- `js/story.js` — chapter 1 reactions and chapter 2 riddle lines
- `js/cake.js` — candle button labels and birthday note
- `js/flower.js` — flower copy and bloom message
- `js/final.js` — "I love you" reveal and replay text

### 9. Colors and fonts

- Main theme tokens live at the top of `css/style.css` (`:root`).
- Fonts are bundled locally in `assets/fonts/` and declared in `css/fonts.css`.
- To swap fonts, edit `css/fonts.css` and the `--serif`, `--sans`, `--script` variables in `css/style.css`.

---

## Project structure

```text
bday/
├─ index.html
├─ README.md
├─ css/
│  ├─ fonts.css          local @font-face declarations
│  └─ style.css          full design system, all chapters, responsive rules
├─ js/
│  ├─ main.js            loader, audio, effects, ambient sky, calendar, toast
│  ├─ navigation.js      page switching, progress dots, deep links, resume
│  ├─ story.js           chapters 1 & 2
│  ├─ quiz.js            editable quiz questions and logic
│  ├─ cake.js            candles, smoke, confetti and wish note
│  ├─ flower.js          layered CSS flower garden
│  ├─ video.js           custom video player controls
│  ├─ gallery.js         editable 15-photo gallery + lightbox
│  └─ final.js           typewriter letter, fireworks, replay
└─ assets/
   ├─ audio/             birthday-music.mp3, click-sound.mp3
   ├─ fonts/             woff2 files + OFL licenses
   ├─ gifs/              crying-cat.gif
   ├─ images/            photo-01…15.jpg, video-poster.jpg
   └─ videos/            birthday-portrait.mp4
```

---

## Nice details built in

- Opening loader with a progress heart.
- Chapter progress dots that unlock as she advances.
- Session resume: refreshing returns to the current chapter.
- Persistent music mute preference.
- Floating hearts and stars, cursor sparkles, confetti, fireworks.
- Touch-friendly buttons, swipe-to-change gallery photos, keyboard support in the lightbox.
- Responsive layouts tested down to 320 px wide.
- Reduced-motion support: animations are minimised if the operating system asks for it.
- Accessible labels, live regions and a focus trap in the gallery lightbox.

---

## Resetting the story

- Use **Replay from the beginning** on the final page.
- Or open the browser console and run:

```js
sessionStorage.clear();
location.reload();
```

The music mute preference is stored separately in `localStorage`. To reset it:

```js
localStorage.removeItem("bday-muted");
```

---

## Publishing

Because there is no build step, you can drag the whole folder into any static host:

- **GitHub Pages** — in the repository, open **Settings → Pages**, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then save. The site goes live at `https://<your-username>.github.io/<repository>/`.
- **Netlify Drop** — drag the folder onto <https://app.netlify.com/drop>.
- **Vercel / Cloudflare Pages** — choose a static project and upload the folder.
- **Any web host** — upload the files as-is.

Before publishing, double-check that you have permission to use every image, GIF, song and font you include.

---

## Troubleshooting

**Music does not start automatically.**
Browsers block autoplay until the first tap or click. The site starts the music on the first interaction (or use the music button in the top-right). This is normal and intentional.

**The video will not seek when using Python's `http.server`.**
Python's basic server does not support HTTP range requests. Playback still works. Use `npx serve`, VS Code Live Server, or open the site over `file://` for full seeking.

**I refreshed and it did not go back to the start.**
That is the resume feature. Use the replay button or `sessionStorage.clear()` as described above.

**A photo or video is missing.**
Check the exact filename and folder. The gallery and player show a friendly fallback instead of breaking, but the media will not appear until the file exists.

**Fonts look different.**
The three font families are bundled locally. If you remove `css/fonts.css` or the files in `assets/fonts/`, the browser falls back to system fonts.

---

## Credits

- Flower concept inspired by the layered CSS flower in [septiandwica/kado](https://github.com/septiandwica/kado), rebuilt from scratch in a blue palette.
- Fonts: **Great Vibes**, **Playfair Display** and **Quicksand** from Google Fonts, licensed under the SIL Open Font License. License texts are included in `assets/fonts/`.
- The background music and click sound were generated locally for this project. The gallery photos and birthday portrait video were supplied separately; photos were re-encoded and stripped of metadata for the web.
- The crying-cat GIF is a placeholder; verify licensing before public use.

Made with all my heart, for all of yours. 💙
