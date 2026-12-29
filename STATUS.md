# Status: start here

Last updated: December 28, 2026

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
| Live site | https://under-his-cover.pages.dev |
| Code | https://github.com/BbotAI/under-his-cover (branch `main`) |
| Hosting | Cloudflare Pages, project `under-his-cover`, free plan |
| How to edit things | `README.md` |

**Pushing to GitHub does not update the live site.** Publishing is a separate step, below.

## Done and live

- Welcome, crisis buttons, Take a Breath, menu, floating share and back-to-top buttons
- What Are You Carrying, Affirmations, Armor of God, Salvation, Psalm 91, My Story, Next Step
- Facebook series card: Psalm 91, intro and Part 1 linked
- Backgrounds, dark and light, add to phone, works with no signal

## Waiting on

- [ ] Facebook links for Psalm 91 Parts 2 to 8, as each one is posted (goes in `series.js`)
- [ ] New address `under-his-cover.web.app` (Firebase Hosting, free Spark plan). Keep `pages.dev` working too.
  - Ready and tested locally: `tools/firebase.json`, `tools/stage.mjs`
  - Needs Kaleb: create the Firebase project, then run `npx firebase-tools login`
  - Then: claim the address, replace `under-his-cover.pages.dev` in `index.html`, `robots.txt`, `sitemap.xml`, `README.md`, `tools/test.mjs`, and here, commit, run `node stage.mjs` and `npx firebase-tools deploy --only hosting --project <id>` in `tools/`, and publish to Cloudflare too
- [ ] Google Search Console: Kaleb sends the HTML tag for the new address, add it to `index.html`, publish, then verify and submit `sitemap.xml`

## For Claude: check and publish

Nothing in `tools/` is part of the website. Needs Node, Microsoft Edge, and ffmpeg (icons only).

```
cd tools
npm install
node icons.mjs    # after a visual change: redraws icons and app screenshots
node test.mjs     # must end with ALL PASS
```

Then commit and push, and publish with the Cloudflare connector:

1. `GET /accounts/{account}/pages/projects/under-his-cover/upload-token` for a short-lived upload token.
2. In `tools/`, run `PJ=<token> node up.mjs`. It uploads the files from the last commit and prints a manifest. A new site file must be added to its list.
3. `POST /accounts/{account}/pages/projects/under-his-cover/deployments` as FormData: `manifest`, `branch=main`, `commit_hash`, `commit_message`, `commit_dirty=false`, and `_headers` as a file.
4. Wait until the live files match the commit, then run `node test.mjs https://under-his-cover.pages.dev/`.

Rules: KJV only, checked against `tools/verses.json`. No trackers, ads, cookies, or sound. Free services only. Always opens dark. Never commit a password, token, or private email.
