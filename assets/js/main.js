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
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackSections);
  } else {
    trackSections();
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
