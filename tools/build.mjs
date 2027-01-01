// Writes the pages (grief.html, salvation.html, ...) and sitemap.xml.
// index.html is the source for everything shared: top bar, menu, cards, dialogs, footer.
// Words live in topics.mjs and sections.mjs. Run: node build.mjs
import fs from 'fs';
import { topics } from './topics.mjs';
import { sections } from './sections.mjs';
import { previews } from './previews.mjs';
import { posts } from './posts.mjs';
import { daily } from './daily.mjs';
import { games } from './games.mjs';
import { psalm, armor } from './psalm-armor.mjs';
import { bible, nearBooks } from './bible.mjs';

const SITE = 'https://underhiscover.com';
const UPDATED = '2027-01-01'; // only the sitemap uses this. No dates show on the pages or in search
const home = fs.readFileSync('../index.html', 'utf8').replace(/\r\n/g, '\n');
const verses = JSON.parse(fs.readFileSync('verses.json', 'utf8'));

const must = (value, what) => { if (!value) throw new Error('Not found: ' + what); return value; };
const cut = (pattern, what) => must(home.match(pattern), what)[0];
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- Scripture ---------- */
const scripture = (ref) => must(verses[ref], ref).c.join(' ')
  .replace(/LORD’S/g, '<span class="lord">Lord</span>’s').replace(/LORD/g, '<span class="lord">Lord</span>').replace(/'/g, '’');
const figure = (ref) => `<figure class="verse">
        <blockquote><p>${scripture(ref)}</p></blockquote>
        <figcaption>${ref.replace('-', '–')} <abbr title="King James Version">KJV</abbr></figcaption>
      </figure>`;
const v = (ref, note) => figure(ref) + (note ? `\n      <p class="gloss">${note}</p>` : '');
// A longer passage, with verse numbers like the Psalm 91 card.
const passage = (ref) => {
  const first = +ref.match(/:(\d+)/)[1];
  const lines = must(verses[ref], ref).c.map((text, i) => `<span class="v"><sup>${first + i}</sup>${text.replace(/'/g, '’')}</span>`);
  return `<div class="psalm passage" data-ref="${ref}"><p>${lines.join('\n        ')}</p>
        <p class="cite">${ref.replace('-', '–')} <abbr title="King James Version">KJV</abbr></p></div>`;
};
const list = (items) => `<ul class="lines">${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
const hold = (title, items) => `<div class="say hold"><h3>${title}</h3>${list(items)}</div>`;
const pray = (title, text) => `<div class="say pray"><h3>${title}</h3><p class="prayer">${text}</p></div>`;
const steps = (items) => `<ol class="todo">${items.map(([name, text]) => `<li><b>${name}</b> ${text}</li>`).join('')}</ol>`;
const breathe = '<p class="js-only"><button type="button" class="breathe-btn" data-breathe>Take a Breath</button></p>';

/* ---------- Pieces shared with the home page ---------- */
const topBar = cut(/<header class="crisis">[\s\S]*?<\/details>\n<\/header>/, 'top bar').replace(' aria-current="page"', '');
const kaleb = cut(/<div class="me">[\s\S]*?\n  <\/div>/, 'Kaleb’s card');
const after = cut(/<footer>[\s\S]*<\/html>/, 'footer and dialogs');
const icons = cut(/<link rel="icon"[\s\S]*?<script src="songs\.js"><\/script>/, 'icons and scripts');
const card = (id) => cut(new RegExp(`<section id="${id}">[\\s\\S]*?\\n  </section>`), id)
  .replace(/\n *<(p|a) class="more[^>]*>.*<\/\1>/g, ''); // a page doesn't link to itself

const all = [...topics, ...sections({ v, passage, hold, pray, steps, breathe })];
const bySlug = Object.fromEntries(all.map((page) => [page.slug, page]));

/* ---------- Topic pages ---------- */
function topicBody(page) {
  const panel = cut(new RegExp(`<details class="panel" name="carry" id="${page.slug}">[\\s\\S]*?\\n      </details>`), page.slug);
  const firsts = panel.match(/<figure class="verse">[\s\S]*?<\/figure>/g);
  const say = must(panel.match(/say hold">\s*<h4>.*<\/h4>\s*<p>(.*)<\/p>/), 'hold')[1];
  const prayer = must(panel.match(/<p class="prayer">(.*)<\/p>/), 'prayer')[1];
  const first = firsts.map((html) => {
    const ref = plain(html.match(/<figcaption>(.*?) <abbr/)[1]);
    const [title, note] = must(page.notes[ref], page.slug + ' ' + ref);
    return `<h3>${title}</h3>\n      ${html}\n      <p class="gloss">${note}</p>`;
  });
  const more = page.more.map(([ref, title, note]) => `<h3>${title}</h3>\n      ${v(ref.replace('–', '-'), note)}`);
  return `
    <section id="scripture">
      <h2>Scripture to Read Slowly</h2>
      ${[...first, ...more].join('\n      ')}
    </section>
    <section id="hold">
      <h2>Hold On to This</h2>
      <p class="intro">Read these out loud if you can. A whisper counts.</p>
      <div class="say hold"><p class="affirmation">${say}</p></div>
      <div class="say hold">${list(page.hold)}</div>
    </section>
    <section id="pray">
      <h2>A Short Prayer</h2>
      <div class="say pray"><p class="prayer">${prayer}</p></div>
      ${page.prayers.map(([title, text]) => pray(title, text)).join('\n      ')}
    </section>
    <section id="tonight">
      <h2>What Can Help Tonight</h2>
      ${steps(page.tonight)}
      ${breathe}
      <p class="help-line">${page.help}</p>
    </section>
    <section id="questions">
      <h2>Questions People Ask</h2>
      ${page.qa.map(([q, a]) => `<h3>${q}</h3>\n      <p>${a}</p>`).join('\n      ')}
    </section>`;
}

const chips = (page) => {
  const links = page.notes
    ? [['scripture', 'Scripture'], ['hold', 'Hold on to this'], ['pray', 'Prayer'], ['tonight', 'Help tonight'], ['questions', 'Questions']]
    : page.body.filter((part) => part.id).map((part) => [part.id, part.h2]);
  return `<nav class="chips" aria-label="On this page">${links.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}</nav>`;
};
const byline = '<p class="byline">By <a href="/my-story">Kaleb</a></p>';
// Facebook won't let a website fill in somebody's post, so this copies the words first and they paste them in.
const post = (slug) => {
  const [say, ref] = must(posts[slug], slug + ' post');
  const words = say + (ref ? `\n\n“${must(verses[ref], ref).c.join(' ').replace(/’S/g, '’s').replace(/'/g, '’')}”\n${ref.replace('-', '–')} KJV` : '');
  return `<a class="fb-btn" data-post="${escape(words)}" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${SITE}/${slug}`)}" target="_blank" rel="noopener">Post to Facebook</a>`;
};
const pasteNote = '<p class="note js-only">Post to Facebook copies a message first. When Facebook opens, press and hold in the post and tap Paste.</p>';
// The reading of the whole psalm, at the top of its card. songs.js plays it.
const listen = `<h2>The Whole Psalm</h2>
      <div class="listen" data-player="psalm-91">
        <p>Read along, or close your eyes and listen. It takes about two minutes.</p>
        <div class="share-row js-only">
          <button type="button" class="solid-btn song-play" data-song="psalm-91" data-name="Psalm 91" data-play="Play the psalm" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M7 4.500v15l12.500-7.500z"/><path class="i-pause" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg><span data-word>Play the psalm</span></button>
          ${post('psalm-91')}
          <button type="button" class="line-btn" data-share="/psalm-91#psalm" data-text="Here’s Psalm 91. Press play and let it be read to you.">Send to someone</button>
        </div>
        <div class="song-bar js-only" data-seek="psalm-91" hidden><input type="range" min="0" max="100" value="0" aria-label="Place in the psalm"><span></span></div>
        <noscript><p><a href="assets/songs/psalm-91.mp3">Listen to Psalm 91</a></p></noscript>
        ${pasteNote}
      </div>`;
