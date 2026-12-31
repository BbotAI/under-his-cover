/* Under His Cover. Plain JavaScript: no libraries, no network requests, no tracking. */
(() => {
  'use strict';

  const root = document.documentElement;
  const SCENES = ['night', 'winter', 'autumn', 'spring', 'still'];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // localStorage can be blocked (private browsing), so never let it break the page.
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* fine without it */ } }
  };

  // Runs before first paint so the saved background never flashes.
  // The screen always opens dark. Light lasts only for the visit.
  root.classList.add('js');
  if (SCENES.includes(store.get('uhc-scene'))) root.dataset.scene = store.get('uhc-scene');

  // Follow the device's "reduce motion" setting unless the visitor picked for themselves.
  const applyMotion = () => {
    root.dataset.motion = store.get('uhc-motion') || (reduceMotion.matches ? 'off' : 'on');
  };
  applyMotion();

  document.addEventListener('DOMContentLoaded', () => {
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    setUpLayout($);
    setUpTopBar($, $$);
    setUpSeries($); // first, so its panels get the same behavior as the rest
    setUpPanels($$);
    const today = setUpDaily($);
    setUpSharing($, $$, today);
    setUpBreathing($, $$);
    const scenery = createScenery($('#sky'));
    setUpAtmosphere($, $$, scenery);
    setUpInstall($, $$);

    const onVisibility = () => {
      if (document.hidden) scenery.stop(); else scenery.start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    reduceMotion.addEventListener('change', () => {
      applyMotion();
      $(`input[name="motion"][value="${root.dataset.motion}"]`).checked = true;
      scenery.start();
    });
    if (!document.hidden) scenery.start();
  });

  /* ---------- Layout ---------- */
  function setUpLayout($) {
    const banner = $('.crisis');
    const measure = () => root.style.setProperty('--banner', banner.offsetHeight + 'px');
    measure();
    new ResizeObserver(measure).observe(banner);
  }

  /* ---------- Top bar: crisis help and the menu. Tap away or press Escape to close ---------- */
  function setUpTopBar($, $$) {
    const menus = $$('.crisis-menu, .menu');
    document.addEventListener('pointerdown', (event) => menus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      menus.filter((menu) => menu.open).forEach((menu) => {
        menu.open = false;
        menu.querySelector('summary').focus();
      });
    });

    const menu = $('.menu');
    menu.addEventListener('click', (event) => {
      if (event.target.closest('nav a, nav button')) menu.open = false;
    });
    // Share and back to top stay off the welcome cards.
    const floating = $('#floating');
    const hero = $('.hero');
    const showFloating = () => floating.classList.toggle('show', hero ? hero.getBoundingClientRect().bottom < innerHeight * .5 : scrollY > innerHeight * .8);
    addEventListener('scroll', showFloating, { passive: true });
    showFloating();
    $('#to-top').addEventListener('click', () => {
      scrollTo({ top: 0 }); // glides or jumps, following the Movement setting
      menu.querySelector('summary').focus({ preventScroll: true });
    });
  }

  /* ---------- Facebook series, from series.js ---------- */
  function setUpSeries($) {
    if (!$('#series')) return;
    const list = window.SERIES || [];
    if (!list.length) { $('#series').hidden = true; return; }

    const make = (tag, className, ...children) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      element.append(...children);
      return element;
    };
    const facebook = (link, href) => {
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener';
      return link;
    };

    // Everything the page shows is worked out from which parts have a link.
    const read = (series) => {
      const rows = series.parts.map((part, i) => ({ name: `Part ${i + 1}`, title: part.title, link: part.link }));
      const posted = rows.filter((row) => row.link);
      const intro = series.intro && { name: 'Intro', title: series.about, link: series.intro };
      return {
        rows: intro ? [intro, ...rows] : rows,
        newest: posted[posted.length - 1] || intro,
        count: `${posted.length} of ${rows.length}`
      };
    };

    const current = list[0];
    const { newest, count } = read(current);
    const now = $('#series-now');
    now.append(
      make('p', 'now-label', 'Current series'),
      make('h3', '', current.title),
      make('p', '', current.about)
    );
    if (newest) {
      const button = facebook($('.me .fb-btn').cloneNode(true), newest.link);
      button.lastChild.textContent = `Read ${newest.name} on Facebook`;
      now.append(make('p', 'now-part', `${newest.name}: ${newest.title}`), button);
    }
    now.append(make('p', 'series-count', `${count} posted`));

    const panels = make('div', 'panels');
    list.forEach((series) => {
      const { rows, count } = read(series);
      const parts = make('ol', 'parts', ...rows.map((row) => {
        const words = `${row.name}: ${row.title}`;
        if (!row.link) return make('li', 'coming', make('span', '', words), make('span', 'tag', 'Coming'));
        const item = make('li', '', facebook(make('a', '', words), row.link));
        if (row.link === newest?.link) item.append(make('span', 'tag', 'Newest'));
        return item;
      }));
      const send = make('button', 'text-btn', 'Send this to someone');
      send.type = 'button';
      send.dataset.share = '/series#' + series.id;
      const close = make('button', 'text-btn', 'Close');
      close.type = 'button';
      close.dataset.close = '';
      const panel = make('details', 'panel',
        make('summary', '', make('h3', '', series.title), make('span', 'series-count', count)),
        make('div', 'panel-body', parts, make('div', 'panel-actions', send, close)));
      panel.id = series.id;
      panel.setAttribute('name', 'series');
      panels.append(panel);
    });
    $('#series-all').append(make('h3', '', 'All series'), panels);
  }

  /* ---------- Expandable panels ---------- */
  function setUpPanels($$) {
    const keepInView = (details) => {
      const summary = details.querySelector('summary');
      const top = summary.getBoundingClientRect().top;
      const bannerHeight = document.querySelector('.crisis').offsetHeight;
      if (top < bannerHeight) summary.scrollIntoView({ block: 'start' });
    };

    $$('details.panel').forEach((panel) => {
      panel.addEventListener('toggle', () => {
        if (!panel.open) return;
        // <details name> already does this in current browsers. This covers older ones.
        $$(`details[name="${panel.getAttribute('name')}"][open]`).forEach((other) => {
          if (other !== panel) other.open = false;
        });
        setTimeout(() => keepInView(panel), 320);
      });
    });

    $$('[data-close]').forEach((button) => {
      button.addEventListener('click', () => {
        const panel = button.closest('details');
        panel.open = false;
        panel.querySelector('summary').focus({ preventScroll: true });
        keepInView(panel);
      });
    });

    // A link like /#grief opens straight to that panel.
    const openFromHash = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target || target.tagName !== 'DETAILS') return;
      for (let el = target; el; el = el.parentElement.closest('details')) el.open = true;
      setTimeout(() => target.scrollIntoView({ block: 'start' }), 350);
    };
    addEventListener('hashchange', openFromHash);
    // Tapping the same piece of the picture twice does not change the address, so open it here too.
    $$('.knight a').forEach((link) => link.addEventListener('click', () => {
      if (link.getAttribute('href') === location.hash) openFromHash();
    }));
    openFromHash();
  }

  /* ---------- Good Morning: one of the messages in daily.js, picked by the date ---------- */
  function setUpDaily($) {
    const list = window.DAILY;
    if (!list || !$('#good-morning')) return null;
    const START = Date.UTC(2026, 11, 29); // the day message 1 first showed
    const TURNS = 4; // a new one comes at 4 AM Eastern, at the same moment for everybody
    let entry;

    const show = () => {
      const [month, day, year] = new Date(Date.now() - TURNS * 36e5)
        .toLocaleDateString('en-US', { timeZone: 'America/New_York' }).split('/');
      const days = Math.round((Date.UTC(year, month - 1, day) - START) / 864e5);
      const next = list[((days % list.length) + list.length) % list.length];
      if (next === entry) return;
      entry = next;
      $('#daily-word').textContent = entry.word;
      $('#daily-prayer').textContent = entry.prayer;
      $('#daily-verse figcaption').firstChild.textContent = entry.ref.replace('-', '–') + ' ';
      // The King James prints LORD in small capitals.
      $('#daily-verse p').replaceChildren(...entry.verse.split(/(LORD)/).map((part) => {
        if (part !== 'LORD') return part;
        const lord = document.createElement('span');
        lord.className = 'lord';
        lord.textContent = 'Lord';
        return lord;
      }));
    };
    show();

    // Today's date and the time, always Central, wherever the visitor is.
    const central = (options) => new Date().toLocaleString('en-US', { timeZone: 'America/Chicago', ...options });
    let clock;
    const tick = () => {
      $('#daily-date').textContent = central({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      $('#daily-time').textContent = central({ hour: 'numeric', minute: '2-digit' }) + ' Central Time';
      clearTimeout(clock);
      clock = setTimeout(tick, 60000 - (Date.now() % 60000) + 50); // again when the minute turns
    };
    tick();

    // Left open overnight? Change it when they come back.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { show(); tick(); } });

    return {
      message: () => `☕ Good Morning!\n\n${entry.word}\n\n“${entry.verse}”\n${entry.ref} KJV\n\n🙏 ${entry.prayer}\n\nhttps://underhiscover.com/good-morning`
    };
  }

  /* ---------- Share and copy ---------- */
  function setUpSharing($, $$, today) {
    // An empty address means this page. '/grief' or '/armor-of-god#armor-belt' means that one.
    const page = $('link[rel="canonical"]').href;
    const full = (address) => (address ? new URL(address, page).href : page);
    const toast = $('#toast');
    let toastTimer;

    const say = (message) => {
      toast.textContent = message;
      ($('dialog[open]') || document.body).append(toast); // stay above an open dialog
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
    };

    addEventListener('uhc-say', (event) => say(event.detail)); // songs.js has things to say too

    const copy = async (url, text) => {
      try {
        await navigator.clipboard.writeText(text ? `${text}\n${url}` : url);
        say(text ? 'Copied. Paste it anywhere.' : 'Link copied. Paste it in a text.');
      } catch {
        say('Couldn’t copy. The link is ' + url);
      }
    };
    const copyMessage = async (words, done) => {
      try {
        await navigator.clipboard.writeText(words);
        say(done);
      } catch {
        say('Couldn’t copy. Press and hold the words to copy them.');
      }
    };

    $$('[data-share]').forEach((button) => {
      button.addEventListener('click', async () => {
        const url = full(button.dataset.share);
        const { text } = button.dataset; // a game score brings its own words
        if (!navigator.share) return copy(url, text);
        try {
          await navigator.share({
            title: 'Under His Cover',
            text: button.dataset.text || 'I thought of you today. No need to answer.',
            url
          });
        } catch (error) {
          if (error.name !== 'AbortError') copy(url, text);
        }
      });
    });

    // Facebook doesn't let a website fill in somebody's post. This copies the words, and the link itself opens Facebook.
    const PASTE = 'Message copied. Now paste it in your post.';
    $$('[data-post]').forEach((link) => link.addEventListener('click', () => copyMessage(link.dataset.post, PASTE)));

    // Good Morning: the whole message, ready to paste.
    const daily = {
      copy: () => copyMessage(today.message(), 'Copied. Paste it anywhere.'),
      post: () => copyMessage(today.message(), PASTE), // the link itself opens Facebook
      send: async () => {
        if (!navigator.share) return copyMessage(today.message(), 'Copied. Paste it in a text.');
        try {
          await navigator.share({ text: today.message() });
        } catch (error) {
          if (error.name !== 'AbortError') copyMessage(today.message(), 'Copied. Paste it in a text.');
        }
      }
    };
    $$('[data-daily]').forEach((button) => button.addEventListener('click', daily[button.dataset.daily]));

    $$('[data-copy]').forEach((button) => button.addEventListener('click', () => copy(full(button.dataset.copy))));
  }

  /* ---------- Breathing guide: 4 in, 4 hold, 6 out, repeat ---------- */
  function setUpBreathing($, $$) {
    const dialog = $('#breath');
    const orb = $('#orb');
    const phaseText = $('#phase');
    const countText = $('#count');
    const toggle = $('#breath-toggle');
    const stopButton = $('#breath-stop');
    const begin = $('#breath-begin'); // goes on to the rest of the home page
    const SMALL = .5;
    const PHASES = [
      { name: 'in', label: 'OK, breathe in for 4 seconds', seconds: 4, from: SMALL, to: 1 },
      { name: 'hold', label: 'Now hold for 4 seconds', seconds: 4, from: 1, to: 1 },
      { name: 'out', label: 'And breathe out for 6 seconds', seconds: 6, from: 1, to: SMALL },
      { name: 'repeat', label: 'OK, now repeat', seconds: 2, from: SMALL, to: SMALL }
    ];
    let timer = null;   // running only while the guide is
    let phase = -1;     // -1 means not started
    let elapsed = 0;    // milliseconds into this phase
    let last = 0;
    let movement = null;

    const showCount = () => {
      const { name, seconds } = PHASES[phase];
      countText.textContent = name === 'repeat' ? '' : Math.max(1, Math.ceil(seconds - elapsed / 1000));
    };

    const enter = (index) => {
      phase = index;
      const { name, label, seconds, from, to } = PHASES[phase];
      dialog.dataset.phase = name;
      phaseText.textContent = label;
      // With Movement off, the circle holds still and the color and count do the guiding.
      const still = root.dataset.motion === 'off';
      movement?.cancel();
      movement = orb.animate(
        { transform: still ? ['scale(.8)', 'scale(.8)'] : [`scale(${from})`, `scale(${to})`] },
        { duration: seconds * 1000, easing: 'ease-in-out', fill: 'forwards' }
      );
      movement.currentTime = elapsed;
    };

    const tick = () => {
      const now = performance.now();
      elapsed += now - last;
      last = now;
      const length = PHASES[phase].seconds * 1000;
      if (elapsed >= length) {
        elapsed -= length;
        enter((phase + 1) % PHASES.length);
      }
      showCount();
    };

    const run = () => {
      last = performance.now();
      if (phase < 0) enter(0); else movement.play();
      showCount();
      timer = setInterval(tick, 100);
      toggle.textContent = 'Pause';
      stopButton.disabled = false;
    };

    const pause = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      movement.pause();
      toggle.textContent = 'Resume';
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
      phase = -1;
      elapsed = 0;
      movement?.cancel();
      movement = null;
      dialog.dataset.phase = 'ready';
      phaseText.textContent = 'Press Start when you’re ready.';
      countText.textContent = '';
      toggle.textContent = 'Start';
      stopButton.disabled = true;
    };

    $$('[data-breathe]').forEach((button) => button.addEventListener('click', () => {
      stop();
      begin.hidden = button.dataset.breathe !== 'begin';
      dialog.showModal();
      toggle.focus();
    }));
    toggle.addEventListener('click', () => (timer ? pause() : run()));
    stopButton.addEventListener('click', () => { stop(); toggle.focus(); });
    $('#breath-close').addEventListener('click', () => dialog.close());
    [begin, $('#breath-easy')].forEach((link) => link.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  }

  /* ---------- Atmosphere drawer ---------- */
  function setUpAtmosphere($, $$, scenery) {
    const pill = $('#pill');
    const drawer = $('#drawer');
    const themeColor = $('meta[name="theme-color"]');

    const toggle = (open) => {
      drawer.hidden = !open;
      pill.setAttribute('aria-expanded', String(open));
    };
    pill.addEventListener('click', () => toggle(drawer.hidden));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !drawer.hidden) { toggle(false); pill.focus(); }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!drawer.hidden && !event.target.closest('.atmosphere')) toggle(false);
    });

    const check = (name, value) => { $(`input[name="${name}"][value="${value}"]`).checked = true; };
    check('scene', root.dataset.scene);
    check('mode', root.dataset.mode);
    check('motion', root.dataset.motion);
    themeColor.content = getComputedStyle(root).getPropertyValue('--help-bg').trim();

    $$('input[name="scene"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.scene = input.value;
      store.set('uhc-scene', input.value);
      scenery.start();
    }));
    $$('input[name="mode"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.mode = input.value;
      scenery.start();
    }));
    $$('input[name="motion"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.motion = input.value;
      store.set('uhc-motion', input.value);
      scenery.start();
    }));
  }

  /* ---------- Add to home screen ---------- */
  function setUpInstall($, $$) {
    const dialog = $('#install');
    const agent = navigator.userAgent;
    // iPads report themselves as Macs, so check for touch as well.
    const apple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    const system = apple ? 'ios'
      : /SamsungBrowser/.test(agent) ? 'samsung'
      : /Android/.test(agent) ? 'android' : 'desktop';
    let ready = null; // the browser's own install prompt, where it has one

    if (navigator.standalone) root.classList.add('installed');
    $('#install-inapp').hidden = !/FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|TikTok|musical_ly/.test(agent);

    addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      ready = event;
    });
    addEventListener('appinstalled', () => root.classList.add('installed'));

    $$('[data-install]').forEach((button) => button.addEventListener('click', async () => {
      if (ready) {
        const prompt = ready;
        ready = null; // each prompt can only be used once
        await prompt.prompt();
        return;
      }
      $('#install-' + system).open = true;
      dialog.showModal();
    }));
    $('#install-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

    // Keeps a copy on the device so the page still opens with no signal.
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  /* ---------- Background canvas ---------- */
  function createScenery(canvas) {
    const ctx = canvas.getContext('2d');
    const rand = (min, max) => min + Math.random() * (max - min);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const FRAME = 1000 / 30; // slow motion does not need more, and it saves battery
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let scene = null;

    const isLight = () => root.dataset.mode === 'light';

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const many = (density, max, make) =>
      Array.from({ length: Math.min(max, Math.round(width * height / density)) }, make);

    const wrap = (p, margin) => {
      if (p.y > height + margin) { p.y = -margin; p.x = rand(0, width); }
      if (p.y < -margin) { p.y = height + margin; p.x = rand(0, width); }
      if (p.x > width + margin) p.x = -margin;
      if (p.x < -margin) p.x = width + margin;
    };

    const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

    function night() {
      // Night Sky stays night, even with the light screen.
      const star = '236,241,255';

      // The Milky Way never changes, so paint it once and reuse it.
      const sky = document.createElement('canvas');
      sky.width = canvas.width;
      sky.height = canvas.height;
      const s = sky.getContext('2d');
      s.scale(canvas.width / width, canvas.height / height);
      const air = s.createLinearGradient(0, 0, 0, height);
      [[0, '#0a1230'], [.6, '#18285c'], [1, '#3a3f86']]
        .forEach(([at, color]) => air.addColorStop(at, color));
      s.fillStyle = air;
      s.fillRect(0, 0, width, height);
      s.translate(width / 2, height * .42);
      s.rotate(-.95);
      const length = Math.hypot(width, height);
      const band = Math.min(150, length * .13);
      for (let i = 0; i < 26; i++) {
        const x = (i / 25 - .5) * length;
        const y = gauss() * band * .4;
        const r = rand(.8, 1.5) * band;
        const glow = s.createRadialGradient(x, y, 0, x, y, r);
        const tint = i % 3 ? '118,146,226' : '206,150,190';
        glow.addColorStop(0, `rgba(${tint},.13)`);
        glow.addColorStop(1, `rgba(${tint},0)`);
        s.fillStyle = glow;
        s.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < length * 1.5; i++) {
        s.fillStyle = `rgba(${star},${rand(.08, .4)})`;
        const size = rand(.4, 1.1);
        s.fillRect(rand(-.5, .5) * length, gauss() * band * 1.25, size, size);
      }

      const stars = many(4200, 320, () => ({
        x: rand(0, width), y: rand(0, height), r: rand(.4, 1.35),
        base: rand(.25, .8), speed: rand(.3, 1.1), offset: rand(0, 7)
      }));
      let shooting = null;
      let nextShot = rand(8, 18);

      return (time, dt) => {
        ctx.drawImage(sky, 0, 0, width, height);
        for (const p of stars) {
          ctx.fillStyle = `rgba(${star},${p.base * (.72 + .28 * Math.sin(time * p.speed + p.offset))})`;
          dot(p.x, p.y, p.r);
        }
        if (!shooting && time > nextShot) {
          shooting = { x: rand(.1, .7) * width, y: rand(.05, .35) * height, age: 0 };
        }
        if (shooting) {
          shooting.age += dt;
          const t = shooting.age / 2.2;
          if (t >= 1) { shooting = null; nextShot = time + rand(18, 40); return; }
          const x = shooting.x + t * 230;
          const y = shooting.y + t * 95;
          const tail = ctx.createLinearGradient(x, y, x - 85, y - 35);
          tail.addColorStop(0, `rgba(${star},${.75 * Math.sin(Math.PI * t)})`);
          tail.addColorStop(1, `rgba(${star},0)`);
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 85, y - 35);
          ctx.stroke();
        }
      };
    }

    // Paint a scene's sky and land once. Only the falling things are redrawn.
    function backdrop(stops, paint) {
      const layer = document.createElement('canvas');
      layer.width = canvas.width;
      layer.height = canvas.height;
      const b = layer.getContext('2d');
      b.scale(canvas.width / width, canvas.height / height);
      const sky = b.createLinearGradient(0, 0, 0, height);
      stops.forEach(([at, color]) => sky.addColorStop(at, color));
      b.fillStyle = sky;
      b.fillRect(0, 0, width, height);
      paint(b);
      return layer;
    }

    function glow(b, x, y, r, rgb, alpha) {
      const g = b.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      b.fillStyle = g;
      b.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Returns the ground height at x, so trees and grass can stand on it.
    function hill(b, base, swell, length, phase, color) {
      const at = (x) => height * base + Math.sin(x / length + phase) * swell + Math.sin(x / (length * .41) + phase) * swell * .3;
      b.fillStyle = color;
      b.beginPath();
      b.moveTo(0, height);
      for (let x = 0; x <= width + 6; x += 6) b.lineTo(x, at(x));
      b.lineTo(width + 6, height);
      b.fill();
      return at;
    }

    function pine(b, x, y, h, color, snow) {
      for (const [fill, lift] of [[color, 0], [snow, 1]]) {
        b.fillStyle = fill;
        for (let i = 0; i < 4; i++) {
          const top = y - h + i * h * .2;
          const half = h * (.1 + i * .055);
          const drop = h * .3;
          b.beginPath();
          b.moveTo(x, top);
          if (lift) { b.lineTo(x + half * .55, top + drop * .55); b.lineTo(x + half * .1, top + drop * .42); b.lineTo(x - half * .5, top + drop * .5); }
          else { b.lineTo(x + half, top + drop); b.lineTo(x - half, top + drop); }
          b.fill();
        }
      }
      b.fillStyle = color;
      b.fillRect(x - h * .02, y - h * .12, h * .04, h * .14);
    }

    function branch(b, x, y, length, angle, thick, depth, onTip) {
      const x2 = x + Math.cos(angle) * length;
      const y2 = y + Math.sin(angle) * length;
      b.lineWidth = thick;
      b.beginPath();
      b.moveTo(x, y);
      b.lineTo(x2, y2);
      b.stroke();
      if (depth < 3) onTip(x2, y2);
      if (depth === 0) return;
      for (const turn of [rand(-.6, -.25), rand(.2, .55)]) {
        branch(b, x2, y2, length * rand(.68, .82), angle + turn, thick * .66, depth - 1, onTip);
      }
    }

    function leaf(b, size, color, vein) {
      b.fillStyle = color;
      b.beginPath();
      b.moveTo(-size, 0);
      b.quadraticCurveTo(-size * .1, -size * .85, size, 0);
      b.quadraticCurveTo(-size * .1, size * .85, -size, 0);
      b.fill();
      b.strokeStyle = vein;
      b.lineWidth = .8;
      b.beginPath();
      b.moveTo(-size * 1.35, 0);
      b.lineTo(size * .7, 0);
      b.stroke();
    }

    function winter() {
      const light = isLight();
      const land = backdrop(
        light ? [[0, '#7db8e6'], [.7, '#cfe6f6'], [1, '#eaf5fb']] : [[0, '#12305a'], [.6, '#2f659c'], [1, '#6ba3cc']],
        (b) => {
          glow(b, width * .8, height * .24, Math.min(width, height) * .42, light ? '255,255,255' : '196,216,238', light ? .8 : .26);
          hill(b, .8, 14, 210, 1, light ? '#d3e6f3' : '#6f9fc2');
          const back = hill(b, .855, 12, 160, 3, light ? '#e4f0f8' : '#8bb4d0');
          for (let x = rand(0, 20); x < width; x += rand(24, 62)) {
            pine(b, x, back(x) + 4, rand(44, 96), light ? '#3f7a72' : '#133a45', light ? '#ffffff' : '#dcecf6');
          }
          hill(b, .93, 9, 260, 5, light ? '#ffffff' : '#b3d0e3');
        });
      const color = '255,255,255';
      const flakes = many(2300, 420, () => ({
        x: rand(0, width), y: rand(0, height), depth: rand(.25, 1) ** 1.5, offset: rand(0, 7)
      }));
      return (time, dt) => {
        ctx.drawImage(land, 0, 0, width, height);
        for (const p of flakes) {
          p.y += (10 + p.depth * 34) * dt;
          p.x += (Math.sin(time * .5 + p.offset) * 12 + 5) * p.depth * dt;
          wrap(p, 8);
          ctx.fillStyle = `rgba(${color},${.25 + p.depth * .55})`;
          dot(p.x, p.y, .8 + p.depth * 3);
        }
      };
    }

    function autumn() {
      const light = isLight();
      const colors = ['#e0662a', '#f2ab35', '#c93f2b', '#d98f2e', '#ee8232'];
      const vein = light ? 'rgba(80,40,15,.35)' : 'rgba(35,18,10,.55)';
      const land = backdrop(
        light ? [[0, '#8fc4e3'], [.5, '#fbe3b4'], [1, '#f9b866']] : [[0, '#3c1d3f'], [.5, '#92382f'], [.85, '#e07a2c'], [1, '#f0a03c']],
        (b) => {
          glow(b, width * .25, height * .86, Math.min(width, height) * .7, light ? '255,214,140' : '226,136,62', light ? .6 : .3);
          hill(b, .86, 12, 230, 2, light ? '#dd9a4a' : '#7c3a1c');
          const ground = hill(b, .915, 9, 190, 4, light ? '#c27a34' : '#552712');
          b.strokeStyle = light ? '#7a5433' : '#170e09';
          b.lineCap = 'round';
          const tall = Math.min(height * .15, width * .2, 130); // stay clear of the words on a phone
          const tip = (x, y) => {
            for (let i = 0; i < 5; i++) {
              b.fillStyle = colors[Math.floor(rand(0, colors.length))];
              b.globalAlpha = .9;
              b.beginPath();
              b.arc(x + rand(-11, 11), y + rand(-9, 9), rand(2, 5), 0, 7);
              b.fill();
              b.globalAlpha = 1;
            }
          };
          for (const at of width > 700 ? [.07, .2, .82, .94] : [.1, .9]) {
            branch(b, width * at, ground(width * at) + 6, tall * rand(.42, .6), -Math.PI / 2 + rand(-.08, .08), 7, 5, tip);
          }
          for (let i = 0; i < width / 5; i++) {
            const x = rand(0, width);
            b.save();
            b.translate(x, rand(ground(x) + 4, height));
            b.rotate(rand(-.5, .5));
            b.scale(1, .5);
            b.globalAlpha = .7;
            leaf(b, rand(4, 8), colors[i % colors.length], vein);
            b.restore();
          }
        });
      const leaves = many(12500, 85, (_, i) => ({
        x: rand(0, width), y: rand(0, height), size: rand(6, 13), fall: rand(14, 32),
        angle: rand(0, 7), spin: rand(-.6, .6), offset: rand(0, 7), color: colors[i % colors.length]
      }));
      return (time, dt) => {
        ctx.drawImage(land, 0, 0, width, height);
        for (const p of leaves) {
          p.y += p.fall * dt;
          p.x += (9 + Math.sin(time * .7 + p.offset) * 26) * dt;
          p.angle += p.spin * dt;
          wrap(p, 20);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, .4 + .6 * Math.abs(Math.sin(time * .6 + p.offset)));
          ctx.globalAlpha = .95;
          leaf(ctx, p.size, p.color, vein);
          ctx.restore();
        }
      };
    }

    function spring() {
      const light = isLight();
      const petals = ['#ff9dbd', '#ffc4d6', '#f57fa6'];
      const land = backdrop(
        light ? [[0, '#7cc6ec'], [.65, '#d4eee6'], [1, '#d6efa6']] : [[0, '#123f5c'], [.6, '#2b8079'], [1, '#8cc27a']],
        (b) => {
          glow(b, width * .75, height * .8, Math.min(width, height) * .65, light ? '255,246,196' : '196,214,140', light ? .7 : .17);
          hill(b, .84, 13, 220, 1, light ? '#9ace6b' : '#4c9a55');
          const meadow = hill(b, .905, 10, 170, 3, light ? '#74b84a' : '#2f7a3f');
          b.lineCap = 'round';
          for (let i = 0; i < width / 2.2; i++) {
            const x = rand(0, width);
            const y = rand(meadow(x), height);
            const tall = rand(8, 24);
            b.strokeStyle = light ? (i % 2 ? '#4f9a35' : '#8fd05f') : (i % 2 ? '#58b257' : '#256835');
            b.lineWidth = rand(.8, 1.8);
            b.beginPath();
            b.moveTo(x, y + 6);
            b.quadraticCurveTo(x, y - tall * .5, x + rand(-6, 6), y - tall);
            b.stroke();
          }
          const blooms = ['#ff8fb3', '#fffaf0', '#ffd23f', '#b794f6'];
          for (let i = 0; i < width / 13; i++) {
            const x = rand(0, width);
            const y = rand(meadow(x) - 8, height - 6);
            const r = rand(1.8, 3.6);
            b.globalAlpha = .96;
            b.fillStyle = blooms[i % blooms.length];
            for (let k = 0; k < 5; k++) {
              b.beginPath();
              b.arc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * .72, 0, 7);
              b.fill();
            }
            b.fillStyle = light ? '#b98a2a' : '#8a6a2c';
            b.beginPath();
            b.arc(x, y, r * .5, 0, 7);
            b.fill();
            b.globalAlpha = 1;
          }
          // A blossoming limb reaching in from the top corner.
          b.strokeStyle = light ? '#8a5a48' : '#4a2f2c';
          const reach = Math.min(width * .075, 105);
          branch(b, width + 8, height * .1, reach, Math.PI * .93, 6, 4, (x, y) => {
            for (let i = 0; i < 4; i++) {
              b.fillStyle = petals[i % petals.length];
              b.globalAlpha = .95;
              b.beginPath();
              b.arc(x + rand(-8, 8), y + rand(-8, 8), rand(2, 4.6), 0, 7);
              b.fill();
              b.globalAlpha = 1;
            }
          });
        });
      const mote = light ? '255,255,235' : '255,250,190';
      const motes = many(13000, 80, () => ({
        x: rand(0, width), y: rand(0, height), r: rand(1, 2.4), rise: rand(4, 11), offset: rand(0, 7)
      }));
      const falling = many(15000, 60, (_, i) => ({
        x: rand(0, width), y: rand(0, height), size: rand(3.5, 6.5), fall: rand(10, 22),
        angle: rand(0, 7), spin: rand(-.7, .7), offset: rand(0, 7), color: petals[i % petals.length]
      }));
      return (time, dt) => {
        ctx.drawImage(land, 0, 0, width, height);
        for (const p of motes) {
          p.y -= p.rise * dt;
          p.x += Math.sin(time * .3 + p.offset) * 9 * dt;
          wrap(p, 12);
          const shine = .5 + .5 * Math.sin(time * .8 + p.offset);
          ctx.fillStyle = `rgba(${mote},${.04 + shine * .1})`;
          dot(p.x, p.y, p.r * 3.6);
          ctx.fillStyle = `rgba(${mote},${.2 + shine * .5})`;
          dot(p.x, p.y, p.r);
        }
        for (const p of falling) {
          p.y += p.fall * dt;
          p.x -= (7 + Math.sin(time * .6 + p.offset) * 18) * dt;
          p.angle += p.spin * dt;
          wrap(p, 12);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = .8;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * (.3 + .3 * Math.abs(Math.sin(time * .7 + p.offset))), 0, 0, 7);
          ctx.fill();
          ctx.restore();
        }
      };
    }

    const MAKERS = { night, winter, autumn, spring };
    let time = 0;

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const elapsed = now - last;
      if (elapsed < FRAME - 2) return;
      last = now;
      const dt = Math.min(elapsed, 100) / 1000;
      time += dt;
      ctx.clearRect(0, 0, width, height);
      scene(time, dt);
    };

    const stop = () => { cancelAnimationFrame(frame); frame = 0; };

    const start = () => {
      stop();
      resize();
      time = 0;
      const make = MAKERS[root.dataset.scene];
      if (!make || !width || !height) return; // "Still" has nothing to draw
      scene = make();
      if (root.dataset.motion === 'off') { ctx.clearRect(0, 0, width, height); scene(0, 0); return; } // one quiet, unmoving frame
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    let resizeTimer;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // Phone toolbars sliding away also fire "resize". Ignore those.
        const changed = canvas.clientWidth !== width || canvas.clientHeight !== height;
        if (changed && !document.hidden) start();
      }, 200);
    });

    return { start, stop };
  }
})();
