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

  var EDGE_PX = 2;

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

  // Top bar: its hairline appears only once the page has scrolled under it (a probe at the very top).
  function setupTopEdge() {
    var bar = document.querySelector('.topbar');
    if (!bar || !('IntersectionObserver' in window)) { return; }
    var probe = document.createElement('div');
    probe.className = 'top-sentinel';
    probe.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(probe, document.body.firstChild);
    bar.classList.add('edge-watch');
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-scrolled', !entries[0].isIntersecting);
    }).observe(probe);
  }

  // Mobile navigation is one sideways row: fade the edge that has more links behind it.
  function setupNavEdges() {
    var list = document.querySelector('.nav ul');
    if (!list) { return; }
    var pending = false;
    function update() {
      pending = false;
      var max = list.scrollWidth - list.clientWidth;
      list.classList.toggle('fade-l', list.scrollLeft > EDGE_PX);
      list.classList.toggle('fade-r', list.scrollLeft < max - EDGE_PX);
    }
    function schedule() {
      if (!pending) { pending = true; window.requestAnimationFrame(update); }
    }
    list.addEventListener('scroll', schedule, { passive: true });
    if ('ResizeObserver' in window) { new ResizeObserver(schedule).observe(list); }
    else { window.addEventListener('resize', schedule); }
    update();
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
  // A picked theme crossfades (style.css times it) instead of flashing from light to dark.
  // data-theme changes only inside the transition, so the toggle reads the theme from here.
  var targetTheme = null;
  function switchTheme(theme) {
    targetTheme = theme;
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
      // A second click or a hidden tab skips the crossfade: the callback still applies the last pick.
      document.startViewTransition(function () { applyTheme(targetTheme); }).ready.catch(function () {});
    } else {
      applyTheme(theme);
    }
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
      var now = targetTheme || root.getAttribute('data-theme');
      var next = now === 'dark' ? 'light' : 'dark';
      store('theme', next);
      switchTheme(next);
    });
    // No saved choice: keep following the system when it switches.
    if (darkQuery) {
      var follow = function (e) { if (!stored('theme')) { switchTheme(e.matches ? 'dark' : 'light'); } };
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

  // ------------------------------------------------------------------ motion math
  // From Apple's "Designing Fluid Interfaces": critically damped springs that take the finger's velocity,
  // momentum projection to decide where a flick lands, and rubber-banding at the edges.
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';   // = --ease in style.css
  var DUR_UI = 200;
  var DUR_ENTER = 360;
  var SPRING_FRAMES = 40;
  var DECELERATION = 0.99;      // projection rate: 0.998 feels like scrolling, 0.99 is snappier for paging
  var MAX_SPEED = 8000;         // px/s; a stray sample must not throw the image across the room

  function omega(response) { return 2 * Math.PI / response; }
  function settleSeconds(response) { return 9.2 / omega(response); }   // envelope below 0.1%
  // Displacement from the target t seconds after release, starting at x0 with velocity v0 (px/s).
  function springAt(x0, v0, t, w) { return (x0 + (v0 + w * x0) * t) * Math.exp(-w * t); }
  function project(velocity) { return (velocity / 1000) * DECELERATION / (1 - DECELERATION); }
  function rubberband(overshoot, dimension) {
    var c = 0.55;
    return (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot));
  }
  function clampSpeed(v) { return Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v)); }

  // A state is the image's offset from its laid-out top-left corner, its scale (origin 0 0), and an
  // optional clip [top, right, bottom, left] with a corner radius, all in the image's own pixels.
  function stateCss(st) {
    var css = { transform: 'translate(' + st.x + 'px, ' + st.y + 'px) scale(' + st.s + ')' };
    if (st.clip) { css.clipPath = 'inset(' + st.clip.join('px ') + 'px round ' + st.r + 'px)'; }
    return css;
  }
  function mixClip(from, to, q) {
    if (!from && !to) { return null; }
    var a = from || [0, 0, 0, 0];
    var b = to || [0, 0, 0, 0];
    return [0, 1, 2, 3].map(function (k) { return b[k] + (a[k] - b[k]) * q; });
  }
  // Keyframes along springs: x and y keep their own release velocity (2D motion is two springs),
  // scale and clip follow without velocity. stopWhen can end the move early (an image leaving the screen).
  function springFrames(from, to, vx, vy, response, stopWhen) {
    var w = omega(response);
    var total = settleSeconds(response);
    var frames = [];
    var t = 0;
    for (var i = 0; i <= SPRING_FRAMES; i++) {
      t = total * i / SPRING_FRAMES;
      var q = springAt(1, 0, t, w);
      var st = {
        x: to.x + springAt(from.x - to.x, vx, t, w),
        y: to.y + springAt(from.y - to.y, vy, t, w),
        s: to.s + (from.s - to.s) * q,
        r: to.r + (from.r - to.r) * q,
        clip: mixClip(from.clip, to.clip, q)
      };
      frames.push(stateCss(st));
      if (stopWhen && i > 0 && stopWhen(st)) { break; }
    }
    return { frames: frames, ms: Math.max(1, t * 1000) };
  }

  // ------------------------------------------------------------------ image viewer
  // A link to an image (a.ev-link[data-lb]) opens in the page's <dialog class="lb">.
  // The images of one case form a set: arrows, keys and swipes move through it.
  var SWIPE_PX = 50;
  var SWIPE_SPEED = 0.35;   // px per ms; a quick flick counts even when it is short (fallback swipe)
  var PAN_STEP = 80;
  var AXIS_LOCK_PX = 10;    // a drag picks its axis after this much travel, then follows the finger 1:1
  var VELOCITY_WINDOW_MS = 100;
  var PAGE_SHARE = 0.35;    // projected sideways travel, as a share of the stage, that turns the page
  var DISMISS_PX = 120;     // projected downward travel that closes the viewer
  var IMG_RADIUS = 4;       // = .lb-img border-radius
  var THUMB_RADIUS = 6;     // = .ev-link img border-radius
  var OPEN_RESPONSE = 0.4;
  var SETTLE_RESPONSE = 0.35;
  var PAGE_RESPONSE = 0.3;
  var CLOSE_RESPONSE = 0.32;
  var IDENTITY = { x: 0, y: 0, s: 1, clip: null, r: IMG_RADIUS };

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
    var bar = dlg.querySelector('.lb-bar');
    var cap = dlg.querySelector('.lb-cap');
    var count = dlg.querySelector('.lb-count');
    var zoomBtn = dlg.querySelector('.lb-zoom');
    var prevBtn = dlg.querySelector('.lb-prev');
    var nextBtn = dlg.querySelector('.lb-next');
    var items = [];
    var index = 0;
    var opener = null;

    // Fluid mode needs the Web Animations API and a visitor who has not asked for less motion.
    var motion = !prefersReducedMotion() && typeof img.animate === 'function' &&
      typeof img.getAnimations === 'function' && typeof window.DOMMatrixReadOnly === 'function';
    var veil = null;
    if (motion) {
      dlg.classList.add('lb-motion');
      veil = document.createElement('div');
      veil.className = 'lb-veil';
      dlg.insertBefore(veil, dlg.firstChild);
    }
    var fx = motion ? viewerMotion() : null;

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
      if (on === isZoomed() || (fx && fx.closing())) { return; }
      if (fx) { fx.reset(); }
      var r = img.getBoundingClientRect();
      var px0 = cx == null || !r.width ? 0.5 : (cx - r.left) / r.width;
      var py0 = cy == null || !r.height ? 0.5 : (cy - r.top) / r.height;
      dlg.classList.toggle('is-zoomed', on);
      zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) {
        var s = stage.getBoundingClientRect();
        var px = cx == null ? s.width / 2 : cx - s.left;
        var py = cy == null ? s.height / 2 : cy - s.top;
        stage.scrollLeft = img.offsetLeft + px0 * img.offsetWidth - px;
        stage.scrollTop = img.offsetTop + py0 * img.offsetHeight - py;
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
    // dir: -1 or 1 when the visitor moved through the set, so the image arrives from that side.
    function show(i, dir, velocity) {
      if (fx && fx.closing()) { return; }   // keys and buttons wait: the close flies to this thumbnail
      index = (i + items.length) % items.length;
      var link = items[index];
      var thumb = link.querySelector('img');
      setZoom(false);
      if (fx) { fx.reset(); }
      img.alt = thumb ? thumb.alt : '';
      img.src = link.href;
      img.classList.toggle('is-loading', !img.complete);
      cap.textContent = caption(link);
      count.textContent = items.length > 1 ? (index + 1) + ' / ' + items.length : '';
      prevBtn.hidden = nextBtn.hidden = items.length < 2;
      refreshZoom();
      if (fx && dir && dlg.open) { fx.enter(dir, velocity || 0); }
    }
    function open(link) {
      var scope = link.closest('.case') || document;
      items = Array.prototype.slice.call(scope.querySelectorAll('a.ev-link[data-lb]'));
      opener = link;
      show(Math.max(0, items.indexOf(link)));
      root.classList.add('lb-open');
      dlg.showModal();
      refreshZoom();
      if (fx) { fx.open(link); }
      var box = link.closest('.case');
      track('image-open', { section: box ? box.id : '' });
    }
    function requestClose(velocity) {
      if (!dlg.open) { return; }
      if (!fx) { dlg.close(); return; }
      setZoom(false);   // the fitted image is the one that flies back to the thumbnail
      fx.close(items[index] || opener, velocity);
    }

    // ---------------------------------------------------------------- fluid mode
    function viewerMotion() {
      var drag = null;
      var turning = false;        // an image is leaving the stage sideways
      var closing = false;        // the image is on its way back to the thumbnail
      var pendingOpen = null;     // the thumbnail to grow from once the full image has loaded
      var pendingEnter = null;    // the side the next image arrives from once it has loaded
      var quietUntil = 0;         // the click that ends a drag must not zoom or close
      var chrome = [veil, bar, prevBtn, nextBtn];

      function applyState(st) {
        var css = stateCss(st);
        img.style.transform = css.transform;
        img.style.clipPath = css.clipPath || '';
      }
      function stopImg() {
        img.getAnimations().forEach(function (a) { a.cancel(); });
      }
      // The live, on-screen state: an interrupted animation continues from exactly here.
      function readLive() {
        var t = window.getComputedStyle(img).transform;
        if (!t || t === 'none') { return { x: 0, y: 0, s: 1, clip: null, r: IMG_RADIUS }; }
        var m = new window.DOMMatrixReadOnly(t);
        return { x: m.e, y: m.f, s: m.a, clip: null, r: IMG_RADIUS };
      }
      function grab() {
        var live = readLive();
        stopImg();
        applyState(live);
        return live;
      }
      function run(from, to, vx, vy, response, stopWhen) {
        stopImg();
        var sf = springFrames(from, to, vx, vy, response, stopWhen);
        applyState(to);
        return img.animate(sf.frames, { duration: sf.ms, easing: 'linear', fill: 'forwards' });
      }
      function setChrome(opacity) {
        chrome.forEach(function (el) {
          el.getAnimations().forEach(function (a) { a.cancel(); });
          el.style.opacity = opacity;
        });
      }
      function fadeChrome(from, to, ms) {
        chrome.forEach(function (el) {
          var start = from == null ? window.getComputedStyle(el).opacity : from;
          el.getAnimations().forEach(function (a) { a.cancel(); });
          el.style.opacity = to;
          el.animate([{ opacity: start }, { opacity: to }], { duration: ms, easing: EASE });
        });
      }
      // The image's laid-out rectangle, as if nothing moved it.
      function layoutRect() {
        var t = img.style.transform, c = img.style.clipPath;
        img.style.transform = 'none';
        img.style.clipPath = '';
        var r = img.getBoundingClientRect();
        img.style.transform = t;
        img.style.clipPath = c;
        return r;
      }
      // The state that makes the viewer image sit exactly on its thumbnail, cropped the same way
      // (object-fit: cover, top center). Null when the thumbnail is not on screen.
      function thumbState(link, box) {
        var thumb = link && link.querySelector('img');
        var nw = img.naturalWidth;
        var nh = img.naturalHeight;
        if (!thumb || !nw || !nh || !box.width) { return null; }
        var t = thumb.getBoundingClientRect();
        if (!t.width || !t.height || t.bottom <= 0 || t.top >= window.innerHeight ||
            t.right <= 0 || t.left >= window.innerWidth) { return null; }
        var strip = link.closest('.reel-track');
        if (strip) {
          var sr = strip.getBoundingClientRect();
          if (t.right <= sr.left || t.left >= sr.right) { return null; }
        }
        var s = Math.max(t.width / nw, t.height / nh) * nw / box.width;
        var cropX = Math.max(0, (box.width - t.width / s) / 2);
        var cropB = Math.max(0, box.height - t.height / s);
        return { x: t.left - box.left - s * cropX, y: t.top - box.top, s: s, clip: [0, cropX, cropB, cropX], r: THUMB_RADIUS / s };
      }
      // A centred, slightly smaller copy of a state: where an image fades from or to without a thumbnail.
      function shrunk(st, w, h, factor) {
        var s = st.s * factor;
        return { x: st.x + (st.s - s) * w / 2, y: st.y + (st.s - s) * h / 2, s: s, clip: null, r: IMG_RADIUS };
      }
      function fadeImg(from, to, ms) {
        return img.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing: EASE, fill: 'forwards' });
      }

      function reset() {
        stopImg();
        img.style.transform = img.style.clipPath = '';
        pendingOpen = pendingEnter = drag = null;   // open() sets pendingOpen again after show()
      }
      function resetAll() {
        reset();
        setChrome('');
        turning = closing = false;
      }

      // Open: the dark layer fades in at once; the image grows out of its thumbnail once it has loaded.
      function open(link) {
        fadeChrome(0, 1, DUR_ENTER);
        pendingOpen = link;
        if (img.complete && img.naturalWidth) { growFromThumb(); }
      }
      function growFromThumb() {
        var link = pendingOpen;
        pendingOpen = null;
        stopImg();
        var box = layoutRect();
        var from = thumbState(link, box);
        if (from) {
          run(from, IDENTITY, 0, 0, OPEN_RESPONSE);
        } else {
          run(shrunk(IDENTITY, img.offsetWidth, img.offsetHeight, 0.96), IDENTITY, 0, 0, OPEN_RESPONSE);
          fadeImg(0, 1, DUR_UI);
        }
      }
      // Next or previous: the new image arrives from the side the set moved towards, carrying the flick.
      function enter(dir, velocity) {
        pendingEnter = { dir: dir, v: velocity };
        if (img.complete && img.naturalWidth) { arrive(); }
      }
      function arrive() {
        var e = pendingEnter;
        pendingEnter = null;
        var dist = e.v ? stage.clientWidth * 0.3 : 32;
        run({ x: e.dir * dist, y: 0, s: 1, clip: null, r: IMG_RADIUS }, IDENTITY, e.v, 0, SETTLE_RESPONSE);
        fadeImg(0, 1, DUR_UI);
      }
      // Close: the image goes back into its thumbnail (scrolled into view first), or shrinks and fades
      // when that thumbnail is gone. A drag hands over its velocity; a page turn in flight closes from there.
      function close(link, velocity) {
        if (closing) { return; }
        closing = true;
        pendingOpen = null;
        var v = velocity || { x: 0, y: 0 };
        var live = grab();
        if (link) { link.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' }); }
        var box = layoutRect();
        var to = thumbState(link, box);
        var anim;
        if (to && !img.classList.contains('is-loading')) {
          anim = run(live, to, v.x, v.y, CLOSE_RESPONSE);
        } else {
          anim = run(live, shrunk(live, img.offsetWidth, img.offsetHeight, 0.92), v.x, v.y, CLOSE_RESPONSE);
          fadeImg(1, 0, DUR_UI);
        }
        fadeChrome(null, 0, DUR_UI + 80);
        var done = function () { if (dlg.open) { dlg.close(); } };
        anim.finished.then(done, done);
      }

      // ---- drag: sideways turns the page, down dismisses. Touch and pen only; a mouse has buttons.
      function record(e) {
        drag.hist.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
        if (drag.hist.length > 16) { drag.hist.shift(); }
      }
      function velocityAt(upTime) {
        var h = drag.hist;
        var last = h[h.length - 1];
        if (!last || upTime - last.t > VELOCITY_WINDOW_MS) { return { x: 0, y: 0 }; }  // the finger rested
        var first = last;
        for (var i = h.length - 1; i >= 0 && last.t - h[i].t <= VELOCITY_WINDOW_MS; i--) { first = h[i]; }
        var dt = last.t - first.t;
        if (dt <= 0) { return { x: 0, y: 0 }; }
        return { x: clampSpeed((last.x - first.x) / dt * 1000), y: clampSpeed((last.y - first.y) / dt * 1000) };
      }
      // Centre offsets (cx, cy) to a state: the image shrinks around its centre as it is pulled down.
      function dragState(cx, cy) {
        var s = drag.axis === 'y' ? 1 - Math.min(0.25, Math.max(0, cy) / window.innerHeight * 0.4) : drag.s;
        return { x: cx + (1 - s) * drag.w / 2, y: cy + (1 - s) * drag.h / 2, s: s, clip: null, r: IMG_RADIUS };
      }
      function onDown(e) {
        if (drag) {
          if (!e.isPrimary) { settle({ x: 0, y: 0 }); }   // a second finger means pinch, not drag
          return;
        }
        if (!e.isPrimary || e.pointerType === 'mouse' || isZoomed() || turning || closing || pendingOpen) { return; }
        var live = grab();
        var w = img.offsetWidth;
        var h = img.offsetHeight;
        var cx = live.x - (1 - live.s) * w / 2;
        var cy = live.y - (1 - live.s) * h / 2;
        drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, axis: null, hist: [], w: w, h: h, s: live.s,
          cx: cx, cy: cy, now: { cx: cx, cy: cy } };
        record(e);
      }
      function onMove(e) {
        if (!drag || e.pointerId !== drag.id) { return; }
        record(e);
        var dx = e.clientX - drag.x0;
        var dy = e.clientY - drag.y0;
        if (!drag.axis) {
          if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) { return; }
          drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
          drag.x0 = e.clientX;   // from here the image tracks the finger 1:1, without a jump
          drag.y0 = e.clientY;
          // Capture only once it is a drag: a captured tap would send its click to the stage and close.
          try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
          return;
        }
        var cx = drag.cx;
        var cy = drag.cy;
        if (drag.axis === 'x') {
          cx += items.length > 1 ? dx : rubberband(dx, stage.clientWidth);
        } else {
          cy += dy >= 0 ? dy : rubberband(dy, window.innerHeight);
        }
        drag.now.cx = cx;
        drag.now.cy = cy;
        applyState(dragState(cx, cy));
        if (drag.axis === 'y') { setChrome(1 - Math.min(1, Math.max(0, cy) / (window.innerHeight * 0.5))); }
      }
      function settle(v) {
        var live = grab();
        drag = null;
        run(live, IDENTITY, v.x, v.y, SETTLE_RESPONSE);
        fadeChrome(null, 1, DUR_UI);
      }
      function turnPage(dir, v) {
        var live = grab();
        var w = drag.w;
        drag = null;
        turning = true;
        var gone = stage.clientWidth / 2 + live.s * w / 2 + 24;   // fully past the edge of the stage
        var to = { x: -dir * gone * 1.6 + (1 - live.s) * w / 2, y: live.y, s: live.s, clip: null, r: IMG_RADIUS };
        var anim = run(live, to, v.x, 0, PAGE_RESPONSE, function (st) {
          return Math.abs(st.x - (1 - live.s) * w / 2) >= gone;
        });
        anim.finished.then(function () {
          turning = false;
          if (!closing) { show(index + dir, dir, v.x); }
        }, function () { turning = false; });
      }
      function onUp(e) {
        if (!drag || e.pointerId !== drag.id) { return; }
        if (!drag.axis) { drag = null; return; }   // a tap: the click handlers decide
        quietUntil = e.timeStamp + 400;
        var v = velocityAt(e.timeStamp);
        if (drag.axis === 'x') {
          var landX = drag.now.cx + project(v.x);
          if (items.length > 1 && Math.abs(landX) > stage.clientWidth * PAGE_SHARE) {
            turnPage(landX < 0 ? 1 : -1, v);
          } else {
            settle({ x: v.x, y: 0 });
          }
        } else {
          var landY = drag.now.cy + project(v.y);
          if (landY > DISMISS_PX) {
            drag = null;
            requestClose(v);
          } else {
            settle({ x: 0, y: v.y });
          }
        }
      }
      function onCancel(e) {
        if (drag && e.pointerId === drag.id) { settle({ x: 0, y: 0 }); }
      }

      stage.addEventListener('pointerdown', onDown);
      stage.addEventListener('pointermove', onMove);
      stage.addEventListener('pointerup', onUp);
      stage.addEventListener('pointercancel', onCancel);
      img.addEventListener('load', function () {
        if (!dlg.open) { return; }
        if (pendingOpen) { growFromThumb(); } else if (pendingEnter) { arrive(); }
      });
      img.addEventListener('error', function () { pendingOpen = null; pendingEnter = null; });

      return { open: open, enter: enter, close: close, reset: reset, resetAll: resetAll,
        quiet: function (e) { return e.timeStamp < quietUntil; }, closing: function () { return closing; } };
    }

    // Fallback swipe (no fluid mode): decided once, when the finger lifts.
    function setupPlainSwipe() {
      var sx = 0, sy = 0, st = 0, tracking = false;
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
    dlg.querySelector('.lb-close').addEventListener('click', function () { requestClose(); });
    // Escape: close with the same motion as the button.
    dlg.addEventListener('cancel', function (e) {
      if (!fx) { return; }
      e.preventDefault();
      requestClose();
    });
    prevBtn.addEventListener('click', function () { show(index - 1, -1); });
    nextBtn.addEventListener('click', function () { show(index + 1, 1); });
    zoomBtn.addEventListener('click', function () { setZoom(!isZoomed()); });
    img.addEventListener('click', function (e) {
      if (fx && fx.quiet(e)) { return; }
      if (isZoomed()) { setZoom(false); }
      else if (canZoom()) { setZoom(true, e.clientX, e.clientY); }
    });
    // A click on the empty stage around a fitted image closes the viewer.
    stage.addEventListener('click', function (e) {
      if (fx && fx.quiet(e)) { return; }
      if (e.target === stage && !isZoomed()) { requestClose(); }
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
        show(index + dx, dx);
      }
    });
    dlg.addEventListener('close', function () {
      if (fx) { fx.resetAll(); }
      root.classList.remove('lb-open');
      var target = items[index] || opener;
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
    if (!fx) { setupPlainSwipe(); }
  }

  function enhance() {
    setupTheme();
    setupTopEdge();
    setupNavEdges();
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