const send = '<button type="button" class="line-btn" data-share="">Send this to someone</button>';

function top(page) {
  if (page.card) {
    let html = card(page.card);
    html = html.replace('important card here', 'important page here');
    html = html.replace(/<h2>.*<\/h2>/, `<h1>${page.h1}</h1>`);
    if (page.open) { // the new sections come first here, so point to them at the top
      return html.replace('<details class="group"', '<details open class="group"').replace(/(<p class="intro">.*<\/p>)/, `$1\n    ${chips(page)}\n    ${byline}`);
    }
    // The jump links go under the opening line, so the card itself stays the same.
    return html.replace(/\n  <\/section>$/, `\n    ${chips(page)}\n    ${byline}\n  </section>`);
  }
  if (page.game) { // the game goes right under the title, so it's on the first screen
    return `<section class="page-top">
      <h1>${page.h1}</h1>
      <p class="intro">${page.intro}</p>
      ${page.game}
      <noscript><p>This game needs JavaScript. The rest of the page works without it.</p></noscript>
      ${byline}
    </section>`;
  }
  return `<section class="page-top">
      <h1>${page.h1}</h1>
      ${page.intro.map((text) => `<p>${text}</p>`).join('\n      ')}
      ${byline}
      ${chips(page)}
      <div class="share-row js-only"><button type="button" class="breathe-btn" data-breathe>Take a Breath</button>${send}</div>
    </section>${page.psalm ? `
    <section id="psalm">
    ${cut(/<div class="psalm">[\s\S]*?\n    <\/div>/, 'Psalm 91').replace('<h3>Psalm 91</h3>', listen)}
    </section>` : ''}`;
}

