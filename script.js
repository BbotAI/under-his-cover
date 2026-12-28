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

  // Runs before first paint so a saved light screen never flashes dark.
  root.classList.add('js');
  if (store.get('uhc-mode') === 'light') root.dataset.mode = 'light';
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
    setUpCrisis($);
    setUpPanels($$);
    setUpSharing($, $$);
    setUpBreathing($, $$);
    const scenery = createScenery($('#sky'));
    const mixer = createMixer();
    setUpAtmosphere($, $$, scenery, mixer);

    const onVisibility = () => {
      if (document.hidden) { scenery.stop(); mixer.pause(); }
      else { scenery.start(); mixer.resume(); }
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

  /* ---------- Crisis help: open on purpose, close by tapping away ---------- */
  function setUpCrisis($) {
    const menu = $('.crisis-menu');
    document.addEventListener('pointerdown', (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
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
    openFromHash();
  }

  /* ---------- Share and copy ---------- */
  function setUpSharing($, $$) {
    const base = $('link[rel="canonical"]').href;
    const toast = $('#toast');
    let toastTimer;

    const say = (message) => {
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
    };

    const copy = async (url) => {
      try {
        await navigator.clipboard.writeText(url);
        say('Link copied. Paste it in a text.');
      } catch {
        say('Couldn’t copy. The link is ' + url);
      }
    };

    $$('[data-share]').forEach((button) => {
      button.addEventListener('click', async () => {
        const id = button.dataset.share;
        const url = id ? base + '#' + id : base;
        if (!navigator.share) return copy(url);
        try {
          await navigator.share({
            title: 'Under His Cover',
            text: 'Thinking of you. No need to answer. This is a quiet page for a hard night.',
            url
          });
        } catch (error) {
          if (error.name !== 'AbortError') copy(url);
        }
      });
    });

    $$('[data-copy]').forEach((button) => button.addEventListener('click', () => copy(base)));
  }

  /* ---------- Breathing guide: 4 in, 4 hold, 6 out, repeat ---------- */
  function setUpBreathing($, $$) {
    const dialog = $('#breath');
    const orb = $('#orb');
    const phaseText = $('#phase');
    const countText = $('#count');
    const toggle = $('#breath-toggle');
    const stopButton = $('#breath-stop');
    const voice = $('#breath-voice');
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
    let speaking = false;

    const speech = window.speechSynthesis;
    voice.hidden = !speech;
    const say = (words) => {
      if (!speech) return;
      speech.cancel();
      if (!speaking) return;
      const line = new SpeechSynthesisUtterance(words);
      line.rate = .85;
      line.volume = .8;
      speech.speak(line);
    };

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
      say(label);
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
      speech?.cancel();
      toggle.textContent = 'Resume';
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
      phase = -1;
      elapsed = 0;
      movement?.cancel();
      movement = null;
      speech?.cancel();
      dialog.dataset.phase = 'ready';
      phaseText.textContent = 'Press Start when you’re ready.';
      countText.textContent = '';
      toggle.textContent = 'Start';
      stopButton.disabled = true;
    };

    $$('[data-breathe]').forEach((button) => button.addEventListener('click', () => {
      stop();
      dialog.showModal();
      toggle.focus();
    }));
    toggle.addEventListener('click', () => (timer ? pause() : run()));
    stopButton.addEventListener('click', () => { stop(); toggle.focus(); });
    voice.addEventListener('click', () => {
      speaking = !speaking;
      voice.setAttribute('aria-pressed', String(speaking));
      voice.textContent = speaking ? 'Voice: On' : 'Voice: Off';
      say(timer ? PHASES[phase].label : 'Voice is on');
    });
    $('#breath-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      stop();
      $('.breath-help').open = false;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  }

  /* ---------- Atmosphere drawer ---------- */
  function setUpAtmosphere($, $$, scenery, mixer) {
    const pill = $('#pill');
    const drawer = $('#drawer');
    const pillSound = $('#pill-sound');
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
    check('sound', 'off'); // sound never starts by itself
    themeColor.content = getComputedStyle(root).getPropertyValue('--help-bg').trim();

    $$('input[name="scene"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.scene = input.value;
      store.set('uhc-scene', input.value);
      scenery.start();
    }));
    $$('input[name="mode"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.mode = input.value;
      store.set('uhc-mode', input.value);
      scenery.start();
    }));
    $$('input[name="motion"]').forEach((input) => input.addEventListener('change', () => {
      root.dataset.motion = input.value;
      store.set('uhc-motion', input.value);
      scenery.start();
    }));
    $$('input[name="sound"]').forEach((input) => input.addEventListener('change', () => {
      mixer.play(input.value);
      const on = input.value !== 'off';
      pillSound.textContent = on ? '\u00a0♪' : '';
      pill.setAttribute('aria-label', on ? 'Atmosphere, sound is on' : 'Atmosphere');
    }));

    const volume = $('#volume');
    mixer.setVolume(volume.value / 100);
    volume.addEventListener('input', () => mixer.setVolume(volume.value / 100));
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
      const light = isLight();
      const star = light ? '255,255,255' : '236,241,255';

      // The Milky Way never changes, so paint it once and reuse it.
      const sky = document.createElement('canvas');
      sky.width = canvas.width;
      sky.height = canvas.height;
      const s = sky.getContext('2d');
      s.scale(canvas.width / width, canvas.height / height);
      const air = s.createLinearGradient(0, 0, 0, height);
      (light ? [[0, '#8fb0ea'], [.55, '#d9c3ea'], [1, '#ffd0a6']] : [[0, '#0a1230'], [.6, '#18285c'], [1, '#3a3f86']])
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
        const tint = light ? '255,255,255' : (i % 3 ? '118,146,226' : '206,150,190');
        glow.addColorStop(0, `rgba(${tint},${light ? .16 : .13})`);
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

  /* ---------- Sound: made in the browser with Web Audio, no files ---------- */
  function createMixer() {
    let audio = null;   // AudioContext, created only after someone picks a sound
    let master = null;
    let current = null; // { out, stop } for the sound playing now
    let chosen = 'off';
    let volume = .45;
    let suspendTimer;
    const noise = {};

    const level = () => volume * volume * 1.6; // closer to how ears judge loudness

    function noiseBuffer(type) {
      if (noise[type]) return noise[type];
      const seconds = 6;
      const rate = audio.sampleRate;
      const overlap = Math.floor(rate / 2);
      const total = seconds * rate;
      const raw = new Float32Array(total + overlap);
      let brown = 0, b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          brown = (brown + .02 * white) / 1.02;
          raw[i] = brown * 3.5;
        } else if (type === 'pink') {
          b0 = .99765 * b0 + white * .099046;
          b1 = .963 * b1 + white * .2965164;
          b2 = .57 * b2 + white * 1.0526913;
          raw[i] = (b0 + b1 + b2 + white * .1848) * .16;
        } else {
          raw[i] = white;
        }
      }
      // Blend the end into the start so the loop has no click.
      const buffer = audio.createBuffer(1, total, rate);
      const data = buffer.getChannelData(0);
      data.set(raw.subarray(0, total));
      for (let i = 0; i < overlap; i++) {
        const t = i / overlap;
        data[i] = raw[i] * Math.sqrt(t) + raw[total + i] * Math.sqrt(1 - t);
      }
      return (noise[type] = buffer);
    }

    // Each sound gets its own small kit, so stopping it stops everything it made.
    function createKit() {
      const out = audio.createGain();
      out.gain.value = 0;
      out.connect(master);
      const sources = new Set();
      const timers = new Set();

      const kit = {
        out,
        gain(value, to = out) {
          const node = audio.createGain();
          node.gain.value = value;
          node.connect(to);
          return node;
        },
        filter(type, frequency, q, to) {
          const node = audio.createBiquadFilter();
          node.type = type;
          node.frequency.value = frequency;
          node.Q.value = q;
          node.connect(to);
          return node;
        },
        run(source, at = audio.currentTime, until) {
          sources.add(source);
          source.onended = () => { sources.delete(source); source.disconnect(); };
          if (source.buffer) source.start(at, Math.random() * (source.buffer.duration - .5));
          else source.start(at);
          if (until) source.stop(until);
          return source;
        },
        noise(type, to) {
          const source = audio.createBufferSource();
          source.buffer = noiseBuffer(type);
          source.loop = true;
          source.connect(to);
          return source;
        },
        tone(frequency, to) {
          const source = audio.createOscillator();
          source.frequency.value = frequency;
          source.connect(to);
          return source;
        },
        // Slowly moves a setting up and down, like a gust or a swell.
        sway(param, hertz, depth) {
          kit.run(kit.tone(hertz, kit.gain(depth, param)));
        },
        repeat(task, minMs, maxMs) {
          const again = () => {
            const id = setTimeout(() => { timers.delete(id); task(); again(); }, minMs + Math.random() * (maxMs - minMs));
            timers.add(id);
          };
          again();
        },
        stop(fade) {
          timers.forEach(clearTimeout);
          timers.clear();
          const now = audio.currentTime;
          out.gain.cancelScheduledValues(now);
          out.gain.setTargetAtTime(0, now, fade / 4);
          sources.forEach((source) => source.stop(now + fade));
          setTimeout(() => out.disconnect(), fade * 1000 + 200);
        }
      };
      return kit;
    }

    // One tiny burst of filtered noise: a raindrop or an ember.
    function pop(kit, type, frequency, q, loudness, length) {
      const now = audio.currentTime + .02;
      const envelope = kit.gain(0);
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(loudness, now + .002);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + length);
      const filter = kit.filter(type, frequency, q, envelope);
      const source = kit.noise('white', filter);
      kit.run(source, now, now + length + .02);
      source.addEventListener('ended', () => { filter.disconnect(); envelope.disconnect(); });
    }

    function rainfall(kit, { loud, tone, body, drops, drop }) {
      const wash = kit.gain(loud);
      kit.run(kit.noise('pink', kit.filter('highpass', 350, .3, kit.filter('lowpass', tone, .3, wash))));
      kit.run(kit.noise('brown', kit.filter('lowpass', 320, .3, kit.gain(body))));
      kit.sway(wash.gain, .06, loud * .16);
      kit.repeat(() => pop(kit, 'bandpass', 1400 + Math.random() * 2600, 6, (.5 + Math.random()) * drop, .05), ...drops);
    }

    const any = (min, max) => min + Math.random() * (max - min);

    // Open air with a soft echo, so each bird sits out in the distance.
    function outdoors(kit, breeze = .07) {
      const air = kit.gain(breeze);
      kit.run(kit.noise('pink', kit.filter('bandpass', 700, .4, air)));
      kit.sway(air.gain, .07, breeze * .4);
      const echo = audio.createDelay(1);
      echo.delayTime.value = .19;
      const feedback = kit.gain(.32, echo);
      echo.connect(kit.filter('lowpass', 2600, .3, feedback));
      echo.connect(kit.gain(.3));

      const note = (to, at, from, end, length, loud) => {
        const envelope = kit.gain(0, to);
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(loud, at + length * .25);
        envelope.gain.linearRampToValueAtTime(0, at + length);
        const voice = kit.tone(from, envelope);
        voice.frequency.setValueAtTime(from, at);
        voice.frequency.exponentialRampToValueAtTime(end, at + length);
        kit.run(voice, at, at + length + .02);
        voice.addEventListener('ended', () => envelope.disconnect());
      };

      // Each entry in gaps is one bird: the shortest and longest wait between songs.
      const perform = (songs, gaps) => {
        const sing = () => {
          const spot = kit.gain(1);
          if (audio.createStereoPanner) {
            const pan = audio.createStereoPanner();
            pan.pan.value = any(-.8, .8);
            spot.disconnect();
            spot.connect(pan);
            pan.connect(kit.out);
          }
          spot.connect(echo);
          songs[Math.floor(Math.random() * songs.length)](spot, audio.currentTime + .05, any(.05, .17));
          setTimeout(() => spot.disconnect(), 6000);
        };
        sing();
        gaps.forEach(([min, max]) => kit.repeat(sing, min, max));
      };
      return { note, perform };
    }

    const SOUNDS = {
      rain(kit) {
        rainfall(kit, { loud: .5, tone: 3800, body: .35, drops: [40, 190], drop: .1 });
      },
      steady(kit) {
        rainfall(kit, { loud: .8, tone: 5200, body: .6, drops: [18, 70], drop: .12 });
      },
      roof(kit) {
        rainfall(kit, { loud: .26, tone: 2200, body: .5, drops: [400, 900], drop: .04 });
        // Two layers of taps: the near ones ring a little, like thin metal.
        kit.repeat(() => pop(kit, 'bandpass', 700 + Math.random() * 900, 9, .16 + Math.random() * .3, .07), 14, 60);
        kit.repeat(() => pop(kit, 'bandpass', 1900 + Math.random() * 1500, 12, .08 + Math.random() * .16, .05), 25, 110);
      },
      thunder(kit) {
        rainfall(kit, { loud: .55, tone: 3600, body: .45, drops: [35, 150], drop: .1 });
        const roll = () => {
          // Slow to arrive and slow to leave, so it never cracks or startles.
          const start = audio.currentTime + .05;
          const envelope = kit.gain(0);
          const low = kit.filter('lowpass', 95 + Math.random() * 70, .5, envelope);
          let at = start;
          envelope.gain.setValueAtTime(0, at);
          for (const loud of [.7, .4, .85, .3, .5, .15]) {
            at += .8 + Math.random() * .8;
            envelope.gain.linearRampToValueAtTime(loud * 1.1, at);
          }
          envelope.gain.linearRampToValueAtTime(0, at + 3);
          kit.run(kit.noise('brown', low), start, at + 3.1);
        };
        kit.repeat(roll, 9000, 26000);
      },
      waves(kit) {
        kit.run(kit.noise('brown', kit.filter('lowpass', 240, .3, kit.gain(.4))));
        const wave = () => {
          const start = audio.currentTime + .05;
          const rise = 3 + Math.random() * 1.6;
          const fall = 5 + Math.random() * 2.5;
          const loud = .5 + Math.random() * .4;
          const swell = kit.gain(0);
          const wash = kit.filter('lowpass', 350, .3, swell);
          swell.gain.setValueAtTime(0, start);
          swell.gain.linearRampToValueAtTime(loud, start + rise);
          swell.gain.setTargetAtTime(0, start + rise + .2, fall / 4.5);
          wash.frequency.setValueAtTime(350, start);
          wash.frequency.exponentialRampToValueAtTime(2600, start + rise);
          wash.frequency.exponentialRampToValueAtTime(500, start + rise + fall);
          kit.run(kit.noise('pink', wash), start, start + rise + fall + 1);
        };
        wave();
        kit.repeat(wave, 5500, 8500);
      },
      birds(kit) {
        const { note, perform } = outdoors(kit);
        perform([
          // Robin: a loose run of rising and falling whistles.
          (to, at, loud) => {
            for (let i = 0, n = 4 + Math.floor(any(0, 4)); i < n; i++) {
              const pitch = any(1900, 2900);
              note(to, at, pitch, pitch * any(.82, 1.25), any(.12, .22), loud);
              at += any(.2, .34);
            }
          },
          // Chickadee: two long, clear notes, the second one lower.
          (to, at, loud) => {
            note(to, at, 3150, 3080, .42, loud * .8);
            note(to, at + .5, 2650, 2600, .5, loud * .8);
          },
          // Sparrow: one opening whistle, then a quick trill.
          (to, at, loud) => {
            note(to, at, 2500, 2550, .24, loud * .8);
            for (let i = 0; i < 9; i++) note(to, at + .32 + i * .075, 3300, 2800, .06, loud * .55);
          }
        ], [[900, 3800], [4000, 9000]]);
      },
      meadowlark(kit) {
        // Slow flute-like whistles that tumble downhill, over open grass.
        const { note, perform } = outdoors(kit, .13);
        perform([
          (to, at, loud) => {
            note(to, at, 2250, 2200, .3, loud);
            note(to, at + .36, 2750, 2650, .26, loud);
            [2500, 2150, 2350, 1850, 1600].forEach((pitch, i) => note(to, at + .7 + i * .13, pitch, pitch * .9, .13, loud * .85));
          },
          (to, at, loud) => {
            note(to, at, 2900, 2500, .34, loud);
            note(to, at + .42, 2350, 2300, .3, loud);
            [2600, 2050, 1750].forEach((pitch, i) => note(to, at + .8 + i * .17, pitch, pitch * .88, .17, loud * .85));
          }
        ], [[3200, 7500], [6000, 14000]]);
      },
      dove(kit) {
        // "Coo-OO-oo, oo, oo": low, soft, and in no hurry.
        const { note, perform } = outdoors(kit);
        perform([
          (to, at, loud) => {
            note(to, at, 430, 480, .36, loud * 1.3);
            note(to, at + .34, 480, 640, .24, loud * 1.7);
            note(to, at + .56, 640, 455, .5, loud * 1.7);
            [1.45, 2.3, 3.15].forEach((wait) => note(to, at + wait, 470, 450, .58, loud * 1.5));
          }
        ], [[5500, 11000], [9000, 19000]]);
      },
      quail(kit) {
        // The bird that says its own name: "bob-WHITE!"
        const { note, perform } = outdoors(kit, .13);
        perform([
          (to, at, loud) => {
            note(to, at, 1650, 1720, .2, loud * .55);
            note(to, at + .42, 1750, 2750, .36, loud);
          },
          (to, at, loud) => {
            note(to, at, 1600, 1640, .16, loud * .35);
            note(to, at + .36, 1650, 1720, .2, loud * .55);
            note(to, at + .78, 1750, 2750, .36, loud);
          }
        ], [[3000, 7000], [7000, 15000]]);
      },
      owl(kit) {
        const { note, perform } = outdoors(kit, .05);
        // Crickets: soft pulses that come and go.
        const chorus = kit.gain(.5);
        kit.sway(chorus.gain, .05, .25);
        const chirp = (pitch, loud) => () => {
          const at = audio.currentTime + .05;
          for (let i = 0; i < 3; i++) note(chorus, at + i * .055, pitch, pitch, .045, loud);
        };
        kit.repeat(chirp(4300, .022), 520, 640);
        kit.repeat(chirp(4650, .015), 700, 880);
        // Great horned owl: "hoo, h-hoo, hoo, hoo".
        perform([
          (to, at, loud) => {
            [[0, .34], [.62, .13], [.8, .36], [1.5, .4], [2.2, .44]].forEach(([wait, length]) => {
              note(to, at + wait, 345, 325, length, loud * 2);
            });
          }
        ], [[9000, 18000]]);
      },
      wind(kit) {
        const body = kit.gain(.8);
        const low = kit.filter('lowpass', 420, .6, body);
        kit.run(kit.noise('brown', low));
        kit.sway(low.frequency, .07, 170);
        kit.sway(body.gain, .045, .28);
        const airGain = kit.gain(.13);
        const air = kit.filter('bandpass', 620, 2.2, airGain);
        kit.run(kit.noise('pink', air));
        kit.sway(air.frequency, .053, 210);
        kit.sway(airGain.gain, .083, .09);
      },
      fire(kit) {
        const glow = kit.gain(.55);
        kit.run(kit.noise('brown', kit.filter('lowpass', 260, .4, glow)));
        kit.sway(glow.gain, .19, .1);
        kit.run(kit.noise('pink', kit.filter('bandpass', 900, .5, kit.gain(.05))));
        kit.repeat(() => pop(kit, 'bandpass', 900 + Math.random() * 2600, 2.5, .06 + Math.random() * .2, .02 + Math.random() * .05), 60, 480);
        kit.repeat(() => pop(kit, 'lowpass', 700, 1, .3, .11), 2200, 6500);
      }
    };

    function startChosen(fade) {
      if (chosen === 'off' || current) return;
      current = createKit();
      SOUNDS[chosen](current);
      const now = audio.currentTime;
      current.out.gain.setValueAtTime(0, now);
      current.out.gain.linearRampToValueAtTime(1, now + fade);
    }

    function stopCurrent(fade) {
      if (current) current.stop(fade);
      current = null;
    }

    const wake = () => {
      clearTimeout(suspendTimer);
      return audio.resume().catch(() => {});
    };
    const sleepAfter = (ms) => {
      clearTimeout(suspendTimer);
      suspendTimer = setTimeout(() => audio.suspend().catch(() => {}), ms);
    };

    return {
      play(name) {
        chosen = name;
        if (name === 'off' && !audio) return;
        if (!audio) {
          audio = new (window.AudioContext || window.webkitAudioContext)();
          master = audio.createGain();
          master.gain.value = level();
          master.connect(audio.destination);
        }
        stopCurrent(1.5);
        if (name === 'off') { sleepAfter(1800); return; }
        wake();
        startChosen(2.5);
      },
      setVolume(value) {
        volume = value;
        if (master) master.gain.setTargetAtTime(level(), audio.currentTime, .08);
      },
      pause() {
        if (!audio) return;
        stopCurrent(.6);
        sleepAfter(900);
      },
      resume() {
        if (!audio || chosen === 'off') return;
        wake();
        startChosen(4);
      }
    };
  }
})();
