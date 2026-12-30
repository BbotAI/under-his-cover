/* Follow the Light and the verse games. Plain JavaScript, no network.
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

  /* ---------- Know the Verse and Missing Word ---------- */
  function verseGames($, $$) {
    const COUNT = 10;
    const all = window.VERSES;
    const GAMES = { know: 'Know the Verse', word: 'Missing Word' };
    const say = $('#verse-say');
    let game = GAMES[query.get('game')] ? query.get('game') : 'know';
    const challenge = GAMES[query.get('game')] ? { game, score: number(query.get('beat'), 0, COUNT) } : {};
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

    // Goes through every verse once before any of them come around again.
    const deal = () => {
      const key = 'uhc-deck-' + game;
      let deck = (store.get(key) || '').split(',').map((ref) => all.find((verse) => verse.ref === ref)).filter(Boolean);
      if (deck.length < COUNT) deck = [...deck, ...shuffle(all.filter((verse) => !deck.includes(verse)))];
      store.set(key, deck.slice(COUNT).map((verse) => verse.ref).join(','));
      return shuffle(deck.slice(0, COUNT));
    };

    const others = (verse) => shuffle(all.filter((other) => other !== verse));
    const question = (verse) => {
      if (game === 'word') {
        const [before, after] = verse.text.split(new RegExp(`\\b${verse.word}\\b`));
        return { ask: 'Which word is missing?', text: [...words(before), make('span', 'gap', '_____'), ...words(after)], ref: verse.ref, right: verse.word, wrong: verse.wrong };
      }
      if (Math.random() < .5) {
        return { ask: 'Where is this verse?', text: words(verse.text), right: verse.ref, wrong: others(verse).slice(0, 3).map((other) => other.ref) };
      }
      const ending = (item) => item.text.slice(item.end);
      const right = ending(verse);
      // Endings of about the same length, so the length doesn't give it away
      const wrong = others(verse).slice(0, 20).map(ending)
        .sort((a, b) => Math.abs(a.length - right.length) - Math.abs(b.length - right.length)).slice(0, 3);
      return { ask: 'How does it end?', text: [...words(verse.text.slice(0, verse.end).trim()), ' …'], ref: verse.ref, right, wrong };
    };

    const ask = () => {
      const verse = round[at];
      const { ask: title, text, ref, right, wrong } = question(verse);
      $('#verse-count').textContent = `${at + 1} of ${COUNT}`;
      $('#verse-score').textContent = `${score} right`;
      $('#verse-title').textContent = title;
      $('#verse-text').replaceChildren(...text);
      $('#verse-ref').textContent = ref ? ref + ' KJV' : '';
      $('#verse-answer').hidden = true;
      $('#verse-options').replaceChildren(...shuffle([right, ...wrong]).map((option) => {
        const button = make('button', 'option', ...words(option));
        button.type = 'button';
        button.addEventListener('click', () => answer(verse, option === right, button));
        if (option === right) button.dataset.right = '';
        return button;
      }));
      $('#verse-title').focus({ preventScroll: true });
    };

    const answer = (verse, correct, chosen) => {
      if (!$('#verse-answer').hidden) return;
      if (correct) score++; else missed.push(verse);
      $$('#verse-options .option').forEach((button) => {
        const right = 'right' in button.dataset;
        button.setAttribute('aria-disabled', 'true');
        if (right) button.classList.add('right');
        else if (button === chosen) button.classList.add('wrong');
        if (right) button.prepend('✓ ');
      });
      $('#verse-score').textContent = `${score} right`;
      $('#verse-verdict').textContent = correct ? 'That’s it.' : 'Not quite. Here it is.';
      $('#verse-full').replaceChildren(...words(verse.text));
      $('#verse-where').textContent = verse.ref + ' KJV';
      $('#verse-next').textContent = at + 1 < COUNT ? 'Next' : 'See how you did';
      $('#verse-answer').hidden = false;
      $('#verse-next').focus({ preventScroll: true });
      $('#verse-answer').scrollIntoView({ block: 'nearest' });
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
      $('#verse-missed').hidden = !missed.length;
      $('#verse-missed-list').replaceChildren(...missed.map((verse) =>
        make('li', '', make('b', '', verse.ref), ' ', ...words(verse.text))));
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
        ? `Somebody got ${challenge.score} of ${COUNT} on ${GAMES[game]}. Your turn.`
        : game === 'word' ? 'One word is left out. Pick the one that belongs.'
          : 'Pick how a verse ends, or where it’s found.';
    };
    const begin = () => {
      round = deal();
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
})();
