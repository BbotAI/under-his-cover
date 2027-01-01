/* Songs, and the reading of Psalm 91. Nothing plays until somebody taps one.
   The songs themselves are in assets/songs. The Music page's list is tools/songs.mjs. */
(() => {
  'use strict';

  const FILES = { 'under-his-cover': 'under-his-cover-there-is-room-for-you' }; // a song whose file isn't named like its id
  const KEY = 'uhc-song'; // which song and where in it, until the tab closes
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  const write = (value) => { try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* fine without it */ } };
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const say = (detail) => dispatchEvent(new CustomEvent('uhc-say', { detail }));

  document.addEventListener('DOMContentLoaded', () => {
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];
    const PSALM = 'psalm-91'; // a reading, not a song: it has its own button in the top bar
    const note = $('#songs-btn');
    const psalmButton = $('#psalm-btn');
    const nowBar = $('#now-playing');
    const nowToggle = $('#now-toggle');
    const musicPage = location.pathname.replace(/\.html$/, '').endsWith('/music');
    const card = $('[data-player]');
    const bars = $$('.song-bar');
    const stops = $$('.tour [data-at]');
    const cues = stops.flatMap((stop) => stop.dataset.at.split(' ').map((at) => ({ at: +at, stop }))).sort((a, b) => a.at - b.at);
    const audio = new Audio();
    audio.preload = 'none';
    let song = '';       // the one that is loaded
    let name = '';
    let cardInView = false;
    let resumeAt = 0;    // where to pick up, until the song has loaded that far
    let leaving = false; // true while going to another page

    /* ---------- Show what is happening ---------- */
    const show = () => {
      const playing = !audio.paused;
      const reading = song === PSALM;
      note.classList.toggle('on', playing && !reading);
      note.setAttribute('aria-label', playing && !reading ? 'Music, playing now' : 'Music');
      psalmButton.classList.toggle('on', playing && reading);
      nowBar.hidden = !song || (musicPage && !reading) || (cardInView && song === card.dataset.player);
      $('#now-name').textContent = name;
      $('#now-name').href = reading ? '/psalm-91#psalm' : '/music';
      nowToggle.classList.toggle('playing-now', playing);
      nowToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      $$('[data-song]').forEach((button) => {
        const mine = button.dataset.song === song;
        button.classList.toggle('current', mine);
        button.setAttribute('aria-pressed', String(mine && playing));
        const word = button.querySelector('[data-word]');
        const start = button.dataset.play || 'Play the song';
        if (word) word.textContent = !mine ? start : playing ? 'Pause' : resumeAt || audio.currentTime > 0 ? 'Keep playing' : start;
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
        ? cues.filter((cue) => cue.at <= time).pop()?.stop : null;
      stops.forEach((stop) => stop.classList.toggle('now-singing', stop === singing));
    };
    const save = () => { if (song && !leaving) write({ song, name, time: resumeAt || audio.currentTime, playing: !audio.paused }); };

    /* ---------- Play ---------- */
    const load = (id, title, time = 0) => {
      song = id;
      name = title;
      resumeAt = time;
      audio.src = `assets/songs/${FILES[id] || id}.mp3`;
      if (!('mediaSession' in navigator)) return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title, artist: 'Under His Cover',
        artwork: id === PSALM
          ? [{ src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
          : [{ src: `assets/covers/${id}.jpg`, sizes: '1120x630', type: 'image/jpeg' }]
      });
    };
    const play = (id, title = name) => {
      if (id !== song || audio.error) load(id, title, id === song ? resumeAt || audio.currentTime : 0);
      audio.play().catch((error) => {
        if (error.name !== 'AbortError') say('That couldn’t load. Check your signal and try again.');
        show();
      });
    };

    $$('[data-song]').forEach((button) => button.addEventListener('click', () => {
      if (button.dataset.song === song && !audio.paused) audio.pause(); else play(button.dataset.song, button.dataset.name);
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
      if (!last || !/^[a-z0-9-]+$/.test(last.song)) return;
      load(last.song, String(last.name), +last.time || 0);
      if (!last.playing) { show(); return; }
      // Some phones, iPhones most of all, want a fresh tap on every page.
      audio.play().catch((error) => {
        if (error.name === 'NotAllowedError') say(musicPage && song !== PSALM ? 'Tap Keep playing to go on listening.' : 'Tap play to keep listening.');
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

    /* ---------- The small bar at the bottom, so a song can be paused from any page ---------- */
    nowToggle.addEventListener('click', () => { if (audio.paused) play(song); else audio.pause(); });
    $('#now-close').addEventListener('click', () => {
      audio.pause();
      song = '';
      resumeAt = 0;
      write(null);
      show();
    });
    // The app song's card and the psalm's have their own pause buttons, so the bar waits until they're out of sight.
    if (card) new IntersectionObserver(([entry]) => { cardInView = entry.isIntersecting; show(); }).observe(card);
  });
})();
