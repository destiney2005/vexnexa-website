// VexNexa preview — enhancement layer ("v2"): motion, depth and scroll effects.
// Purely decorative. The site stays fully readable without this file, and
// visitors who prefer reduced motion get the calm static version.
(function () {
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var el = function (tag, cls) { var n = doc.createElement(tag); n.className = cls; n.setAttribute('aria-hidden', 'true'); return n; };

  root.classList.add('enh');

  // ----- Decorative elements (all aria-hidden) -----
  var hero = doc.querySelector('.hero');
  var darks = $('.hero, .page-hero, .section-dark');
  darks.forEach(function (d) {
    if (d.classList.contains('section-dark')) d.insertBefore(el('div', 'enh-aurora'), d.firstChild);
    d.appendChild(el('div', 'enh-grain'));
    d.appendChild(el('div', 'enh-glow'));
  });

  if (hero) {
    var cue = el('div', 'enh-cue');
    cue.innerHTML = '<i></i>Scroll';
    hero.appendChild(cue);

    // Moving band with the three confirmed channels and the confirmed slogan.
    var words = ['Social networks', 'Marketplaces', 'Marketing', 'A World Woven Locally'];
    var band = el('div', 'enh-marquee');
    var track = el('div', 'enh-marquee-track');
    var html = '';
    for (var r = 0; r < 6; r++) {
      words.forEach(function (w, i) { html += '<span' + (i === 3 ? ' class="is-outline"' : '') + '>' + w + '</span>'; });
    }
    track.innerHTML = html;
    band.appendChild(track);
    hero.parentNode.insertBefore(band, hero.nextSibling);
  }

  $('.section-dark').forEach(function (s) { s.appendChild(el('div', 'enh-ghost')); });

  var bar = el('div', 'enh-progress');
  doc.body.appendChild(bar);

  if (reduce) return;

  // ----- Headline words rise in -----
  function splitWords(node) {
    var i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var o = doc.createElement('span'); o.className = 'enh-w';
            var s = doc.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            o.appendChild(s); frag.appendChild(o);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains('tbd')) { walk(c); }
      });
    })(node);
  }
  $('.hero h1, .page-hero h1, .section h2').forEach(function (h) { splitWords(h); h.classList.add('enh-split'); });

  // ----- Reveal on scroll -----
  var revealSel = [
    '.hero-slogan', '.hero-copy > p', '.hero .btn-row', '.page-hero p',
    '.section .eyebrow', '.section .lede', '.section .wrap > p', '.section .split > div > p',
    '.thread-list li', '.facts > div', '.card', '.figure', '.note', '.structure .node', '.structure .link',
    '.section .btn-row', '.footer-grid > *', '.footer-note',
    '.section [style*="grid"] > *', '.section h3', '.finance-grid > *', '.contact-form > *',
    '.donate-copy > *', '.donate-photo', '.donate-pillars > *', '.donate-panel > *'
  ].join(',');
  var items = $(revealSel).filter(function (n) { return !n.closest('.enh-marquee'); });
  items.forEach(function (n) {
    n.classList.add('rv');
    var sibs = Array.prototype.filter.call(n.parentNode.children, function (c) { return c.matches(revealSel); });
    var idx = sibs.indexOf(n);
    n.style.setProperty('--i', n.closest('.hero, .page-hero') ? idx + 5 : Math.min(idx, 6));
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.concat($('.enh-split')).forEach(function (n) { io.observe(n); });
  // Safety net: never leave content hidden.
  window.addEventListener('load', function () {
    setTimeout(function () {
      $('.rv:not(.is-in), .enh-split:not(.is-in)').forEach(function (n) {
        var r = n.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) n.classList.add('is-in');
      });
    }, 1200);
  });

  // ----- Scroll-driven values -----
  var header = doc.querySelector('.site-header');
  var threads = $('.project-thread');
  var floats = $('.figure-stack .figure + .figure');
  var pars = $('.figure img');
  var ghosts = $('.enh-ghost');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = doc.documentElement.scrollHeight - vh;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (hero && y < vh * 1.2) hero.style.setProperty('--sy', y.toFixed(1));
    threads.forEach(function (t) {
      var r = t.parentNode.getBoundingClientRect();
      var p = (vh * 0.85 - r.top) / (r.height * 0.9);
      t.style.setProperty('--draw', Math.max(0, Math.min(1, p)).toFixed(3));
    });
    var centred = function (n) { var r = n.getBoundingClientRect(); return Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)); };
    floats.forEach(function (f) { f.style.setProperty('--float', (centred(f) * -28).toFixed(1)); });
    pars.forEach(function (im) { im.style.setProperty('--par', (centred(im.parentNode) * -26).toFixed(1)); });
    ghosts.forEach(function (g) { g.style.setProperty('--gh', (centred(g.parentNode) * -160 + 80).toFixed(1)); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (!fine) return;

  // ----- Pointer glow on dark surfaces -----
  darks.forEach(function (d) {
    d.addEventListener('pointermove', function (e) {
      var r = d.getBoundingClientRect();
      d.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      d.style.setProperty('--my', (e.clientY - r.top) + 'px');
      d.classList.add('is-pointed');
    });
    d.addEventListener('pointerleave', function () { d.classList.remove('is-pointed'); });
  });

  // ----- 3D tilt on cards and images -----
  $('.thread-list li, .card, .structure .node, .figure, .section article').forEach(function (t) {
    t.classList.add('tilt');
    if (!t.classList.contains('figure')) t.appendChild(el('span', 'enh-shine'));
    var max = t.classList.contains('figure') ? 5 : 8;
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.classList.add('is-tilting');
      t.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
      t.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
      t.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      t.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    t.addEventListener('pointerleave', function () {
      t.classList.remove('is-tilting');
      t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg');
    });
  });

  // ----- Magnetic buttons -----
  $('.btn, .nav-cta').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.transform = 'translate(' + (dx * 0.18).toFixed(1) + 'px,' + (dy * 0.28).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();
