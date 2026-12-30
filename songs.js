/* Songs. Nothing plays until somebody taps one.
   The songs themselves are in assets/songs, and their buttons are in index.html. */
(() => {
  'use strict';

  const KEY = 'uhc-song'; // which song and where in it, until the tab closes
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  const write = (value) => { try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* fine without it */ } };
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const say = (detail) => dispatchEvent(new CustomEvent('uhc-say', { detail }));

  document.addEventListener('DOMContentLoaded', () => {
    const $$ = (selector) => [...document.querySelectorAll(selector)];
    const opener = document.getElementById('songs-btn');
    const drawer = document.getElementById('songs');
    const bars = $$('.song-bar');
    const stops = $$('.tour [data-at]');
    const audio = new Audio();
    audio.preload = 'none';
    let song = '';       // the one that is loaded
    let resumeAt = 0;    // where to pick up, until the song has loaded that far
    let leaving = false; // true while going to another page

    /* ---------- Show what is happening ---------- */
    const show = () => {
      const playing = !audio.paused;
      opener.classList.toggle('on', playing);
      opener.setAttribute('aria-label', playing ? 'Songs, playing now' : 'Songs');
      $$('[data-song]').forEach((button) => {
        const mine = button.dataset.song === song;
        button.classList.toggle('current', mine);
        button.setAttribute('aria-pressed', String(mine && playing));
        const word = button.querySelector('[data-word]');
        if (word) word.textContent = !mine ? 'Play the song' : playing ? 'Pause' : resumeAt || audio.currentTime > 0 ? 'Keep playing' : 'Play the song';
      });
      tick();
    };
    const tick = () => {
      const { currentTime: time, duration } = audio;
      bars.forEach((bar) => {
        bar.hidden = !song || !duration || (bar.dataset.seek && bar.dataset.seek !== song);
        if (bar.hidden) return;
        const range = bar.querySelector('input');
        range.max = Math.floor(duration);
        range.value = time;
        range.setAttribute('aria-valuetext', `${clock(time)} of ${clock(duration)}`);
        bar.querySelector('span').textContent = `${clock(time)} / ${clock(duration)}`;
      });
      // The song's walk through the site: light up the place it is singing about.
      const singing = song === 'under-his-cover' && (time > 0 || !audio.paused)
        ? stops.filter((stop) => +stop.dataset.at <= time).pop() : null;
      stops.forEach((stop) => stop.classList.toggle('now-singing', stop === singing));
    };
    const save = () => { if (song && !leaving) write({ song, time: resumeAt || audio.currentTime, playing: !audio.paused }); };

    /* ---------- Play ---------- */
    const load = (id, time = 0) => {
      song = id;
      resumeAt = time;
      audio.src = `assets/songs/${id}.mp3`;
      if (!('mediaSession' in navigator)) return;
      const { name } = document.querySelector(`#songs [data-song="${id}"]`).dataset;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: name, artist: 'Under His Cover',
        artwork: [{ src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
      });
    };
    const play = (id) => {
      if (id !== song || audio.error) load(id, id === song ? resumeAt || audio.currentTime : 0);
      audio.play().catch((error) => {
        if (error.name !== 'AbortError') say('That song couldn’t load. Check your signal and try again.');
        show();
      });
    };

    $$('[data-song]').forEach((button) => button.addEventListener('click', () => {
      if (button.dataset.song === song && !audio.paused) audio.pause(); else play(button.dataset.song);
    }));
    bars.forEach((bar) => bar.querySelector('input').addEventListener('input', (event) => {
      audio.currentTime = +event.target.value;
    }));
    audio.addEventListener('loadedmetadata', () => {
      if (resumeAt) audio.currentTime = resumeAt;
      resumeAt = 0;
    });
    ['play', 'pause', 'ended', 'loadedmetadata', 'emptied'].forEach((name) => audio.addEventListener(name, show));
    ['play', 'pause', 'timeupdate', 'seeked'].forEach((name) => audio.addEventListener(name, save));
    ['timeupdate', 'seeked'].forEach((name) => audio.addEventListener(name, tick));
    audio.addEventListener('ended', () => { audio.currentTime = 0; });

    /* ---------- Keep going from page to page ---------- */
    const pickUp = () => {
      const last = read();
      if (!last || !document.querySelector(`#songs [data-song="${CSS.escape(String(last.song))}"]`)) return;
      load(last.song, +last.time || 0);
      if (!last.playing) { show(); return; }
      // Some phones, iPhones most of all, want a fresh tap on every page.
      audio.play().catch((error) => {
        if (error.name === 'NotAllowedError') say('Tap the music note to keep listening.');
        save();
        show();
      });
    };
    addEventListener('pagehide', () => { save(); leaving = true; audio.pause(); });
    addEventListener('pageshow', (event) => {
      if (!event.persisted) return; // came back with the Back button
      leaving = false;
      pickUp();
    });
    pickUp();

    /* ---------- The drawer ---------- */
    const toggle = (open) => {
      drawer.hidden = !open;
      opener.setAttribute('aria-expanded', String(open));
    };
    opener.addEventListener('click', () => toggle(drawer.hidden));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !drawer.hidden) { toggle(false); opener.focus(); }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!drawer.hidden && !event.target.closest('.music')) toggle(false);
    });
  });
})();
