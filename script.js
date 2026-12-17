/* =====================================================================
   DINA'S PLACE — script
   Sections:  1 helpers · 2 rooms & clickable spots · 3 building the rooms
              4 hover · 5 moving between views · 6 pop-up windows
              7 full pages · 8 sound & music · 9 day / night · 10 extras
              11 hotspot editor · 12 start
   ===================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------ 1 helpers */
  const SITE = window.SITE || {};
  const IMG = 'images/';
  // Seasonal editions: each one is switched on by the dates in content.js -> seasons (by the visitor's own date), and off again after "to".
  // Test one any time with ?xmas=1 (on) or ?xmas=0 (off) at the end of the address.
  const XQ = new URLSearchParams(location.search).get('xmas');
  const todayStr = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const inRange = s => {            // dates can be "YYYY-MM-DD" (that year only) or "MM-DD" (every year, may even cross New Year)
    const k = s.from.length === 5 ? todayStr.slice(5) : todayStr;
    return s.from <= s.to ? (k >= s.from && k <= s.to) : (k >= s.from || k <= s.to);
  };
  const seasonOn = id => (SITE.seasons || []).some(s => s.id === id && inRange(s));
  const XMAS = XQ === '1' || (XQ !== '0' && seasonOn('xmas'));
  if (XMAS) document.body.dataset.xmas = '1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionStored = (() => { try { return sessionStorage.getItem('motion'); } catch { return null; } })();
  const isTouch = matchMedia('(hover: none)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  function el(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === false || v == null) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => k != null && e.append(k));
    return e;
  }
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } }
  };
  const decoded = src => new Promise(res => {
    const i = new Image();
    i.decoding = 'async';
    i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(res) : res());
    i.src = src;
  });

  const state = {
    view: 'boot', prev: null, lastScene: 'yard',
    theme: store.get('theme') || ((h => (h >= 7 && h < 19 ? 'day' : 'night'))(new Date().getHours())),
    sfx: store.get('sfx') !== 'off',
    motion: motionStored ? motionStored === 'on' : !reduceMotion,
    musicWanted: false, musicPlaying: false,
    debug: false
  };

  /* ------------------------------------------- 2 rooms & clickable spots
     box = [left, top, width, height] in % of the picture.
     Press H on the site to move/resize them with the mouse.            */
  const themed = name => t => `${IMG}${name}${t === 'day' ? '-day' : ''}.webp`;   // attic: night is the main picture
  const nightOf = name => t => `${IMG}${name}${t === 'night' ? '-night' : ''}.webp`; // yard & shop: day is the main picture

  const yardHover = n => t => `${IMG}yard-${XMAS ? 'xmas-' : ''}${n}${t === 'night' ? '-night' : ''}.webp`;

  const SCENES = {
    yard: {
      label: 'Yard', bg: ['#bae1c3', '#1e2a46'],
      base: t => IMG + (XMAS ? (t === 'night' ? 'yard-xmas-night.webp' : 'yard-xmas.webp') : (t === 'night' ? 'yard-default-night.webp' : 'yard-default.webp')),
      alt: 'A cozy two-storey cottage shop with a sunflower sign, a red mailbox, a chalkboard and a garden table under a golden tree.',
      hotspots: [
        { id: 'door', label: 'Step inside the shop', box: [49.4, 52, 7.8, 25], hover: yardHover('door'), icon: 'icon-door',
          action: () => { sfx('bell'); go('shop'); } },
        { id: 'window-low', label: 'Ideas & notes', box: [30, 53, 11.5, 18], hover: yardHover('window-low'), icon: 'icon-yard',
          action: () => go('ideas') },
        { id: 'window-top', label: 'About me', box: [56, 20, 12.5, 20], hover: yardHover('window-top'), icon: 'icon-yard',
          action: () => go('about') },
        { id: 'mailbox', label: 'Send me a message', box: [41.5, 73, 7, 16], hover: yardHover('mailbox'), icon: 'icon-mail',
          action: () => openModal('contact') },
        { id: 'chalkboard', label: "What I'm up to now", box: [75.5, 68, 8, 16.5], hover: yardHover('chalkboard'), icon: 'icon-board',
          action: () => openModal('now') },
        { id: 'sign', label: "Dina's Place", box: [77, 40.5, 6.4, 13], hover: null, nopill: true, noGlow: true,
          enter: () => swingSign(10), action: () => { swingSign(14); toast('Creeeak… 🌻', 1800); } },
        { id: 'lofi', label: 'Listen to lo-fi music', pill: 'Lo-Fi app', box: [14, 55.5, 17, 25], hover: yardHover('lofi'), icon: 'icon-headphones',
          action: () => playLofiFromGirl() }
      ]
    },
    shop: {
      label: 'Shop', bg: ['#bfe6c9', '#1e2a46'],
      base: t => IMG + (t === 'night' ? 'shop-default-night.webp' : 'shop-default.webp'),
      alt: 'The cozy ground floor of the shop with a wooden counter and bell, shelves of books and glowing jars, a staircase and a sunny window.',
      hotspots: [
        { id: 'stairs', label: 'Climb up to the studio', box: [15, 30, 18, 46], hover: nightOf('shop-stairs'), icon: 'icon-studio',
          action: () => go('studio') },
        { id: 'counter', label: 'Free goodies', box: [31, 54, 33, 25], hover: nightOf('shop-counter'), icon: 'icon-shop',
          action: () => { sfx('bell'); openModal('freebies'); }, enter: () => sfx('bell', .5, 2500) },
        { id: 'shelves', label: 'Favorites & inspiration', box: [29, 8, 34, 36], hover: nightOf('shop-shelves'), icon: 'icon-shop',
          action: () => openModal('favorites') },
        { id: 'corner', label: 'Shop corner (coming soon)', box: [76, 40, 19, 36], hover: nightOf('shop-tablet'), icon: 'icon-shop',
          action: () => openModal('shopcorner') },
        { id: 'welcome', label: 'Say hi!', box: [63.5, 30, 12, 56], hover: nightOf('shop-welcome'), icon: 'icon-cat',
          action: () => openModal('welcome') }
      ]
    },
    studio: {
      label: 'Attic studio', bg: ['#433244', '#3f3045'],
      base: t => IMG + (t === 'day' ? 'studio-day.webp' : 'studio-night.webp'),
      alt: 'A warm attic studio with a desk and computer, a turntable, a sunflower easel, a bed with a sleeping orange cat and a window.',
      hotspots: [
        { id: 'computer', label: 'My projects', box: [27, 39, 22, 40], hover: themed('studio-work'), icon: 'icon-studio',
          action: () => openModal('projects') },
        { id: 'turntable', label: () => (state.musicWanted ? 'Pause the music' : 'Play lo-fi music'), pill: 'Music', box: [12, 55, 12, 13], hover: themed('studio-turntable'), icon: 'icon-headphones',
          action: () => toggleMusic() },
        { id: 'easel', label: 'Sketchbook & The Shy Painting', box: [86.5, 49, 10, 29], hover: themed('studio-easel'), icon: 'icon-board',
          action: () => openModal('sketchbook') },
        { id: 'cat', label: 'Pet the cat', box: [61.5, 51, 9, 10], hover: themed('studio-cat'), icon: 'icon-cat',
          action: () => petCat() },
        { id: 'window', label: 'Look outside', box: [47.2, 16.5, 12.6, 31], hover: t => IMG + (t === 'day' ? 'studio-clouds.webp' : 'studio-stars.webp'), icon: 'icon-studio',
          action: () => toast(state.theme === 'day' ? 'What a lovely day outside ☀️' : 'Make a wish on the shooting star ✨') },
        { id: 'chest', label: 'Treasure chest', pill: 'Chest', box: [51, 56.5, 13, 23.5], hover: null, noGlow: true, icon: 'icon-studio',
          enter: () => { const f = scenes.studio.fx; f.chestOpen.classList.add('on'); f.chestGlow.classList.add('on'); },
          leave: () => { const f = scenes.studio.fx; f.chestOpen.classList.remove('on'); f.chestGlow.classList.remove('on'); },
          action: () => openModal('chest') },
        { id: 'figurine', label: 'Say hi to the little cat', box: [24.1, 14.2, 4.9, 10], hover: null, nopill: true, noGlow: true,
          enter: () => scenes.studio.fx.shelfCat.classList.add('wave'), leave: () => scenes.studio.fx.shelfCat.classList.remove('wave'),
          action: () => { sfx('meow', .45, 900); toast('Mrrow! 🐾', 1600); } },
        { id: 'globe', label: 'Bucket list', box: [19.3, 12, 5, 12], hover: null, icon: 'icon-studio',
          action: () => openModal('bucket') }
      ]
    }
  };

  const VIEWS = { yard: 'scene', shop: 'scene', studio: 'scene', about: 'page', projects: 'page', ideas: 'page', classic: 'page' };
  const ALIAS = { home: 'yard', '': 'yard' };
  const PAGE_TITLES = { about: 'About me', projects: 'Projects', ideas: 'Ideas & notes', classic: 'Classic view' };

  /* ------------------------------------------------- 3 building the rooms */
  const scenesRoot = $('#scenes');
  const pagesRoot = $('#pages');

  function twinklesFor(list, cls = '') {
    return list.map(([x, y, z, dl, t]) => el('i', { class: 'twinkle ' + cls, style: `left:${x}%;top:${y}%;--z:${z};--dl:${dl}s;--t:${t}s` }));
  }

  function buildFx(name) {
    const fx = el('div', { class: 'fx' });
    if (name === 'yard') {
      fx.bird = el('div', { class: 'critter bird' });
      fx.butterfly = el('div', { class: 'critter butterfly' });
      fx.ladybug = el('div', { class: 'critter ladybug', style: 'left:62%;top:87.8%;transform:translate(-50%,-50%)' });
      fx.swing = el('div', { class: 'sign-swing' }, el('img', { src: IMG + (XMAS ? 'sign-xmas.webp' : 'sign.webp'), alt: '', width: XMAS ? 339 : 460, height: XMAS ? 354 : 524 }));
      fx.leaves = el('div', { class: 'leaves' });
      fx.append(fx.butterfly, fx.ladybug, fx.bird, el('div', { class: 'sign-sway' }, fx.swing), fx.leaves);
      fx.petals = el('div', { class: 'petals' });
      fx.append(fx.petals);
      if (XMAS) {
        fx.snow = el('div', { class: 'snow' });
        fx.board = el('button', { type: 'button', class: 'xmas-board', 'aria-label': 'Merry Christmas! Check the blackboard for a surprise' },
          el('img', { src: IMG + 'xmas-sign.webp', alt: '', width: 1000, height: 667 }));
        fx.board.addEventListener('click', () => { sfx('bell', .6); openModal('now'); });
        fx.append(fx.snow, fx.board);
      }
      fx.append(...twinklesFor([[20, 47, 1.8, 0, 4.2], [27, 60, 1.6, 1.2, 3.8], [34, 52, 1.7, .6, 4.6], [16, 66, 1.5, 2, 3.6], [41, 72, 1.7, .3, 4.4], [12, 58, 1.4, 1.5, 4],
        [70, 88, 1.6, .9, 4.1], [80, 63, 1.6, 1.8, 3.9], [87, 58, 1.5, .2, 4.5], [60, 91, 1.4, 1.1, 3.7], [24, 40, 1.6, 2.4, 4.3], [33, 30, 1.4, .7, 4.8]], 'night-only firefly'));
    }
    if (name === 'shop') {
      fx.append(...twinklesFor([[32, 30, 1.4, 0, 3.2], [34.2, 36, 1.2, .8, 2.8], [44.6, 27, 1.4, .4, 3.4], [51, 27, 1.4, 1.2, 3], [54.5, 26, 1.2, .2, 3.6],
        [51.8, 12.5, 1.4, 1, 2.9], [55.4, 12, 1.2, .5, 3.3], [38.4, 33, 1.1, 1.6, 3.1]]));
    }
    if (name === 'studio') {
      fx.shelfCat = el('div', { class: 'shelf-cat' }); fx.append(fx.shelfCat);
      fx.chestGlow = el('div', { class: 'chest-glow' }); fx.chestOpen = el('img', { class: 'chest-open', src: IMG + 'chest-open.webp', alt: '', width: 1672, height: 941 });
      fx.append(fx.chestGlow, fx.chestOpen);
      fx.append(...twinklesFor([[41, 8.5, 1.3, 0, 3], [44.5, 10.8, 1.1, .6, 2.6], [50, 6.5, 1.3, 1.1, 3.2], [55.3, 4.8, 1.2, .3, 2.8], [60, 8.6, 1.3, .9, 3.4],
        [63.3, 11, 1.1, 1.5, 2.7], [66.4, 8.2, 1.3, .2, 3.1], [70.2, 6.6, 1.2, 1.3, 3.5], [74.5, 9.2, 1.3, .7, 2.9], [78.3, 10.2, 1.1, 1.8, 3.3], [82.5, 9.4, 1.3, .1, 3.1],
        [49.5, 16.8, 1.2, 1.4, 3.2]], 'night-only'));
      fx.append(el('div', { class: 'notes', id: 'notes' },
        el('span', { style: '--x:10%;--dl:0s' }, '♪'), el('span', { style: '--x:45%;--dl:1.1s' }, '♫'), el('span', { style: '--x:75%;--dl:2.2s' }, '♪')));
    }
    return fx;
  }

  const scenes = {};
  function buildScene(name) {
    const cfg = SCENES[name];
    const base = el('img', { class: 'layer base', alt: cfg.alt, draggable: 'false', decoding: 'async' });
    const base2 = el('img', { class: 'layer base2', alt: '', draggable: 'false', decoding: 'async' });
    const hover = el('img', { class: 'layer hover', alt: '', draggable: 'false', decoding: 'async' });
    const fx = buildFx(name);
    const stage = el('div', { class: 'stage' }, base, base2, hover, fx);
    const scroller = el('div', { class: 'scroller' }, stage);
    const section = el('section', { class: 'scene', 'data-scene': name, 'aria-label': cfg.label, style: `--bg-day:${cfg.bg[0]};--bg-night:${cfg.bg[1]}` }, scroller);
    const sc = { name, cfg, el: section, scroller, stage, base, base2, hover, fx, loaded: false, current: null, hotspots: [], baseSrc: '' };

    // biggest spots first so smaller spots sit on top and stay clickable
    const sorted = [...cfg.hotspots].sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]);
    sorted.forEach((h, i) => {
      const b = el('button', { type: 'button', class: 'hotspot' + (h.hover || h.noGlow ? '' : ' glow'), 'data-id': h.id, 'aria-label': typeof h.label === 'function' ? h.label() : h.label });
      b.style.zIndex = String(i + 2);
      b.append(el('span', { class: 'resize-handle' }));
      h._el = b; h._scene = sc;
      placeBox(h);
      wireHotspot(h);
      stage.append(b);
      sc.hotspots.push(h);
    });
    scenes[name] = sc;
    scenesRoot.append(section);
    return sc;
  }
  function placeBox(h) {
    const [l, t, w, hh] = h.box;
    Object.assign(h._el.style, { left: l + '%', top: t + '%', width: w + '%', height: hh + '%' });
  }

  async function ensureLoaded(sc) {
    if (sc.loaded) return;
    sc.baseSrc = sc.cfg.base(state.theme);
    sc.base.src = sc.baseSrc;
    await Promise.race([decoded(sc.baseSrc), new Promise(r => setTimeout(r, 6000))]);
    sc.loaded = true;
    setTimeout(() => preloadHovers(sc), 300);
  }
  function hoverSrc(h, t = state.theme) { return typeof h.hover === 'function' ? h.hover(t) : h.hover; }
  function preloadHovers(sc) {
    sc.hoverTheme = state.theme;
    const urls = new Set();
    sc.hotspots.forEach(h => { const s = hoverSrc(h); if (s) urls.add(s); });
    [...urls].forEach((u, i) => setTimeout(() => { const im = new Image(); im.decoding = 'async'; im.src = u; }, i * 120));
  }

  /* ------------------------------------------------------------- 4 hover */
  const tip = $('#tip');
  let tipTimer = 0;
  function tipText(h) { return typeof h.label === 'function' ? h.label() : h.label; }
  function showTip(h, x, y) {
    tip.textContent = tipText(h);
    tip.classList.add('on');
    if (x == null) {
      const r = h._el.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top - 6;
      tip.style.transform = `translate(${Math.round(Math.min(Math.max(x, 12), innerWidth - 12))}px, ${Math.max(10, Math.round(y))}px) translate(-50%, -100%)`;
    } else moveTip(x, y);
  }
  function moveTip(x, y) {
    const w = tip.offsetWidth || 160;
    const px = Math.min(Math.max(x + 16, 8), innerWidth - w - 8);
    tip.style.transform = `translate(${Math.round(px)}px, ${Math.round(y + 18)}px)`;
  }
  function hideTip() { tip.classList.remove('on'); }

  function hoverOn(h, x, y) {
    const sc = h._scene;
    const src = hoverSrc(h);
    if (src) { if (!sc.hover.src.endsWith(src)) sc.hover.src = src; sc.hover.classList.add('on'); }
    sc.current = h;
    h._el.classList.add('on');
    showTip(h, x, y);
    if (h.enter) h.enter();
  }
  function hoverOff(h) {
    const sc = h._scene;
    h._el.classList.remove('on');
    if (sc.current === h) { sc.hover.classList.remove('on'); sc.current = null; }
    if (h.leave) h.leave();
    hideTip();
  }
  function activate(h, delayed) {
    if (state.debug) return;
    hoverOn(h);
    const run = () => { h.action(); if (tip.classList.contains('on')) tip.textContent = tipText(h); if (isTouch) setTimeout(() => hoverOff(h), 600); };
    if (delayed) { clearTimeout(tipTimer); tipTimer = setTimeout(run, 280); } else run();
  }
  function wireHotspot(h) {
    const b = h._el;
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverOn(h, e.clientX, e.clientY); });
    b.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && tip.classList.contains('on')) moveTip(e.clientX, e.clientY); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hoverOff(h); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) hoverOn(h); });
    b.addEventListener('blur', () => hoverOff(h));
    b.addEventListener('click', e => {
      if (state.debug) { e.preventDefault(); return; }
      activate(h, isTouch && e.detail !== 0);
    });
  }

  /* ------------------------------------------------ 5 moving between views */
  const hudMap = $('.hud-map');
  const pillsEl = $('#pills');
  const backBtn = el('a', { class: 'back-btn', href: '#yard', 'aria-label': 'Go back' },
    el('img', { src: IMG + 'arrow-left.webp', alt: '', width: 200, height: 186 }), el('span', {}, 'Back'));
  document.body.append(backBtn);
  backBtn.addEventListener('click', e => {
    e.preventDefault();
    const target = state.prev && state.prev !== state.view ? state.prev : state.lastScene;
    go(target || 'yard');
  });

  const currentName = () => {
    const h = decodeURIComponent((location.hash || '').replace(/^#\/?/, ''));
    const n = ALIAS[h] ?? h;
    return VIEWS[n] ? n : 'yard';
  };
  function go(name) {
    if (location.hash.replace('#', '') === name) { route(); return; }
    location.hash = name;
  }

  let routing = false;
  async function route() {
    if (routing) return;
    routing = true;
    try {
      const name = currentName();
      if (name === state.view) return;
      const prevView = VIEWS[state.view] ? state.view : null;
      closeModal();
      Object.values(scenes).forEach(sc => { sc.hover.classList.remove('on'); sc.hotspots.forEach(h => h._el.classList.remove('on')); });
      hideTip();
      const type = VIEWS[name];
      const slow = setTimeout(() => toast('Opening…', 1800), 500);

      if (type === 'scene') {
        const sc = scenes[name] || buildScene(name);
        await ensureLoaded(sc);
        clearTimeout(slow);
        $$('.page').forEach(p => p.classList.remove('active'));
        $$('.scene').forEach(s => s.classList.toggle('active', s === sc.el));
        state.lastScene = name;
        renderPills(sc);
        hudMap.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.go === name)));
        requestAnimationFrame(() => requestAnimationFrame(() => centerScroller(sc)));
        document.title = (SITE.name || "Dina's Place") + (name === 'yard' ? '' : ' | ' + sc.cfg.label);
        if (sc.hoverTheme !== state.theme) preloadHovers(sc);
        queueNextPreload(name);
      } else {
        clearTimeout(slow);
        const page = ensurePage(name);
        $$('.page').forEach(p => p.classList.toggle('active', p === page));
        page.querySelector('.paper-inner')?.scrollTo(0, 0);
        page.scrollTo?.(0, 0);
        document.title = PAGE_TITLES[name] + ' | ' + (SITE.name || "Dina's Place");
        const from = prevView || state.lastScene;
        backBtn.querySelector('span').textContent = VIEWS[from] === 'page' ? 'Back' : 'Back to the ' + SCENES[from].label.toLowerCase();
      }
      state.prev = prevView;
      state.view = name;
      document.body.dataset.view = name;
      document.body.dataset.viewType = type;
      syncMusic();
      if (name === 'yard') { startPetals(); startLive(); } else stopLive();
    } finally {
      routing = false;
      if (currentName() !== state.view && state.view !== 'boot') route();
    }
  }
  function centerScroller(sc) {
    const s = sc.scroller;
    if (s.scrollWidth > s.clientWidth + 2) s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
  }
  const preloadOrder = ['yard', 'shop', 'studio'];
  function queueNextPreload(from) {
    const i = preloadOrder.indexOf(from);
    const idle = window.requestIdleCallback || (f => setTimeout(f, 800));
    idle(async () => {
      for (const n of preloadOrder.slice(i + 1).concat(preloadOrder.slice(0, i))) {
        const sc = scenes[n] || buildScene(n);
        await ensureLoaded(sc);
      }
      ['page-bg.webp', 'window-frame.webp', 'portrait.webp'].forEach(f => { const im = new Image(); im.src = IMG + f; });
    });
  }

  function renderPills(sc) {
    pillsEl.replaceChildren(...sc.cfg.hotspots.filter(h => !h.nopill).map(h => el('button', { type: 'button', class: 'pill', onclick: () => activate(h, true) },
      h.icon ? el('img', { src: `${IMG}${h.icon}.webp`, alt: '' }) : null,
      h.pill || (typeof h.label === 'function' ? h.label() : h.label))));
  }

  $('#badge-open').addEventListener('click', () => openModal('linkme'));
  hudMap.addEventListener('click', e => { const b = e.target.closest('button[data-go]'); if (b) go(b.dataset.go); });

  /* ------------------------------------------------- 6 pop-up windows */
  const modal = $('#modal');
  const frameBody = $('#frame-body');
  const frameTitle = $('#frame-title');
  let modalReturn = null;

  const L = (key, fallback) => (SITE.labels && SITE.labels[key]) || fallback;      // button words come from content.js -> labels
  function btn(label, url, cls = '') {
    if (!url || url === '#') return el('span', { class: `cozy-btn ${cls} disabled` }, label + ' · ' + L('soon', 'soon'));
    const internal = url.startsWith('#');
    return el('a', { class: `cozy-btn ${cls}`, href: url, ...(internal ? {} : { target: '_blank', rel: 'noopener' }) }, label);
  }
  const imgBtn = (name, w, label, onclick, extra = {}) =>
    el('button', { type: 'button', class: 'img-btn', 'aria-label': label, onclick, ...extra }, el('img', { src: `${IMG}${name}.webp`, alt: label, style: `width:${w}`, loading: 'lazy' }));

  const projectUrl = p => p.live === 'self' ? (SITE.siteUrl || (location.protocol.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : location.href.split('#')[0])) : p.live;

  function makeVideo(src, poster, sound) {
    const v = el('video', { src, poster: poster || '', controls: 'controls', loop: 'loop', playsinline: '', preload: 'metadata' });
    v.muted = !sound;
    if (sound) v.addEventListener('play', () => { if (state.musicWanted) toggleMusic(true); });   // a video with its own music pauses the cottage's lo-fi
    return v;
  }
  function openGallery(p) {
    const g = p.gallery || {};
    const items = [...(g.videos || []).map(v => typeof v === 'string' ? { v } : { v: v.src, sound: !!v.sound }), ...(g.images || []).map(s => ({ s }))];
    if (!items.length) return;
    const prevFocus = document.activeElement; let i = 0;
    const stage = el('div', { class: 'lb-stage' }); const cap = el('div', { class: 'lb-cap' }); const thumbs = el('div', { class: 'lb-thumbs' });
    const show = n => {
      i = (n + items.length) % items.length; const it = items[i];
      stage.replaceChildren(it.v ? makeVideo(it.v, (g.images || [])[0], it.sound) : el('img', { src: it.s, alt: `${p.title}: screenshot` }));
      const vid = stage.querySelector('video'); if (vid && !it.sound) vid.play().catch(() => {});
      cap.textContent = `${p.title} · ${it.v ? 'video' : 'screenshot'} ${i + 1} / ${items.length}`;
      [...thumbs.children].forEach((b, k) => b.classList.toggle('on', k === i));
    };
    items.forEach((it, k) => thumbs.append(el('button', { type: 'button', class: 'lb-thumb', 'aria-label': `Show ${it.v ? 'video' : 'screenshot'} ${k + 1}`, onclick: () => show(k) },
      el('img', { src: it.s || (g.images || [])[0], alt: '' }), it.v ? el('span', { class: 'play', 'aria-hidden': 'true' }, '▶') : null)));
    const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight') { e.stopPropagation(); show(i + 1); }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); show(i - 1); }
    };
    const closeBtn = el('button', { type: 'button', class: 'lb-close', 'aria-label': 'Close', onclick: close }, '✕');
    const overlay = el('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${p.title}: screenshots and video` },
      el('div', { class: 'lb-card' }, el('div', { class: 'lb-head' }, el('h3', {}, p.title), closeBtn), stage, cap,
        items.length > 1 ? thumbs : null, el('div', { class: 'btn-row' }, btn(L('visit', 'Visit') + ' ' + p.title, projectUrl(p), 'green'))));
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey, true);
    document.body.append(overlay); show(0); closeBtn.focus();
  }
  const projectCard = p => {
    const hasMedia = p.gallery && ((p.gallery.images || []).length + (p.gallery.videos || []).length) > 0;
    const hasVideo = hasMedia && (p.gallery.videos || []).length > 0;
    const cover = hasMedia
      ? el('button', { type: 'button', class: 'proj-cover', 'aria-label': `See screenshots${hasVideo ? ' and video' : ''} of ${p.title}`, onclick: () => openGallery(p) },
          el('img', { src: p.image, alt: '', loading: 'lazy' }), hasVideo ? el('span', { class: 'proj-play', 'aria-hidden': 'true' }, '▶') : null)
      : el('img', { src: p.image, alt: '', loading: 'lazy' });
    return el('article', { class: 'proj-card' }, cover,
      el('h2', {}, p.title, p.kind ? el('span', { class: 'kind' }, p.kind) : null), el('p', {}, p.desc),
      el('div', { class: 'btn-row' }, btn(p.label || L('visit', 'Visit'), projectUrl(p), 'green'),
        hasMedia ? el('button', { type: 'button', class: 'cozy-btn', onclick: () => openGallery(p) }, hasVideo ? L('peekInside', 'Peek inside') : L('screenshots', 'Screenshots')) : null));
  };

  const MODALS = {
    welcome: { title: 'Welcome!', render: () => el('div', {},
      el('p', { html: SITE.welcome || '' }),
      el('div', { class: 'welcome-row' }, imgBtn('btn-about', 'clamp(150px, 16em, 230px)', 'About Me', () => { closeModal(); go('about'); })),
    ) },
    freebies: { title: 'Free goodies', render: () => el('div', {},
      el('p', {}, 'Little things I made with love. Take them, they are free!'),
      el('div', { class: 'cards' }, (SITE.freebies || []).map(f => el('div', { class: 'card' },
        el('h3', {}, f.title), el('p', {}, f.desc), btn(L('download', 'Download'), f.url, 'green'))))
    ) },
    favorites: { title: 'Favorites & inspiration', render: () => el('div', {},
      (SITE.favorites || []).map(g => el('div', {},
        el('h4', {}, g.category),
        el('ul', { class: 'fav-list' }, g.items.map(i => el('li', {},
          i.url && i.url !== '#' ? el('a', { href: i.url, target: '_blank', rel: 'noopener' }, i.name) : el('strong', {}, i.name),
          i.why ? el('span', {}, ' — ' + i.why) : null)))))
    ) },
    shopcorner: { title: 'Shop corner', render: () => el('div', {},
      el('h3', {}, 'Coming soon'),
      el('p', { html: SITE.shopNote || '' }),
      el('p', {}, 'Want to work together? Leave me a letter in the red mailbox.'),
      el('div', { class: 'btn-row' }, el('button', { type: 'button', class: 'cozy-btn', onclick: () => openModal('contact') }, L('mailbox', 'Open the mailbox')))
    ) },
    contact: { title: 'Contact', render: () => {
      let copy = null;
      if (SITE.email) copy = imgBtn('btn-copy', 'clamp(150px, 15em, 230px)', 'Copy email address', () => copyEmail(copy));
      return el('div', {},
        el('p', { html: SITE.contactNote || '' }),
        contactForm(),
        SITE.email ? el('div', { class: 'mail-line' }, el('code', {}, SITE.email), copy) : null,
        el('h4', {}, 'Find me around the web'),
        el('div', { class: 'social-pills' }, socialLinks('cozy-btn green social-pill', true)));
    } },
    now: { title: 'Now', render: () => el('div', { class: 'chalk' },
      XMAS && SITE.xmas ? el('div', { class: 'xmas-surprise' },
        el('h3', {}, '🎄 ' + SITE.xmas.title), el('p', { html: SITE.xmas.text }),
        el('div', { class: 'btn-row' }, btn(SITE.xmas.button || 'Open the surprise', SITE.xmas.url, 'green'))) : null,
      el('h3', {}, "What I'm up to"),
      el('ul', {}, ((SITE.now || {}).items || []).map(t => el('li', { html: t }))),
      el('small', {}, 'Updated ' + ((SITE.now || {}).updated || ''))
    ) },
    projects: { title: 'Projects', render: () => el('div', {},
      el('div', { class: 'proj-mini' }, (SITE.projects || []).map(p => el('div', { class: 'card' },
        el('h3', {}, p.title), el('p', {}, p.desc),
        el('div', { class: 'btn-row' }, btn('Visit', projectUrl(p), 'green'))))),
      el('div', { class: 'btn-row' }, el('button', { type: 'button', class: 'cozy-btn', onclick: () => { closeModal(); go('projects'); } }, 'See all projects'))
    ) },
    sketchbook: { title: 'Easel', render: () => {
      const sp = SITE.shyPainting;
      const list = SITE.sketches || []; let i = 0;
      const media = el('div', { class: 'sk-media' }); const cap = el('figcaption', {}); const count = el('div', { style: 'text-align:center;font-weight:700;color:#6d5848' });
      const show = n => {
        i = (n + list.length) % list.length; const it = list[i];
        media.replaceChildren(it.video ? makeVideo(it.video, it.src) : el('img', { src: it.src, alt: it.caption }));
        cap.replaceChildren(el('span', {}, it.caption + (it.video ? ' · little demo video' : '')),
          it.url ? el('a', { class: 'cozy-btn sk-mini', href: projectUrl({ live: it.url }), target: '_blank', rel: 'noopener', 'aria-label': 'Open ' + it.caption + ' in a new tab' }, L('open', 'Open')) : null);
        count.textContent = `${i + 1} / ${list.length}`;
      };
      const arrow = (dir, name, label) => el('button', { type: 'button', class: 'arrow', 'aria-label': label, onclick: () => show(i + dir) }, el('img', { src: `${IMG}${name}.webp`, alt: '' }));
      if (list.length) show(0);
      return el('div', {},
        list.length ? el('h4', {}, 'My sketchbook') : null,
        list.length ? el('div', { class: 'gallery' }, arrow(-1, 'arrow-left', 'Previous'), el('figure', {}, media, cap), arrow(1, 'arrow-right', 'Next')) : null,
        list.length ? count : null,
        sp ? el('div', { class: 'card feature', style: 'margin-top:1em' },
          el('h3', {}, '🎨 ' + sp.title + (sp.subtitle ? ' · ' + sp.subtitle : '')),
          el('p', {}, sp.desc),
          el('div', { class: 'btn-row' }, btn(L('openIt', 'Open it (new tab)'), sp.url, 'green'))) : null);
    } },
    chest: { title: 'Treasure chest', render: () => {
      const c = SITE.chest || {};
      return el('div', {},
        el('p', { html: c.intro || '' }),
        el('div', { class: 'cards chest-list' }, (c.items || []).map(it => {
          const lock = el('button', { type: 'button', class: 'cozy-btn lock-btn', 'aria-label': 'Locked', onclick: e => {
            const b = e.currentTarget; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast('🔒 ' + (it.hint || 'Still locked!'), 2200); } }, '🔒 Locked');
          return el('div', { class: 'card' + (it.locked ? ' locked' : '') },
            el('h3', {}, (it.icon || '✨') + ' ' + it.title), el('p', {}, it.desc),
            it.locked ? lock : btn('Open', it.url, 'green'));
        })));
    } },
    linkme: { title: 'Grab my button', render: () => {
      const base = ((SITE.siteUrl || (location.protocol.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://your-site.vercel.app'))).replace(/\/?$/, '/');
      const code = `<a href="${base}" target="_blank" rel="noopener"><img src="${base}images/badge-button.png" alt="Dina's Place" width="88" height="31"></a>`;
      const box = el('textarea', { class: 'code-box', rows: '3', readonly: true, 'aria-label': 'Button code' }); box.value = code;
      const copyBtn = el('button', { type: 'button', class: 'cozy-btn green', onclick: async () => { await copyText(code); copyBtn.textContent = 'Copied! ✓'; setTimeout(() => { copyBtn.textContent = 'Copy the code'; }, 2000); } }, 'Copy the code');
      return el('div', {},
        el('p', {}, 'Like my place? Put my button on your own website. Want to swap buttons? Send me yours through the mailbox and I will add it to my shelf!'),
        el('div', { class: 'badge-preview' }, el('img', { src: IMG + 'badge-button@2x.png', alt: "Dina's Place button" })),
        box,
        el('div', { class: 'btn-row' }, copyBtn, el('a', { class: 'cozy-btn', href: IMG + 'badge-button.png', download: 'dinas-place-button.png' }, 'Download the button')));
    } },
    bucket: { title: 'Bucket list', render: () => el('div', {},
      el('p', {}, 'Things I have done, and things I dream about.'),
      el('ul', { class: 'checks' }, (SITE.bucket || []).map(b => el('li', { class: b.done ? 'done' : '' },
        el('span', { class: 'box', 'aria-hidden': 'true' }), el('span', { class: 'txt' }, b.text)))),
      SITE.bucketGoal ? el('div', { class: 'bucket-goal' }, el('h4', {}, SITE.bucketGoal.title), el('p', {}, SITE.bucketGoal.text)) : null
    ) }
  };

  function openModal(key) {
    const m = MODALS[key]; if (!m) return;
    modalReturn = document.activeElement;
    setMax(false);
    frameTitle.textContent = m.title;
    frameBody.replaceChildren(m.render());
    modal.hidden = false;
    frameBody.scrollTop = 0;
    frameBody.focus({ preventScroll: true });
    hideTip();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    frameBody.replaceChildren();
    if (modalReturn && document.contains(modalReturn)) modalReturn.focus({ preventScroll: true });
  }
  modal.addEventListener('pointerdown', e => { if (e.target === modal) closeModal(); });
  const frameEl = $('.frame');
  function setMax(on) { frameEl.classList.toggle('max', on); $('.frame-max').setAttribute('aria-pressed', String(on)); $('.frame-max').setAttribute('aria-label', on ? 'Make window smaller' : 'Make window bigger'); }
  $('.frame-close').addEventListener('click', closeModal);
  $('.frame-min').addEventListener('click', closeModal);
  $('.frame-max').addEventListener('click', () => setMax(!frameEl.classList.contains('max')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab' && !modal.hidden) {                     // keep Tab inside the window
      const f = $$('a[href], button:not([disabled]), input:not([type="hidden"]):not(.cf-hp), textarea, [tabindex="0"]', $('.frame')).filter(n => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === frameBody)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = el('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.append(t); t.select();
      try { document.execCommand('copy'); } catch { /* ignore */ } t.remove();
    }
  }
  async function copyEmail(button) {
    await copyText(SITE.email || '');
    const img = button.querySelector('img');
    img.src = IMG + 'btn-copied.webp'; img.alt = 'Copied!';
    setTimeout(() => { img.src = IMG + 'btn-copy.webp'; img.alt = 'Copy email address'; }, 2000);
  }

  let toastTimer = 0;
  function toast(msg, ms = 2600) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms);
  }

  /* ---------- social icons (simple hand-made line icons, one colour) ---------- */
  const SOCIAL_SVG = {
    facebook:  '<path d="M14.5 21v-7.5h2.7l.5-3.3h-3.2V8.3c0-.9.4-1.6 1.7-1.6h1.6V3.8c-.4 0-1.3-.2-2.5-.2-2.6 0-4.3 1.6-4.3 4.4v2.2H8.3v3.3H11V21"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
    tiktok:    '<path d="M14 4v10.2a3.6 3.6 0 1 1-3.6-3.6"/><path d="M14 4c.3 2.4 1.9 3.9 4.4 4.1"/>',
    youtube:   '<rect x="2.8" y="5.5" width="18.4" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor"/>',
    tumblr:    '<path d="M9.5 3.5v4H6.8v3h2.7v5c0 3 1.8 4.4 4.9 4.1v-3c-1.4.2-1.9-.3-1.9-1.4v-4.7h3.8v-3h-3.8v-4"/>',
    pinterest: '<path d="M8.5 3.5h7l-1.2 6 2.7 3.2H7l2.7-3.2z"/><path d="M12 12.7V21"/>',
    kofi:      '<path d="M4 8.5h12.5v5.2a4.3 4.3 0 0 1-4.3 4.3H8.3A4.3 4.3 0 0 1 4 13.7z"/><path d="M16.5 9.5h1.3a2.4 2.4 0 0 1 0 4.8h-1.3"/><path d="M8 3.5c0 1.2 1 1.2 1 2.4M11.5 3.5c0 1.2 1 1.2 1 2.4"/>'
  };
  const socialSvg = id => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SOCIAL_SVG[id] || '<circle cx="12" cy="12" r="8"/>'}</svg>`;
  const socialLinks = (cls, withLabel) => (SITE.socials || []).map(s =>
    el('a', { class: cls, href: s.url, target: '_blank', rel: 'noopener', 'aria-label': s.label, title: s.label },
      el('span', { class: 'si', html: socialSvg(s.id) }), withLabel ? el('span', {}, s.label) : null));

  /* ---------- contact form (Formspree) ---------- */
  function contactForm() {
    const url = SITE.contactForm; if (!url) return null;
    const status = el('p', { class: 'cf-status', role: 'status', 'aria-live': 'polite' });
    const send = el('button', { type: 'submit', class: 'cozy-btn' }, 'Send message');
    // plan B: a normal form post in a new tab (the form service shows its own thank-you / check page)
    const fallback = el('button', { type: 'button', class: 'cozy-btn', hidden: true }, 'Send it the classic way');
    fallback.addEventListener('click', () => { if (!f.reportValidity()) return; f.target = '_blank'; f.submit(); f.target = ''; status.className = 'cf-status'; status.textContent = 'A new tab opened to finish sending.'; });
    const f = el('form', { class: 'contact-form', method: 'POST', action: url },
      el('label', {}, 'Your name', el('input', { type: 'text', name: 'name', autocomplete: 'name', maxlength: '80' })),
      el('label', {}, 'Your email', el('input', { type: 'email', name: 'email', required: true, autocomplete: 'email', maxlength: '120' })),
      el('label', {}, 'Message', el('textarea', { name: 'message', required: true, rows: '4', maxlength: '3000' })),
      el('input', { type: 'text', name: '_gotcha', class: 'cf-hp', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }),
      el('input', { type: 'hidden', name: '_subject', value: "New message from Dina's Place" }),
      el('div', { class: 'btn-row' }, send), status, fallback);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (f.elements._gotcha.value) return;                       // a bot filled the hidden field
      send.disabled = true; status.className = 'cf-status'; status.textContent = 'Sending…';
      try {
        const r = await fetch(url, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (r.ok) { f.reset(); status.textContent = 'Thank you! Your message is on its way ♥'; status.classList.add('ok'); sfx('bell', .5); fallback.hidden = true; }
        else {
          const j = await r.json().catch(() => ({}));
          const why = (j.errors && j.errors.map(x => x.message).join(' ')) || j.error || '';
          status.textContent = (why || 'That did not go through.') + ` (error ${r.status}) You can also try the classic way below.`;
          status.classList.add('err'); fallback.hidden = false;
        }
      } catch { status.textContent = 'No connection right now. Please try again in a moment.'; status.classList.add('err'); }
      send.disabled = false;
    });
    return f;
  }

  /* ------------------------------------------------- 7 full pages */
  const pageEls = {};
  function pageFooter() {
    return el('div', { class: 'page-footer' },
      el('img', { class: 'footer-ribbon', src: IMG + 'footer-banner.webp', alt: 'Handcrafted with love and a little bit of magic by Dina, 2026', loading: 'lazy' }),
      el('button', { type: 'button', class: 'badge-btn', 'aria-label': 'Grab my button for your own website', onclick: () => openModal('linkme') },
        el('img', { class: 'footer-badge', src: IMG + 'badge-pixel.png', alt: "Dina's Place button", loading: 'lazy' })));
  }
  const PAGES = {
    about: () => {
      const a = SITE.about || {};
      return el('div', {},
        el('h1', {}, 'About me'), el('p', { class: 'sub' }, 'A little peek behind the cozy cottage door'),
        el('div', { class: 'about-grid' },
          el('figure', { class: 'polaroid' }, el('img', { src: IMG + 'portrait.webp', alt: 'Portrait of Dina in a tilted instant photo' })),
          el('div', {},
            el('h2', {}, a.greeting || ''),
            (a.paragraphs || []).map(p => el('p', { html: p })),
            (a.sections || []).map(sec => el('div', { class: 'about-sec' },
              el('h2', { style: 'margin-top:1.1em' }, sec.title),
              (sec.paragraphs || []).map(p => el('p', { html: p })),
              sec.quote ? el('p', { class: 'about-quote', html: sec.quote }) : null)),
            a.tour ? el('div', { class: 'tour' }, el('h2', { style: 'margin-top:1.1em' }, a.tour.title), el('p', {}, a.tour.text), makeVideo(a.tour.video, a.tour.poster, true)) : null,
            el('h2', { style: 'margin-top:1.1em' }, a.toolsTitle || 'Things I love'),
            el('ul', { class: 'tags' }, (a.tools || []).map(t => el('li', {}, t))),
            el('h2', {}, a.findTitle || 'Find me'),
            el('div', { class: 'social-pills' }, socialLinks('cozy-btn green social-pill', true)))),
        pageFooter());
    },
    projects: () => el('div', {},
      el('h1', {}, 'My projects'), el('p', { class: 'sub' }, "Things I've built, coded and daydreamed into existence"),
      el('div', { class: 'proj-list' }, (SITE.projects || []).map(projectCard)),
      pageFooter()),
    ideas: () => el('div', {},
      el('h1', {}, 'Ideas & notes'), el('p', { class: 'sub' }, 'Thoughts, dev logs and cozy inspirations'),
      (SITE.ideas || []).map(i => el('article', { class: 'idea' },
        el('div', { class: 'meta' }, `${i.date} · ${i.tag}`), el('h2', {}, i.title), el('p', { html: i.text }))),
      pageFooter()),
    classic: () => el('div', {},
      el('h1', {}, 'Classic view'), el('p', { class: 'sub' }, 'Everything in one tidy list'),
      el('div', { class: 'classic-list' },
        imgBtn('btn-projects', '100%', 'Projects', () => go('projects')),
        imgBtn('btn-about', '100%', 'About Me', () => go('about')),
        imgBtn('btn-freebies', '100%', 'Freebies', () => openModal('freebies')),
        imgBtn('btn-contact', '100%', 'Contact', () => openModal('contact'))),
      el('div', { class: 'classic-more' },
        el('button', { type: 'button', class: 'cozy-btn green', onclick: () => go('ideas') }, 'Ideas & notes'),
        el('button', { type: 'button', class: 'cozy-btn green', onclick: () => openModal('favorites') }, 'Favorites'),
        el('button', { type: 'button', class: 'cozy-btn green', onclick: () => openModal('now') }, 'Now'),
        el('button', { type: 'button', class: 'cozy-btn green', onclick: () => openModal('bucket') }, 'Bucket list'),
        el('button', { type: 'button', class: 'cozy-btn green', onclick: () => openModal('linkme') }, 'Grab my button'),
        el('a', { class: 'cozy-btn', href: SITE.lofiApp || '#', target: '_blank', rel: 'noopener' }, 'Lo-Fi app')),
      el('div', { class: 'btn-row', style: 'justify-content:center' }, el('button', { type: 'button', class: 'cozy-btn', onclick: () => go('yard') }, 'Visit the cottage')),
      pageFooter())
  };
  function ensurePage(name) {
    if (pageEls[name]) return pageEls[name];
    const inner = el('div', { class: 'paper-inner' }, PAGES[name]());
    const page = el('section', { class: 'page', 'aria-label': PAGE_TITLES[name] }, el('div', { class: 'paper' }, inner));
    pagesRoot.append(page);
    pageEls[name] = page;
    return page;
  }

  /* ---------------------------------------------- 8 sound & music */
  const sfxCache = {}; const sfxLast = {};
  function sfx(name, vol = .7, cooldown = 0) {
    if (!state.sfx) return;
    const now = performance.now();
    if (cooldown && now - (sfxLast[name] || -1e9) < cooldown) return;
    sfxLast[name] = now;
    const a = sfxCache[name] || (sfxCache[name] = new Audio(`audio/${name}.mp3`));
    a.volume = vol; a.currentTime = 0;
    a.play().catch(() => {});
  }
  const btnSound = $('#btn-sound');
  function applySound() {
    btnSound.setAttribute('aria-pressed', String(state.sfx));
    btnSound.setAttribute('aria-label', 'Sound effects: ' + (state.sfx ? 'on' : 'off'));
    btnSound.querySelector('img').src = IMG + (state.sfx ? 'sound-on.webp' : 'sound-off.webp');
  }
  btnSound.addEventListener('click', () => { state.sfx = !state.sfx; store.set('sfx', state.sfx ? 'on' : 'off'); applySound(); if (state.sfx) sfx('bell', .5); });

  let music = null; let fadeTimer = 0;
  function getMusic() {
    if (!music) { music = new Audio('audio/lofi.mp3'); music.loop = true; music.preload = 'none'; music.volume = 0; }
    return music;
  }
  function fadeTo(target, ms, done) {
    const m = getMusic(); clearInterval(fadeTimer);
    const from = m.volume, steps = Math.max(1, Math.round(ms / 50)); let n = 0;
    fadeTimer = setInterval(() => {
      n++; m.volume = Math.min(1, Math.max(0, from + (target - from) * (n / steps)));
      if (n >= steps) { clearInterval(fadeTimer); done && done(); }
    }, 50);
  }
  function setNotes() { $('#notes')?.classList.toggle('on', state.musicPlaying); }
  function syncMusic() {
    const should = state.musicWanted;
    const m = getMusic();
    if (should && !state.musicPlaying) {
      state.musicPlaying = true; setNotes();
      m.play().then(() => fadeTo(.42, 1400)).catch(() => { state.musicPlaying = false; state.musicWanted = false; btnMusic.classList.add('off'); setNotes(); toast('Press play again to start the music'); });
    } else if (!should && state.musicPlaying) {
      state.musicPlaying = false; setNotes();
      fadeTo(0, 900, () => m.pause());
    }
  }
  const btnMusic = $('#btn-music');
  function toggleMusic(quiet) {
    state.musicWanted = !state.musicWanted;
    btnMusic.hidden = false;
    btnMusic.classList.toggle('off', !state.musicWanted);
    btnMusic.setAttribute('aria-pressed', String(state.musicWanted));
    btnMusic.setAttribute('aria-label', state.musicWanted ? 'Pause the lo-fi music' : 'Play the lo-fi music');
    syncMusic();
    if (!quiet) toast(state.musicWanted ? '♪ Lo-fi is playing' : 'Music paused');
  }
  btnMusic.addEventListener('click', toggleMusic);

  // clicking the girl: start the cottage's own lo-fi track and offer a link to the Lo-Fi app (which only plays your own uploaded music)
  let lofiCardTimer = 0;
  function playLofiFromGirl() {
    if (!state.musicWanted) toggleMusic(true);
    let card = $('#lofi-card');
    if (!card) { card = el('div', { id: 'lofi-card', class: 'lofi-card', role: 'status' }); document.body.append(card); }
    const pause = el('button', { type: 'button', class: 'cozy-btn' }, state.musicWanted ? 'Pause' : 'Play');
    pause.addEventListener('click', () => { toggleMusic(true); pause.textContent = state.musicWanted ? 'Pause' : 'Play'; keep(); });
    const kids = [el('span', { class: 'lc-note', 'aria-hidden': 'true' }, '♪'), el('span', { class: 'lc-text' }, 'Lo-fi time'), pause];
    if (SITE.lofiApp) kids.push(el('a', { class: 'cozy-btn', href: SITE.lofiApp, target: '_blank', rel: 'noopener' }, 'Open my Lo-Fi app ↗'));
    card.replaceChildren(...kids);
    const keep = () => { clearTimeout(lofiCardTimer); card.classList.add('on'); lofiCardTimer = setTimeout(() => card.classList.remove('on'), 9000); };
    card.onmouseenter = () => clearTimeout(lofiCardTimer); card.onmouseleave = keep;
    requestAnimationFrame(keep);
  }

  function petCat() {
    sfx('meow', .8, 700);
    const fx = scenes.studio.fx;
    for (let i = 0; i < 3; i++) {
      const h = el('span', { class: 'heart', style: `left:${64 + i * 2.2}%;top:${50 - i}%;--hx:${(i - 1) * 2.2}vw;animation-delay:${i * .15}s` }, '♥');
      fx.append(h); setTimeout(() => h.remove(), 1900);
    }
    toast('Shhh… recharging batteries 🐾');
  }

  /* ---------------------------------------------- 9 day / night */
  const btnTheme = $('#btn-theme');
  function applyTheme(animate) {
    document.body.dataset.theme = state.theme;
    btnTheme.querySelector('img').src = IMG + (state.theme === 'day' ? 'icon-day.webp' : 'icon-night.webp');
    btnTheme.setAttribute('aria-label', state.theme === 'day' ? 'Switch to night' : 'Switch to day');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', state.theme === 'day' ? '#bae1c3' : '#1e2a46');
    Object.values(scenes).forEach(sc => {
      if (!sc.loaded) return;
      const src = sc.cfg.base(state.theme);
      if (src === sc.baseSrc) return;
      sc.baseSrc = src;
      const active = sc.el.classList.contains('active');
      if (!animate || !active) { sc.base.src = src; sc.base2.classList.remove('on'); sc.hoverTheme = null; if (!active) return; }
      else {
        sc.base2.src = src;
        decoded(src).then(() => {
          sc.base2.classList.add('on');
          setTimeout(() => { sc.base.src = src; decoded(src).then(() => sc.base2.classList.remove('on')); }, 650);
        });
      }
      setTimeout(() => preloadHovers(sc), 400);
    });
  }
  btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'day' ? 'night' : 'day';
    store.set('theme', state.theme);
    applyTheme(true);
  });

  /* ---------------------------------------------- 10 extras */
  const btnMotion = $('#btn-motion');
  function applyMotion() {
    document.body.dataset.motion = state.motion ? 'on' : 'off';
    btnMotion.setAttribute('aria-pressed', String(state.motion));
    btnMotion.setAttribute('aria-label', 'Animations: ' + (state.motion ? 'on' : 'off'));
    btnMotion.firstElementChild.textContent = state.motion ? '✦' : '✧';
  }
  btnMotion.addEventListener('click', () => {
    state.motion = !state.motion; store.set('motion', state.motion ? 'on' : 'off'); applyMotion();
    if (state.motion && state.view === 'yard') { startPetals(); startLive(); } else if (!state.motion) stopLive();
    toast(state.motion ? 'Animations on ✦' : 'Animations off');
  });
  let petalTimer = 0, leafTimer = 0;
  const LEAF_COLORS = ['#f2c230', '#e9a227', '#e48a2a', '#c9a02e', '#9aa63a', '#d6742a'];
  function leafNode(color) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    n.setAttribute('viewBox', '0 0 24 32'); n.setAttribute('class', 'leaf');
    n.innerHTML = `<path d="M12 1 C20 6 22 17 12 31 C2 17 4 6 12 1 Z" fill="${color}" stroke="#6b4a1f" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 5 V28 M12 12 L7 8 M12 17 L17 12 M12 21 L7 17" stroke="#6b4a1f" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/>`;
    return n;
  }
  function dropLeaf(fromTree = true, gust = false) {
    const box = scenes.yard.fx.leaves; const m = metrics();
    const s = rand(1.1, 1.7);
    const x = fromTree ? rand(13, 36) : edgeX(-1) + rand(0, 4), y = fromTree ? rand(14, 46) : rand(8, 50);
    const dur = rand(gust ? 6 : 8, gust ? 9 : 13);
    const dx = (gust ? rand(30, 70) : rand(6, 26)) / 100 * m.W, dy = rand(22, 46) / 100 * m.H;
    const w = el('span', { class: 'leaf-wrap', style: `left:${x}%;top:${y}%;--s:calc(var(--u) * ${s.toFixed(2)});--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--d:${dur}s;--w:${rand(1.2, 2.4).toFixed(2)}s` });
    w.append(leafNode(LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]));
    box.append(w); setTimeout(() => w.remove(), (dur + 1) * 1000);
  }
  let snowTimer = 0;
  function startSnow() {
    if (snowTimer || !state.motion || !scenes.yard) return;
    const tick = () => {
      snowTimer = 0;
      if (!state.motion || state.view !== 'yard') return;
      if (!document.hidden) {
        const d = rand(9, 16);
        const f = el('span', { class: 'flake', style: `left:${rand(-4, 100).toFixed(1)}%;--s:${rand(.45, 1.1).toFixed(2)};--dx:calc(var(--u) * ${rand(-8, 8).toFixed(1)});--d:${d.toFixed(1)}s;opacity:${rand(.55, .95).toFixed(2)}` });
        scenes.yard.fx.snow.append(f); setTimeout(() => f.remove(), (d + .5) * 1000);
      }
      snowTimer = setTimeout(tick, rand(110, 260));
    };
    snowTimer = setTimeout(tick, 150);
  }
  function startPetals() {
    if (!state.motion) return;
    if (XMAS) startSnow();
    if (petalTimer) return;
    const gust = () => {
      petalTimer = 0;
      if (!state.motion || state.view !== 'yard' || document.hidden || state.theme === 'night') { if (state.view === 'yard') petalTimer = setTimeout(gust, 4000); return; }
      const box = scenes.yard.fx.petals; const m = metrics();
      const x0 = edgeX(-1), span = (edgeX(1) - edgeX(-1)) / 100 * m.W;       // from the left edge of the screen to the right edge
      swingSign(7);
      const n = XMAS ? 0 : Math.round(rand(6, 9));
      for (let i = 0; i < n; i++) {
        const colors = ['#f4c542', '#f2a7b8', '#fff1b8', '#e9855f', '#ffffff'];
        const c = colors[Math.floor(Math.random() * colors.length)];
        const d = rand(9, 14);
        const w = el('span', { class: 'petal-wrap', style: `left:${x0}%;top:${rand(8, 55)}%;--s:calc(var(--u) * ${rand(.7, 1.3).toFixed(2)});--dx:${span.toFixed(0)}px;--dy:calc(var(--u) * ${rand(6, 26).toFixed(1)});--d:${d}s;animation-delay:${(i * rand(.35, .8)).toFixed(2)}s` },
          el('span', { class: 'petal', style: `--c:${c};--w:${rand(1.1, 2).toFixed(2)}s` }));
        box.append(w); setTimeout(() => w.remove(), (d + 6) * 1000);
      }
      for (let i = 0; i < 6; i++) setTimeout(() => dropLeaf(i % 2 === 0, true), i * 500);   // the gust shakes some leaves loose too
      petalTimer = setTimeout(gust, rand(9000, 15000));
    };
    petalTimer = setTimeout(gust, 3500);
    if (!leafTimer) {
      const tick = () => {
        leafTimer = 0;
        if (!state.motion || state.view !== 'yard') return;
        if (!document.hidden && state.theme !== 'night') dropLeaf(true, false);
        leafTimer = setTimeout(tick, rand(1800, 3800));
      };
      leafTimer = setTimeout(tick, 1500);
    }
  }

  /* ---------- the living yard: bird, butterfly, ladybug, swinging sign ---------- */
  const live = { tok: 0, on: false };
  // places where the bird likes to sit, flowers the butterfly visits, and the ladybug's walking path (all in % of the picture)
  const PERCHES = [{ x: 44.6, y: 73.8 }, { x: 78.8, y: 69.2 }, { x: 83.4, y: 39.7 }, { x: 14.6, y: 59.3 }, { x: 26.2, y: 80.2 }, { x: 38.2, y: 71.6 }, { x: 62.3, y: 5.4 }];
  const FLOWERS = [{ x: 24.8, y: 61.5 }, { x: 63.0, y: 34.6 }, { x: 68.6, y: 66.8 }, { x: 58.5, y: 70.8 }, { x: 81.8, y: 63.2 }, { x: 10.5, y: 70.5 }, { x: 38.8, y: 90.5 }];
  const WALK = [{ x: 53, y: 87.6 }, { x: 57.5, y: 88.8 }, { x: 62, y: 87.8 }, { x: 66, y: 89 }, { x: 71, y: 88.2 }, { x: 74.5, y: 86.4 }, { x: 60, y: 90.4 }];
  window.__yardSpots = { PERCHES, FLOWERS, WALK };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const mk = e => ({ el: e, x: 0, y: 0, rot: 0, flip: 1, frame: 0 });
  const place = c => { c.el.style.left = c.x + '%'; c.el.style.top = c.y + '%'; c.el.style.transform = `translate(-50%,-50%) scaleX(${c.flip}) rotate(${c.rot}deg)`; };
  const setFrame = (c, i) => { c.frame = i; c.el.style.backgroundPositionX = i ? '100%' : '0'; };
  const metrics = () => { const r = scenes.yard.stage.getBoundingClientRect(); return { W: r.width, H: r.height, left: r.left }; };
  const edgeX = side => { const m = metrics(); return side < 0 ? (-m.left / m.W * 100 - 7) : ((innerWidth - m.left) / m.W * 100 + 7); };

  function glide(c, tx, ty, o, tok) {
    const m = metrics(); const sx = c.x, sy = c.y;
    const dxp = (tx - sx) * m.W / 100, dyp = (ty - sy) * m.H / 100, dist = Math.hypot(dxp, dyp) || 1;
    const dur = Math.max(250, dist / (o.speed * m.W / 100) * 1000);
    const nx = -dyp / dist, ny = dxp / dist; const t0 = performance.now(); let last = 0;
    if (o.face !== false && Math.abs(dxp) > 3) c.flip = dxp < 0 ? -1 : 1;
    return new Promise(res => {
      const step = now => {
        if (tok !== live.tok) { res(false); return; }
        const t = Math.min(1, (now - t0) / dur);
        const e = o.ease === 'out' ? 1 - Math.pow(1 - t, 2.2) : o.ease === 'in' ? Math.pow(t, 2.2) : t;
        const amp = (o.wobble || 0) * m.W / 100 * Math.sin(t * Math.PI * (o.waves || 2)) * Math.min(1, (1 - t) * 5);
        c.x = (sx * m.W / 100 + dxp * e + nx * amp) / m.W * 100;
        c.y = (sy * m.H / 100 + dyp * e + ny * amp) / m.H * 100;
        if (o.flapMs && now - last > o.flapMs) { last = now; setFrame(c, c.frame ? 0 : 1); }
        place(c);
        if (t >= 1) res(true); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function turn(c, target, ms, tok) {
    const diff = ((target - c.rot + 540) % 360) - 180, from = c.rot, t0 = performance.now();
    return new Promise(res => {
      const step = now => {
        if (tok !== live.tok) { res(false); return; }
        const t = Math.min(1, (now - t0) / ms); c.rot = from + diff * (1 - Math.pow(1 - t, 2)); place(c);
        if (t >= 1) res(true); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  const idleWhileNight = async tok => { while (tok === live.tok && state.theme === 'night') await sleep(4000); return tok === live.tok; };

  async function birdLoop(tok, c) {
    await sleep(rand(3000, 7000));
    while (tok === live.tok) {
      if (!(await idleWhileNight(tok))) return;
      const sideIn = Math.random() < .5 ? -1 : 1, sideOut = Math.random() < .5 ? -1 : 1;
      c.el.classList.remove('perched'); setFrame(c, 0);
      c.x = edgeX(sideIn); c.y = rand(8, 24); c.rot = 0; c.flip = sideIn < 0 ? 1 : -1; place(c); c.el.classList.add('show');
      const spots = shuffle(PERCHES).slice(0, 1 + Math.floor(Math.random() * 3));
      for (const p of spots) {
        if (!(await glide(c, p.x, p.y - 2.4, { speed: 13, wobble: .6, waves: 2, ease: 'out', flapMs: 100 }, tok))) return;
        c.el.classList.add('perched');
        { const hp = c.el.getBoundingClientRect().height / metrics().H * 100; c.y = p.y - hp / 2 + 0.25; }
        place(c);
        const stay = rand(4000, 9000);
        await sleep(stay * .5); if (tok !== live.tok) return;
        if (Math.random() < .7) { c.flip *= -1; place(c); }
        await sleep(stay * .5); if (tok !== live.tok) return;
        c.el.classList.remove('perched'); setFrame(c, 0);
        if (!(await glide(c, c.x + c.flip * 1.8, c.y - 4, { speed: 9, ease: 'in', flapMs: 90, face: false }, tok))) return;
      }
      if (!(await glide(c, edgeX(sideOut), rand(4, 22), { speed: 15, wobble: .5, waves: 2, ease: 'in', flapMs: 100 }, tok))) return;
      c.el.classList.remove('show');
      await sleep(rand(18000, 38000));
    }
  }
  async function butterflyLoop(tok, c) {
    await sleep(rand(1500, 4500));
    while (tok === live.tok) {
      if (!(await idleWhileNight(tok))) return;
      const sideIn = Math.random() < .5 ? -1 : 1, sideOut = Math.random() < .5 ? -1 : 1;
      c.x = edgeX(sideIn); c.y = rand(35, 70); c.rot = 0; c.flip = 1; setFrame(c, 0); place(c); c.el.classList.add('show');
      const spots = shuffle(FLOWERS).slice(0, 2 + Math.floor(Math.random() * 2));
      for (const p of spots) {
        if (!(await glide(c, p.x, p.y - .7, { speed: 8, wobble: 1.4, waves: 4, ease: 'out', flapMs: 85, face: false }, tok))) return;
        setFrame(c, 1);
        const stay = rand(3500, 7500), t0 = performance.now();
        while (performance.now() - t0 < stay && tok === live.tok) { await sleep(rand(500, 1200)); setFrame(c, c.frame ? 0 : 1); }
        if (tok !== live.tok) return;
      }
      if (!(await glide(c, edgeX(sideOut), rand(25, 65), { speed: 9, wobble: 1.6, waves: 6, ease: 'in', flapMs: 85, face: false }, tok))) return;
      c.el.classList.remove('show');
      await sleep(rand(9000, 22000));
    }
  }
  // The ladybug picture is a side view facing left: walk left as drawn, mirror it to walk right, and only tilt a little to follow the slope.
  const bugTilt = a => Math.max(-14, Math.min(14, ((a + 540) % 360) - 180));
  async function bugLoop(tok, c) {
    let cur = WALK[Math.floor(Math.random() * WALK.length)];
    c.x = cur.x; c.y = cur.y; c.rot = 0; c.flip = 1; setFrame(c, 0); place(c);
    while (tok === live.tok) {
      await sleep(rand(1500, 6500)); if (tok !== live.tok) return;
      const next = shuffle(WALK.filter(p => p !== cur))[0];
      const m = metrics(); const phi = Math.atan2((next.y - c.y) * m.H / 100, (next.x - c.x) * m.W / 100) * 180 / Math.PI;
      const left = Math.cos(phi * Math.PI / 180) <= 0;
      c.flip = left ? 1 : -1;
      const target = bugTilt(left ? phi - 180 : -phi);
      if (!(await turn(c, target, 260, tok))) return;
      if (!(await glide(c, next.x, next.y, { speed: 2.3, wobble: .07, waves: 18, face: false }, tok))) return;   // tiny waddle, no frame flicker
      c.rot = 0; place(c); cur = next;
    }
  }
  function startLive() {
    if (live.on || !state.motion || !scenes.yard) return;
    live.on = true; const tok = ++live.tok; const f = scenes.yard.fx;
    birdLoop(tok, mk(f.bird));
    bugLoop(tok, mk(f.ladybug));
    butterflyLoop(tok, mk(f.butterfly));
  }
  function stopLive() {
    live.on = false; live.tok++;
    const f = scenes.yard && scenes.yard.fx; if (f) { f.bird.classList.remove('show'); f.butterfly.classList.remove('show'); }
  }
  let swingAt = 0;
  function swingSign(deg) {
    const sw = scenes.yard && scenes.yard.fx.swing; if (!sw || !state.motion) return;
    const now = performance.now(); if (now - swingAt < 1100) return; swingAt = now;
    sw.style.setProperty('--a', deg + 'deg'); sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
  }

  /* ---------------------------------------------- 11 hotspot editor (press H) */
  const debugbar = $('#debugbar');
  function setDebug(on) {
    state.debug = on; document.body.classList.toggle('debug', on); debugbar.hidden = !on;
    if (on) toast('Editor on: drag the pink boxes, then press "Copy positions"', 3500);
  }
  document.addEventListener('keydown', e => {
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test(document.activeElement.tagName) && VIEWS[state.view] === 'scene') setDebug(!state.debug);
  });
  $('#debug-off').addEventListener('click', () => setDebug(false));
  $('#debug-copy').addEventListener('click', async () => {
    const sc = scenes[state.view]; if (!sc) return;
    const lines = sc.cfg.hotspots.map(h => `  ${h.id}: [${h.box.map(v => +v.toFixed(1)).join(', ')}]`);
    const text = `${state.view} hotspots (left, top, width, height in %):\n${lines.join('\n')}`;
    try { await navigator.clipboard.writeText(text); toast('Copied! Paste it in the chat for me.'); } catch { prompt('Copy this:', text); }
  });
  let drag = null;
  document.addEventListener('pointerdown', e => {
    if (!state.debug) return;
    const handle = e.target.closest('.resize-handle'); const b = e.target.closest('.hotspot');
    if (!b) return;
    const sc = scenes[state.view]; const h = sc.hotspots.find(x => x._el === b); if (!h) return;
    e.preventDefault(); b.setPointerCapture(e.pointerId);
    drag = { h, mode: handle ? 'size' : 'move', x: e.clientX, y: e.clientY, box: [...h.box], rect: sc.stage.getBoundingClientRect() };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) / drag.rect.width * 100, dy = (e.clientY - drag.y) / drag.rect.height * 100;
    const [l, t, w, hh] = drag.box;
    drag.h.box = drag.mode === 'move' ? [l + dx, t + dy, w, hh] : [l, t, Math.max(2, w + dx), Math.max(2, hh + dy)];
    placeBox(drag.h);
  });
  document.addEventListener('pointerup', () => { drag = null; });

  /* ---------------------------------------------- 12 start */
  function buildSplash() {
    const h = location.hash.replace('#', '');
    if (h && h !== 'yard' && h !== 'home') return;             // a link straight to another room skips the intro
    const root = el('button', { type: 'button', class: 'xmas-splash', 'aria-label': 'Merry Christmas! Press to step into the cottage' },
      el('img', { class: 'xs-pic', src: IMG + (state.theme === 'night' ? 'yard-xmas-night.webp' : 'yard-xmas.webp'), alt: 'The cottage decorated for Christmas, with snow on the roof', width: 1672, height: 941 }),
      el('img', { class: 'xs-sign', src: IMG + 'xmas-sign.webp', alt: 'Merry Christmas! Check our blackboard for a surprise', width: 1000, height: 667 }),
      el('span', { class: 'xs-hint' }, '✦ Click anywhere to come in ✦'));
    for (let i = 0; i < 46; i++) root.append(el('span', { class: 'xs-flake', style: `left:${rand(0, 100).toFixed(1)}%;--s:${rand(5, 12).toFixed(1)}px;--d:${rand(7, 14).toFixed(1)}s;animation-delay:-${rand(0, 14).toFixed(1)}s;--dx:${rand(-60, 60).toFixed(0)}px` }));
    const enter = () => { root.removeEventListener('click', enter); sfx('bell', .6); root.classList.add('out'); setTimeout(() => root.remove(), 750); };
    root.addEventListener('click', enter);
    document.body.append(root); root.focus({ preventScroll: true });
  }
  async function init() {
    applySound();
    applyMotion();
    applyTheme(false);
    if (XMAS) buildSplash();
    const yard = buildScene('yard');
    await ensureLoaded(yard);
    await route();
    window.addEventListener('hashchange', route);
    document.body.classList.add('ready');
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    const bi = $('#btn-install'); let deferred = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; bi.hidden = false; });
    bi.addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); try { await deferred.userChoice; } catch {} deferred = null; bi.hidden = true; });
    window.addEventListener('appinstalled', () => { bi.hidden = true; });
    if (reduceMotion && !motionStored) setTimeout(() => toast('Animations are off because your device asks for reduced motion. Press ✦ to turn them on.', 5500), 1800);
  }
  init();
})();
