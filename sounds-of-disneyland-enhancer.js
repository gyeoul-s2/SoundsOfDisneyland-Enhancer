// ==UserScript==
// @name         Sounds of Disneyland Enhancer
// @namespace    https://github.com/gyeoul-s2
// @version      0.1.0
// @description  Picture-in-Picture and fullscreen players, favorites, sleep timer and more for soundsofdisneyland.com (unofficial)
// @author       gyeoul-s2
// @license      MIT
// @match        https://www.soundsofdisneyland.com/*
// @match        https://soundsofdisneyland.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==

(() => {
  if (window.__sodPip) window.__sodPip.destroy();

  const FIX_SCROLL = true;
  const LS_KEY = 'sodPipFavs';
  const undo = [];

  const $q = s => document.querySelector(s);
  const txt = s => ($q(s)?.textContent || '').trim();
  const click = s => $q(s)?.click();
  const audio = () => $q('audio');
  const isPlaying = () => { const a = audio(); return a ? !a.paused : !!$q('.jp-state-playing'); };
  const fmt = s => { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const svg = (p, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor">${p}</svg>`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, ms = 1500) => {
    const t = Date.now();
    while (Date.now() - t < ms) { const v = fn(); if (v) return v; await sleep(50); }
    return null;
  };
  const isTypingTarget = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

  const ICON = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>',
    prev: '<path d="M6 6h2v12H6zm3.5 6L18 18V6z"/>',
    next: '<path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/>',
    shuffle: '<path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>',
    repeat: '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>',
    repeatOne: '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/>',
    volHigh: '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
    volMute: '<path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a9 9 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>',
    pip: '<path d="M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z"/>',
    favOff: '<path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>',
    favOn: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
    close: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
    back: '<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>',
    expand: '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>',
    clock: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8v5l3.5 2.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9 2h6M12 2v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    handle: '<circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/>'
  };

  // Favorites tile cover — a self-made inline SVG, no image file
  const COVER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c945"/><stop offset="1" stop-color="#e5484d"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><path transform="translate(28 28) scale(6)" fill="#fff" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>');

  /* ---------- Marquee for PiP/fullscreen ONLY: pause -> one forward sweep -> pause -> repeat, constant px/sec.
     (The main control panel keeps the site's own original marquee untouched.) ---------- */
  function makeMarquee(wrapEl) {
    const inner = wrapEl.ownerDocument.createElement('span');
    inner.className = 'sod-mq-inner';
    wrapEl.textContent = '';
    wrapEl.appendChild(inner);
    wrapEl.classList.add('sod-mq-wrap');
    const PAUSE_MS = 3200, PX_PER_SEC = 32, GAP = 48;
    let text = '', dist = 0, timer = null, hovering = false;
    const clearTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
    const freeze = () => { inner.style.transition = 'none'; inner.style.transform = 'translateX(0)'; };
    const sweep = () => {
      clearTimer();
      if (hovering || !dist) return;
      timer = setTimeout(() => {
        if (hovering) return;
        const dur = Math.max(1, dist / PX_PER_SEC);
        inner.style.transition = `transform ${dur}s linear`;
        inner.style.transform = `translateX(-${dist}px)`;
        timer = setTimeout(() => { if (hovering) return; freeze(); sweep(); }, dur * 1000);
      }, PAUSE_MS);
    };
    wrapEl.addEventListener('mouseenter', () => { hovering = true; clearTimer(); freeze(); });
    wrapEl.addEventListener('mouseleave', () => { hovering = false; sweep(); });
    return newText => {
      if (newText === text) return;
      text = newText; clearTimer(); inner.innerHTML = ''; freeze(); inner.textContent = text;
      requestAnimationFrame(() => {
        const overflow = inner.scrollWidth - wrapEl.clientWidth;
        if (overflow < 2) { dist = 0; return; }
        inner.innerHTML = '<span class="sod-mq-seg"></span><span class="sod-mq-gap"></span><span class="sod-mq-seg"></span>';
        inner.querySelectorAll('.sod-mq-seg').forEach(s => { s.textContent = text; });
        inner.querySelector('.sod-mq-gap').style.width = GAP + 'px';
        requestAnimationFrame(() => { dist = inner.firstElementChild.getBoundingClientRect().width + GAP; sweep(); });
      });
    };
  }
  const MARQUEE_CSS = `
  .sod-mq-wrap{overflow:hidden;white-space:nowrap;max-width:100%;min-width:0}
  .sod-mq-inner{display:inline-block;white-space:nowrap;will-change:transform}
  .sod-mq-seg,.sod-mq-gap{display:inline-block}`;
  const SPINNER_CSS = `@keyframes sod-spin{to{transform:rotate(360deg)}}`;

  /* ---------- Reading the current track from the site's own DOM ---------- */
  const parseArtist = () => {
    const parts = txt('.controlPanel .jp-artist').split('|').map(s => s.trim());
    return parts.length > 1 ? { pl: parts[0], ar: parts.slice(1).join(' | ') } : { pl: '', ar: parts[0] || '' };
  };
  const curTitle = () => txt('.jp-title') || txt('.marqueeMe');
  const curKey = () => ({ album: parseArtist().pl, title: curTitle() });
  const sameKey = k => f => f.album === k.album && f.title === k.title;
  const albumCoverSrc = album => {
    const cover = [...document.querySelectorAll('a.albumcover')].find(a => a.title === album);
    return cover?.querySelector('img')?.src || COVER;
  };

  /* ---------- Favorites ---------- */
  const FAV_APP = 'sod-enhancer', FAV_VERSION = 1;      // identifies/versions the export file format
  const FAV_MAX = 5000, FAV_FILE_MAX = 20000, FAV_TEXT_MAX = 300;   // sanity limits for imports
  const favKey = f => f.album + '\u0001' + f.title;
  const loadFavs = () => {
    try {
      const v = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      return Array.isArray(v) ? v.filter(x => x && typeof x.title === 'string' && typeof x.album === 'string') : [];
    } catch (e) { return []; }
  };
  let favs = loadFavs();
  const saveFavs = v => { favs = v; try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) {} };
  const moveInArray = (arr, from, to) => { const a = arr.slice(); const [m] = a.splice(from, 1); a.splice(to, 0, m); return a; };
  // Removing shows an Undo button; undo puts the track back at its old position (unless it was re-added meanwhile).
  const removeFav = k => {
    const i = favs.findIndex(sameKey(k)); if (i < 0) return;
    const item = favs[i];
    saveFavs(favs.filter(x => !sameKey(k)(x)));
    showToast('♡ Removed from Favorites', { onUndo: () => {
      if (!favs.some(sameKey(item))) { const a = favs.slice(); a.splice(Math.min(i, a.length), 0, item); saveFavs(a); }
      syncMain();
    } });
    syncMain();
  };
  const toggleFav = () => {
    const k = curKey(); if (!k.title) return;
    if (favs.some(sameKey(k))) { removeFav(k); return; }
    saveFavs([...favs, k]);
    showToast('♥ Added to Favorites');
    syncMain();
  };
  const groupByAlbum = list => {
    const order = [], map = new Map();
    list.forEach(f => { if (!map.has(f.album)) { map.set(f.album, []); order.push(f.album); } map.get(f.album).push(f); });
    return order.flatMap(al => map.get(al));
  };

  /* ---------- Repeat cycle ---------- */
  let repeatOne = false, weSetLoop = false, bypassing = false;
  const repeatState = () => repeatOne ? 'one' : $q('.jp-state-looped') ? 'all' : 'off';
  const setLoop = want => { if (!!$q('.jp-state-looped') !== want) { bypassing = true; try { click('.jp-repeat'); } finally { bypassing = false; } } };
  const cycleRepeat = () => {
    if (repeatOne) { repeatOne = false; setLoop(false); }
    else if ($q('.jp-state-looped')) { repeatOne = true; setLoop(false); }
    else setLoop(true);
    syncMain();
  };

  /* ---------- Sleep timer ---------- */
  const SLEEP_MINS = [15, 30, 45, 60];
  let sleepMode = null, sleepEndAt = 0, sleepChosenIdx = null, sleepTimeoutId = null, sleepWarnId = null, sleepEndedHandler = null;
  // Fade-out: the volume ramps down over the last FADE_MS of a minutes-based timer, then playback pauses
  // and the original volume is restored. Touching the volume yourself during the fade cancels the timer.
  const FADE_MS = 8000;
  let fadeId = null, fadeBase = 1;
  const stopFade = restore => {
    if (!fadeId) return;
    clearInterval(fadeId); fadeId = null;
    const a = audio(); if (restore && a) a.volume = fadeBase;
  };
  const clearSleepTimer = () => {
    stopFade(true);
    sleepMode = null; sleepEndAt = 0; sleepChosenIdx = null;
    if (sleepTimeoutId) { clearTimeout(sleepTimeoutId); sleepTimeoutId = null; }
    if (sleepWarnId) { clearTimeout(sleepWarnId); sleepWarnId = null; }
    if (sleepEndedHandler) { audio()?.removeEventListener('ended', sleepEndedHandler); sleepEndedHandler = null; }
  };
  const pauseForSleep = () => {
    // Wait a beat: the site's own "ended -> next track" handler runs first
    setTimeout(() => { if (isPlaying()) click('.jp-play'); showToast('Sleep timer: playback paused'); }, 300);
    clearSleepTimer();
  };
  const fadeThenPause = () => {
    const a = audio();
    if (!a || a.paused || a.muted) { pauseForSleep(); return; }
    fadeBase = a.volume;
    let last = a.volume;
    const t0 = Date.now();
    fadeId = setInterval(() => {
      const cur = audio();
      if (!cur) { stopFade(false); clearSleepTimer(); return; }
      if (Math.abs(cur.volume - last) > 0.03) { stopFade(false); clearSleepTimer(); showToast('Sleep timer canceled'); return; }
      const p = Math.min(1, (Date.now() - t0) / FADE_MS);
      last = fadeBase * (1 - p); cur.volume = last;
      if (p >= 1) {
        const base = fadeBase;
        stopFade(false);
        if (isPlaying()) click('.jp-play');
        cur.volume = base;
        clearSleepTimer();
        showToast('Sleep timer: playback paused');
      }
    }, 200);
  };
  // Heads-up SLEEP_WARN_MS before a minutes-based timer ends: a toast with a "+15 min" button, so falling asleep
  // late doesn't mean the music cuts out while you're still listening. Not used for "end of this track".
  const SLEEP_WARN_MS = 60000, SLEEP_EXTEND_MS = 15 * 60000;
  const armSleep = (ms, idx) => {
    clearSleepTimer();
    sleepMode = 'mins'; sleepEndAt = Date.now() + ms; sleepChosenIdx = idx;
    sleepTimeoutId = setTimeout(fadeThenPause, Math.max(0, ms - FADE_MS));
    if (ms > SLEEP_WARN_MS * 2) sleepWarnId = setTimeout(warnSleep, ms - SLEEP_WARN_MS);
  };
  const warnSleep = () => {
    sleepWarnId = null;
    if (sleepMode !== 'mins' || !isPlaying()) return;   // nothing to warn about if it isn't playing anyway
    showToast('Sleep timer: pausing in about a minute', { ms: 20000, action: { label: `+${SLEEP_EXTEND_MS / 60000} min`, fn: extendSleep } });
  };
  const extendSleep = () => {
    if (sleepMode !== 'mins') { showToast('No sleep timer is running'); return; }
    if (fadeId) { showToast('Too late to extend — set a new timer'); return; }
    armSleep(Math.max(0, sleepEndAt - Date.now()) + SLEEP_EXTEND_MS, sleepChosenIdx);
    showToast(`Sleep timer extended by ${SLEEP_EXTEND_MS / 60000} min`);
  };
  const setSleepTimer = (mins, idx) => {
    armSleep(mins * 60000, idx);
    showToast(`Sleep timer set: ${mins} min`);
  };
  const setSleepEndOfTrack = () => {
    clearSleepTimer();
    sleepMode = 'track'; sleepChosenIdx = 4;
    const a = audio(); if (!a) return;
    sleepEndedHandler = () => pauseForSleep();
    a.addEventListener('ended', sleepEndedHandler);
    showToast('Sleep timer: will pause at the end of this track');
  };
  undo.push(clearSleepTimer);
  const sleepLabel = () => {
    if (!sleepMode) return 'Sleep timer';
    if (sleepMode === 'track') return 'Sleep timer: end of track';
    const mins = Math.max(0, Math.ceil((sleepEndAt - Date.now()) / 60000));
    return `Sleep timer: ${mins} min left`;
  };

  /* ---------- Toasts / volume HUD ---------- */
  const TOAST_CSS = `
  #sodToast{position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%) translateY(14px);
    background:rgba(20,20,20,.94);color:#fff;padding:10px 18px;border-radius:20px;
    font:13px system-ui,-apple-system,"Segoe UI",sans-serif;z-index:1000001;opacity:0;pointer-events:none;
    transition:opacity .22s ease,transform .22s ease;box-shadow:0 8px 24px rgba(0,0,0,.4);max-width:80vw;text-align:center;white-space:pre-line}
  #sodToast.sod-show{opacity:1;transform:translateX(-50%) translateY(0)}
  #sodToast.sod-act{pointer-events:auto}
  #sodToast button{margin-left:14px;padding:0;background:none;border:0;color:#f6c945;font:inherit;font-weight:600;cursor:pointer}
  #sodVolHud{position:fixed;left:50%;top:14%;transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;
    background:rgba(20,20,20,.9);color:#fff;padding:10px 16px;border-radius:12px;display:flex;align-items:center;gap:10px;
    font:12px system-ui,-apple-system,"Segoe UI",sans-serif;z-index:1000001;transition:opacity .15s ease,transform .15s ease}
  #sodVolHud.sod-show{opacity:1;transform:translateX(-50%) scale(1)}
  #sodVolHud .bar{width:120px;height:5px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}
  #sodVolHud .fill{height:100%;background:#f6c945}`;
  const toastEl = document.createElement('div'); toastEl.id = 'sodToast';
  document.body.append(toastEl); undo.push(() => toastEl.remove());
  let toastTimer = null;
  // showToast(text, { ms, onUndo, action }) — onUndo is shorthand for action {label:'Undo', fn}. An action adds a button
  // (the toast then stays ~5 s and becomes clickable); clicking it hides the toast and runs fn.
  const showToast = (text, opts = {}) => {
    toastEl.replaceChildren(document.createTextNode(text));
    const act = opts.action || (opts.onUndo && { label: 'Undo', fn: opts.onUndo });
    if (act) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = act.label;
      b.onclick = () => { clearTimeout(toastTimer); toastEl.classList.remove('sod-show', 'sod-act'); act.fn(); };
      toastEl.append(b);
    }
    toastEl.classList.toggle('sod-act', !!act);
    toastEl.classList.add('sod-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('sod-show', 'sod-act'), opts.ms || (act ? 5000 : 2200));
  };
  const volHud = document.createElement('div'); volHud.id = 'sodVolHud';
  volHud.innerHTML = `<span class="ico"></span><div class="bar"><div class="fill"></div></div><span class="pct">100%</span>`;
  document.body.append(volHud); undo.push(() => volHud.remove());
  let volHudTimer = null;
  const showVolHud = () => {
    const a = audio(); const pct = a ? Math.round((a.muted ? 0 : a.volume) * 100) : 100;
    volHud.querySelector('.ico').innerHTML = svg(pct === 0 ? ICON.volMute : ICON.volHigh, 18);
    volHud.querySelector('.fill').style.width = pct + '%';
    volHud.querySelector('.pct').textContent = pct + '%';
    volHud.classList.add('sod-show');
    clearTimeout(volHudTimer); volHudTimer = setTimeout(() => volHud.classList.remove('sod-show'), 1000);
  };
  const adjustVolume = delta => { const a = audio(); if (!a) return; a.muted = false; a.volume = Math.max(0, Math.min(1, (a.volume || 0) + delta)); showVolHud(); };
  // Extra single-key shortcuts: F favorite, M mute, N next, P previous, 0-9 jump to 0-90 % of the track.
  // Ignored with Ctrl/Cmd/Alt held (browser shortcuts).
  const extraKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return false;
    const k = (e.key || '').toLowerCase();
    if (k === 'f') toggleFav();
    else if (k === 'm') { const a = audio(); if (a) a.muted = !a.muted; }
    else if (k === 'n') click('.jp-next');
    else if (k === 'p') click('.jp-previous');
    else if (/^[0-9]$/.test(k)) { const a = audio(); if (a && isFinite(a.duration)) a.currentTime = a.duration * (+k / 10); }
    else return false;
    e.preventDefault();
    return true;
  };
  const seekBy = delta => { const a = audio(); if (a && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + delta)); };

  /* ---------- Site interactions ---------- */
  const seekTo = r => {
    const a = audio();
    if (a && isFinite(a.duration)) { a.currentTime = a.duration * r; return; }
    const bar = $q('.jp-seek-bar'); if (!bar) return;
    const b = bar.getBoundingClientRect();
    const o = { bubbles: true, clientX: b.left + b.width * r, clientY: b.top + b.height / 2 };
    ['mousedown', 'mouseup', 'click'].forEach(t => bar.dispatchEvent(new MouseEvent(t, o)));
  };

  const isAlbumOpen = listSel => !!$q(listSel)?.classList.contains('tlistActive');
  const ensureAlbumOpen = async cover => {
    const listSel = '#trackList' + cover.id;
    for (let i = 0; i < 3; i++) {
      if (isAlbumOpen(listSel)) return true;
      const otherBack = $q('.tlistActive .backButton');
      if (otherBack) { otherBack.click(); await sleep(200); }
      cover.click();
      if (await waitFor(() => isAlbumOpen(listSel), 900)) return true;
      await sleep(150);
    }
    return isAlbumOpen(listSel);
  };
  const openPlaylist = async name => {
    if (!name) return;
    const cover = [...document.querySelectorAll('a.albumcover')].find(a => a.title === name);
    if (!cover) return;
    if (await ensureAlbumOpen(cover)) {
      (document.getElementById('trackList' + cover.id) || cover).scrollIntoView({ block: 'start', behavior: 'smooth' });
      window.focus();
    }
  };

  const queueEl = () => $q('#sortable') || $q('.jp-playlist ul');
  const findQueueItem = f => [...(queueEl()?.children || [])].find(li =>
    li.querySelector('.mediaTitle')?.textContent.trim() === f.title &&
    (li.querySelector('.jp-artist')?.textContent || '').trim().startsWith(f.album));
  const playItem = li => li?.querySelector('a.jp-playlist-item')?.click();
  const clearQueue = async () => {
    ($q('.playlistMenu .clear') || $q('.clear'))?.click();
    await waitFor(() => (queueEl()?.children.length ?? 0) === 0, 1200);
  };

  const findTrackLink = (listSel, title) =>
    [...document.querySelectorAll(listSel + ' a.addtrack')].find(a => a.textContent.trim() === title);

  let suppressAutoToast = false;
  // Adds ONE track via the site's real "..." -> "Add track to Up Next" flow (append-only)
  const addTrackViaOverlay = async (listSel, title) => {
    const titleLink = findTrackLink(listSel, title);
    if (!titleLink) return false;
    const moreLink = titleLink.nextElementSibling;
    if (!moreLink) return false;
    document.getElementById('overlayDiv')?.remove();
    moreLink.click();
    const addBtn = await waitFor(() => document.querySelector('#overlayDiv .addToTrack'));
    if (!addBtn) { document.getElementById('overlayDiv')?.remove(); return false; }
    addBtn.click();
    document.getElementById('overlayDiv')?.remove();
    await sleep(60);
    return true;
  };

  const addTracksInOrder = async list => {
    let curAlbum = null, listSel = null, n = 0, added = 0;
    suppressAutoToast = true;
    try {
      for (const f of list) {
        n++; setMsg(`Adding… ${n}/${list.length}`);
        if (f.album !== curAlbum) {
          if (curAlbum) { $q(listSel + ' .backButton')?.click(); await sleep(120); }
          const cover = [...document.querySelectorAll('a.albumcover')].find(a => a.title === f.album);
          if (!cover || !(await ensureAlbumOpen(cover))) { curAlbum = null; continue; }
          curAlbum = f.album; listSel = '#trackList' + cover.id;
        }
        if (await addTrackViaOverlay(listSel, f.title)) added++;
      }
      if (curAlbum) { $q(listSel + ' .backButton')?.click(); await sleep(120); }
    } finally { suppressAutoToast = false; }
    return added;
  };

  let busy = false, setMsg = () => {};
  const run = async fn => {
    if (busy) return; busy = true;
    try { await fn(); }
    catch (e) { console.warn('[PiP]', e); setMsg('失敗しました'); showToast('Something went wrong — please try again'); }
    finally { busy = false; }
  };

  const playFav = async f => {
    setMsg('読み込み中…');
    const cover = [...document.querySelectorAll('a.albumcover')].find(a => a.title === f.album);
    if (!cover || !(await ensureAlbumOpen(cover))) { setMsg('見つかりませんでした'); return false; }
    const listSel = '#trackList' + cover.id;
    suppressAutoToast = true;
    const ok = await addTrackViaOverlay(listSel, f.title);
    suppressAutoToast = false;
    $q(listSel + ' .backButton')?.click();
    if (!ok) { setMsg('見つかりませんでした'); return false; }
    await sleep(150);
    const li = findQueueItem(f);
    if (li) { playItem(li); setMsg(''); showToast('Added to queue — now playing'); return true; }
    setMsg('追加しましたが再生できませんでした');
    return false;
  };

  /* ---------- Resume: one record of the last track (and position) you were listening to. Not a history — it is
     overwritten as you listen. Stored locally only. What gets offered is the record that was saved when this script
     started (resumeRec) — this session's own saves never change it, so a track the site auto-plays on load can't
     wipe out the one you actually wanted to resume. A "Resume" button appears in the Play All row while that track
     isn't the one currently loaded; a toast offers it once at startup. Using it clears the offer. ---------- */
  const LAST_KEY = 'sodPipLast';
  const fmtT = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const loadLast = () => {
    try {
      const o = JSON.parse(localStorage.getItem(LAST_KEY));
      if (!o || typeof o.album !== 'string' || typeof o.title !== 'string' || !o.album || !o.title) return null;
      return { album: o.album, title: o.title, t: Number.isFinite(o.t) && o.t > 0 ? Math.floor(o.t) : 0 };
    } catch (e) { return null; }
  };
  let resumeRec = loadLast(), lastSavedKey = '', lastSavedAt = 0;
  const saveLast = r => { try { localStorage.setItem(LAST_KEY, JSON.stringify(r)); } catch (e) {} };
  // Called from syncMain (every 250 ms) but writes at most every 5 s while playing — and at once, with position 0, when the track changes.
  const trackLast = () => {
    const a = audio(); if (!a || a.paused || a.ended) return;
    const k = curKey(); if (!k.title || !k.album) return;
    const key = favKey(k), now = Date.now(), changed = key !== lastSavedKey;
    if (!changed && now - lastSavedAt < 5000) return;
    lastSavedKey = key; lastSavedAt = now;
    if (![...document.querySelectorAll('a.albumcover')].some(c => c.title === k.album)) return;   // could never be resumed
    const t = a.currentTime, d = a.duration;
    saveLast({ album: k.album, title: k.title, t: !changed && t >= 10 && isFinite(d) && d - t > 5 ? Math.floor(t) : 0 });
  };
  const resumeLast = () => run(async () => {
    const L = resumeRec; if (!L) return;
    if (!(await playFav({ album: L.album, title: L.title }))) { showToast("Couldn't resume that track"); return; }
    resumeRec = null;
    if (L.t > 0) {
      const a = await waitFor(() => { const x = audio(); return x && isFinite(x.duration) && x.duration > L.t + 5 && x; }, 4000);
      if (a && curKey().title === L.title) { a.currentTime = L.t; showToast(`Resumed at ${fmtT(L.t)}`); }
    }
  });
  const resumeTitle = r => `Resume “${r.title}”${r.t ? ' from ' + fmtT(r.t) : ''}`;
  const ensureResumeBtn = () => {
    const box = $q('.libraryPlayButtons'); if (!box) return;
    const b = box.querySelector('.sod-resume-btn');
    if (!resumeRec || favKey(resumeRec) === favKey(curKey())) { b?.remove(); return; }
    if (b) { const t = resumeTitle(resumeRec); if (b.title !== t) b.title = t; return; }
    const nb = document.createElement('a');
    nb.className = 'libraryButton sod-resume-btn';
    nb.href = '#'; nb.textContent = 'Resume'; nb.title = resumeTitle(resumeRec);
    nb.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); resumeLast(); });
    box.appendChild(nb);
  };
  undo.push(() => document.querySelectorAll('.sod-resume-btn').forEach(b => b.remove()));

  /* ---------- Random single track: clear the queue, then queue + play ONE random track.
     Opening an album is unavoidable (the only safe "add one track" path is that album's DOM),
     so the album grid is hidden and the scroll position restored while it happens. ---------- */
  const playRandomTrack = async () => {
    const covers = [...document.querySelectorAll('a.albumcover')];
    if (!covers.length) { showToast('No albums found'); return; }
    const y = window.scrollY, box = $q('#albumContainer');
    if (box) box.style.visibility = 'hidden';
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const cover = covers[Math.floor(Math.random() * covers.length)];
        if (!(await ensureAlbumOpen(cover))) continue;
        const listSel = '#trackList' + cover.id;
        const links = await waitFor(() => { const l = [...document.querySelectorAll(listSel + ' a.addtrack')]; return l.length ? l : null; });
        if (!links) { $q(listSel + ' .backButton')?.click(); continue; }
        const pick = { album: cover.title, title: links[Math.floor(Math.random() * links.length)].textContent.trim() };
        await clearQueue();
        if (await playFav(pick)) { showToast(`Random: ${pick.title}`); return; }
      }
      showToast('Could not pick a track — please try again');
    } finally {
      if (box) box.style.visibility = '';
      window.scrollTo(0, y);
    }
  };

  const shuffled = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* ---------- Album name in the main control panel: clickable WITHOUT touching the site's DOM
     (a delegated click checks whether the pointer is over the album-name part of the line) ---------- */
  const albumHit = e => {
    const el = e.target.closest?.('.controlPanel .jp-artist'); if (!el) return null;
    const { pl } = parseArtist(); if (!pl) return null;
    const r = document.caretRangeFromPoint?.(e.clientX, e.clientY);
    if (!r || !el.contains(r.startContainer)) return null;
    const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset);
    const raw = el.textContent, lead = raw.length - raw.trimStart().length;
    return pre.toString().length - lead <= pl.length ? pl : null;
  };
  const onAlbumClick = e => { const pl = albumHit(e); if (pl) { e.stopPropagation(); openPlaylist(pl); } };
  const onAlbumMove = e => { const el = e.target.closest?.('.controlPanel .jp-artist'); if (el) el.style.cursor = albumHit(e) ? 'pointer' : ''; };
  document.addEventListener('click', onAlbumClick, true);
  document.addEventListener('mousemove', onAlbumMove, true);
  undo.push(() => { document.removeEventListener('click', onAlbumClick, true); document.removeEventListener('mousemove', onAlbumMove, true); });

  /* ---------- Shared "now playing" snapshot ---------- */
  const getState = () => {
    const key = curKey();
    const { pl, ar } = parseArtist();
    const cover = $q('[id^="jp_poster"]')?.src || '';
    const a = audio();
    let ratio, cur, dur;
    if (a && isFinite(a.duration) && a.duration > 0) { ratio = a.currentTime / a.duration; cur = fmt(a.currentTime); dur = fmt(a.duration); }
    else { ratio = (parseFloat($q('.jp-play-bar')?.style.width) || 0) / 100; cur = txt('.jp-current-time') || '0:00'; dur = txt('.jp-duration') || '0:00'; }
    return {
      key, pl, ar, cover, ratio, cur, dur,
      playing: isPlaying(),
      shuffleOn: !!$q('.jp-state-shuffled'),
      rep: repeatState(),
      isFav: favs.some(sameKey(key)),
      muted: a ? (a.muted || a.volume === 0) : false,
      volPct: a ? (a.muted ? 0 : a.volume * 100) : 100,
      loading: !!a && !a.paused && a.readyState < 3
    };
  };
  const REP_TITLE = { off: 'Repeat: Off', all: 'Repeat: Repeat All', one: 'Repeat: Repeat One' };

  /* ---------- PiP window CSS / HTML ---------- */
  const CSS = `
  :root{--sub:rgba(255,255,255,.7);--dim:rgba(255,255,255,.5);--accent:#f6c945}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{height:100%;overflow:hidden;background:#121212;color:#fff;user-select:none;
    font:13px/1.35 system-ui,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif;-webkit-font-smoothing:antialiased}
  .bg{position:fixed;inset:-60px;background:#222 center/cover no-repeat;filter:blur(40px) brightness(.45) saturate(1.6)}
  main{position:relative;height:100%;padding:16px;display:flex;flex-direction:column;gap:14px;min-width:0}
  .art{position:relative;flex:1;min-height:0;display:flex;justify-content:center;align-items:center}
  .art img{height:100%;max-width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#2a2a2a;box-shadow:0 14px 36px rgba(0,0,0,.55)}
  .spinner{display:none;position:absolute;right:8px;bottom:8px;width:22px;height:22px;border-radius:50%;border:3px solid rgba(255,255,255,.28);border-top-color:#fff;animation:sod-spin .8s linear infinite}
  .art.loading .spinner{display:block}
  .info{display:flex;flex-direction:column;gap:10px;min-width:0}
  .meta{display:flex;align-items:center;gap:4px;min-width:0}
  .mtext{flex:1;min-width:0}
  .title{font-size:17px;font-weight:700}
  .sub{color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pl{cursor:pointer}.pl:hover{color:#fff;text-decoration:underline}
  .sep{color:var(--dim)}
  .seek{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--sub);font-variant-numeric:tabular-nums}
  .seek span{min-width:32px}.seek .dur{text-align:right}
  input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer;flex:1;height:14px;min-width:0}
  input[type=range]:focus{outline:none}
  input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,#fff var(--p,0%),rgba(255,255,255,.28) var(--p,0%))}
  input[type=range]:hover::-webkit-slider-runnable-track{background:linear-gradient(to right,var(--accent) var(--p,0%),rgba(255,255,255,.28) var(--p,0%))}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:50%;background:#fff;opacity:0;transition:opacity .12s}
  input[type=range]:hover::-webkit-slider-thumb,input[type=range]:active::-webkit-slider-thumb{opacity:1}
  button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;color:var(--sub);transition:transform .12s,color .12s,background .12s}
  button:hover{color:#fff;transform:scale(1.1)}button:active{transform:scale(.95)}
  button:focus-visible{outline:2px solid #fff}
  .fav{width:30px;height:30px;flex:none}
  .tog.on,.fav.on{color:var(--accent)}
  .tog.on{background:rgba(246,201,69,.16)}
  .pop{animation:pop .28s}
  @keyframes pop{40%{transform:scale(1.35)}}
  .ctrls{display:flex;justify-content:center;align-items:center;gap:12px}
  .play{width:46px;height:46px;background:#fff;color:#000}.play:hover{color:#000;transform:scale(1.07)}
  .vol{display:flex;align-items:center;justify-content:center;gap:6px}.vol input{flex:none;width:120px}
  main[data-row]{flex-direction:row;align-items:center}
  main[data-row] .art{flex:none;width:var(--art);height:var(--art)}
  main[data-row] .art img{width:100%;height:100%}
  main[data-row] .info{flex:1;justify-content:center}
  main[data-row] .ctrls{justify-content:flex-start}
  main[data-row][data-no-seek] .info{flex-direction:row;align-items:center;gap:10px}
  main[data-row][data-no-seek] .meta{flex:1}
  main[data-no-art] .ctrls{justify-content:center}
  main[data-no-art] .art,main[data-no-vol] .vol,main[data-no-tog] .tog,
  main[data-no-time] .seek span,main[data-no-seek] .seek,main[data-no-sub] .sub{display:none}
  main[data-no-sub] .title{font-size:15px}
  ${MARQUEE_CSS}${SPINNER_CSS}`;

  const HTML = `
  <div class="bg"></div>
  <main>
    <div class="art"><img alt=""><div class="spinner"></div></div>
    <section class="info">
      <div class="meta">
        <div class="mtext">
          <div class="title"></div>
          <div class="sub"><a class="pl" tabindex="0" title="Open this album"></a><span class="sep"> · </span><span class="artist"></span></div>
        </div>
        <button class="fav" title="Add to Favorites"></button>
      </div>
      <div class="seek"><span class="cur">0:00</span><input class="bar" type="range" min="0" max="1000" value="0"><span class="dur">0:00</span></div>
      <div class="ctrls">
        <button class="tog shuffle" title="Shuffle">${svg(ICON.shuffle)}</button>
        <button class="prev" title="Previous">${svg(ICON.prev, 24)}</button>
        <button class="play" title="Play / Pause"></button>
        <button class="next" title="Next">${svg(ICON.next, 24)}</button>
        <button class="tog repeat" title="Repeat"></button>
      </div>
      <div class="vol"><button class="mute" title="Mute"></button><input class="vbar" type="range" min="0" max="100" value="100"></div>
    </section>
  </main>`;

  let pip = null, pipTimer = null;

  const build = w => {
    const d = w.document, q = s => d.querySelector(s);
    d.title = 'Sounds of Disneyland';
    const st = d.createElement('style'); st.textContent = CSS; d.head.append(st);
    d.body.innerHTML = HTML;

    const m = q('main'), img = q('.art img'), bg = q('.bg'), bar = q('.bar'), vbar = q('.vbar');
    const playBtn = q('.play'), muteBtn = q('.mute'), favBtn = q('.fav'), shBtn = q('.shuffle'), rpBtn = q('.repeat');
    const titleMarquee = makeMarquee(q('.title'));
    let lastCover = '', lastPlaying = null, lastMuted = null, lastFav = null, lastRep = null;
    let dragging = false, vDragging = false, holdShuffle = 0;
    const pop = b => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };

    const layout = () => {
      const W = w.innerWidth, H = w.innerHeight, row = W > H * 1.3;
      const art = Math.max(0, Math.min(H - 32, W * 0.42));
      const f = (k, v) => v ? m.setAttribute('data-' + k, '') : m.removeAttribute('data-' + k);
      m.style.setProperty('--art', art + 'px');
      f('row', row);
      if (row) { f('no-art', W < 300 || art < 72); f('no-vol', H < 240 || W < 520); f('no-tog', H < 170 || W < 440); f('no-time', H < 170 || W < 340); f('no-sub', H < 150); f('no-seek', H < 130); }
      else { f('no-art', H < 250); f('no-vol', H < 400 || W < 260); f('no-tog', W < 300); f('no-time', W < 240); f('no-sub', false); f('no-seek', H < 200); }
    };
    w.addEventListener('resize', layout); layout();

    playBtn.onclick = () => click('.jp-play');
    q('.prev').onclick = () => click('.jp-previous');
    q('.next').onclick = () => click('.jp-next');
    shBtn.onclick = () => { click('.jp-shuffle'); pop(shBtn); shBtn.classList.toggle('on'); holdShuffle = Date.now() + 1200; };
    rpBtn.onclick = () => { cycleRepeat(); pop(rpBtn); sync(); };
    favBtn.onclick = () => { toggleFav(); pop(favBtn); sync(); };
    q('.pl').onclick = e => openPlaylist(e.currentTarget.textContent);
    muteBtn.onclick = () => { const a = audio(); if (a) a.muted = !a.muted; };

    bar.oninput = () => { dragging = true; bar.style.setProperty('--p', bar.value / 10 + '%'); };
    bar.onchange = () => { seekTo(bar.value / 1000); dragging = false; };
    vbar.oninput = () => { vDragging = true; const a = audio(); vbar.style.setProperty('--p', vbar.value + '%'); if (a) { a.muted = false; a.volume = vbar.value / 100; } };
    vbar.onchange = () => { vDragging = false; };
    d.addEventListener('keydown', e => {
      if (isTypingTarget(e.target)) return;
      if (e.code === 'Space') { e.preventDefault(); click('.jp-play'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); adjustVolume(0.05); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); adjustVolume(-0.05); }
      else extraKey(e);
    });

    const sync = () => {
      if (w.closed) return;
      const s = getState();
      if (s.cover && s.cover !== lastCover) { lastCover = s.cover; img.src = s.cover; bg.style.backgroundImage = `url("${s.cover}")`; }
      titleMarquee(s.key.title);
      q('.pl').textContent = s.pl; q('.artist').textContent = s.ar;
      q('.sep').style.display = s.pl && s.ar ? '' : 'none';
      q('.pl').style.display = s.pl ? '' : 'none';
      q('.cur').textContent = s.cur; q('.dur').textContent = s.dur;
      if (!dragging) { bar.value = s.ratio * 1000; bar.style.setProperty('--p', s.ratio * 100 + '%'); }
      if (s.playing !== lastPlaying) { lastPlaying = s.playing; playBtn.innerHTML = svg(s.playing ? ICON.pause : ICON.play, 24); }
      q('.art').classList.toggle('loading', s.loading);
      if (Date.now() > holdShuffle) shBtn.classList.toggle('on', s.shuffleOn);
      if (s.rep !== lastRep) { lastRep = s.rep; rpBtn.innerHTML = svg(s.rep === 'one' ? ICON.repeatOne : ICON.repeat); rpBtn.classList.toggle('on', s.rep !== 'off'); rpBtn.title = REP_TITLE[s.rep]; }
      if (s.isFav !== lastFav) { lastFav = s.isFav; favBtn.classList.toggle('on', s.isFav); favBtn.innerHTML = svg(s.isFav ? ICON.favOn : ICON.favOff); favBtn.title = s.isFav ? 'Remove from Favorites' : 'Add to Favorites'; }
      if (s.muted !== lastMuted) { lastMuted = s.muted; muteBtn.innerHTML = svg(s.muted ? ICON.volMute : ICON.volHigh); }
      if (!vDragging) { vbar.value = s.volPct; vbar.style.setProperty('--p', s.volPct + '%'); }
    };
    sync();
    pipTimer = setInterval(sync, 250);
    w.addEventListener('pagehide', () => { clearInterval(pipTimer); pip = null; });
  };

  const openPip = async () => {
    if (!('documentPictureInPicture' in window)) return alert('Chrome / Edge 116以降が必要です');
    if (pip && !pip.closed) return pip.focus();
    pip = await documentPictureInPicture.requestWindow({ width: 360, height: 460 });
    build(pip);
  };

  /* ---------- Fullscreen player overlay ---------- */
  const FULL_CSS = `
  #sodFullPlayer{position:fixed;inset:0;z-index:99999;display:none;background:#0d0d0d;color:#fff;
    font:14px/1.4 system-ui,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif}
  #sodFullPlayer.sod-open{display:block}
  #sodFullPlayer .fp-bg{position:fixed;inset:-60px;background:#222 center/cover no-repeat;filter:blur(50px) brightness(.35) saturate(1.6)}
  #sodFullPlayer .fp-close,#sodFullPlayer .fp-sleep{position:absolute;top:max(16px,env(safe-area-inset-top));width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);cursor:pointer;color:#fff;z-index:2;transition:background .12s,transform .12s}
  #sodFullPlayer .fp-close{right:max(16px,env(safe-area-inset-right))}
  #sodFullPlayer .fp-sleep{left:max(16px,env(safe-area-inset-left))}
  #sodFullPlayer .fp-close:hover,#sodFullPlayer .fp-sleep:hover{background:rgba(255,255,255,.18);transform:scale(1.08)}
  #sodFullPlayer .fp-wrap{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:60px 24px;box-sizing:border-box;max-width:520px;margin:0 auto;min-width:0}
  #sodFullPlayer .fp-art{position:relative;width:min(72vw,60vh,440px);aspect-ratio:1;flex:none}
  #sodFullPlayer .fp-art img{width:100%;height:100%;object-fit:cover;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.6);background:#2a2a2a}
  #sodFullPlayer .fp-spinner{display:none;position:absolute;right:14px;bottom:14px;width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;animation:sod-spin .8s linear infinite}
  #sodFullPlayer .fp-art.loading .fp-spinner{display:block}
  #sodFullPlayer .fp-right{width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;gap:22px}
  #sodFullPlayer .fp-info{width:100%;min-width:0;text-align:center}
  #sodFullPlayer .fp-title{font-size:clamp(18px,4.2vw,28px);font-weight:700}
  #sodFullPlayer .fp-sub{color:rgba(255,255,255,.7);font-size:clamp(13px,2.6vw,16px);margin-top:6px}
  #sodFullPlayer .fp-pl{cursor:pointer}
  #sodFullPlayer .fp-pl:hover{color:#fff;text-decoration:underline}
  #sodFullPlayer .fp-seek{width:100%;min-width:0;display:flex;align-items:center;gap:8px;font-size:11px;color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums}
  #sodFullPlayer .fp-seek span{min-width:34px}
  #sodFullPlayer .fp-dur{text-align:right}
  #sodFullPlayer input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer;flex:1;height:16px;min-width:0}
  #sodFullPlayer input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,#fff var(--p,0%),rgba(255,255,255,.28) var(--p,0%))}
  #sodFullPlayer input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:#fff}
  #sodFullPlayer .fp-ctrls{width:100%;display:flex;align-items:center;justify-content:center;gap:22px}
  #sodFullPlayer .fp-ctrls button{width:52px;height:52px}
  #sodFullPlayer .fp-play{width:66px;height:66px;background:#fff;color:#000}
  #sodFullPlayer button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;border-radius:50%;color:rgba(255,255,255,.75);transition:transform .12s,color .12s,background .12s}
  #sodFullPlayer button:hover{color:#fff;transform:scale(1.1)}
  #sodFullPlayer .fp-fav{width:40px;height:40px}
  #sodFullPlayer .fp-tog.sod-on{color:#f6c945;background:rgba(246,201,69,.18)}
  #sodFullPlayer .fp-fav.sod-on{color:#f6c945}
  #sodFullPlayer .fp-vol{display:flex;align-items:center;gap:8px;width:100%;max-width:220px}
  #sodFullPlayer .fp-vol input{flex:1;min-width:0}
  @media (min-width:760px) and (min-aspect-ratio:1/1){
    #sodFullPlayer .fp-wrap{flex-direction:row;max-width:900px;align-items:center;gap:40px}
    #sodFullPlayer .fp-art{width:min(38vw,420px)}
    #sodFullPlayer .fp-right{flex:1;min-width:0;align-items:flex-start}
    #sodFullPlayer .fp-info{text-align:left}
    #sodFullPlayer .fp-ctrls{justify-content:flex-start}
    #sodFullPlayer .fp-vol{align-self:center}
  }
  ${MARQUEE_CSS}${SPINNER_CSS}`;

  const FULL_HTML = `
  <div class="fp-bg"></div>
  <button class="fp-close" title="Close fullscreen">${svg(ICON.close, 22)}</button>
  <button class="fp-sleep" title="Sleep timer">${svg(ICON.clock, 22)}</button>
  <div class="fp-wrap">
    <div class="fp-art"><img alt=""><div class="fp-spinner"></div></div>
    <div class="fp-right">
      <div class="fp-info">
        <div class="fp-title sod-mq-wrap"></div>
        <div class="fp-sub"><a class="fp-pl" tabindex="0" title="Open this album"></a><span class="fp-sep"> · </span><span class="fp-artist"></span></div>
      </div>
      <div class="fp-seek"><span class="fp-cur">0:00</span><input class="fp-bar" type="range" min="0" max="1000" value="0"><span class="fp-dur">0:00</span></div>
      <div class="fp-ctrls">
        <button class="fp-tog fp-shuffle" title="Shuffle">${svg(ICON.shuffle)}</button>
        <button class="fp-prev" title="Previous">${svg(ICON.prev, 26)}</button>
        <button class="fp-play" title="Play / Pause"></button>
        <button class="fp-next" title="Next">${svg(ICON.next, 26)}</button>
        <button class="fp-tog fp-repeat" title="Repeat"></button>
        <button class="fp-fav" title="Add to Favorites"></button>
      </div>
      <div class="fp-vol"><button class="fp-mute" title="Mute"></button><input class="fp-vbar" type="range" min="0" max="100" value="100"></div>
    </div>
  </div>`;

  let fsOpen = false, fpRefs = null;
  const fullStyle = document.createElement('style'); fullStyle.textContent = FULL_CSS;
  document.head.append(fullStyle); undo.push(() => fullStyle.remove());
  const fullEl = document.createElement('div'); fullEl.id = 'sodFullPlayer'; fullEl.innerHTML = FULL_HTML;
  document.body.append(fullEl); undo.push(() => { closeFull(); fullEl.remove(); });

  (function initFull() {
    const q = s => fullEl.querySelector(s);
    const img = q('.fp-art img'), bg = q('.fp-bg'), bar = q('.fp-bar'), vbar = q('.fp-vbar');
    const playBtn = q('.fp-play'), muteBtn = q('.fp-mute'), favBtn = q('.fp-fav'), shBtn = q('.fp-shuffle'), rpBtn = q('.fp-repeat');
    const titleMarquee = makeMarquee(q('.fp-title'));
    let lastCover = '', lastPlaying = null, lastMuted = null, lastFav = null, lastRep = null;
    let dragging = false, vDragging = false, holdShuffle = 0;
    const pop = b => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };

    q('.fp-close').onclick = () => closeFull();
    q('.fp-sleep').onclick = e => toggleSleepMenu(e.currentTarget);
    playBtn.onclick = () => click('.jp-play');
    q('.fp-prev').onclick = () => click('.jp-previous');
    q('.fp-next').onclick = () => click('.jp-next');
    shBtn.onclick = () => { click('.jp-shuffle'); pop(shBtn); shBtn.classList.toggle('sod-on'); holdShuffle = Date.now() + 1200; };
    rpBtn.onclick = () => { cycleRepeat(); pop(rpBtn); renderFull(); };
    favBtn.onclick = () => { toggleFav(); pop(favBtn); renderFull(); };
    q('.fp-pl').onclick = e => openPlaylist(e.currentTarget.textContent);
    muteBtn.onclick = () => { const a = audio(); if (a) a.muted = !a.muted; };
    bar.oninput = () => { dragging = true; bar.style.setProperty('--p', bar.value / 10 + '%'); };
    bar.onchange = () => { seekTo(bar.value / 1000); dragging = false; };
    vbar.oninput = () => { vDragging = true; const a = audio(); vbar.style.setProperty('--p', vbar.value + '%'); if (a) { a.muted = false; a.volume = vbar.value / 100; } };
    vbar.onchange = () => { vDragging = false; };

    fpRefs = { img, bg, bar, vbar, playBtn, muteBtn, favBtn, shBtn, rpBtn, titleMarquee, q,
      get: () => ({ lastCover, lastPlaying, lastMuted, lastFav, lastRep, dragging, vDragging, holdShuffle }),
      set: p => { if ('lastCover' in p) lastCover = p.lastCover; if ('lastPlaying' in p) lastPlaying = p.lastPlaying;
        if ('lastMuted' in p) lastMuted = p.lastMuted; if ('lastFav' in p) lastFav = p.lastFav; if ('lastRep' in p) lastRep = p.lastRep; },
      isDragging: () => dragging, isVDragging: () => vDragging, holdShuffleUntil: () => holdShuffle };
  })();

  function renderFull() {
    if (!fsOpen || !fpRefs) return;
    const { img, bg, bar, vbar, playBtn, muteBtn, favBtn, shBtn, rpBtn, titleMarquee, q } = fpRefs;
    const st = fpRefs.get(); const s = getState();
    if (s.cover && s.cover !== st.lastCover) { fpRefs.set({ lastCover: s.cover }); img.src = s.cover; bg.style.backgroundImage = `url("${s.cover}")`; }
    titleMarquee(s.key.title);
    q('.fp-pl').textContent = s.pl; q('.fp-artist').textContent = s.ar;
    q('.fp-sep').style.display = s.pl && s.ar ? '' : 'none';
    q('.fp-pl').style.display = s.pl ? '' : 'none';
    q('.fp-cur').textContent = s.cur; q('.fp-dur').textContent = s.dur;
    if (!fpRefs.isDragging()) { bar.value = s.ratio * 1000; bar.style.setProperty('--p', s.ratio * 100 + '%'); }
    if (s.playing !== st.lastPlaying) { fpRefs.set({ lastPlaying: s.playing }); playBtn.innerHTML = svg(s.playing ? ICON.pause : ICON.play, 30); }
    q('.fp-art').classList.toggle('loading', s.loading);
    if (Date.now() > fpRefs.holdShuffleUntil()) shBtn.classList.toggle('sod-on', s.shuffleOn);
    if (s.rep !== st.lastRep) { fpRefs.set({ lastRep: s.rep }); rpBtn.innerHTML = svg(s.rep === 'one' ? ICON.repeatOne : ICON.repeat); rpBtn.classList.toggle('sod-on', s.rep !== 'off'); rpBtn.title = REP_TITLE[s.rep]; }
    if (s.isFav !== st.lastFav) { fpRefs.set({ lastFav: s.isFav }); favBtn.classList.toggle('sod-on', s.isFav); favBtn.innerHTML = svg(s.isFav ? ICON.favOn : ICON.favOff); favBtn.title = s.isFav ? 'Remove from Favorites' : 'Add to Favorites'; }
    if (s.muted !== st.lastMuted) { fpRefs.set({ lastMuted: s.muted }); muteBtn.innerHTML = svg(s.muted ? ICON.volMute : ICON.volHigh); }
    if (!fpRefs.isVDragging()) { vbar.value = s.volPct; vbar.style.setProperty('--p', s.volPct + '%'); }
    fullEl.querySelector('.fp-sleep').title = sleepLabel();
    fullEl.querySelector('.fp-sleep').classList.toggle('sod-on', !!sleepMode);
  }

  const onFullKeydown = e => {
    if (isTypingTarget(e.target)) return;
    if (e.key === 'Escape' && fsOpen) closeFull();
    if (!fsOpen) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); adjustVolume(0.05); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); adjustVolume(-0.05); }
    else extraKey(e);
  };
  document.addEventListener('keydown', onFullKeydown);
  undo.push(() => document.removeEventListener('keydown', onFullKeydown));
  const openFull = () => { fsOpen = true; fullEl.classList.add('sod-open'); document.documentElement.style.overflow = 'hidden'; renderFull(); };
  function closeFull() { fsOpen = false; fullEl.classList.remove('sod-open'); document.documentElement.style.overflow = ''; }

  const onGlobalKey = e => {
    if (isTypingTarget(e.target) || fsOpen) return;
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); click('.jp-play'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); adjustVolume(0.05); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); adjustVolume(-0.05); }
    else extraKey(e);
  };
  document.addEventListener('keydown', onGlobalKey);
  undo.push(() => document.removeEventListener('keydown', onGlobalKey));

  /* ---------- Site-side visual tweaks ---------- */
  const siteStyle = document.createElement('style');
  siteStyle.textContent = `
  ${FIX_SCROLL ? `.mediaPlayer.stick{max-height:100vh;overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none}
  .mediaPlayer.stick::-webkit-scrollbar{display:none;width:0;height:0}` : ''}
  .controlPanel{position:relative}
  .jp-controls-holder{display:flex!important;align-items:center}
  .jp-controls,.jp-toggles{display:flex!important;align-items:center;justify-content:space-around}
  .jp-previous,.jp-next,.jp-shuffle,.jp-repeat,.volume-button,#upNextOption,
  .sod-pip-btn,.sod-fav-btn,.sod-fs-btn,.sod-sleep-btn{
    display:inline-flex!important;align-items:center;justify-content:center;
    width:32px;height:32px;line-height:1;transform-origin:center center;transition:transform .15s ease}
  .jp-previous i,.jp-next i,.jp-shuffle i,.jp-repeat i,.volume-button i,#upNextOption i{line-height:1}
  .jp-play{transform-origin:center center;transition:transform .15s ease}
  .jp-previous:hover,.jp-next:hover,.jp-shuffle:hover,.jp-repeat:hover,.jp-play:hover,
  .volume-button:hover,#upNextOption:hover,.sod-pip-btn:hover,.sod-fav-btn:hover,.sod-fs-btn:hover,.sod-sleep-btn:hover{
    transform:scale(1.14)}
  .sod-on,.sod-on i{color:#c98a00!important}
  /* Deliberately nothing else touches .timeAndTitle / #playingTitle / .medialist1 / .jp-current-time /
     .jp-duration — the site's own native layout for this area is left completely untouched.
     Only the album-name click behavior below (delegated hit-testing, no DOM/CSS change) applies here. */
  #jquery_jplayer_N{position:relative}
  .sod-main-spinner{display:none;position:absolute;right:6%;bottom:6%;width:24px;height:24px;border-radius:50%;
    border:3px solid rgba(0,0,0,.15);border-top-color:rgba(0,0,0,.55);animation:sod-spin .8s linear infinite;pointer-events:none}
  .sod-main-spinner.on{display:block}
  .sod-favcover{position:relative;display:block;width:32.3%;margin:.5%;cursor:pointer}
  .sod-favcover.landscape{width:24%}
  .sod-favcover img{display:block;width:100%;border-radius:10px}
  .sod-fav-wrap{display:contents}
  #albumContainer.sod-favmode>.sod-fav-wrap{display:none}
  #sodFavView{flex:0 0 100%;box-sizing:border-box;color:#eee;background:#667;border-radius:10px;margin-top:.3%;padding:0 0 4%;line-height:1.6}
  #sodFavView[hidden],#sodFavView [hidden]{display:none!important}
  #sodFavView button{font:inherit;color:inherit;cursor:pointer;border:0}
  .sf-back{background:none;padding:4px;margin:4% 0 2% 4%;display:grid;place-items:center}
  .sf-detail{display:flex;margin:2% 0 3%}
  .sf-cover{width:40%;height:auto;align-self:flex-start;margin-left:4%;border-radius:10px}
  .sf-info{width:60%;padding:0 6%;display:flex;flex-direction:column;justify-content:space-between;gap:8px}
  .sf-name{font-size:clamp(20px,3vh,32px);font-weight:700}
  .sf-sub{font-size:clamp(13px,2vh,20px);opacity:.85}
  .sf-btns{display:flex;gap:8px;flex-wrap:wrap}
  .sf-btns button{padding:1px 12px;background:#477499;border-radius:5px}
  .sf-list{list-style:none;margin:0;padding:0 4%;position:relative}
  .sf-list li.sf-empty{padding:10px 4px}
  .sf-item{position:relative;padding:6px 0}
  .sf-item.addtrackli::before{content:none}
  .sf-item .sod-drag-handle{cursor:grab;color:rgba(255,255,255,.75);margin-right:2px;touch-action:none;display:flex;align-items:center}
  .sf-item .sod-drag-handle:active{cursor:grabbing}
  .sf-item .sf-thumb{width:32px;height:32px;border-radius:5px;object-fit:cover;margin-right:6px;flex:none}
  .sf-item.dragging{opacity:.4}
  #sodFavView .sf-item.sod-now .sf-title{color:#f6c945;font-weight:600}
  #sodFavView .sf-item.sod-now .sf-thumb{outline:2px solid #f6c945;outline-offset:1px}
  .sod-drop-line{position:absolute;left:4%;right:4%;height:2px;background:#f6c945;display:none;pointer-events:none;z-index:5}
  #sodFavOverlay{position:absolute;right:6px;top:100%;margin-top:4px;background:#b5b5b5;border-radius:8px;
    padding:8px 12px;display:flex;flex-direction:column;gap:6px;z-index:50;box-shadow:0 8px 22px rgba(0,0,0,.4);min-width:190px}
  #sodFavOverlay a{color:#222;text-decoration:none;font-size:12px;cursor:pointer}
  #sodFavOverlay a:hover{text-decoration:underline}
  #sodFavOverlay .sod-fav-close{align-self:flex-end;display:flex;color:#222}
  .sf-tools{display:flex;gap:8px;margin:0 4% 10px}
  #sodFavView .sf-tools button{padding:1px 12px;background:#477499;border-radius:5px;font-size:.85em}
  #sodFavView .sf-search{flex:1 1 auto;min-width:0;padding:2px 10px;border-radius:5px;border:1px solid rgba(255,255,255,.3);
    background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:.85em;outline:none}
  #sodFavView .sf-search:focus{border-color:#f6c945}
  .sf-msg{min-height:1.2em;font-size:.8em;color:#f6c945;margin:6px 4% 0}
  .sod-sleep-menu{position:fixed;background:#1c1c1c;color:#eee;border-radius:8px;padding:6px;
    display:none;flex-direction:column;gap:2px;box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:1000000;font-size:13px;
    min-width:190px;max-height:min(60vh,320px);overflow-y:auto}
  .sod-sleep-menu.open{display:flex}
  .sod-sleep-menu button{all:unset;padding:7px 10px;border-radius:5px;cursor:pointer;width:100%;text-align:left}
  .sod-sleep-menu button:hover{background:rgba(255,255,255,.12);transform:none}
  .sod-sleep-menu button.sod-active{background:rgba(246,201,69,.18);color:#f6c945}
  ${TOAST_CSS}`;
  document.head.append(siteStyle); undo.push(() => siteStyle.remove());

  const mainSpinner = document.createElement('div');
  mainSpinner.className = 'sod-main-spinner';
  ($q('#jquery_jplayer_N') || document.body).appendChild(mainSpinner);
  undo.push(() => mainSpinner.remove());

  /* ---------- "Random" button next to Play All / Shuffle All / Add All (same .libraryButton look) ---------- */
  const ensureRandomBtn = () => {
    const box = $q('.libraryPlayButtons');
    if (!box || box.querySelector('.sod-random-btn')) return;
    const b = document.createElement('a');
    b.className = 'libraryButton sod-random-btn';
    b.href = '#'; b.textContent = 'Random'; b.title = 'Play one random track';
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); run(playRandomTrack); });
    box.appendChild(b);
  };
  undo.push(() => document.querySelectorAll('.sod-random-btn').forEach(b => b.remove()));

  /* ---------- Reposition the native volume panel with fixed positioning so it's never clipped ---------- */
  function repositionVolumePanel(btn) {
    const panel = document.querySelector('.jp-volume-controls');
    if (!panel) return;
    const r = btn.getBoundingClientRect();
    panel.style.position = 'fixed';
    panel.style.margin = '0';
    panel.style.zIndex = '1000000';
    const approxHeight = panel.offsetHeight || 140;
    let top = r.top - approxHeight - 8;
    if (top < 8) top = r.bottom + 8;
    const left = Math.max(8, Math.min(window.innerWidth - 60, r.left - 20));
    panel.style.top = top + 'px';
    panel.style.left = left + 'px';
  }
  document.querySelectorAll('.show-volume').forEach(btn => {
    btn.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const panel = document.querySelector('.jp-volume-controls');
        if (panel && panel.classList.contains('show-flex')) repositionVolumePanel(btn);
      });
    });
  });
  const onVolScroll = () => {
    const panel = document.querySelector('.jp-volume-controls');
    const btn = document.querySelector('.show-volume');
    if (panel && btn && panel.classList.contains('show-flex')) repositionVolumePanel(btn);
  };
  window.addEventListener('scroll', onVolScroll, true);
  undo.push(() => window.removeEventListener('scroll', onVolScroll, true));

  /* ---------- Toasts on every "added to queue" path ---------- */
  const onQueueAddClick = e => {
    if (suppressAutoToast) return;
    if (e.target.closest('.addToLibrary')) showToast('Added all tracks to queue');
    else if (e.target.closest('.addToDisc')) showToast('Added album to queue');
    else if (e.target.closest('.addToTrack')) showToast('Added to queue');
  };
  document.addEventListener('click', onQueueAddClick, true);
  undo.push(() => document.removeEventListener('click', onQueueAddClick, true));

  /* ---------- Sleep timer popover ---------- */
  const sleepMenu = document.createElement('div');
  sleepMenu.className = 'sod-sleep-menu';
  sleepMenu.innerHTML = ['15 min', '30 min', '45 min', '60 min', 'End of this track', 'Cancel timer']
    .map((label, i) => `<button data-i="${i}">${label}</button>`).join('');
  document.body.append(sleepMenu); undo.push(() => sleepMenu.remove());
  sleepMenu.onclick = e => {
    const i = e.target.closest('button')?.dataset.i; if (i == null) return;
    const n = Number(i);
    if (n < 4) setSleepTimer(SLEEP_MINS[n], n);
    else if (n === 4) setSleepEndOfTrack();
    else { clearSleepTimer(); showToast('Sleep timer canceled'); }
    positionSleepMenu();
    sleepMenu.classList.remove('open');
  };
  let sleepAnchorBtn = null;
  const positionSleepMenu = () => {
    if (sleepAnchorBtn) {
      const r = sleepAnchorBtn.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 20, r.bottom + 6);
      sleepMenu.style.top = top + 'px';
      sleepMenu.style.left = Math.max(8, Math.min(window.innerWidth - 200, r.left)) + 'px';
    }
    sleepMenu.querySelectorAll('button').forEach((b, i) => b.classList.toggle('sod-active', i === sleepChosenIdx));
  };
  const onSleepScroll = () => { if (sleepMenu.classList.contains('open')) positionSleepMenu(); };
  window.addEventListener('scroll', onSleepScroll, true);
  undo.push(() => window.removeEventListener('scroll', onSleepScroll, true));
  const closeSleepMenu = e => { if (!sleepMenu.contains(e.target) && !e.target.closest('.sod-sleep-btn,.fp-sleep')) sleepMenu.classList.remove('open'); };
  document.addEventListener('click', closeSleepMenu, true);
  undo.push(() => document.removeEventListener('click', closeSleepMenu, true));
  const toggleSleepMenu = btn => {
    sleepAnchorBtn = btn;
    const open = sleepMenu.classList.contains('open');
    sleepMenu.classList.toggle('open', !open);
    if (!open) positionSleepMenu();
  };

  /* ---------- PIP / Fullscreen (left), Sleep / Favorite (right) buttons on the site's own controls ---------- */
  const mainBtns = [];
  document.querySelectorAll('.jp-controls-holder').forEach(holder => {
    const tg = holder.querySelectorAll('.jp-toggles');
    const leftTarget = tg[0], rightTarget = tg[tg.length - 1];
    if (!leftTarget || !rightTarget) return;
    const ref = holder.querySelector('.jp-previous i');
    const color = ref ? getComputedStyle(ref).color : '';
    const mk = (parent, cls, title, fn) => {
      const b = document.createElement('button');
      b.className = cls + ' md-dark'; b.title = title; b.dataset.c = color; b.onclick = fn;
      b.style.cssText = `background:none;border:0;cursor:pointer;padding:2px;${color ? 'color:' + color : ''}`;
      parent.append(b); mainBtns.push(b); return b;
    };
    mk(leftTarget, 'sod-pip-btn', 'Picture in Picture', () => openPip()).innerHTML = svg(ICON.pip);
    mk(leftTarget, 'sod-fs-btn', 'Fullscreen player', () => openFull()).innerHTML = svg(ICON.expand);
    mk(rightTarget, 'sod-sleep-btn', 'Sleep timer', e => toggleSleepMenu(e.currentTarget)).innerHTML = svg(ICON.clock);
    mk(rightTarget, 'sod-fav-btn', 'Add to Favorites', () => toggleFav());
  });
  const favBtnsMain = mainBtns.filter(b => b.classList.contains('sod-fav-btn'));
  const sleepBtnsMain = mainBtns.filter(b => b.classList.contains('sod-sleep-btn'));
  undo.push(() => mainBtns.forEach(b => b.remove()));

  const onRepeat = e => { if (bypassing) return; e.stopImmediatePropagation(); e.preventDefault(); cycleRepeat(); };
  document.querySelectorAll('.jp-repeat').forEach(b => { b.addEventListener('click', onRepeat, true); undo.push(() => b.removeEventListener('click', onRepeat, true)); });
  undo.push(() => {
    document.querySelectorAll('.jp-repeat').forEach(b => { const i = b.querySelector('i'); if (i) i.textContent = 'repeat'; b.classList.remove('sod-on'); b.title = 'Repeat'; });
    const a = audio(); if (a && weSetLoop) a.loop = false;
  });

  /* ---------- Favorites tile (top of the album grid) and the favorites detail view ---------- */
  let wrap = null;
  const tile = document.createElement('div');
  tile.className = 'sod-favcover'; tile.title = 'Favorites';
  tile.innerHTML = `<img src="${COVER}" alt="Favorites">`;
  tile.addEventListener('click', e => { e.stopPropagation(); openFavView(); });

  const favView = document.createElement('div');
  favView.id = 'sodFavView'; favView.hidden = true;
  favView.innerHTML = `
    <button class="sf-back" title="Back">${svg(ICON.back, 24)}</button>
    <div class="sf-detail"><img class="sf-cover" src="${COVER}" alt="">
      <div class="sf-info"><div><div class="sf-name">お気に入り</div><div class="sf-sub"></div></div>
        <div class="sf-btns"><button data-a="play">Play</button><button data-a="shuffle">Shuffle</button><button data-a="add">Add</button></div></div></div>
    <div class="sf-tools"><input class="sf-search" type="search" placeholder="Search favorites" autocomplete="off" spellcheck="false"><button data-t="export" title="Save your favorites as a JSON file">Export</button><button data-t="import" title="Add favorites from a JSON file">Import</button><input type="file" accept="application/json,.json" hidden></div>
    <ul class="sf-list"></ul><div class="sf-msg"></div>`;
  favView.addEventListener('click', e => e.stopPropagation());
  setMsg = t => { const el = favView.querySelector('.sf-msg'); if (el) el.textContent = t; };
  undo.push(() => { closeFavView(); wrap?.replaceWith(...wrap.childNodes); tile.remove(); favView.remove(); });

  const ensureWrap = () => {
    const c = $q('#albumContainer'); if (!c) return null;
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'sod-fav-wrap'; [...c.childNodes].forEach(n => wrap.appendChild(n)); c.appendChild(wrap); }
    else if (wrap.parentNode !== c) c.appendChild(wrap);
    // Fixed order: favorites tile -> favorites detail -> the site's own albums
    if (c.firstChild !== tile) c.insertBefore(tile, c.firstChild);
    if (wrap.previousSibling !== favView) c.insertBefore(favView, wrap);
    return c;
  };
  const ensureTile = () => {
    const c = ensureWrap(); if (!c) return;
    const ref = wrap.querySelector('a.albumcover');
    tile.classList.toggle('landscape', !ref || ref.classList.contains('landscape'));
    tile.style.display = (!favView.hidden || wrap.querySelector('.tlistActive')) ? 'none' : '';
  };

  function closeFavOverlay() { document.getElementById('sodFavOverlay')?.remove(); }
  function openFavOverlay(moreEl, f) {
    closeFavOverlay();
    const li = moreEl.closest('li');
    const div = document.createElement('div');
    div.id = 'sodFavOverlay';
    const mkLink = label => { const a = document.createElement('a'); a.href = 'javascript:;'; a.className = 'albumButton'; a.textContent = label; return a; };
    const closeA = document.createElement('a'); closeA.href = 'javascript:;'; closeA.className = 'sod-fav-close';
    closeA.innerHTML = svg(ICON.close, 16);
    const playA = mkLink('Play track');
    const addA = mkLink('Add track to "Up Next"');
    const rmA = mkLink('Remove from Favorites');
    div.append(closeA, playA, addA, rmA);
    li.appendChild(div);
    closeA.onclick = () => closeFavOverlay();
    playA.onclick = () => { closeFavOverlay(); run(() => playFav(f)); };
    addA.onclick = () => { closeFavOverlay(); run(async () => { const n = await addTracksInOrder([f]); showToast(n ? 'Added to queue' : 'Could not add to queue'); }); };
    rmA.onclick = () => { closeFavOverlay(); removeFav(f); };
    const onOutside = e => { if (!div.contains(e.target) && e.target !== moreEl) { closeFavOverlay(); document.removeEventListener('click', onOutside, true); } };
    setTimeout(() => document.addEventListener('click', onOutside, true), 0);
  }

  // Search: every space-separated word must appear in the track title or album name (case/width-insensitive).
  // While a search is active, Play/Shuffle/Add act on the matches only, and drag-reordering is turned off.
  let favFilter = '';
  const favSearch = favView.querySelector('.sf-search');
  const normQ = t => t.normalize('NFKC').toLowerCase();
  const shownFavs = () => {
    const terms = normQ(favFilter).split(/\s+/).filter(Boolean);
    return terms.length ? favs.filter(f => { const h = normQ(f.title + ' ' + f.album); return terms.every(t => h.includes(t)); }) : favs;
  };
  const renderFavView = () => {
    if (!favs.length) { favFilter = ''; favSearch.value = ''; }
    const shown = shownFavs(), filtering = shown !== favs;
    favView.querySelector('.sf-sub').textContent = filtering ? `${shown.length} / ${favs.length} 曲` : `${favs.length} 曲`;
    favView.querySelector('.sf-btns').hidden = !shown.length;
    favView.querySelector('[data-t="export"]').hidden = !favs.length;
    favSearch.hidden = !favs.length;
    const ul = favView.querySelector('.sf-list');
    ul.innerHTML = '';
    closeFavOverlay();
    if (!favs.length || !shown.length) {
      const e = document.createElement('li'); e.className = 'sf-empty';
      e.textContent = favs.length ? '一致する曲がありません。' : '曲の ♡ を押すと、ここに追加されます。';
      ul.append(e);
      return;
    }
    const dropLine = document.createElement('div'); dropLine.className = 'sod-drop-line';
    let dragIdx = null;

    shown.forEach((f, idx) => {
      const li = document.createElement('li');
      li.className = 'addtrackli sf-item';
      li.dataset.k = favKey(f);

      const handle = document.createElement('span');
      handle.className = 'sod-drag-handle';
      handle.title = 'Drag to reorder';
      if (filtering) handle.style.visibility = 'hidden';
      handle.innerHTML = svg(ICON.handle, 16);

      const thumb = document.createElement('img');
      thumb.className = 'sf-thumb';
      thumb.src = albumCoverSrc(f.album);
      thumb.alt = '';
      thumb.draggable = false;

      const titleEl = document.createElement('div');
      titleEl.className = 'addtrack sf-title';
      titleEl.textContent = f.title;
      titleEl.title = `${f.title} — ${f.album}`;
      titleEl.onclick = () => run(() => playFav(f));

      const moreEl = document.createElement('span');
      moreEl.className = 'addtrackurls';
      moreEl.innerHTML = '<i class="addtrackurl material-icons-round md-light">more_horiz</i>';
      moreEl.onclick = e => { e.stopPropagation(); openFavOverlay(moreEl, f); };

      li.append(handle, thumb, titleEl, moreEl);

      handle.addEventListener('mousedown', () => { li.draggable = true; });
      li.addEventListener('dragstart', e => {
        dragIdx = idx;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idx));
        li.classList.add('dragging');
      });
      li.addEventListener('dragend', () => { li.classList.remove('dragging'); li.draggable = false; dropLine.style.display = 'none'; dragIdx = null; });
      li.addEventListener('dragover', e => {
        if (dragIdx === null) return;
        e.preventDefault();
        const r = li.getBoundingClientRect();
        const before = e.clientY < r.top + r.height / 2;
        dropLine.style.display = 'block';
        dropLine.style.top = (before ? r.top : r.bottom) - ul.getBoundingClientRect().top + ul.scrollTop - 1 + 'px';
        li.dataset.dropBefore = before ? '1' : '0';
      });
      li.addEventListener('drop', e => {
        e.preventDefault();
        dropLine.style.display = 'none';
        if (dragIdx === null) return;
        let to = idx + (li.dataset.dropBefore === '1' ? 0 : 1);
        if (to > dragIdx) to--;
        const from = dragIdx; dragIdx = null;
        if (to !== from) { saveFavs(moveInArray(favs, from, to)); renderFavView(); }
      });

      ul.append(li);
    });
    ul.append(dropLine);
    markNow(true);
  };
  // Highlight the favorites row that matches the currently loaded track (class toggle only — no re-render, so an
  // open "..." menu or a drag in progress is never disturbed). Called from syncMain; cheap when nothing changed.
  let nowKey = null;
  const markNow = force => {
    if (favView.hidden && !force) return;   // a forced call comes from renderFavView, which runs just before the view is shown
    const k = favKey(curKey());
    if (!force && k === nowKey) return;
    nowKey = k;
    favView.querySelectorAll('.sf-item').forEach(li => li.classList.toggle('sod-now', li.dataset.k === k));
  };

  function openFavView() { const c = ensureWrap(); if (!c) return alert('アルバム一覧が見つかりません'); setMsg(''); favFilter = ''; favSearch.value = ''; renderFavView(); favView.hidden = false; c.classList.add('sod-favmode'); ensureTile(); favView.scrollIntoView({ block: 'nearest' }); }
  function closeFavView() { favView.hidden = true; $q('#albumContainer')?.classList.remove('sod-favmode'); ensureTile(); closeFavOverlay(); }
  favView.querySelector('.sf-back').onclick = closeFavView;
  favSearch.addEventListener('input', () => { favFilter = favSearch.value; renderFavView(); });
  favSearch.addEventListener('keydown', e => { if (e.key === 'Escape' && favSearch.value) { e.stopPropagation(); favSearch.value = ''; favFilter = ''; renderFavView(); } });
  favView.querySelector('.sf-btns').onclick = e => {
    const a = e.target.closest('button')?.dataset.a, src = shownFavs(); if (!a || !src.length) return;
    run(async () => {
      if (a === 'add') { const n = await addTracksInOrder(groupByAlbum(src)); setMsg(''); showToast(`Added ${n} track${n === 1 ? '' : 's'} to queue`); return; }
      await clearQueue();
      const list = a === 'shuffle' ? shuffled(src) : groupByAlbum(src);
      const n = await addTracksInOrder(list);
      await sleep(200);
      const li = findQueueItem(list[0]) || queueEl()?.firstElementChild;
      if (li && !isPlaying()) playItem(li);
      setMsg('');
      showToast(`Added ${n} track${n === 1 ? '' : 's'} — now playing`);
    });
  };
  const onDocClick = e => { if (favView.hidden) return; if (e.target.closest?.('.playlistMenuShow,.addPlaylistMenu,.landcollections,.menuShow')) closeFavView(); };
  document.addEventListener('click', onDocClick, true);
  undo.push(() => document.removeEventListener('click', onDocClick, true));

  /* ---------- Favorites backup: export / import as a local JSON file (nothing is sent anywhere) ---------- */
  const favFile = favView.querySelector('.sf-tools input[type="file"]');
  const exportFavs = () => {
    if (!favs.length) return;
    const blob = new Blob([JSON.stringify({ app: FAV_APP, version: FAV_VERSION, favorites: favs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sod-favorites-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${favs.length} favorite${favs.length === 1 ? '' : 's'}`);
  };

  // Pure check of a backup file's text — touches neither the page nor storage, so a bad file can never change anything.
  // Returns { error } (file rejected as a whole) or { added, dup, invalid, unknown, over, newer }:
  //   added = valid new entries; dup = already in the list (or repeated in the file); invalid = wrong shape/too long;
  //   unknown = album doesn't exist on this site (it could never be played); over = beyond the FAV_MAX cap.
  const cleanText = v => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim() : '';
  const analyzeFavBackup = (text, existing, albumNames) => {
    let data;
    try { data = JSON.parse(text); } catch (e) { return { error: "That isn't a valid JSON file" }; }
    const isObj = !!data && typeof data === 'object' && !Array.isArray(data);
    if (isObj && data.app !== undefined && data.app !== FAV_APP) return { error: 'That file is from a different app' };
    const list = Array.isArray(data) ? data : (isObj ? data.favorites : null);
    if (!Array.isArray(list)) return { error: "That doesn't look like a favorites backup" };
    if (!list.length) return { error: 'That backup has no favorites in it' };
    if (list.length > FAV_FILE_MAX) return { error: 'That file has too many entries' };
    const have = new Set(existing.map(favKey)), added = [];
    let dup = 0, invalid = 0, unknown = 0, over = 0;
    for (const x of list) {
      const album = cleanText(x?.album), title = cleanText(x?.title);
      if (!album || !title || album.length > FAV_TEXT_MAX || title.length > FAV_TEXT_MAX) { invalid++; continue; }
      if (albumNames.size && !albumNames.has(album)) { unknown++; continue; }
      const k = favKey({ album, title });
      if (have.has(k)) { dup++; continue; }
      if (existing.length + added.length >= FAV_MAX) { over++; continue; }
      have.add(k); added.push({ album, title });
    }
    return { added, dup, invalid, unknown, over, newer: isObj && typeof data.version === 'number' && data.version > FAV_VERSION };
  };

  const importFavsFrom = async file => {
    if (!file.size) { showToast('That file is empty'); return; }
    if (file.size > 2e6) { showToast('That file is too large to be a favorites backup'); return; }
    let text;
    try { text = await file.text(); } catch (e) { showToast('Could not read that file'); return; }
    const albumNames = new Set([...document.querySelectorAll('a.albumcover')].map(a => a.title));
    const r = analyzeFavBackup(text, favs, albumNames);
    if (r.error) { showToast(r.error, { ms: 4000 }); return; }
    const notes = [];
    if (r.dup) notes.push(`${r.dup} already in your list`);
    if (r.invalid) notes.push(`${r.invalid} invalid`);
    if (r.unknown) notes.push(`${r.unknown} not found on this site`);
    if (r.over) notes.push(`${r.over} over the ${FAV_MAX} limit`);
    if (!r.added.length) { showToast(`Nothing imported${notes.length ? ` (${notes.join(', ')})` : ''}`, { ms: 4500 }); return; }
    const addedKeys = new Set(r.added.map(favKey));
    saveFavs([...favs, ...r.added]);
    let stored = false;
    try { stored = localStorage.getItem(LS_KEY) === JSON.stringify(favs); } catch (e) {}
    const lines = [`Imported ${r.added.length} favorite${r.added.length === 1 ? '' : 's'}`];
    if (notes.length) lines.push(`Skipped: ${notes.join(', ')}`);
    if (r.newer) lines.push('This file is from a newer version, so some data may be ignored');
    if (!stored) lines.push("Couldn't save to browser storage — they may be lost on reload");
    showToast(lines.join('\n'), { ms: 7000, onUndo: () => {
      saveFavs(favs.filter(f => !addedKeys.has(favKey(f))));
      syncMain();
      showToast('Import undone');
    } });
    syncMain();
  };
  favView.querySelector('.sf-tools').onclick = e => {
    const t = e.target.closest('button')?.dataset.t;
    if (t === 'export') exportFavs();
    else if (t === 'import') favFile.click();
  };
  favFile.onchange = () => { const f = favFile.files[0]; favFile.value = ''; if (f) importFavsFrom(f); };

  /* ---------- Tab title / favicon — only while actually playing; revert otherwise ---------- */
  const faviconLink = $q('link[rel~="icon"]') || $q('link[rel="shortcut icon"]');
  const originalFavicon = faviconLink ? faviconLink.href : null;
  const originalTitle = document.title;
  let lastMediaSig = '';
  const updateTabAndMedia = s => {
    if (s.playing) {
      const cover = s.cover;
      const sig = s.key.title + '|' + s.pl + '|' + s.ar + '|' + cover;
      if (sig !== lastMediaSig) {
        lastMediaSig = sig;
        document.title = (s.key.title || originalTitle) + ' | ' + originalTitle;
        if (faviconLink && cover) faviconLink.href = cover;
        if ('mediaSession' in navigator) {
          try { navigator.mediaSession.metadata = new MediaMetadata({ title: s.key.title || document.title, artist: s.ar || 'Walt Disney', album: s.pl || 'Sounds of Disneyland', artwork: cover ? [{ src: cover, sizes: '256x256', type: 'image/png' }] : [] }); } catch (e) {}
        }
      }
    } else if (lastMediaSig !== '') {
      lastMediaSig = '';
      document.title = originalTitle;
      if (faviconLink && originalFavicon) faviconLink.href = originalFavicon;
    }
    if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = s.playing ? 'playing' : 'paused'; } catch (e) {} }
    const a = audio();
    if (a && isFinite(a.duration) && a.duration > 0 && navigator.mediaSession?.setPositionState) { try { navigator.mediaSession.setPositionState({ duration: a.duration, playbackRate: a.playbackRate || 1, position: Math.min(a.currentTime, a.duration) }); } catch (e) {} }
  };
  if ('mediaSession' in navigator) {
    const setH = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch (e) {} };
    setH('play', () => click('.jp-play')); setH('pause', () => click('.jp-play'));
    setH('previoustrack', () => click('.jp-previous')); setH('nexttrack', () => click('.jp-next'));
    setH('seekto', e => { if (e.fastSeek || e.seekTime == null) return; const a = audio(); if (a && isFinite(a.duration)) a.currentTime = e.seekTime; });
    undo.push(() => { ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto'].forEach(n => { try { navigator.mediaSession.setActionHandler(n, null); } catch (e) {} }); try { navigator.mediaSession.metadata = null; } catch (e) {} });
  }
  undo.push(() => { document.title = originalTitle; if (faviconLink && originalFavicon) faviconLink.href = originalFavicon; });

  /* ---------- Keep the site's own controls in sync ---------- */
  let lastFavMain = null, lastSig = '';
  function syncMain() {
    const a = audio();
    if (a) { if (repeatOne) { if (!a.loop) { a.loop = true; weSetLoop = true; } } else if (weSetLoop) { a.loop = false; weSetLoop = false; } }
    const s = getState();
    document.querySelectorAll('.jp-repeat').forEach(b => { const i = b.querySelector('i'), t = s.rep === 'one' ? 'repeat_one' : 'repeat'; if (i && i.textContent !== t) i.textContent = t; b.classList.toggle('sod-on', s.rep !== 'off'); b.title = REP_TITLE[s.rep]; });
    document.querySelectorAll('.jp-shuffle').forEach(b => b.classList.toggle('sod-on', s.shuffleOn));
    if (s.isFav !== lastFavMain) { lastFavMain = s.isFav; favBtnsMain.forEach(b => { b.innerHTML = svg(s.isFav ? ICON.favOn : ICON.favOff); b.classList.toggle('sod-on', s.isFav); b.title = s.isFav ? 'Remove from Favorites' : 'Add to Favorites'; }); }
    sleepBtnsMain.forEach(b => { b.title = sleepLabel(); b.classList.toggle('sod-on', !!sleepMode); });
    if (sleepMenu.classList.contains('open')) positionSleepMenu();
    const sig = JSON.stringify(favs);
    if (sig !== lastSig) { lastSig = sig; if (!favView.hidden) renderFavView(); }
    ensureTile();
    markNow();
    ensureRandomBtn();
    trackLast();
    ensureResumeBtn();
    mainSpinner.classList.toggle('on', s.loading);
    updateTabAndMedia(s);
    renderFull();
  }
  const mainTimer = setInterval(syncMain, 250);
  undo.push(() => clearInterval(mainTimer));
  syncMain();
  if (resumeRec && favKey(resumeRec) !== favKey(curKey())) showToast(`Last time: ${resumeRec.title}`, { ms: 8000, action: { label: 'Resume', fn: resumeLast } });

  window.__sodPip = { open: openPip, openFull, destroy() { undo.forEach(f => { try { f(); } catch (e) {} }); clearInterval(pipTimer); pip?.close(); delete window.__sodPip; } };
  if (!$q('.sod-pip-btn')) openPip();
})();
