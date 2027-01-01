/* Follow the Light, Verse Games, Steps to the Gate, and Falling Words. Plain JavaScript, no network.
   Best scores stay on this phone. */
(() => {
  'use strict';

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* fine without it */ } }
  };
  const query = new URLSearchParams(location.search);
  const number = (text, min, max) => (/^\d{1,4}$/.test(text || '') && +text >= min && +text <= max ? +text : null);
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const shuffle = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };
  const make = (tag, className, ...children) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.append(...children);
    return element;
  };
  // The King James prints LORD in small capitals.
  const words = (text) => text.split(/(LORD)/).map((part) => (part === 'LORD' ? make('span', 'lord', 'Lord') : part));

  document.addEventListener('DOMContentLoaded', () => {
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];
    if ($('#light')) followTheLight($, $$);
    if ($('#verses')) verseGames($, $$);
    if ($('#steps')) stepsToTheGate($, $$);
    if ($('#falling')) fallingWords($, $$);
  });

  /* The share button and the floating buttons are set up in script.js. */
  const shareScore = (button, address, text) => {
    button.dataset.share = address;
    button.dataset.text = text;
  };
  const playing = (on) => document.body.classList.toggle('playing', on); // hides the floating buttons

  /* ---------- Follow the Light ---------- */
  function followTheLight($, $$) {
    // No pad ever lights more than twice a second, so it's safe for people sensitive to flashing.
    const LEVELS = {
      easy: { name: 'Easy', rounds: 5, on: 650, off: 250 },
      medium: { name: 'Medium', rounds: 8, on: 450, off: 200 },
      hard: { name: 'Hard', rounds: 12, on: 320, off: 180 }
    };
    const pads = $$('.pad');
    const say = $('#light-say');
    const start = $('#light-start');
    let level = LEVELS[query.get('level')] ? query.get('level') : 'easy';
    const challenge = LEVELS[query.get('level')] ? { level, time: number(query.get('beat'), 1, 3599) } : {};

    let lights = [];
    let round = 0;       // 0 means no game going
    let step = 0;
    let listening = false;
    let banked = 0;      // milliseconds already counted, before the last time they looked away
    let since = 0;
    let ticker = null;
    let turn = 0;        // goes up to call off anything still waiting

    const best = (name) => number(store.get('uhc-light-' + name), 1, 9999);
    const seconds = () => Math.max(1, Math.floor((banked + (since ? performance.now() - since : 0)) / 1000));
    const showTime = () => { $('#light-time').textContent = round ? clock(seconds()) : '0:00'; };
    const showRound = () => { $('#light-round').textContent = `Round ${round || 1} of ${LEVELS[level].rounds}`; };
    const showLevels = () => $$('[data-level]').forEach((button) => {
      const name = button.dataset.level;
      button.setAttribute('aria-pressed', String(name === level));
      button.querySelector('span').textContent = best(name) ? 'Best ' + clock(best(name)) : LEVELS[name].rounds + ' rounds';
    });

    const listen = (on) => {
      listening = on;
      $('.pads').classList.toggle('ready', on);
    };
    const flash = async (pad, ms) => {
      pad.classList.add('lit');
      await wait(ms);
      pad.classList.remove('lit');
    };

    const watch = async (message, pause) => {
      const mine = ++turn;
      listen(false);
      step = 0;
      showRound();
      say.textContent = message;
      $('#light-heard').textContent = '';
      await wait(pause);
      for (const light of lights.slice(0, round)) {
        if (mine !== turn) return;
        await flash(pads[light], LEVELS[level].on);
        await wait(LEVELS[level].off);
      }
      if (mine !== turn) return;
      say.textContent = 'Your turn.';
      // For anybody who can't see the lights
      $('#light-heard').textContent = lights.slice(0, round).map((light) => pads[light].getAttribute('aria-label')).join(', ');
      listen(true);
    };

    const stop = () => {
      turn++;
      clearInterval(ticker);
      listen(false);
      pads.forEach((pad) => pad.classList.remove('lit'));
      round = 0;
      since = 0;
      playing(false);
    };

    const reset = () => {
      stop();
      $('#light-play').hidden = false;
      $('#light-done').hidden = true;
      start.textContent = 'Start';
      showLevels();
      showRound();
      showTime();
      say.textContent = challenge.time && challenge.level === level
        ? `Somebody finished ${LEVELS[level].name} in ${clock(challenge.time)}. Your turn.`
        : 'Press Start, then watch the lights.';
    };

    const begin = () => {
      reset();
      lights = [];
      while (lights.length < LEVELS[level].rounds) {
        const next = Math.floor(Math.random() * pads.length);
        if (next !== lights.at(-1) || next !== lights.at(-2)) lights.push(next); // never three in a row
      }
      round = 1;
      banked = 0;
      since = performance.now();
      ticker = setInterval(showTime, 250);
      start.textContent = 'Start over';
      playing(true);
      $('#light').scrollIntoView({ block: 'start' });
      watch('Watch.', 1100);
    };

    const finish = () => {
      const time = seconds();
      const before = best(level);
      const { name } = LEVELS[level];
      stop();
      if (!before || time < before) store.set('uhc-light-' + level, time);
      showLevels();
      const beat = challenge.time && challenge.level === level && time < challenge.time;
      $('#light-result').textContent = `${name} in ${clock(time)}`;
      $('#light-note').textContent = [
        beat ? `You beat ${clock(challenge.time)}!` : '',
        !before ? 'Now you have a time to beat.'
          : time < before ? `That’s your best yet. It was ${clock(before)}.`
            : `Your best is ${clock(before)}.`
      ].join(' ').trim();
      shareScore($('#light-share'), `/follow-the-light?level=${level}&beat=${time}`,
        `I finished ${name} in ${clock(time)} on Follow the Light. Think you can beat it?`);
      $('#light-play').hidden = true;
      $('#light-done').hidden = false;
      $('#light-result').focus({ preventScroll: true });
      $('#light').scrollIntoView({ block: 'start' });
    };

    pads.forEach((pad, index) => pad.addEventListener('click', () => {
      if (!listening) return;
      if (index !== lights[step]) return watch('Not that one. Watch it again.', 1100);
      flash(pad, 180);
      step++;
      if (step < round) return;
      listen(false);
      if (round === LEVELS[level].rounds) {
        const mine = turn;
        setTimeout(() => { if (mine === turn) finish(); }, 350);
        banked += performance.now() - since; // the clock stops on the last tap
        since = 0;
        clearInterval(ticker);
        return;
      }
      round++;
      watch('Good. Watch.', 900);
    }));

    $$('[data-level]').forEach((button) => button.addEventListener('click', () => {
      level = button.dataset.level;
      reset();
    }));
    start.addEventListener('click', begin);
    $('#light-again').addEventListener('click', () => { begin(); start.focus(); });

    // If they look away, the clock waits and the round plays again when they're back.
    document.addEventListener('visibilitychange', () => {
      if (!round) return;
      if (document.hidden) {
        if (!since) return;
        banked += performance.now() - since;
        since = 0;
        turn++;
        listen(false);
      } else if (step < round || round < LEVELS[level].rounds) {
        since = performance.now();
        watch('Welcome back. Watch.', 900);
      }
    });
    reset();
  }

  /* ---------- Verse questions, shared by all the games below ---------- */
  const lastPart = (verse) => verse.text.slice(verse.end);
  const firstPart = (verse) => verse.text.slice(0, verse.end).trim();
  const bookOf = (verse) => verse.ref.replace(/ [\d:-]+$/, '').replace(/^Psalm$/, 'Psalms');
  // Some verses are quoted in another book, so that book is never one of the wrong answers.
  const elsewhere = (verse, all) => shuffle(all.filter((other) =>
    other !== verse && !(verse.near || []).includes(bookOf(other)) && !(other.near || []).includes(bookOf(verse))));

  const askWord = (verse, [right, ...wrong]) => {
    const [before, after] = verse.text.split(new RegExp(`\\b${right}\\b`));
    return { ask: 'Which word is missing?', text: [...words(before), make('span', 'gap', '_____'), ...words(after)], ref: verse.ref, right, wrong };
  };
  const askPlace = (verse, all) => ({ ask: 'Where is this verse?', text: words(verse.text), right: verse.ref, wrong: elsewhere(verse, all).slice(0, 3).map((other) => other.ref) });
  const askBook = (verse, all) => {
    const others = [...new Set(elsewhere(verse, all).map(bookOf))].filter((book) => book !== bookOf(verse));
    return { ask: 'Which book is this from?', text: words(verse.text), right: bookOf(verse), wrong: others.slice(0, 3) };
  };
  const askEnd = (verse, all) => {
    const right = lastPart(verse);
    // Endings of about the same length, so the length doesn't give it away
    const wrong = [...new Set(shuffle(all).filter((other) => other !== verse && other.end).slice(0, 20).map(lastPart))]
      .filter((ending) => ending !== right)
      .sort((a, b) => Math.abs(a.length - right.length) - Math.abs(b.length - right.length)).slice(0, 3);
    return { ask: 'How does it end?', text: [...words(firstPart(verse)), ' …'], ref: verse.ref, right, wrong };
  };
  const askNext = (verse, next, all) => {
    const start = (item) => firstPart(item).replace(/[,;:]$/, '') + ' …';
    return {
      ask: 'What comes next?', text: words(verse.text), ref: verse.ref, right: start(next), answer: next,
      wrong: shuffle(all.filter((other) => other !== verse && other !== next)).slice(0, 3).map(start)
    };
  };

  // Each pool is a list of questions. The id remembers which ones have already come around.
  const pools = {
    know: () => window.VERSES.flatMap((verse) => [[`${verse.ref}~p`, askPlace], [`${verse.ref}~e`, askEnd]].map(([id, how]) => ({ id, verse, make: () => how(verse, window.VERSES) }))),
    word: () => missing(window.VERSES),
    psalm: () => mixed(window.PSALM),
    armor: () => mixed(window.ARMOR),
    bible: () => window.BIBLE.map((verse) => ({ id: verse.ref, verse, make: () => shuffle(verse.end ? [askBook, askPlace, askEnd] : [askBook, askPlace])[0](verse, window.BIBLE) }))
  };
  const missing = (set) => set.flatMap((verse) => verse.words.map((choices, i) => ({ id: `${verse.ref}~w${i}`, verse, make: () => askWord(verse, choices) })));
  const thinking = (set) => set.flatMap((verse, at) => {
    const next = set[at + 1];
    const follows = next && next.ref.replace(/\d+$/, (n) => n - 1) === verse.ref;
    return [
      { id: `${verse.ref}~e`, verse, make: () => askEnd(verse, set) },
      ...(follows ? [{ id: `${verse.ref}~n`, verse, make: () => askNext(verse, next, set) }] : []),
      ...verse.asks.map(([ask, right, ...wrong], i) => ({ id: `${verse.ref}~q${i}`, verse, make: () => ({ ask, text: [], right, wrong }) }))
    ];
  });
  const mixed = (set) => [...missing(set), ...thinking(set)];

  // Keeps questions about the same verse apart, so one answer doesn't give away the next.
  // Each verse's questions are shared out evenly: with two each, every verse comes around before any second one.
  const spread = (list) => {
    const total = {};
    const nth = {};
    list.forEach(({ verse: { ref } }) => { total[ref] = (total[ref] || 0) + 1; });
    const left = list.map((item) => {
      const { ref } = item.verse;
      nth[ref] = (nth[ref] ?? -1) + 1;
      return [(nth[ref] + Math.random()) / total[ref], item];
    }).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
    const out = [];
    while (left.length) {
      const recent = out.slice(-5).map((item) => item.verse.ref);
      const i = left.findIndex((item) => !recent.includes(item.verse.ref));
      out.push(...left.splice(Math.max(i, 0), 1));
    }
    return out;
  };
  // Goes through every question once before any of them come around again, even on another day.
  const draw = (name, pool, count, used = new Set()) => {
    const key = 'uhc-deck-' + name;
    let deck = (store.get(key) || '').split(',').map((id) => pool.find((item) => item.id === id)).filter(Boolean);
    const taken = [];
    const fresh = (item) => !used.has(item.verse.ref);
    while (taken.length < count) {
      if (!deck.some(fresh)) deck = [...deck, ...spread(shuffle(pool.filter((item) => !deck.includes(item) && !taken.includes(item))))];
      taken.push(...deck.splice(Math.max(deck.findIndex(fresh), 0), 1));
    }
    store.set(key, deck.map((item) => item.id).join(','));
    return taken;
  };

  /* One question on the screen: the choices, then the whole verse with the right answer. */
  function questionCard($, $$) {
    // A quick double tap shouldn't answer the next question, or skip past the verse.
    const PAUSE = 400;
    let shown = 0;
    const tooSoon = () => performance.now() - shown < PAUSE;
    $('#verse-next').addEventListener('click', (event) => tooSoon() && event.stopImmediatePropagation());
    const reveal = (verse, verdict, next) => {
      $('#verse-verdict').textContent = verdict;
      $('#verse-full').replaceChildren(...words(verse.text));
      $('#verse-where').textContent = verse.ref + ' KJV';
      $('#verse-next').textContent = next;
      $('#verse-answer').hidden = false;
      shown = performance.now();
      $('#verse-next').focus({ preventScroll: true });
      $('#verse-answer').scrollIntoView({ block: 'nearest' });
    };
    const question = ({ ask, text, ref }) => {
      shown = performance.now();
      $('#verse-title').textContent = ask;
      $('#verse-text').replaceChildren(...text);
      $('#verse-text').parentElement.hidden = !text.length;
      $('#verse-ref').textContent = ref ? ref + ' KJV' : '';
      $('#verse-answer').hidden = true;
      $('#verse-title').focus({ preventScroll: true });
    };
    const choices = ({ right, wrong }, className, picked) => shuffle([right, ...wrong]).map((option) => {
      const button = make('button', className, ...words(option));
      button.type = 'button';
      button.addEventListener('click', () => tooSoon() || picked(option === right, button));
      if (option === right) button.dataset.right = '';
      return button;
    });
    const mark = (buttons, chosen) => buttons.forEach((button) => {
      const right = 'right' in button.dataset;
      button.setAttribute('aria-disabled', 'true');
      if (right) button.classList.add('right');
      else if (button === chosen) button.classList.add('wrong');
      if (right) button.prepend('✓ ');
    });
    // answered(correct, verse) gives back the words for the Next button
    const ask = (item, answered) => {
      const asked = item.make();
      question(asked);
      $('#verse-options').replaceChildren(...choices(asked, 'option', (correct, chosen) => {
        if (!$('#verse-answer').hidden) return;
        mark($$('#verse-options .option'), chosen);
        const verse = asked.answer || item.verse;
        const next = answered(correct, verse);
        reveal(verse, correct ? 'That’s it.' : 'Not quite. Here it is.', next);
      }));
    };
    const missed = (verses) => {
      const once = [...new Map(verses.map((verse) => [verse.ref, verse])).values()];
      $('#verse-missed').hidden = !once.length;
      $('#verse-missed-list').replaceChildren(...once.map((verse) =>
        make('li', '', make('b', '', verse.ref), ' ', ...words(verse.text))));
    };
    return { ask, question, choices, mark, reveal, missed };
  }

  /* ---------- Verse Games: ten questions a round ---------- */
  function verseGames($, $$) {
    const COUNT = 10;
    const GAMES = { know: 'Know the Verse', word: 'Missing Word', psalm: 'the Psalm 91 game', armor: 'the Armor of God game', bible: 'the Whole Bible game' };
    const SAY = {
      know: 'Pick how a verse ends, or where it’s found.',
      word: 'One word is left out. Pick the one that belongs.',
      psalm: 'All sixteen verses of Psalm 91, a little at a time.',
      armor: 'Ephesians 6, and what each piece is for.',
      bible: `${window.BIBLE.length} verses, from every one of the 66 books.`
    };
    const card = questionCard($, $$);
    const say = $('#verse-say');
    const asked = Object.hasOwn(GAMES, query.get('game')) ? query.get('game') : '';
    let game = asked || 'know';
    const challenge = asked ? { game, score: number(query.get('beat'), 0, COUNT) } : {};
    let round = [];
    let at = 0;
    let score = 0;
    let missed = [];

    const best = (name) => number(store.get('uhc-verse-' + name), 0, COUNT);
    const showGames = () => $$('[data-game]').forEach((button) => {
      const name = button.dataset.game;
      button.setAttribute('aria-pressed', String(name === game));
      button.querySelector('span').textContent = best(name) === null ? `${COUNT} questions` : `Best ${best(name)} of ${COUNT}`;
    });
    const show = (part) => ['ready', 'ask', 'done'].forEach((name) => { $('#verse-' + name).hidden = name !== part; });

    const ask = () => {
      $('#verse-count').textContent = `${at + 1} of ${COUNT}`;
      $('#verse-score').textContent = `${score} right`;
      card.ask(round[at], (correct, verse) => {
        if (correct) score++; else missed.push(verse);
        $('#verse-score').textContent = `${score} right`;
        return at + 1 < COUNT ? 'Next' : 'See how you did';
      });
    };

    const finish = () => {
      const before = best(game);
      if (before === null || score > before) store.set('uhc-verse-' + game, score);
      playing(false);
      showGames();
      $('#verse-result').textContent = `${score} of ${COUNT}`;
      $('#verse-note').textContent = [
        challenge.game === game && challenge.score !== null && score > challenge.score ? `You beat ${challenge.score}!` : '',
        score === COUNT ? 'Every one of them.'
          : before === null ? 'Now you have a score to beat.'
            : score > before ? `That’s your best yet. It was ${before}.`
              : `Your best is ${before}.`
      ].join(' ').trim();
      card.missed(missed);
      shareScore($('#verse-share'), `/verse-games?game=${game}&beat=${score}`,
        `I got ${score} of ${COUNT} on ${GAMES[game]}. How many can you get?`);
      show('done');
      $('#verse-result').focus({ preventScroll: true });
      $('#verses').scrollIntoView({ block: 'start' });
    };

    const reset = () => {
      playing(false);
      showGames();
      show('ready');
      say.textContent = challenge.game === game && challenge.score !== null
        ? `Somebody got ${challenge.score} of ${COUNT} on ${GAMES[game]}. Your turn.` : SAY[game];
    };
    const begin = () => {
      round = draw(game, pools[game](), COUNT);
      at = 0;
      score = 0;
      missed = [];
      playing(true);
      show('ask');
      ask();
      $('#verses').scrollIntoView({ block: 'start' });
    };

    $$('[data-game]').forEach((button) => button.addEventListener('click', () => {
      game = button.dataset.game;
      reset();
    }));
    $('#verse-start').addEventListener('click', begin);
    $('#verse-again').addEventListener('click', begin);
    $('#verse-next').addEventListener('click', () => {
      at++;
      if (at === COUNT) return finish();
      ask();
      $('#verses').scrollIntoView({ block: 'start' });
    });
    reset();
  }

  /* ---------- Bells: made by the browser, so there's no sound file ---------- */
  const bells = (() => {
    let audio = null;
    let out = null;
    const on = () => store.get('uhc-bells') !== 'off' && !document.querySelector('#songs-btn.on'); // never over a song
    const ready = () => {
      if (!audio) audio = new AudioContext();
      if (audio.state !== 'running') audio.resume();
      if (!out) {
        out = audio.createGain();
        const echo = audio.createDelay(1);
        const again = audio.createGain();
        echo.delayTime.value = .31;
        again.gain.value = .28;
        out.gain.value = .5;
        out.connect(audio.destination);
        out.connect(echo).connect(again).connect(echo);
        again.connect(audio.destination);
      }
      return audio.currentTime + .05;
    };
    const HERTZ = { C: 261.63, D: 293.66, E: 329.63, G: 392, A: 440, B: 493.88 };
    const pitch = (note) => HERTZ[note[0]] * 2 ** (note[1] - 4);
    const sound = (hertz, when, length, loud, attack) => {
      const wave = audio.createOscillator();
      const level = audio.createGain();
      wave.frequency.value = hertz;
      level.gain.setValueAtTime(0, when);
      level.gain.linearRampToValueAtTime(loud, when + attack);
      level.gain.exponentialRampToValueAtTime(.0001, when + length);
      wave.connect(level).connect(out);
      wave.start(when);
      wave.stop(when + length);
    };
    const ring = (note, when, loud = .2) => {
      sound(pitch(note), when, 2.6, loud, .006);
      sound(pitch(note) * 2, when, 1.6, loud * .35, .005);
      sound(pitch(note) * 3.01, when, .8, loud * .12, .004);
    };
    const RISE = ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6'];
    // Amazing Grace, the first and last lines. Each note is [name, beats]
    const TUNE = 'D5 1 G5 2 B5 .5 G5 .5 B5 2 A5 1 G5 2 E5 1 D5 2 D5 1 G5 2 B5 .5 G5 .5 B5 2 A5 1 D6 5 D5 1 G5 2 B5 .5 G5 .5 B5 2 A5 1 G5 4'
      .match(/\w\d [\d.]+/g).map((pair) => pair.split(' '));
    const UNDER = [[1, 'G3'], [4, 'G3'], [7, 'C3'], [10, 'G3'], [13, 'G3'], [16, 'D3'], [19, 'D3'], [25, 'G3'], [28, 'D3'], [31, 'G3']];
    return {
      step(at) { if (on()) ring(RISE[at], ready(), .13); },
      gate() {
        if (!on()) return;
        const start = ready();
        ['G5', 'B5', 'D6', 'G6'].forEach((note, i) => ring(note, start + i * .16, .12));
        const beat = .62;
        let when = start + 1.5;
        const first = when;
        TUNE.forEach(([note, beats]) => { ring(note, when, .2); when += beats * beat; });
        UNDER.forEach(([at, note]) => [1, 1.5, 2].forEach((up) => sound(pitch(note) * up, first + at * beat, 3.4 * beat, .05, .5)));
      },
      hush() {
        if (!out) return;
        out.gain.setTargetAtTime(0, audio.currentTime, .08);
        out = null; // the next bell starts clean
      }
    };
  })();

  /* ---------- Steps to the Gate ---------- */
  function stepsToTheGate($, $$) {
    const TOP = 12;
    const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
    const card = questionCard($, $$);
    const pool = {
      easy: [...pools.word(), ...missing(window.PSALM), ...missing(window.ARMOR)],
      medium: [...window.VERSES.map((verse) => ({ id: verse.ref + '~e', verse, make: () => askEnd(verse, window.VERSES) })), ...thinking(window.PSALM), ...thinking(window.ARMOR)],
      hard: window.BIBLE.map((verse) => ({ id: verse.ref, verse, make: () => (Math.random() < .5 ? askPlace : askBook)(verse, window.BIBLE) }))
    };
    const beat = number(query.get('beat'), 0, 99);
    const best = () => number(store.get('uhc-steps'), 0, 999);
    const count = (n) => (n === 0 ? 'none missed' : `${n} missed`);
    let at = 0;
    let missed = [];
    let used = new Set();

    const show = (part) => ['ready', 'ask', 'done'].forEach((name) => { $('#steps-' + name).hidden = name !== part; });
    const stand = () => {
      // Step 1 starts 60 across and 11 up. The scene in sections.mjs uses the same numbers.
      const [x, y] = at === 0 ? [34, 0] : [50 + at * 20, at * -11];
      $('#climber').style.transform = `translate(${x}px, ${y}px)`;
      $$('#stairs rect').forEach((step, i) => step.classList.toggle('lit', i < at));
    };
    const ask = () => {
      const [level, name] = LEVELS[Math.min(2, Math.floor(at / 4))];
      const [item] = draw('steps-' + level, pool[level], 1, used);
      used.add(item.verse.ref);
      $('#steps-count').textContent = `Step ${at + 1} of ${TOP}`;
      $('#steps-level').textContent = name;
      card.ask(item, (correct, verse) => {
        used.add(verse.ref);
        if (!correct) {
          missed.push(verse);
          return 'Try another one';
        }
        bells.step(at);
        at++;
        return at === TOP ? 'Walk through the gate' : 'Take the step';
      });
    };
    const finish = () => {
      const before = best();
      const wrong = missed.length;
      if (before === null || wrong < before) store.set('uhc-steps', wrong);
      playing(false);
      $('#stair-scene').classList.add('open');
      $('#climber').style.transform = 'translate(352px, -132px)';
      $('#steps-note').textContent = [
        `All twelve steps, ${count(wrong)}.`,
        beat !== null && wrong < beat ? `You beat ${count(beat)}!` : '',
        before === null || wrong === before ? '' : wrong < before ? `That’s your best yet. It was ${count(before)}.` : `Your best is ${count(before)}.`
      ].filter(Boolean).join(' ');
      card.missed(missed);
      shareScore($('#steps-share'), `/steps-to-the-gate?beat=${wrong}`, `I climbed all twelve steps to the gate, ${count(wrong)}. Your turn.`);
      show('done');
      bells.gate();
      $('#steps-result').focus({ preventScroll: true });
      $('#steps').scrollIntoView({ block: 'start' });
    };
    const begin = () => {
      bells.hush();
      at = 0;
      missed = [];
      used = new Set();
      $('#stair-scene').classList.remove('open');
      stand();
      playing(true);
      show('ask');
      ask();
      $('#steps').scrollIntoView({ block: 'start' });
    };

    const sound = $('#steps-bells');
    const showSound = () => {
      const on = store.get('uhc-bells') !== 'off';
      sound.setAttribute('aria-pressed', String(on));
      sound.textContent = on ? 'Bells are on' : 'Bells are off';
    };
    sound.addEventListener('click', () => {
      store.set('uhc-bells', store.get('uhc-bells') === 'off' ? 'on' : 'off');
      if (store.get('uhc-bells') === 'off') bells.hush();
      showSound();
    });
    $('#steps-start').addEventListener('click', begin);
    $('#steps-again').addEventListener('click', begin);
    $('#verse-next').addEventListener('click', () => {
      stand();
      if (at === TOP) return finish();
      ask();
      $('#steps').scrollIntoView({ block: 'start' });
    });
    showSound();
    stand();
    show('ready');
    $('#steps-say').textContent = beat !== null ? `Somebody made it to the gate, ${count(beat)}. Your turn.`
      : best() !== null ? `Your best climb: ${count(best())}.` : 'Twelve steps. Answer a verse to take each one.';
  }

  /* ---------- Falling Words ---------- */
  function fallingWords($, $$) {
    const MISSES = 3;
    const STEP = 5; // right answers in a level
    const LEVELS = 10;
    const card = questionCard($, $$);
    const short = (item) => item.verse.text.length <= 150;
    const wordPool = [...pools.word(), ...missing(window.PSALM), ...missing(window.ARMOR)].filter(short);
    const bookPool = window.BIBLE.map((verse) => ({ id: verse.ref, verse, make: () => askBook(verse, window.BIBLE) })).filter(short);
    const well = $('#fall-well');
    const say = $('#fall-say');
    const pause = $('#fall-pause');
    const beat = number(query.get('beat'), 0, STEP * LEVELS);
    const best = () => number(store.get('uhc-fall'), 0, STEP * LEVELS);
    const level = () => Math.min(LEVELS, Math.floor(right / STEP) + 1);
    let right = 0;
    let missed = [];
    let turn = 0;
    let item = null;
    let pills = [];
    let limit = 0;
    let spent = 0;
    let last = 0;
    let falling = false;
    let held = false;

    const show = (part) => ['ready', 'ask', 'done'].forEach((name) => { $('#fall-' + name).hidden = name !== part; });
    const line = () => {
      const left = MISSES - missed.length;
      $('#fall-level').textContent = `Level ${level()}`;
      $('#fall-score').textContent = `${right} right`;
      $('#fall-left').textContent = left === 1 ? '1 miss left' : `${left} misses left`;
    };
    // Two columns. Each word starts a little above the one before it, and they stack at the bottom.
    const place = () => {
      const height = well.clientHeight;
      const speed = (height - 74) / limit;
      pills.forEach((pill, i) => {
        const rest = height - 52 * (Math.floor(i / 2) + 1);
        pill.style.transform = `translateY(${Math.min(rest, 60 - i * 30 + speed * spent)}px)`;
      });
      $('#fall-clock').textContent = `${Math.max(0, Math.ceil(limit - spent))} seconds`; // shows when Movement is off
    };
    const tick = (now) => {
      if (!falling || held) return;
      spent += Math.min(now - last, 100) / 1000;
      last = now;
      place();
      if (spent >= limit) return answer(false, null);
      requestAnimationFrame(tick);
    };
    const fall = () => {
      held = false;
      pause.textContent = 'Pause';
      last = performance.now();
      requestAnimationFrame(tick);
    };
    const hold = () => {
      if (!falling || held) return;
      held = true;
      pause.textContent = 'Keep going';
    };

    const ask = () => {
      const books = turn % 3 === 2; // every third one asks for the book
      [item] = draw(books ? 'fall-book' : 'fall-word', books ? bookPool : wordPool, 1);
      turn++;
      const asked = item.make();
      line();
      say.textContent = '';
      card.question(asked);
      well.hidden = false;
      pause.hidden = false;
      pills = card.choices(asked, 'pill-word', (correct, chosen) => answer(correct, chosen));
      well.replaceChildren(...pills);
      // Time to read the verse, plus time to choose. The time to choose shrinks every level.
      limit = Math.min(7, asked.text.length && item.verse.text.split(' ').length * .28) + 9.7 - level() * .72;
      spent = 0;
      falling = true;
      place();
      fall();
      $('#falling').scrollIntoView({ block: 'start' });
    };
    const answer = (correct, chosen) => {
      if (!falling || (held && chosen)) return;
      falling = false;
      pause.hidden = true;
      card.mark(pills, chosen);
      if (!correct) {
        missed.push(item.verse);
        line();
        well.hidden = true;
        const word = pills.find((pill) => 'right' in pill.dataset).textContent.replace('✓ ', '');
        card.reveal(item.verse, `${chosen ? 'Not that one' : 'Out of time'}. It’s “${word}.”`, missed.length < MISSES ? 'Keep going' : 'See how you did');
        return;
      }
      const before = level();
      right++;
      line();
      const gap = $('#verse-text .gap');
      if (gap) { gap.textContent = chosen.textContent.replace('✓ ', ''); gap.classList.add('filled'); }
      const up = right < STEP * LEVELS && level() > before;
      say.textContent = up ? `Level ${level()}. A little faster now.` : `That’s it. ${item.verse.ref}`;
      const now = turn;
      setTimeout(() => {
        if (turn !== now || $('#fall-ask').hidden) return;
        if (right === STEP * LEVELS) finish(); else ask();
      }, up ? 2200 : 1700);
    };
    const finish = () => {
      const before = best();
      if (before === null || right > before) store.set('uhc-fall', right);
      playing(false);
      $('#fall-result').textContent = right === 1 ? '1 right' : `${right} right`;
      $('#fall-note').textContent = [
        right === STEP * LEVELS ? 'You finished all ten levels!' : `You made it to Level ${level()}.`,
        beat !== null && right > beat ? `You beat ${beat}!` : '',
        before === null || right === before ? '' : right > before ? `That’s your best yet. It was ${before}.` : `Your best is ${before}.`
      ].filter(Boolean).join(' ');
      card.missed(missed);
      shareScore($('#fall-share'), `/falling-words?beat=${right}`, `I got ${right} right and made it to Level ${level()} on Falling Words. How far can you get?`);
      show('done');
      $('#fall-result').focus({ preventScroll: true });
      $('#falling').scrollIntoView({ block: 'start' });
    };
    const begin = () => {
      right = 0;
      missed = [];
      turn = 0;
      playing(true);
      show('ask');
      ask();
    };

    $('#fall-start').addEventListener('click', begin);
    $('#fall-again').addEventListener('click', begin);
    $('#verse-next').addEventListener('click', () => (missed.length < MISSES ? ask() : finish()));
    pause.addEventListener('click', () => (held ? fall() : hold()));
    // If they look away, or open anything else on the page, the words wait.
    document.addEventListener('visibilitychange', () => document.hidden && hold());
    document.addEventListener('click', (event) => event.target.closest('#falling') || hold());
    show('ready');
    say.textContent = '';
    $('#fall-hello').textContent = beat !== null ? `Somebody got ${beat} right. Your turn.`
      : best() !== null ? `Your best is ${best()} right.` : 'Tap the right word before it lands.';
  }
})();
