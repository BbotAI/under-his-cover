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

  document.addEventListener('DOMContentLoaded', () => {
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    setUpLayout($);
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
    reduceMotion.addEventListener('change', () => scenery.start());
    if (!document.hidden) scenery.start();
  });

  /* ---------- Layout ---------- */
  function setUpLayout($) {
    const banner = $('.crisis');
    const measure = () => root.style.setProperty('--banner', banner.offsetHeight + 'px');
    measure();
    new ResizeObserver(measure).observe(banner);

    // Dim the background once the reader is past the welcome screen.
    new IntersectionObserver(([entry]) => {
      root.classList.toggle('reading', !entry.isIntersecting);
    }, { rootMargin: '-45% 0px 0px' }).observe($('.hero'));

    // Tuck the Atmosphere button away while reading down. Scrolling up brings it back.
    let lastY = scrollY;
    addEventListener('scroll', () => {
      if (Math.abs(scrollY - lastY) < 8) return;
      root.classList.toggle('tucked', scrollY > lastY && scrollY > 200 && $('#drawer').hidden);
      lastY = scrollY;
    }, { passive: true });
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

  /* ---------- Breathing guide: 4 in, 4 hold, 6 out ---------- */
  function setUpBreathing($, $$) {
    const dialog = $('#breath');
    const orb = $('#orb');
    const phaseText = $('#phase');
    const countText = $('#count');
    const PHASES = [
      { name: 'in', label: 'Breathe in', seconds: 4 },
      { name: 'hold', label: 'Hold', seconds: 4 },
      { name: 'out', label: 'Breathe out', seconds: 6 }
    ];
    let timer = null;
    let phase = 0;
    let left = 0;

    const tick = () => {
      if (left === 0) {
        const next = PHASES[phase];
        phaseText.textContent = next.label;
        orb.className = 'orb ' + next.name;
        left = next.seconds;
        phase = (phase + 1) % PHASES.length;
      }
      countText.textContent = left;
      left -= 1;
    };

    const stop = () => {
      clearTimeout(timer);
      clearInterval(timer);
      timer = null;
    };

    const begin = () => {
      stop();
      phase = 0;
      left = 0;
      orb.className = 'orb';
      phaseText.textContent = 'Get comfortable';
      countText.textContent = '';
      timer = setTimeout(() => {
        tick();
        timer = setInterval(tick, 1000);
      }, 2000);
    };

    $$('[data-breathe]').forEach((button) => button.addEventListener('click', () => {
      dialog.showModal();
      begin();
    }));
    $('#breath-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', stop);
    document.addEventListener('visibilitychange', () => {
      if (!dialog.open) return;
      if (document.hidden) stop(); else begin();
    });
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
    $$('input[name="sound"]').forEach((input) => input.addEventListener('change', () => {
      mixer.play(input.value);
      const on = input.value !== 'off';
      pillSound.textContent = on ? ': ' + input.nextElementSibling.textContent : '';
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
      const star = light ? '64,84,124' : '226,233,250';

      // The Milky Way never changes, so paint it once and reuse it.
      const sky = document.createElement('canvas');
      sky.width = canvas.width;
      sky.height = canvas.height;
      const s = sky.getContext('2d');
      s.scale(canvas.width / width, canvas.height / height);
      s.translate(width / 2, height * .42);
      s.rotate(-.95);
      const length = Math.hypot(width, height);
      const band = Math.min(150, length * .13);
      for (let i = 0; i < 26; i++) {
        const x = (i / 25 - .5) * length;
        const y = gauss() * band * .4;
        const r = rand(.8, 1.5) * band;
        const glow = s.createRadialGradient(x, y, 0, x, y, r);
        const tint = light ? '120,140,185' : (i % 3 ? '116,138,196' : '178,152,150');
        glow.addColorStop(0, `rgba(${tint},${light ? .06 : .075})`);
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

    function winter() {
      const color = isLight() ? '104,130,156' : '228,237,246';
      const flakes = many(6500, 170, () => {
        const depth = rand(.3, 1);
        return { x: rand(0, width), y: rand(0, height), depth, offset: rand(0, 7) };
      });
      return (time, dt) => {
        for (const p of flakes) {
          p.y += p.depth * 24 * dt;
          p.x += Math.sin(time * .4 + p.offset) * 8 * p.depth * dt;
          wrap(p, 6);
          ctx.fillStyle = `rgba(${color},${.15 + p.depth * .45})`;
          dot(p.x, p.y, p.depth * 2.3);
        }
      };
    }

    function autumn() {
      const colors = ['178,96,46', '196,136,60', '146,68,44', '160,118,66'];
      const alpha = isLight() ? .42 : .5;
      const leaves = many(26000, 38, () => ({
        x: rand(0, width), y: rand(0, height), size: rand(5, 11), fall: rand(9, 20),
        angle: rand(0, 7), spin: rand(-.35, .35), offset: rand(0, 7),
        color: colors[Math.floor(rand(0, colors.length))]
      }));
      return (time, dt) => {
        for (const p of leaves) {
          p.y += p.fall * dt;
          p.x += (5 + Math.sin(time * .5 + p.offset) * 15) * dt;
          p.angle += p.spin * dt;
          wrap(p, 16);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, .45 + .4 * Math.abs(Math.sin(time * .45 + p.offset)));
          ctx.fillStyle = `rgba(${p.color},${alpha})`;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.quadraticCurveTo(0, -p.size * .85, p.size, 0);
          ctx.quadraticCurveTo(0, p.size * .85, -p.size, 0);
          ctx.fill();
          ctx.restore();
        }
      };
    }

    function spring() {
      const color = isLight() ? '112,138,92' : '206,220,172';
      const motes = many(15000, 70, () => ({
        x: rand(0, width), y: rand(0, height), r: rand(1, 2.8), rise: rand(3, 9), offset: rand(0, 7)
      }));
      return (time, dt) => {
        for (const p of motes) {
          p.y -= p.rise * dt;
          p.x += Math.sin(time * .3 + p.offset) * 7 * dt;
          wrap(p, 12);
          const glow = .5 + .5 * Math.sin(time * .5 + p.offset);
          ctx.fillStyle = `rgba(${color},${.05 + glow * .07})`;
          dot(p.x, p.y, p.r * 3.4);
          ctx.fillStyle = `rgba(${color},${.2 + glow * .35})`;
          dot(p.x, p.y, p.r);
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
      if (reduceMotion.matches) { scene(0, 0); return; } // one quiet, unmoving frame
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

    const SOUNDS = {
      rain(kit) {
        const wash = kit.gain(.5);
        kit.run(kit.noise('pink', kit.filter('highpass', 350, .3, kit.filter('lowpass', 3800, .3, wash))));
        kit.run(kit.noise('brown', kit.filter('lowpass', 320, .3, kit.gain(.35))));
        kit.sway(wash.gain, .06, .08);
        kit.repeat(() => pop(kit, 'bandpass', 1400 + Math.random() * 2600, 6, .05 + Math.random() * .1, .05), 40, 190);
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
      },
      drone(kit) {
        const warm = kit.filter('lowpass', 420, .4, kit.gain(.55));
        [[65.4, .34], [65.75, .3], [98.1, .22], [130.8, .16], [131.3, .13], [196.2, .05]].forEach(([hertz, loud], i) => {
          const voice = kit.gain(loud, warm);
          kit.run(kit.tone(hertz, voice));
          kit.sway(voice.gain, .03 + i * .011, loud * .4);
        });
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
