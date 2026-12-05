/* Portfolio: progressive enhancement only. The site is fully usable without this file. */
(function () {
  'use strict';
  var root = document.documentElement;

  // Print: expand every <details>, then restore what was closed before.
  var opened = [];
  window.addEventListener('beforeprint', function () {
    var all = document.querySelectorAll('details');
    for (var i = 0; i < all.length; i++) {
      if (!all[i].open) { all[i].open = true; opened.push(all[i]); }
    }
  });
  window.addEventListener('afterprint', function () {
    while (opened.length) { opened.pop().open = false; }
  });

  // The print build shows the stamp static; reduced motion shows it immediately.
  if (root.classList.contains('print-build')) { return; }

  // Top navigation: mark the section that crosses the upper part of the viewport as current.
  function trackSections() {
    if (!('IntersectionObserver' in window)) { return; }
    var links = document.querySelectorAll('.nav a[href^="#"]');
    var byId = {};
    var order = [];
    for (var i = 0; i < links.length; i++) {
      var id = decodeURIComponent(links[i].getAttribute('href').slice(1));
      var target = id && document.getElementById(id);
      if (target) { byId[id] = links[i]; order.push(id); }
    }
    if (!order.length) { return; }
    var visible = {};
    var atEnd = false;
    var current = null;
    function apply() {
      var next = null;
      if (atEnd) {
        next = order[order.length - 1];
      } else {
        for (var k = 0; k < order.length; k++) { if (visible[order[k]]) { next = order[k]; } }
      }
      if (next === current) { return; }
      if (current) { byId[current].removeAttribute('aria-current'); }
      if (next) { byId[next].setAttribute('aria-current', 'true'); }
      current = next;
    }
    // A thin band at about 35% of the viewport height decides which section is current.
    var band = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) { visible[entries[j].target.id] = entries[j].isIntersecting; }
      apply();
    }, { rootMargin: '-35% 0px -60% 0px', threshold: 0 });
    for (var n = 0; n < order.length; n++) { band.observe(document.getElementById(order[n])); }
    // The last section can be too short to reach the band: the footer in view means the end of the page.
    var footer = document.querySelector('.site-footer');
    if (footer) {
      new IntersectionObserver(function (entries) {
        atEnd = entries[0].isIntersecting && entries[0].intersectionRatio > 0.6;
        apply();
      }, { threshold: [0, 0.6, 1] }).observe(footer);
    }
  }
  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // Saved choices (theme, language). Storage can be blocked: then the choice lasts for this page only.
  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage blocked: nothing to keep */ }
  }
  function stored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  // Analytics event, when the analytics script has loaded; a no-op otherwise.
  function track(name, data) {
    if (window.umami && typeof window.umami.track === 'function') { window.umami.track(name, data); }
  }

  // Theme: the head script already set data-theme (saved choice or the system one).
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var PAPER = { light: '#EEF2F0', dark: '#0F191D' };   // = --paper in style.css, THEME_COLORS in render.py
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var btn = document.querySelector('.theme-btn');
    if (btn) { btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false'); }
    // The browser chrome follows the page, not the system, once the visitor picks a theme.
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) { metas[i].setAttribute('content', PAPER[theme]); }
  }
  // Without CSS light-dark() the dark palette cannot apply: the page stays light and the toggle hidden.
  function supportsDarkTheme() {
    return !!(window.CSS && CSS.supports && CSS.supports('color', 'light-dark(#000,#fff)'));
  }
  function setupTheme() {
    var btn = document.querySelector('.theme-btn');
    if (!btn || !supportsDarkTheme()) { return; }
    btn.hidden = false;
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      store('theme', next);
      applyTheme(next);
    });
    // No saved choice: keep following the system when it switches.
    if (darkQuery) {
      var follow = function (e) { if (!stored('theme')) { applyTheme(e.matches ? 'dark' : 'light'); } };
      if (darkQuery.addEventListener) { darkQuery.addEventListener('change', follow); }
      else if (darkQuery.addListener) { darkQuery.addListener(follow); }
    }
  }

  // Language: a click on the switcher is an explicit choice; the head script honours it next time.
  // window.name covers visitors whose storage is blocked: it lives as long as this tab stays on the site.
  function setupLangSwitch() {
    var links = document.querySelectorAll('.lang-link[hreflang]');
    function choose() {
      store('lang', this.getAttribute('hreflang'));
      window.name = 'lang-switch';
    }
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', choose);
      links[i].addEventListener('auxclick', choose);   // middle click: a new tab, same choice
    }
  }

  // Click events for analytics: [data-track="name"] plus data-track-* properties. The link is never
  // held back, so a slow analytics server cannot delay navigation.
  function setupClickTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-track]') : null;
      if (!el) { return; }
      var data = {};
      for (var i = 0; i < el.attributes.length; i++) {
        var a = el.attributes[i];
        if (a.name.indexOf('data-track-') === 0) { data[a.name.slice(11)] = a.value; }
      }
      track(el.getAttribute('data-track'), data);
    });
  }

  // Which case files people open (for analytics).
  function setupDetailsTracking() {
    var all = document.querySelectorAll('details');
    for (var i = 0; i < all.length; i++) {
      all[i].addEventListener('toggle', function () {
        if (!this.open) { return; }
        var box = this.closest('.case, .section');
        track('details-open', { section: box ? box.id : '', kind: this.className || 'details' });
      });
    }
  }

  // Reels: one row of screenshots. The arrows scroll by most of a screen; scroll snap lands on a frame.
  var EDGE_PX = 2;
  var STEP_SHARE = 0.85;
  function setupReel(reel) {
    var track = reel.querySelector('.reel-track');
    var nav = reel.querySelector('.reel-nav');
    if (!track || !nav) { return; }
    var prev = nav.querySelector('[data-dir="-1"]');
    var next = nav.querySelector('[data-dir="1"]');
    var pending = false;
    function update() {
      pending = false;
      var max = track.scrollWidth - track.clientWidth;
      var atStart = track.scrollLeft <= EDGE_PX;
      var atEnd = track.scrollLeft >= max - EDGE_PX;
      nav.hidden = max <= EDGE_PX;
      if (atStart && !atEnd && document.activeElement === prev) { next.focus(); }
      if (atEnd && !atStart && document.activeElement === next) { prev.focus(); }
      prev.disabled = atStart;
      next.disabled = atEnd;
    }
    function schedule() {
      if (!pending) { pending = true; window.requestAnimationFrame(update); }
    }
    function step(dir) {
      track.scrollBy({ left: dir * track.clientWidth * STEP_SHARE, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', schedule, { passive: true });
    if ('ResizeObserver' in window) { new ResizeObserver(schedule).observe(track); }
    else { window.addEventListener('resize', schedule); }
    update();
  }

  // Viewer: a link to an image (a.ev-link[data-lb]) opens in the page's <dialog class="lb">.
  // The images of one case form a set: arrows, keys and swipes move through it.
  var SWIPE_PX = 50;
  var SWIPE_SPEED = 0.35;   // px per ms; a quick flick counts even when it is short
  var PAN_STEP = 80;
  function setupViewer() {
    var dlg = document.querySelector('dialog.lb');
    if (!dlg || typeof dlg.showModal !== 'function') { return; }
    var stage = dlg.querySelector('.lb-stage');
    // The image is created here, so the page never ships an <img> without a source.
    var img = document.createElement('img');
    img.className = 'lb-img';
    img.alt = '';
    img.decoding = 'async';
    stage.appendChild(img);
    var cap = dlg.querySelector('.lb-cap');
    var count = dlg.querySelector('.lb-count');
    var zoomBtn = dlg.querySelector('.lb-zoom');
    var prevBtn = dlg.querySelector('.lb-prev');
    var nextBtn = dlg.querySelector('.lb-next');
    var items = [];
    var index = 0;
    var opener = null;

    function isZoomed() { return dlg.classList.contains('is-zoomed'); }
    function canZoom() {
      return img.clientWidth > 0 &&
        (img.naturalWidth > img.clientWidth + 1 || img.naturalHeight > img.clientHeight + 1);
    }
    function refreshZoom() {
      var ok = isZoomed() || canZoom();
      zoomBtn.hidden = !ok;
      img.classList.toggle('no-zoom', !ok);
    }
    // Zoom to 100% around a point (client coordinates), so the spot under the pointer stays put.
    function setZoom(on, cx, cy) {
      if (on === isZoomed()) { return; }
      var r = img.getBoundingClientRect();
      var fx = cx == null || !r.width ? 0.5 : (cx - r.left) / r.width;
      var fy = cy == null || !r.height ? 0.5 : (cy - r.top) / r.height;
      dlg.classList.toggle('is-zoomed', on);
      zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) {
        var s = stage.getBoundingClientRect();
        var px = cx == null ? s.width / 2 : cx - s.left;
        var py = cy == null ? s.height / 2 : cy - s.top;
        stage.scrollLeft = img.offsetLeft + fx * img.offsetWidth - px;
        stage.scrollTop = img.offsetTop + fy * img.offsetHeight - py;
      } else {
        stage.scrollLeft = 0;
        stage.scrollTop = 0;
      }
      refreshZoom();
    }
    function caption(link) {
      var thumb = link.querySelector('img');
      return link.getAttribute('data-caption') || (thumb ? thumb.alt : '');
    }
    function show(i) {
      index = (i + items.length) % items.length;
      var link = items[index];
      var thumb = link.querySelector('img');
      setZoom(false);
      img.alt = thumb ? thumb.alt : '';
      img.src = link.href;
      img.classList.toggle('is-loading', !img.complete);
      cap.textContent = caption(link);
      count.textContent = items.length > 1 ? (index + 1) + ' / ' + items.length : '';
      prevBtn.hidden = nextBtn.hidden = items.length < 2;
      refreshZoom();
    }
    function open(link) {
      var scope = link.closest('.case') || document;
      items = Array.prototype.slice.call(scope.querySelectorAll('a.ev-link[data-lb]'));
      opener = link;
      show(Math.max(0, items.indexOf(link)));
      root.classList.add('lb-open');
      dlg.showModal();
      refreshZoom();
      var box = link.closest('.case');
      track('image-open', { section: box ? box.id : '' });
    }

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      var link = e.target.closest ? e.target.closest('a.ev-link[data-lb]') : null;
      if (!link) { return; }
      e.preventDefault();
      open(link);
    });
    img.addEventListener('load', function () { img.classList.remove('is-loading'); refreshZoom(); });
    img.addEventListener('error', function () { img.classList.remove('is-loading'); });
    window.addEventListener('resize', function () { if (dlg.open) { refreshZoom(); } });
    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    prevBtn.addEventListener('click', function () { show(index - 1); });
    nextBtn.addEventListener('click', function () { show(index + 1); });
    zoomBtn.addEventListener('click', function () { setZoom(!isZoomed()); });
    img.addEventListener('click', function (e) {
      if (isZoomed()) { setZoom(false); }
      else if (canZoom()) { setZoom(true, e.clientX, e.clientY); }
    });
    // A click on the empty stage around a fitted image closes the viewer.
    stage.addEventListener('click', function (e) {
      if (e.target === stage && !isZoomed()) { dlg.close(); }
    });
    dlg.addEventListener('keydown', function (e) {
      var dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      var dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      if (!dx && !dy) { return; }
      if (isZoomed()) {
        e.preventDefault();
        stage.scrollBy(dx * PAN_STEP, dy * PAN_STEP);
      } else if (dx && items.length > 1) {
        e.preventDefault();
        show(index + dx);
      }
    });
    dlg.addEventListener('close', function () {
      root.classList.remove('lb-open');
      var target = items[index] || opener;
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    // Touch swipe between images (fitted view only; a zoomed image pans instead).
    var sx = 0;
    var sy = 0;
    var st = 0;
    var tracking = false;
    stage.addEventListener('pointerdown', function (e) {
      tracking = e.isPrimary && e.pointerType !== 'mouse' && !isZoomed() && items.length > 1;
      sx = e.clientX;
      sy = e.clientY;
      st = Date.now();
    });
    stage.addEventListener('pointercancel', function () { tracking = false; });
    stage.addEventListener('pointerup', function (e) {
      if (!tracking) { return; }
      tracking = false;
      var dx = e.clientX - sx;
      var dy = e.clientY - sy;
      var speed = Math.abs(dx) / Math.max(1, Date.now() - st);
      if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > SWIPE_PX || (speed > SWIPE_SPEED && Math.abs(dx) > 16))) {
        show(index + (dx < 0 ? 1 : -1));
      }
    });
  }

  function enhance() {
    setupTheme();
    setupLangSwitch();
    setupClickTracking();
    setupDetailsTracking();
    trackSections();
    var reels = document.querySelectorAll('.reel');
    for (var r = 0; r < reels.length; r++) { setupReel(reels[r]); }
    setupViewer();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
  var reduce = prefersReducedMotion();
  if (reduce) { return; }

  // 'js' hides the stamp until it is stamped once, so it can land on the page.
  root.classList.add('js');
  function land() {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { root.classList.add('is-stamped'); });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', land);
  } else {
    land();
  }
})();