/* ---------- Facts for search engines ---------- */
function schema(page, url, image) {
  const kalebRef = { '@id': `${SITE}/#kaleb` };
  const picture = { '@type': 'ImageObject', url: image, width: 1200, height: 630 };
  const common = { url, name: page.h1, description: page.desc, inLanguage: 'en-US', isPartOf: { '@id': `${SITE}/#website` }, primaryImageOfPage: picture, breadcrumb: { '@id': `${url}#breadcrumb` } };
  const kind = page.kind || 'WebPage';
  const graph = [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Under His Cover', inLanguage: 'en-US', publisher: kalebRef },
    { '@type': 'Person', '@id': `${SITE}/#kaleb`, name: 'Kaleb', url: `${SITE}/my-story`, image: `${SITE}/assets/kaleb.jpg`, sameAs: ['https://www.facebook.com/kaleb.diehl.5'] },
    { '@type': kind, '@id': `${url}#webpage`, ...common, ...(kind === 'ProfilePage' ? { mainEntity: kalebRef } : {}) },
    { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: page.name, item: url }] }
  ];
  if (!page.kind) graph.push({ '@type': 'Article', '@id': `${url}#article`, headline: page.h1, description: page.desc, image: picture, author: kalebRef, publisher: kalebRef, inLanguage: 'en-US', isAccessibleForFree: true, mainEntityOfPage: { '@id': `${url}#webpage` } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1);
}

/* ---------- The page ---------- */
const DAILY = '<script src="daily.js"></script>\n';
const scripts = (page) => (page.slug === 'good-morning' ? icons : icons.replace(DAILY, ''))
  + (page.game ? `\n${page.scripts.map((file) => `<script src="${file}"></script>`).join('\n')}` : '');

function render(page) {
  const url = `${SITE}/${page.slug}`;
  const image = `${SITE}/assets/share/${page.slug}.jpg`;
  const related = page.related.map((slug) => {
    const other = must(bySlug[slug], slug);
    return `<li><a class="hue-${other.hue}" href="/${slug}"><b>${other.name}</b></a></li>`;
  }).join('');
  const body = page.notes ? topicBody(page) : page.body.map((part) => `
    <section id="${part.id}"${part.hue ? ` class="hue-${part.hue}"` : ''}>
      <h2>${part.h2}</h2>${part.html}
    </section>`).join('');
  const main = `${top(page)}${body}`;
  return `<!DOCTYPE html>
<!-- Made by tools/build.mjs. Change the words in tools/topics.mjs or tools/sections.mjs, not here. -->
<html lang="en" data-mode="dark" data-scene="night" data-motion="off">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${page.title}</title>
<meta name="description" content="${escape(page.desc)}">
<meta name="robots" content="max-image-preview:large">
<meta name="author" content="Kaleb">
<meta name="theme-color" content="#1a2740">
<meta name="color-scheme" content="dark light">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="${url}">

<meta property="og:type" content="${page.kind ? 'website' : 'article'}">
<meta property="og:site_name" content="Under His Cover">
<meta property="og:title" content="${escape(page.h1)}">
<meta property="og:description" content="${escape(must(previews[page.slug], page.slug + ' preview'))}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(page.art)}, over a quiet prairie at night with first light on the horizon.">
<meta name="twitter:card" content="summary_large_image">

<script type="application/ld+json">
${schema(page, url, image)}
</script>

${scripts(page)}
</head>
<body>
<canvas id="sky" aria-hidden="true"></canvas>

${topBar.replaceAll(`href="/${page.slug}"`, `href="/${page.slug}" aria-current="page"`)}

<main class="page hue-${page.hue}">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">${page.name}</span></nav>
  <article>
    ${page.begin ? main.replaceAll('data-breathe>', 'data-breathe="begin">') : main}
  </article>

  <aside class="related" aria-label="More pages">
    <h2>Where to next?</h2>
    <ul>${related}<li><a href="/"><b>Home</b></a></li></ul>
    <div class="share-row js-only"><button type="button" class="solid-btn" data-share="">Send this page to someone</button>${page.slug === 'good-morning' ? '' : post(page.slug)}</div>
    ${page.slug === 'good-morning' ? '' : pasteNote}
  </aside>

  ${kaleb}
</main>

${after}
`;
}

