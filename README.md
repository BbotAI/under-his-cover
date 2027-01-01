# Under His Cover

A quiet page for a hard night: Scripture (KJV), a slow breath, and real help at the top.

**Live:** https://underhiscover.com (the first address, https://under-his-cover.pages.dev, still works)

Plain HTML, CSS, and JavaScript. No build step, trackers, cookies, ads, or sign-ups. The only things saved are the visitor's background and movement choices, on their own device, along with best game scores and, until the tab closes, the song they were playing. The page always opens dark.

## Edit "My Story"

1. Open `index.html` and search for `EDIT: Replace with your personal story`.
2. Change the words between each `<p>` and `</p>`. Leave the tags alone.
3. Double-click `index.html` to check it in your browser.

## Your photo and Facebook button

The photo is `assets/kaleb.jpg` (square). Replace it with another square photo of the same name to change it everywhere. The Facebook address appears in `index.html`; use find and replace on `facebook.com/kaleb.diehl.5` to change every button at once.

## Add a Facebook series post

Open `series.js` and paste the link between the quotes for that part (on Facebook: Share > Copy link):

```
{ title: 'The Snare', link: 'https://www.facebook.com/share/...' }
```

Parts without a link show as "Coming." For a new series, copy a whole `{ ... }` block to the top of the list; the first one is shown as the current series and older ones stay under "All series."

## Songs

The Music page (`/music`) is made from the list in `tools/songs.mjs`. To add a song, put the MP3 in `assets/songs/` and a wide picture (1120 by 630) with the same name in `assets/covers/`, copy a block in that list, and run `node build.mjs` in `tools/`. The name of the file and the `id` in the list have to match.

The reading of Psalm 91 is `assets/songs/psalm-91.mp3`. Its player sits at the top of The Whole Psalm card (`listen` in `tools/build.mjs`), and the 91 button in the top bar goes straight to it.

**Post to Facebook** copies a message first, because Facebook doesn't let a website fill in somebody's post. The messages are in `tools/posts.mjs`.

The app song's card lights up its links as the song plays. `data-at` on each link is the second it lights up, or several with spaces between when the line is sung again. Its file name is different from its `id`, so it is set in two places: `file` in `tools/songs.mjs` and `FILES` in `songs.js`. If the song changes again, give the file a new name in both, and time the links again.

## Publish a change

```
git add index.html
git commit -m "Update My Story"
git push
```

**A push saves to GitHub but does not update the live site.** `STATUS.md` has the publishing steps.

## The pages

`index.html` is the home page. These 21 pages are made from it:

`/take-a-breath` `/good-morning` `/fear` `/anxiety` `/grief` `/money` `/addiction` `/loneliness` `/failure` `/affirmations` `/armor-of-god` `/salvation` `/psalm-91` `/series` `/follow-the-light` `/verse-games` `/steps-to-the-gate` `/falling-words` `/music` `/my-story` `/next-step`

Don't edit those `.html` files by hand, because the next build replaces them. Instead:

| To change | Edit |
| --- | --- |
| Cards, menu, My Story, top bar, footer | `index.html` |
| Extra words on the seven topic pages | `tools/topics.mjs` |
| Extra words on the other pages | `tools/sections.mjs` |
| The 90 Good Morning messages and prayers | `tools/daily.mjs` |
| The 90 verses in Know the Verse and Missing Word | `tools/games.mjs` |
| The Psalm 91 and Armor of God questions | `tools/psalm-armor.mjs` |
| The verses in The Whole Bible, from all 66 books | `tools/bible.mjs` |
| The songs and their order | `tools/songs.mjs` (steps below) |
| The words under the picture when a page is shared | `tools/previews.mjs` |
| The last-changed date in `sitemap.xml` (no dates show on the pages) | `UPDATED` in `tools/build.mjs` |

Then, in `tools/`:

```
node build.mjs        # writes the pages and sitemap.xml
node pictures.mjs     # only if a page title changed: redraws the share pictures
node test.mjs         # checks the home page
node test-pages.mjs   # checks every page
```

Scripture is named by reference and filled in from `tools/verses.json`, which holds each verse from two KJV sources. To use a new verse, add it there first.

Old links such as `/#grief` still open that card on the home page.

## Adding a song

1. Make the MP3, named with small letters and dashes. This also strips anything hidden in the file:
   `ffmpeg -i "song.mp3" -map 0:a -b:a 128k -map_metadata -1 assets/songs/a-new-song.mp3`
2. Make the picture, 1120 by 630, with the same name:
   `ffmpeg -i "picture.png" -vf "scale=1120:630:force_original_aspect_ratio=increase,crop=1120:630" -q:v 4 assets/covers/a-new-song.jpg`
3. In `tools/songs.mjs`, copy a `{ ... }` block to its place in the order: hurting, resting, strong, helping the next one. Change the name, length, words, and verse. The verse has to be in `tools/verses.json`.
4. In `tools/test.mjs`, update the number of songs, the order, and the lengths.
5. Run `node build.mjs` and both tests, then publish.

Songs and pictures are kept on people's phones for a week, so if you change one, give the file a new name.

## Files

| File | What it is |
| --- | --- |
| `index.html` | All the words, plus the link preview tags |
| `styles.css` | Colors, type, and layout. Colors are at the top |
| `script.js` | Panels, breathing guide, backgrounds, sharing, add to phone |
| `series.js` | The list of Facebook series posts |
| `daily.js` | The Good Morning messages. Made by the build, so edit `tools/daily.mjs` instead |
| `songs.js` | The songs: play, pause, keep the place from page to page, light up the app song's links |
| `games.js` | Follow the Light, Verse Games, Steps to the Gate, and Falling Words. Best scores, the bells choice, and which questions have come around are kept in the browser only |
| `verses.js`, `bible.js` | The questions for the games. Made by the build, so edit the lists in `tools/` instead |
| `manifest.webmanifest`, `sw.js` | Make the page work as a home screen app, even with no signal |
| `favicon.ico` | The small icon for browser tabs and search results |
| `404.html` | Shown for a mistyped link |
| `robots.txt`, `sitemap.xml` | Tell search engines what to read |
| `_headers` | Security headers for Cloudflare Pages |
| `STATUS.md` | Where the project stands, and how to pick it back up |
| `tools/` | Checks and publishing scripts. Not part of the site |
| `assets/` | Share image, icons, and the Newsreader font (SIL Open Font License) |

## Cloudflare Pages settings

- Production branch: `main`
- Framework preset: None
- Build command: leave empty
- Build output directory: `/`

If the site ever moves to another address, replace `underhiscover.com` in `index.html`, `robots.txt`, `tools/build.mjs`, the two test files, and this file, then build again.
