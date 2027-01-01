# Status: start here

Last updated: December 30, 2026

If the computer lost power or the terminal closed, nothing published is lost. The live site runs on Cloudflare, and the code is saved on GitHub.

## Pick up where we left off

Open a new terminal and paste:

```
cd "$HOME\OneDrive\Documents\under-his-cover"
claude --continue
```

That reopens the last conversation. If it can't, type `claude` in the same folder and say:

> Read STATUS.md and pick up where we left off.

On a new computer, get the code first:

```
git clone https://github.com/BbotAI/under-his-cover.git
```

## Where things are

| What | Where |
| --- | --- |
| Live site | https://underhiscover.com |
| Old address, still works | https://under-his-cover.pages.dev |
| Domain | `underhiscover.com`, registered at Cloudflare through December 2030, auto-renew on. `www` forwards to it |
| Code | https://github.com/BbotAI/under-his-cover (branch `main`) |
| Hosting | Cloudflare Pages, project `under-his-cover`, free plan |
| How to edit things | `README.md` |

**Pushing to GitHub does not update the live site.** Publishing is a separate step, below.

## Done and live

- Home page with every card, crisis buttons, Take a Breath, menu, floating share and back-to-top buttons
- The home page opens with five cards: Welcome, Let a Song Show You Around, You’re Not Here by Accident, Take a Breath Before You Begin, Reach Back for the Next One
- Good Morning card and page: 90 messages with verses and prayers. A new one shows at 4 AM Eastern, the same moment for everybody (`TURNS` in `script.js`), then they start over after 90. No server
- Under the Good Morning title: today’s date and the time, always Central (`America/Chicago` in `script.js`), wherever the visitor is
- A glowing coffee cup in the top bar of every page opens the Good Morning page. The glow pulses only when Movement is on
- Music page (`/music`): ten songs, no more for now (how to add one is in `README.md`), in Kaleb’s order: hurting, resting, strong, helping the next one (`tools/songs.mjs`). The music note in the top bar opens it. Nothing plays until somebody taps. On other pages a small bar at the bottom pauses the song or puts it away; iPhones may ask for a tap on each new page
- A 91 button in the top bar opens The Whole Psalm card, where the whole psalm can be played out loud. On screens 352 pixels wide or less the button is hidden; Psalm 91 is still in the menu
- Post to Facebook on every page: copies a message written for that page (`tools/posts.mjs`), then opens Facebook to paste it. Facebook doesn't allow filling it in
- “Let a Song Show You Around,” the second card on the home page: the app’s own song (the 3:42 version, “There Is Room for You,” January 1, 2027) plays, and 20 links light up in time with the words, again each time the chorus comes around (`data-at` seconds in `index.html`)
- “Reach Back for the Next One,” the last welcome card, plus My Story and What This Site Is, in Kaleb’s own words (December 30)
- Each page has its own friendly words for shared links (`tools/previews.mjs`)
- 21 full pages: Take a Breath, Good Morning, seven topics, Affirmations (See It, Believe It, Build It), Armor of God, Salvation, Psalm 91, The Series, Follow the Light, Verse Games, Steps to the Gate, Falling Words, Music, My Story, Next Step
- Verse Games, five kinds, ten questions a round, no clock: Know the Verse and Missing Word (90 verses from the site, two questions each, so 180 apiece), Psalm 91 (all 16 verses), Armor of God (Ephesians 6 and other verses about the battle), and The Whole Bible (543 hand-picked verses from all 66 books). Every question comes around once before any repeat. Answers wait 0.4 seconds after a question appears, so a double tap can't answer by accident (`PAUSE` in `games.js`)
- Steps to the Gate: twelve steps, easy, medium, hard. A miss never drops anybody back. Bells and “Amazing Grace” are made by the browser, never over a song, and can be turned off. The page says plainly that nobody earns the real gate
- Falling Words: the one with a clock. Ten levels, three misses, pause button. With Movement off the words hold still and a countdown shows
- Follow the Light: Easy, Medium, Hard, with best times. Best scores stay on the visitor’s phone, by Kaleb’s choice: no scoreboard, no names. Score links carry the time to beat
- Each page has its own title, description, search markup, share picture, and the setting that lets Google Discover show a large picture
- No posted dates on any page (the Good Morning card shows only today’s date) or in the search markup. No “By Kaleb” lines either, by his choice: the site is about the visitor and God. His name stays on My Story, the small card near the bottom of each page, and the Facebook buttons
- Works with no signal, opens dark, can be added to a phone's home screen
- Google Search Console: verified, sitemap submitted

## Waiting on

- [ ] Facebook links for Psalm 91 Parts 3 to 8, as each one is posted (goes in `series.js`)
- [ ] Kaleb: request indexing for the new pages in Search Console, a few a day
- [ ] Kaleb: download the Commercial License PDF from SongGenerator.io (yearly plan) and keep it. Their license page, read December 30, 2026, gives paid subscribers ownership and the right to share the songs
- [ ] Kaleb: send “Clean Mind, Strong Mind.” It goes right after There Is Room. No hurry. The picture “The Secret Place” isn't used yet either
- [ ] Kaleb: read the new pages and change anything that doesn't sound right

## Ideas for later

- Check Search Console's Performance page in a few weeks and build the next page from what people search for
- A second series page when the next Facebook series starts

## For Claude: check and publish

Nothing in `tools/` is part of the website. Needs Node, Microsoft Edge, and ffmpeg (icons only).

```
cd tools
npm install
node icons.mjs    # after a visual change: redraws icons and app screenshots
node build.mjs    # rebuilds the 21 pages, daily.js, verses.js and bible.js
node test.mjs     # must end with ALL PASS
node test-pages.mjs   # must end with ALL PASS
```

Then commit and push, and publish with the Cloudflare connector:

1. `GET /accounts/{account}/pages/projects/under-his-cover/upload-token` for a short-lived upload token.
2. In `tools/`, run `PJ=<token> node up.mjs`. It uploads the files from the last commit and prints a manifest. It takes every page and everything in `assets/`, and leaves out `tools/`.
3. `POST /accounts/{account}/pages/projects/under-his-cover/deployments` as FormData: `manifest`, `branch=main`, `commit_hash`, `commit_message`, `commit_dirty=false`, and `_headers` as a file.
4. Wait until the live files match the commit, then run both tests again with `https://underhiscover.com/` at the end.

Rules: KJV only, checked against `tools/verses.json`. No trackers, ads, or cookies. No sound until somebody taps play or starts Steps to the Gate. Free services only. Always opens dark. Kaleb’s first name only on the site. Never commit a password, token, or private email.