// daily.js: the Good Morning messages with their verses filled in, one per line.
fs.writeFileSync('../daily.js', `/* Made by tools/build.mjs from tools/daily.mjs. Change the words there, not here. */
window.DAILY = [
${daily.map(({ ref, word, prayer }) => JSON.stringify({ ref, word, verse: must(verses[ref], ref).c.join(' ').replace(/’S/g, '’s').replace(/'/g, '’'), prayer })).join(',\n')}
];
`);
// verses.js: the questions for the verse games. Every missing word and ending is checked against the verse.
const kjv = (ref) => must(verses[ref] || verses['Psalm 91:1-16'].c[ref.match(/^Psalm 91:(\d+)$/)?.[1] - 1], ref);
const wording = (ref) => { const found = kjv(ref); return (found.c ? found.c.join(' ') : found).replace(/’S/g, '’s').replace(/'/g, '’'); };
const checkWord = (ref, text, word, wrong) => {
  must((text.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length === 1, `${ref}: "${word}" exactly once`);
  must(wrong.length === 3 && new Set(wrong).size === 3 && !wrong.some((item) => new RegExp(`\\b${item}\\b`, 'i').test(text)), `${ref}: three wrong words for "${word}" that aren't in it`);
};
const checkEnd = (ref, text, end) => {
  must(end && text.split(end).length === 2 && text.indexOf(end) > 8, `${ref}: "${end}" once, not at the start`);
  return text.indexOf(end);
};
const site = games.map(({ ref, words, end }) => {
  const text = wording(ref);
  words.forEach(([word, ...wrong]) => checkWord(ref, text, word, wrong));
  return { ref, text, end: checkEnd(ref, text, end), words };
});
const special = (set) => set.map(({ ref, words, end, asks }) => {
  const text = wording(ref);
  words.forEach(([word, ...wrong]) => checkWord(ref, text, word, wrong));
  asks.forEach((ask) => must(ask.length === 5 && new Set(ask).size === 5, `${ref}: a question, an answer, and three wrong answers`));
  return { ref, text, end: checkEnd(ref, text, end), words, asks };
});
const rows = (list) => `[\n${list.map((item) => JSON.stringify(item)).join(',\n')}\n]`;
fs.writeFileSync('../verses.js', `/* Made by tools/build.mjs from tools/games.mjs and tools/psalm-armor.mjs. Change the lists there, not here. */
window.VERSES = ${rows(site)};
window.PSALM = ${rows(special(psalm))};
window.ARMOR = ${rows(special(armor))};
`);
// bible.js: verses from all 66 books. The ending starts at the pause nearest the middle.
must(new Set(bible).size === bible.length, 'each Bible verse once');
fs.writeFileSync('../bible.js', `/* Made by tools/build.mjs from tools/bible.mjs. Change the list there, not here. */
window.BIBLE = ${rows(bible.map((ref) => {
  const text = wording(ref);
  const pauses = [...text.matchAll(/[,;:.?!] /g)].map((found) => found.index + 2).filter((at) => at >= 20 && text.length - at >= 15);
  const end = pauses.sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0] || 0;
  const near = nearBooks(ref);
  return { ref, text, end, ...(near.length ? { near } : {}) };
}))};
`);
for (const page of all) fs.writeFileSync(`../${page.slug}.html`, render(page));
fs.writeFileSync('../sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...all.map((page) => page.slug)].map((slug) => `  <url><loc>${SITE}/${slug}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(all.length + ' pages written');
