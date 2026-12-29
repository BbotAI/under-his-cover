# Under His Cover

A quiet page for a hard night: Scripture (KJV), a slow breath, and real help at the top.

**Live:** https://underhiscover.com (the first address, https://under-his-cover.pages.dev, still works)

Plain HTML, CSS, and JavaScript. No build step, trackers, cookies, ads, or sign-ups. The only things saved are the visitor's background and movement choices, on their own device. The page always opens dark.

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

## Publish a change

```
git add index.html
git commit -m "Update My Story"
git push
```

**Right now a push saves to GitHub but does not update the live site**, because Cloudflare is not connected to this repository yet. Until it is, publish by hand: Cloudflare dashboard > Workers & Pages > `under-his-cover` > Create deployment, then upload a folder holding `index.html`, `404.html`, `styles.css`, `script.js`, `series.js`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `sw.js`, `_headers`, and `assets/`.

To make pushes publish by themselves, authorize the Cloudflare Pages GitHub app for this repository, then recreate the Pages project from the repository with the settings below. (Cloudflare can't convert an uploaded project to a connected one.)

## Send someone straight to one topic

Add the topic to the end of the link and it opens by itself:

`#fear` `#anxiety` `#grief` `#money` `#addiction` `#loneliness` `#failure`

Example: https://underhiscover.com/#grief

"Send this to someone" inside each topic does this for you.

## Files

| File | What it is |
| --- | --- |
| `index.html` | All the words, plus the link preview tags |
| `styles.css` | Colors, type, and layout. Colors are at the top |
| `script.js` | Panels, breathing guide, backgrounds, sharing, add to phone |
| `series.js` | The list of Facebook series posts |
| `manifest.webmanifest`, `sw.js` | Make the page work as a home screen app, even with no signal |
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

If the site ever moves to another address, replace `underhiscover.com` in `index.html`, `robots.txt`, `sitemap.xml`, and this file.
