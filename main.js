/* Always open at the top (no scroll restore on refresh), unless a #link was used */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) { window.scrollTo(0, 0); window.addEventListener('load', function () { window.scrollTo(0, 0); }); }

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero headline: words appear one by one
  var h1 = document.querySelector('.hero h1');
  if (h1 && !reduce) {
    var i = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span');
            s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part;
            frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName === 'EM') {
          child.classList.add('w'); child.style.setProperty('--i', i++);
        } else if (child.nodeType === 1) { split(child); }
      });
    })(h1);
  }

  // Number count-up
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var pre = el.getAttribute('data-prefix') || '';
    var suf = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(target)) return;
    var start = null, dur = 1100;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (target * eased).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Reveal on scroll, with a small stagger for siblings
  document.querySelectorAll('section .eyebrow, section h2, section .lead, .card, .stat, .insight, .quote, .skills li, .two-col p, .case-hero > .wrap > *, section .narrow > p, .placeholder, .contact .links, .next-case, .tldr > div, .hmw div, .timeline li, .job, .flow li, .persona div, .pains li, .journey li, .game, .ai-item, .tl2 li, .mchart li, .funnel li, .hypos li, .todos li, .duo-item, .findings li, .decision, .frame, .design-block h3, .design-block p, .checklist li, .shot')
    .forEach(function (el) { if (!el.closest('.hero')) el.classList.add('reveal'); });
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', (n++ * 0.08) + 's');
        e.target.classList.add('in');
        var nums = e.target.querySelectorAll('[data-count]');
        nums.forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Nav shadow + reading progress
  var nav = document.querySelector('nav');
  var bar = document.querySelector('.progress');
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    }
  }

  // Off the clock: tap a piece on touch screens to open its bubble
  (function () {
    var spots = [].slice.call(document.querySelectorAll('.gspot'));
    if (!spots.length) return;
    var touch = window.matchMedia('(hover: none), (max-width: 720px)');
    var gh = document.querySelector('.g-hint'); if (touch.matches && gh) gh.textContent = 'Tap a piece';
    function set(s) { spots.forEach(function (x) { var on = x === s; x.classList.toggle('open', on); x.querySelector('.gpiece').setAttribute('aria-expanded', on); }); }
    spots.forEach(function (s) {
      s.querySelector('.gpiece').addEventListener('click', function (e) {
        e.stopPropagation();
        wiggle(s);
        if (!touch.matches) return;
        set(s.classList.contains('open') ? null : s);
      });
      s.addEventListener('mouseenter', function () { if (!touch.matches) s.querySelector('.gpiece').setAttribute('aria-expanded', 'true'); });
      s.addEventListener('mouseleave', function () { if (!touch.matches) s.querySelector('.gpiece').setAttribute('aria-expanded', 'false'); });
    });
    // random, springy lift like the other pieces on the site
    function wiggle(s) {
      var svg = s.querySelector('.gpiece svg');
      svg.style.setProperty('--hx', (Math.random() * 8 - 4).toFixed(1) + 'px');
      svg.style.setProperty('--hy', (-8 - Math.random() * 8).toFixed(1) + 'px');
      svg.style.setProperty('--hr', ((Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 7)).toFixed(1) + 'deg');
    }
    spots.forEach(function (s) { s.addEventListener('mouseenter', function () { wiggle(s); }); s.querySelector('.gpiece').addEventListener('focus', function () { wiggle(s); }); });
    // open the favourite once when the table comes into view, so the interaction is discoverable
    var tbl = document.querySelector('.gtable'), demoed = false, demo = null;
    function endDemo() { if (demo) { demo.classList.remove('open'); demo.querySelector('.gpiece').setAttribute('aria-expanded', 'false'); demo = null; } }
    if (tbl && 'IntersectionObserver' in window && !touch.matches) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRatio > .6 && !demoed && !tbl.matches(':hover')) {
            demoed = true; demo = spots[0];
            setTimeout(function () { if (demo) { wiggle(demo); demo.classList.add('open'); demo.querySelector('.gpiece').setAttribute('aria-expanded', 'true'); } }, 450);
          } else if (!e.isIntersecting || e.intersectionRatio < .2) { endDemo(); demoed = false; }
        });
      }, { threshold: [0, .2, .6] }).observe(tbl);
      tbl.addEventListener('mouseover', function (e) { if (demo && e.target.closest('.gspot') && e.target.closest('.gspot') !== demo) endDemo(); });
      tbl.addEventListener('mouseleave', function () { if (demo && demo.matches(':hover')) return; });
    }
    document.addEventListener('click', function (e) { if (!e.target.closest('.gspot')) { set(null); endDemo(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(null); if (document.activeElement && document.activeElement.closest('.gspot')) document.activeElement.blur(); } });
  })();

  // Decision cards: small random springy lift, like the table pieces
  [].forEach.call(document.querySelectorAll('.decision'), function (d) {
    d.addEventListener('mouseenter', function () {
      d.style.setProperty('--dx', (Math.random() * 4 - 2).toFixed(1) + 'px');
      d.style.setProperty('--dr', ((Math.random() < .5 ? -1 : 1) * (.4 + Math.random() * .8)).toFixed(2) + 'deg');
    });
  });

  // Lightbox for design screenshots
  var shots = document.querySelectorAll('.shot.zoomable img'); /* only the research boards open and zoom */
  if (shots.length) {
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role','dialog');
    var big = document.createElement('img'); lb.appendChild(big); document.body.appendChild(lb);
    shots.forEach(function (img) {
      img.parentNode.addEventListener('click', function () {
        big.src = img.dataset.full || img.src; big.alt = img.alt; lb.scrollTop = 0; lb.scrollLeft = 0;
        lb.classList.remove('full');
        lb.classList.toggle('zoom', img.parentNode.classList.contains('zoomable')); big.style.setProperty('--zw', (img.parentNode.dataset.zw || 6000) + 'px');
        lb.classList.add('open');
      });
    });
    var hint = document.createElement('p'); hint.className = 'lb-hint'; lb.appendChild(hint);
    var setHint = function () { hint.textContent = lb.classList.contains('full') ? 'Drag or scroll to read · click to zoom out' : 'Click the board to zoom in'; };
    big.addEventListener('click', function (e) {
      if (!lb.classList.contains('zoom')) return;
      e.stopPropagation();
      var r = big.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      lb.classList.toggle('full'); setHint();
      if (lb.classList.contains('full')) {
        requestAnimationFrame(function () {
          lb.scrollLeft = big.offsetLeft + fx * big.offsetWidth - lb.clientWidth / 2;
          lb.scrollTop = big.offsetTop + fy * big.offsetHeight - lb.clientHeight / 2;
        });
      }
    });
    // drag to pan when zoomed
    var drag = null, moved = false;
    big.addEventListener('mousedown', function (e) { if (!lb.classList.contains('full')) return; drag = { x: e.clientX, y: e.clientY, l: lb.scrollLeft, t: lb.scrollTop }; moved = false; e.preventDefault(); });
    window.addEventListener('mousemove', function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; lb.scrollLeft = drag.l - dx; lb.scrollTop = drag.t - dy; });
    window.addEventListener('mouseup', function () { setTimeout(function () { drag = null; }, 0); });
    big.addEventListener('click', function (e) { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
    lb.addEventListener('click', function () { lb.classList.remove('open'); });
    setHint();
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* Hero table: messy research dealt to PM, Design and Engineering */
(function () {
  var host = document.querySelector('.hero-table'); if (!host) return;
  var cv = host.querySelector('.ht-canvas'), CW = 480, CH = 400, D = '#110c18';
  var P = ['#a98bff', '#ffd466', '#ff9f8a'], DARK = ['#7a52e0', '#c99a1a', '#d0644d'];
  var ic = {
    mega: function (m) { return m ? '<g fill="' + m + '"><path d="M3 10 L6 10 L15 5 L15 19 L6 14 L3 14 Z"/><path d="M8 15 L10 21" stroke="' + m + '" stroke-width="2.4" stroke-linecap="round"/></g>'
      : '<path d="M3 10 L6 10 L15 5 L15 19 L6 14 L3 14 Z" fill="#2a9d9a"/><ellipse cx="15.5" cy="12" rx="2.2" ry="7" fill="#e6f4f3" stroke="#2a9d9a" stroke-width="1.4"/><path d="M8 15 L10 21" stroke="#f08c2e" stroke-width="2.6" stroke-linecap="round"/>'; },
    hammer: function (m) { return m ? '<g fill="' + m + '"><path d="M5 5 H16 V9.5 H11.5 L5 8.5 Z"/><rect x="9.6" y="9.5" width="3.6" height="12" rx="1.2"/></g>'
      : '<path d="M5 5 H16 V9.5 H11.5 L5 8.5 Z" fill="#5f5f6b"/><rect x="9.6" y="9.5" width="3.6" height="12" rx="1.2" fill="#f2c230"/><rect x="9.6" y="16" width="3.6" height="5.5" rx="1.2" fill="#d99a1c"/>'; },
    book: function (m) { return m ? '<rect x="5" y="3" width="14" height="18" rx="2" fill="' + m + '"/>'
      : '<rect x="5" y="3" width="14" height="18" rx="2" fill="#1f4f5a"/><rect x="15.5" y="3" width="1.6" height="18" fill="#8bd14f"/><circle cx="9.5" cy="15" r="1.6" fill="none" stroke="#6fd0e0" stroke-width="1"/>'; },
    pack: function (m) {
      return '<path d="M10 4.8 C10 2.2 14 2.2 14 4.8" fill="none" stroke="#9c8a2c" stroke-width="1.5" stroke-linecap="round"/>'
        + '<path d="M6.2 6 C6.2 5 7 4.5 8 4.5 H16 C17 4.5 17.8 5 17.8 6 L19.4 19.6 C19.5 21 18.6 22 17.2 22 H6.8 C5.4 22 4.5 21 4.6 19.6 Z" fill="#e8672c"/>'
        + '<path d="M5.8 7 C5.8 5.4 6.9 4.6 8 4.6 H16 C17.1 4.6 18.2 5.4 18.2 7 V10.8 C18.2 11.8 17.5 12.3 16.5 12.1 C13.5 11.5 10.5 11.5 7.5 12.1 C6.5 12.3 5.8 11.8 5.8 10.8 Z" fill="#b9a43a"/>'
        + '<rect x="11.2" y="4.6" width="1.6" height="11.2" rx=".8" fill="#9c8a2c"/>'
        + '<path d="M12.4 15.6 L12.9 18" stroke="#9c8a2c" stroke-width="1.3" stroke-linecap="round"/>'
        + '<rect x="10.3" y="10.2" width="3.4" height="1.3" rx=".5" fill="#3a3245"/>';
    }
  };
  var G = '#ffd466', K = '#2a2235';
  var packBack = '<path d="M10 6.5 V5 C10 3.6 14 3.6 14 5 V6.5" fill="none" stroke="' + G + '" stroke-width="1.6" stroke-linecap="round"/>'
    + '<rect x="5" y="6.5" width="14" height="16" rx="3.5" fill="' + G + '"/>'
    + '<path d="M5.6 11.5 H18.4" stroke="' + K + '" stroke-width="1.1"/>'
    + '<rect x="11.2" y="11.5" width="1.6" height="3.2" fill="' + K + '"/>'
    + '<rect x="7.8" y="16.5" width="8.4" height="4" rx="1.2" fill="none" stroke="' + K + '" stroke-width="1.1"/>';
  var cardIc = ['mega', 'book', 'hammer'];
  function sv(w, h, body) { return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>'; }
  var draw = {
    order: function (c) { return sv(34, 34, '<circle cx="17" cy="17" r="15" fill="' + c + '" stroke="' + D + '" stroke-width="2"/><circle cx="17" cy="17" r="11" fill="none" stroke="' + D + '" stroke-width="1.5" opacity=".5"/><path d="M11 20 L17 13 L23 20" stroke="' + D + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'); },
    dino: function (c) { return sv(46, 32, '<path d="M1 19 C6 18 9 15 14 14 C20 12 26 13 29 15 L32 6 C33 3 37 2 40 3 C43 4 44 7 41 8 L37 8 L35 17 C37 20 36 23 33 24 L33 31 L29 31 L28 25 L19 25 L18 31 L14 31 L14 24 C10 23 6 21 1 19 Z" fill="' + c + '"/><circle cx="39" cy="5" r="1.1" fill="' + D + '"/>'); },
    loco: function (c) { return sv(42, 30, '<rect x="2" y="9" width="24" height="12" rx="2" fill="' + c + '"/><rect x="24" y="3" width="13" height="18" rx="2" fill="' + c + '"/><rect x="27" y="6" width="7" height="5" rx="1" fill="' + D + '"/><rect x="7" y="2" width="5" height="8" fill="' + c + '"/><circle cx="9" cy="24" r="4" fill="' + D + '" stroke="' + c + '" stroke-width="2"/><circle cx="20" cy="24" r="4" fill="' + D + '" stroke="' + c + '" stroke-width="2"/><circle cx="31" cy="24" r="4" fill="' + D + '" stroke="' + c + '" stroke-width="2"/>'); },
    meeple: function (c) { return '<svg width="34" height="34" viewBox="0 0 36 36"><path d="M18 2a6 6 0 0 1 6 6a6 6 0 0 1-1.5 4L33 15a3 3 0 0 1-1 5.5L24 20l4 13a2 2 0 0 1-2 2h-5l-3-8-3 8h-5a2 2 0 0 1-2-2l4-13-8 .5a3 3 0 0 1-1-5.5L13.5 12A6 6 0 0 1 12 8a6 6 0 0 1 6-6z" fill="' + c + '"/></svg>'; },
    card: function (c, o) { var k = cardIc[o], m = DARK[o]; return sv(32, 44, '<rect x="1" y="1" width="30" height="42" rx="4" fill="' + c + '"/><rect x="4" y="4" width="24" height="36" rx="3" fill="#fbf8f2"/><g transform="translate(5,10) scale(.92)">' + ic[k]() + '</g><g transform="translate(6.5,33) scale(.32)">' + ic[k](m) + '</g><g transform="translate(18,33) scale(.32)">' + ic[k](m) + '</g>'); },
    deck: function () { var s = ''; for (var i = 3; i >= 0; i--) { var o = i * 2.5; s += '<rect x="' + (4 + o) + '" y="' + (4 + o) + '" width="32" height="44" rx="4" fill="#2a2235" stroke="#ffd466" stroke-width="1.2"/>'; }
      return sv(44, 52, s + '<rect x="8" y="8" width="24" height="36" rx="2" fill="none" stroke="#ffd466" stroke-width=".8" opacity=".6"/><g transform="translate(8.5,15) scale(.95)">' + ic.pack() + '</g>'); },
    wdie: function (c, o, f) { return sv(30, 30, '<rect x="1" y="1" width="28" height="28" rx="6" fill="#fbfaf7"/><rect x="1" y="24" width="28" height="5" rx="3" fill="#e2ddd2"/><g transform="translate(3.5,3) scale(.95)">' + ic[f]() + '</g>'); },
    cube: function (c) { return sv(20, 20, '<rect x="1" y="1" width="18" height="18" rx="3" fill="' + c + '"/><rect x="1" y="1" width="18" height="6" rx="3" fill="#fff" opacity=".25"/>'); },
    coin: function (c, o, f) {
      var v = f || 5, n = v === 5 ? 28 : v === 10 ? 33 : 38, h = n / 2, bronze = v === 5;
      var silver = v === 10;
      var fill = bronze ? '#c98a4b' : silver ? '#cfd3da' : '#e9b949', ring = bronze ? '#8a5a2b' : silver ? '#8c929c' : '#a87e1c', txt = bronze ? '#5a3714' : silver ? '#4a4f58' : '#6b4c0b';
      return sv(n, n, '<circle cx="' + h + '" cy="' + h + '" r="' + (h - 1) + '" fill="' + fill + '"/><circle cx="' + h + '" cy="' + h + '" r="' + (h - 4.5) + '" fill="none" stroke="' + ring + '" stroke-width="1.5"/>'
        + (v === 15 ? '<circle cx="' + h + '" cy="' + h + '" r="' + (h - 7.5) + '" fill="none" stroke="' + ring + '" stroke-width=".8" opacity=".7"/>' : '')
        + '<text x="' + h + '" y="' + (h + n * .16) + '" font-size="' + Math.round(n * .42) + '" font-weight="700" text-anchor="middle" fill="' + txt + '" font-family="sans-serif">' + v + '</text>'); },
    d12: function () { var R = 16, r = 8.5, c = 18, out = [], inn = [], i, s;
      for (i = 0; i < 10; i++) out.push([c + R * Math.cos(-Math.PI / 2 + i * Math.PI / 5), c + R * Math.sin(-Math.PI / 2 + i * Math.PI / 5)]);
      for (i = 0; i < 5; i++) inn.push([c + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), c + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)]);
      s = '<polygon points="' + out.map(function (p) { return p.join(','); }).join(' ') + '" fill="#f4f1f7" stroke="#bfb7cc"/>';
      inn.forEach(function (p, j) { var o = out[j * 2]; s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + o[0] + '" y2="' + o[1] + '" stroke="#bfb7cc"/>'; });
      return sv(36, 36, s + '<polygon points="' + inn.map(function (p) { return p.join(','); }).join(' ') + '" fill="#fff" stroke="#bfb7cc"/><text x="18" y="22.5" font-size="12" font-weight="700" text-anchor="middle" fill="' + D + '" font-family="sans-serif">3</text>'); },
    trophy: function () { return sv(36, 36, '<circle cx="18" cy="18" r="16" fill="#2a2235" stroke="#ffd466" stroke-width="2"/><path d="M12 9 H24 V14 C24 18.5 21.3 21 18 21 C14.7 21 12 18.5 12 14 Z" fill="#ffd466"/><path d="M12 11 H8.5 C8.5 15 10 17 13 17.5 M24 11 H27.5 C27.5 15 26 17 23 17.5" fill="none" stroke="#ffd466" stroke-width="1.8"/><rect x="16.5" y="21" width="3" height="4" fill="#e0a92a"/><rect x="13" y="25" width="10" height="3" rx="1" fill="#ffd466"/><path d="M15 11 V15" stroke="#fff6d6" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>'); }
  };
  var items = [];
  P.forEach(function (c, o) { ['order', 'dino', 'loco', 'meeple', 'card'].forEach(function (k) { items.push({ k: k, c: c, o: o }); }); });
  var coinV = [5, 10, 15], ci = 0;
  ['deck', 'deck', 'wdie', 'wdie', 'wdie', 'cube', 'cube', 'cube', 'cube', 'coin', 'coin', 'coin', 'd12', 'trophy'].forEach(function (k, i) {
    items.push({ k: k, c: ['#7fd8a8', '#6fa8ff', '#f4f1f7', '#5a4f6b'][i % 4], o: -1, f: k === 'coin' ? coinV[ci++] : ['mega', 'hammer', 'pack'][i % 3] });
  });
  /* Thickness of each piece (layers, gap in px) and how it moves when thrown: m weight, k air drag, sp spin, ax spin axis */
  var THICK = { card: [2, 1.2], deck: [5, 1.6], coin: [4, 1.4], order: [4, 1.4], meeple: [9, 1.6], cube: [9, 1.8], wdie: [12, 2], d12: [7, 1.8], dino: [10, 1.7], loco: [12, 1.8], trophy: [4, 1.5] };
  var BOUNCE = { card: .12, deck: .18, coin: .42, order: .38, meeple: .32, cube: .48, wdie: .4, d12: .45, dino: .24, trophy: .2, loco: .1 };
  var TILT = { meeple: 1, dino: 1, loco: 1 };
  var PHYS = { card: { m: .25, k: 3, sp: 1.2, ax: 'x', fl: 1 }, deck: { m: .8, k: 1, sp: .7, ax: 'r' }, coin: { m: .5, k: .5, sp: 2.4, ax: 'y' }, order: { m: .5, k: .6, sp: 1.6, ax: 'y' },
    meeple: { m: .9, k: .35, sp: 1, ax: 'r' }, cube: { m: .6, k: .25, sp: 1.3, ax: 'r' }, wdie: { m: 1, k: .25, sp: 1, ax: 'r' }, d12: { m: .9, k: .3, sp: 1.1, ax: 'r' },
    dino: { m: 1.4, k: .15, sp: .6, ax: 'r' }, trophy: { m: 1.6, k: .12, sp: .6, ax: 'y' }, loco: { m: 2.4, k: .08, sp: .45, ax: 'r' } };
  /* Real 3D solids: the Perseverance dice and the small cubes are cubes, the d12 is a dodecahedron */
  function tilt() { return 'rotateX(' + (-22 - Math.random() * 14).toFixed(0) + 'deg) rotateY(' + ((Math.random() < .5 ? -1 : 1) * (24 + Math.random() * 16)).toFixed(0) + 'deg)'; }
  function shade(lit) { return lit < 1 ? 'rgba(17,12,24,' + (1 - lit).toFixed(2) + ')' : 'rgba(255,255,255,' + Math.min(.4, lit - 1).toFixed(2) + ')'; }
  function face(sz, tf, body, lit) { return '<div class="ht-f ht-cf" style="width:' + sz + 'px;height:' + sz + 'px;transform:' + tf + ' scale(1.025)">' + body + '<i class="ht-shade" style="background:' + shade(lit) + '"></i></div>'; }
  function cube(sz, faces) { var h = sz / 2, T = ['translateZ(' + h + 'px)', 'rotateY(180deg) translateZ(' + h + 'px)', 'rotateY(90deg) translateZ(' + h + 'px)', 'rotateY(-90deg) translateZ(' + h + 'px)', 'rotateX(90deg) translateZ(' + h + 'px)', 'rotateX(-90deg) translateZ(' + h + 'px)'], L = [1, .62, .78, .7, .92, .55], s = '';
    for (var i = 0; i < 6; i++) s += face(sz, T[i], faces[i], L[i]); return '<div class="ht-solid" style="width:' + sz + 'px;height:' + sz + 'px;transform:' + tilt() + '">' + s + '</div>'; }
  function dieFace(f) { return sv(30, 30, '<rect x="0" y="0" width="30" height="30" fill="#fbfaf7"/><rect x=".6" y=".6" width="28.8" height="28.8" rx="4" fill="none" stroke="#fff" stroke-width="1.2"/>' + (f ? '<g transform="translate(3.5,3) scale(.95)">' + ic[f]() + '</g>' : '')); }
  var dodeca = (function () {
    var p = (1 + Math.sqrt(5)) / 2, q = 1 / p, V = [], N = [], F = [];
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (c) { V.push([a, b, c]); }); V.push([0, a * q, b * p]); V.push([a * q, b * p, 0]); V.push([a * p, 0, b * q]); N.push([0, a * p, b]); N.push([a * p, b, 0]); N.push([a, 0, b * p]); }); });
    function nz(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    N = N.map(nz); var n0 = N[0], ax = nz(cr(n0, [0, 0, 1])), an = Math.acos(dot(n0, [0, 0, 1])), co = Math.cos(an), si = Math.sin(an);
    function rot(v) { var c = cr(ax, v), d = dot(ax, v); return [v[0] * co + c[0] * si + ax[0] * d * (1 - co), v[1] * co + c[1] * si + ax[1] * d * (1 - co), v[2] * co + c[2] * si + ax[2] * d * (1 - co)]; }
    V = V.map(rot); N = N.map(rot);
    N.forEach(function (n) {
      var vs = V.map(function (v) { return { v: v, d: dot(v, n) }; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 5).map(function (o) { return o.v; });
      var c = [0, 0, 0]; vs.forEach(function (v) { c[0] += v[0] / 5; c[1] += v[1] / 5; c[2] += v[2] / 5; });
      var u = nz([vs[0][0] - c[0], vs[0][1] - c[1], vs[0][2] - c[2]]), w = cr(n, u);
      var pts = vs.map(function (v) { var r = [v[0] - c[0], v[1] - c[1], v[2] - c[2]]; return [dot(r, u), dot(r, w)]; }).sort(function (a, b) { return Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); });
      F.push({ n: n, c: c, u: u, w: w, pts: pts });
    });
    return F;
  })();
  function d12solid() {
    var k = 9.6, rp = 0, s = '', Lt = [-.35, -.55, .76];
    dodeca.forEach(function (f) { f.pts.forEach(function (pt) { rp = Math.max(rp, Math.hypot(pt[0], pt[1]) * k); }); });
    dodeca.forEach(function (f, i) {
      var poly = f.pts.map(function (pt) { return (pt[0] * k).toFixed(2) + ',' + (pt[1] * k).toFixed(2); }).join(' ');
      var lit = (.62 + .45 * Math.max(0, f.n[0] * Lt[0] + f.n[1] * Lt[1] + f.n[2] * Lt[2])).toFixed(2);
      var m = 'matrix3d(' + [f.u[0], f.u[1], f.u[2], 0, f.w[0], f.w[1], f.w[2], 0, f.n[0], f.n[1], f.n[2], 0, f.c[0] * k, f.c[1] * k, f.c[2] * k, 1].map(function (x) { return +x.toFixed(4); }).join(',') + ')';
      var num = i === 0 ? '<text class="v" x="0" y="4" font-size="11" font-weight="700" text-anchor="middle" fill="' + D + '" font-family="sans-serif">3</text>' : (ONE_FACE ? '' : '<text x="0" y="3.5" font-size="8" font-weight="700" text-anchor="middle" fill="#8f879c" font-family="sans-serif">' + [1, 2, 0, 1, 2, 3, 0, 1, 2, 3, 0, 2][i] + '</text>');
      s += '<div class="ht-f" style="width:' + (2 * rp).toFixed(1) + 'px;height:' + (2 * rp).toFixed(1) + 'px;left:' + (18 - rp).toFixed(1) + 'px;top:' + (18 - rp).toFixed(1) + 'px;transform:' + m + '"><svg width="' + (2 * rp).toFixed(1) + '" height="' + (2 * rp).toFixed(1) + '" viewBox="' + (-rp).toFixed(1) + ' ' + (-rp).toFixed(1) + ' ' + (2 * rp).toFixed(1) + ' ' + (2 * rp).toFixed(1) + '"><polygon points="' + poly + '" fill="#f4f1f7" stroke="#bfb7cc" stroke-width=".7" stroke-linejoin="round"/><polygon points="' + poly + '" fill="' + shade(+lit) + '"/>' + num + '</svg></div>';
    });
    var f0 = dodeca[0], FR = 'matrix3d(' + [f0.u[0], f0.w[0], f0.n[0], 0, f0.u[1], f0.w[1], f0.n[1], 0, f0.u[2], f0.w[2], f0.n[2], 0, 0, 0, 0, 1].map(function (x) { return +x.toFixed(4); }).join(',') + ')';
    return '<div class="ht-solid" data-front="' + FR + '" style="width:36px;height:36px;transform:rotateX(' + (-18 - Math.random() * 14).toFixed(0) + 'deg) rotateY(' + (14 + Math.random() * 16).toFixed(0) + 'deg)">' + s + '</div>';
  }
  /* Safari on iPhone does not assemble the 12 faces correctly, so there the d12 keeps its flat drawing */
  /* On phones and tablets each die shows one face only, the others stay plain white */
  var ONE_FACE = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches;
  var FLAT_D12 = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent));
  var SOLID = {
    wdie: function (it) { var o = ['mega', 'hammer', 'pack'], i = o.indexOf(it.f); if (ONE_FACE) return cube(30, [dieFace(it.f), dieFace(), dieFace(), dieFace(), dieFace(), dieFace()]);
      return cube(30, [dieFace(it.f), dieFace(o[(i + 1) % 3]), dieFace(o[(i + 2) % 3]), dieFace(o[Math.floor(Math.random() * 3)]), dieFace(o[(i + 1) % 3]), dieFace(o[(i + 2) % 3])]); },
    cube: function (it) { var f = sv(20, 20, '<rect x="0" y="0" width="20" height="20" fill="' + it.c + '"/><rect x="0" y="0" width="20" height="5" rx="2.5" fill="#fff" opacity=".18"/>'); return cube(20, [f, f, f, f, f, f]); },
    d12: function () { return d12solid(); }
  };
  var shLayer = document.createElement('div'); shLayer.className = 'ht-shadows'; cv.insertBefore(shLayer, cv.firstChild);
  var cx = CW / 2, cnt = [0, 0, 0], nc = { deck: 0, wdie: 0, cube: 0, coin: 0 };
  items.forEach(function (it) {
    var el = document.createElement('div'); el.className = 'ht-piece';
    if (SOLID[it.k] && !(it.k === 'd12' && FLAT_D12)) el.innerHTML = '<div class="ht-3d">' + SOLID[it.k](it) + '</div>';
    else { var art = draw[it.k](it.c, it.o, it.f), th = THICK[it.k] || [3, 1.5], lay = '';
      for (var li = th[0]; li >= 1; li--) lay += '<div class="ht-l" style="transform:translateZ(-' + (li * th[1]).toFixed(1) + 'px)">' + art + '</div>';
      var rest = TILT[it.k] ? ' style="transform:rotateX(' + (-16 - Math.random() * 12).toFixed(0) + 'deg) rotateY(' + ((Math.random() < .5 ? -1 : 1) * (20 + Math.random() * 14)).toFixed(0) + 'deg)"' : '';
      el.innerHTML = '<div class="ht-3d"' + rest + '><div class="ht-l ht-front">' + art + '</div>' + lay + '</div>'; }
    cv.appendChild(el); it.el = el; var shd = document.createElement('div'); shd.className = 'ht-sh'; shLayer.appendChild(shd); it.sh = shd;
    it.m = { x: 10 + Math.random() * (CW - 60), y: 10 + Math.random() * (CH - 60), r: Math.random() * 160 - 80 };
    var k;
    if (it.o === 0) { k = cnt[0]++; it.d = { x: 10, y: 60 + k * 50, r: 0 }; }
    else if (it.o === 2) { k = cnt[2]++; it.d = { x: CW - 56, y: 60 + k * 50, r: 0 }; }
    else if (it.o === 1) { k = cnt[1]++; it.d = { x: cx - 135 + k * 56, y: 316, r: 0 }; }
    else if (it.k === 'deck') { k = nc.deck++; it.d = { x: cx - 130 + k * 52, y: 78, r: k ? 6 : -4 }; }
    else if (it.k === 'wdie') { k = nc.wdie++; it.d = { x: cx + 6 + k * 38, y: 88, r: [-8, 4, 10][k] }; }
    else if (it.k === 'cube') { k = nc.cube++; it.d = { x: cx - 120 + k * 30, y: 158, r: 0 }; }
    else if (it.k === 'coin') { k = nc.coin++; it.d = { x: cx + [12, 44, 82][k], y: [158, 155, 152][k], r: 0 }; }
    else if (it.k === 'd12') { it.d = { x: cx - 110, y: 205, r: 0 }; }
    else { it.d = { x: cx - 60, y: 203, r: 0 }; }
  });
  var kOrder = ['meeple', 'dino', 'loco', 'order', 'card', 'deck', 'wdie', 'cube', 'coin', 'd12', 'trophy'];
  items.slice().sort(function (a, b) { return kOrder.indexOf(a.k) - kOrder.indexOf(b.k) || a.o - b.o; }).forEach(function (it, j) {
    var cols = 8, col = j % cols, row = Math.floor(j / cols);
    it.s = { x: (CW - cols * 56) / 2 + 6 + col * 56, y: 40 + row * 82, r: 0 };
  });
  function spill() { items.forEach(function (it) { it.m = { x: 10 + Math.random() * (CW - 60), y: 10 + Math.random() * (CH - 60), r: Math.random() * 160 - 80 }; }); }
  function set(pick, j) {
    items.forEach(function (it) { var p = pick(it), dx = j ? Math.random() * 16 - 8 : 0, dy = j ? Math.random() * 16 - 8 : 0, dr = j ? Math.random() * 30 - 15 : 0;
      it.el.style.transform = 'translate(' + (p.x + dx) + 'px,' + (p.y + dy) + 'px) rotate(' + (p.r + dr) + 'deg)';
      it.el.style.setProperty('--ex', ((p.x + 18 - CW / 2) / (CW / 2) || .1).toFixed(2)); it.el.style.setProperty('--ey', ((p.y + 18 - CH / 2) / (CH / 2) || .1).toFixed(2)); });
  }
  function fit() { var w = host.clientWidth, s = Math.min(1.1, w / CW); cv.style.transform = 'scale(' + s + ')'; host.style.height = (CH * s) + 'px'; }
  fit(); window.addEventListener('resize', fit);
  items.forEach(function (it) { it.el.style.setProperty('--z', (0.6 + Math.random() * 0.9).toFixed(2)); });
  var d12el = (items.filter(function (it) { return it.k === 'd12'; })[0] || {}).el;
  var d12sol = d12el ? d12el.querySelector('.ht-solid') : null;
  var mode = 'm';
  var touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  var hint = document.createElement('p'); hint.className = 'ht-hint'; host.parentNode.insertBefore(hint, host.nextSibling);
  function setHint() { hint.textContent = (touch ? 'Tap or shake to ' : 'Click to ') + (mode === 'm' ? 'sort' : mode === 's' ? 'deal' : 'shuffle'); }
  function go(m) {
    mode = m; host.classList.toggle('dealt', m === 'd'); host.classList.toggle('sorted', m === 's');
    if (m === 'm') { spill(); var ts = d12el ? d12el.querySelectorAll('text.v') : []; if (d12el && !ts.length) ts = d12el.querySelectorAll('text'); var t = ts[0]; if (t) { var nv; do { nv = Math.floor(Math.random() * 4); } while (String(nv) === t.textContent); for (var ti = 0; ti < ts.length; ti++) ts[ti].textContent = nv; } }
    set(function (it) { return m === 'd' ? it.d : m === 's' ? it.s : it.m; });
    if (d12sol) { if (!d12sol._rest) d12sol._rest = d12sol.style.transform; d12sol.style.transform = m === 'm' ? d12sol._rest : d12sol.getAttribute('data-front'); }
    setHint();
  }
  function next() { hint.classList.add('used'); go(mode === 'd' ? 'm' : mode === 'm' ? 's' : 'd'); }
  host.addEventListener('click', next);
  hint.setAttribute('role', 'button'); hint.tabIndex = 0;
  hint.addEventListener('click', next);
  hint.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  go('m');
  if (reduce) return;
  /* Table flip, like Tabletop Simulator: when you start scrolling down, the table flips and every piece is thrown
     into the air, tumbles on its own and falls toward the viewer. Back at the top, the pieces return to the table. */
  var flipped = false, simRaf = 0, t0 = 0, heroEl = host.closest('.hero');
  function scaleNow() { return host.clientWidth ? Math.min(1.1, host.clientWidth / CW) : 1; }
  function launch() {
    flipped = true; host.classList.add('flipped'); if (heroEl) heroEl.classList.add('tossing');
    /* Every flip is different: the table tips a random way, with a random strength */
    var flick = Math.max(1.05, Math.min(1.8, .95 + Math.abs(sVel) / 2600)), dirX = (Math.random() - .5) * 900, pow = (.8 + Math.random() * .35) * flick, spread = .6 + Math.random() * .9; GR = 2100 + Math.random() * 600;
    /* Spread evenly over the whole screen: each piece gets its own slice of the width, in random order */
    var n = items.length, slots = items.map(function (_, i) { return i; }), vw = window.innerWidth, TT = .7;
    for (var si = n - 1; si > 0; si--) { var sj = Math.floor(Math.random() * (si + 1)), tmp = slots[si]; slots[si] = slots[sj]; slots[sj] = tmp; }
    items.forEach(function (it, idx) {
      var e = it.el, P = PHYS[it.k] || { m: 1, k: .3, sp: 1, ax: 'r' }, ex = parseFloat(e.style.getPropertyValue('--ex')) || (Math.random() - .5), ey = parseFloat(e.style.getPropertyValue('--ey')) || 0;
      var sc = 1 / Math.sqrt(P.m), ax = P.ax === 'x' ? [1, (Math.random() - .5) * .5, (Math.random() - .5) * .4] : P.ax === 'y' ? [(Math.random() - .5) * .3, 1, (Math.random() - .5) * .2] : P.ax === 'z' ? [(Math.random() - .5) * .5, (Math.random() - .5) * .5, 1] : [(Math.random() < .5 ? -1 : 1) * (.4 + Math.random() * .6), (Math.random() < .5 ? -1 : 1) * (.4 + Math.random() * .6), Math.random() - .5];
      it.ph = { P: P, x: 0, y: 0, vx: (function () { var rc = e.getBoundingClientRect(), tx = vw * (.03 + .94 * (slots[idx] + Math.random()) / n), dx = tx - (rc.left + rc.width / 2), kk = Math.max(.05, P.k * 1.6); return dx * kk / (1 - Math.exp(-kk * TT)); })(), vy: -Math.min(2300, (700 + Math.random() * 760) * sc * pow) + ey * 120,
        r: 0, vr: (Math.random() < .5 ? -1 : 1) * (300 + Math.random() * 700) * P.sp, ax: ax, z: 0, vz: (.5 + Math.random() * 1.1) * (P.m < .5 ? 1.3 : 1), ph: Math.random() * 6.28, dl: Math.random() * .04, end: 1.3 + (1 - Math.min(1, P.m)) * 1.5 };
      var bp = cur(it), fr = heroEl ? heroEl.getBoundingClientRect().bottom - it.el.getBoundingClientRect().bottom - 10 : 500;
      it.ph.bx = bp.x; it.ph.by = bp.y; it.ph.floor = Infinity; it.ph.e = BOUNCE[it.k] || .3; it.ph.hits = 0;
      e.style.transition = 'transform 1.1s cubic-bezier(.3,1.2,.4,1)'; e.firstElementChild.style.transition = 'none';
    });
    t0 = last = performance.now(); if (!simRaf) simRaf = requestAnimationFrame(step);
  }
  var last = 0, GR = 2400;
  function step(now) {
    simRaf = 0; if (!flipped) return;
    var t = (now - t0) / 1000, dt = Math.min(.033, (now - last) / 1000), s = scaleNow(), G = GR, alive = false; last = now;
    items.forEach(function (it) {
      var q = it.ph, P = q.P, e = it.el, w = e.firstElementChild;
      if (t >= q.dl) {
        var spd = Math.hypot(q.vx, q.vy), dq = P.k * (1 + spd / 900), axx = -P.k * 1.6 * q.vx, ayy = q.rest != null ? 0 : G - dq * q.vy;
        q.vx += axx * dt; q.vy += ayy * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        q.vr *= Math.max(0, 1 - (P.fl ? 1.1 : .2) * dt); q.r += q.vr * dt; q.z += q.vz * dt * (q.hits ? .15 : 1);
        if (q.rest == null && q.y > q.floor && q.vy > 0) {
          q.y = q.floor; q.hits++; var imp = q.vy;
          q.vy = imp * -q.e * (.8 + Math.random() * .4); q.vx = q.vx * .6 + (Math.random() - .5) * imp * .25;
          q.vr = q.vr * -.35 + q.vx * (P.m < .7 ? 1.2 : .5) * (Math.random() < .5 ? -1 : 1);
          if (P.ax !== 'z') q.ax = [q.ax[0] + (Math.random() - .5) * .6, q.ax[1] + (Math.random() - .5) * .6, q.ax[2]];
          q.vz *= .3; if (Math.abs(q.vy) < 110) { q.vy = 0; q.rest = t; q.r0 = q.r; q.rt = Math.round(q.r / 180) * 180; }
        }
        if (q.rest != null) {
          var k2 = Math.min(1, (t - q.rest) / .45), ease = 1 - Math.pow(1 - k2, 3), wob = (it.k === 'coin' || it.k === 'order') ? Math.sin((t - q.rest) * 26) * 14 * Math.exp(-(t - q.rest) * 4) : 0;
          q.r = q.r0 + (q.rt - q.r0) * ease + wob; q.vr = 0; q.vx *= Math.max(0, 1 - 7 * dt);
        }
      }
      var hgt = 0, so = 0;
      
      it.sh.style.opacity = (so * (t < q.end ? 1 : Math.max(0, 1 - (t - q.end) / .6))).toFixed(3);
      e.style.translate = (q.x / s).toFixed(1) + 'px ' + (q.y / s).toFixed(1) + 'px';
      w.style.rotate = q.ax[0].toFixed(2) + ' ' + q.ax[1].toFixed(2) + ' ' + q.ax[2].toFixed(2) + ' ' + q.r.toFixed(1) + 'deg';
      var sc3 = (1 + q.z * 1.5).toFixed(3); w.style.scale = sc3 + ' ' + sc3 + ' ' + sc3;
      var o = t < q.end ? 1 : Math.max(0, 1 - (t - q.end) / .6); e.style.opacity = o.toFixed(3);
      if (o > 0) alive = true;
    });
    if (alive) simRaf = requestAnimationFrame(step);
  }
  function settle() {
    flipped = false; host.classList.remove('flipped'); if (heroEl) heroEl.classList.remove('tossing'); cancelAnimationFrame(simRaf); simRaf = 0;
    items.forEach(function (it) {
      var e = it.el, sv = e.firstElementChild;
      e.style.transition = 'transform 1.1s cubic-bezier(.3,1.2,.4,1), translate .9s cubic-bezier(.3,1.1,.4,1), opacity .4s ease';
      sv.style.transition = 'transform .3s ease-out, rotate .9s ease, scale .9s ease';
      e.style.translate = ''; e.style.opacity = ''; sv.style.rotate = ''; sv.style.scale = '';
    });
  }
  var flyRaf = 0;
  var lastY = window.scrollY, lastT = performance.now(), sVel = 0;
  function fly() {
    flyRaf = 0;
    var now = performance.now(), y = window.scrollY, dtS = Math.max(8, now - lastT);
    sVel = sVel * .4 + ((y - lastY) / dtS * 1000) * .6; lastY = y; lastT = now;
    var top = host.getBoundingClientRect().top + window.scrollY, vh = window.innerHeight, start = Math.max(0, top - vh * 0.4);
    /* Build-up: the first part of the scroll charges the table, the release comes at the peak */
    var CH = Math.min(220, vh * .26), c = Math.max(0, Math.min(1, (y - start) / CH));
    if (!flipped) {
      charge = c;
      if (c >= 1) { host.style.setProperty('--charge', 0); host.classList.remove('charging'); burst(); launch(); }
      else { host.style.setProperty('--charge', c.toFixed(3)); host.classList.toggle('charging', c > 0); if (c > 0 && !chRaf) chRaf = requestAnimationFrame(hold); if (c === 0) rest(); }
    }
    else if (flipped && window.scrollY <= start + 4) settle();
  }
  var charge = 0, chRaf = 0;
  items.forEach(function (it) { it.cs = { up: 4 + Math.random() * 10, rt: (Math.random() - .5) * 18, ph: Math.random() * 6.28, f: 22 + Math.random() * 18 }; });
  /* While charging, pieces lift, lean and tremble harder and harder: tension before the flip */
  function hold(now) {
    chRaf = 0; if (flipped || charge <= 0) return;
    var t = now / 1000, k = charge, k2 = k * k, k3 = k2 * k;
    items.forEach(function (it) {
      var q = it.cs, sh = k3 * 3.2, jx = Math.sin(t * q.f + q.ph) * sh, jy = Math.cos(t * q.f * 1.3 + q.ph) * sh;
      it.el.style.translate = jx.toFixed(2) + 'px ' + (-q.up * k2 + jy).toFixed(2) + 'px';
      var sv = it.el.firstElementChild; sv.style.transition = 'none';
      sv.style.rotate = '0 0 1 ' + (q.rt * k2 + Math.sin(t * q.f * .7 + q.ph) * k3 * 6).toFixed(2) + 'deg';
      var sq = (1 - .07 * k2).toFixed(3); sv.style.scale = (1 + .05 * k2).toFixed(3) + ' ' + sq + ' 1';
    });
    chRaf = requestAnimationFrame(hold);
  }
  function rest() { items.forEach(function (it) { var sv = it.el.firstElementChild; it.el.style.translate = ''; sv.style.transition = 'rotate .4s ease, scale .4s ease'; sv.style.rotate = ''; sv.style.scale = ''; }); }
  /* The release: a shockwave and a short shake */
  function burst() {
    var r = document.createElement('i'); r.className = 'ht-burst'; host.appendChild(r); setTimeout(function () { r.remove(); }, 900);
    if (heroEl) { heroEl.classList.remove('shake'); void heroEl.offsetWidth; heroEl.classList.add('shake'); setTimeout(function () { heroEl.classList.remove('shake'); }, 400); }
  }
  /* Vortex: scrolling down, the pieces spiral outward from the table and grow toward the viewer;
     scrolling back up, they spiral back in, like a black hole closing. The scroll drives every frame. */
  items.forEach(function (it) {
    it.vx = { dir: Math.random() < .5 ? -1 : 1, turns: 1.1 + Math.random() * .9, grow: .8 + Math.random() * .7, z: .6 + Math.random() * 1.2,
      ax: [Math.random() - .5, Math.random() - .5, Math.random() - .5], spin: (Math.random() < .5 ? -1 : 1) * (240 + Math.random() * 420), lag: Math.random() * .12 };
  });
  var vxOn = false, vxRaf = 0;
  function vortex() {
    vxRaf = 0;
    var r = host.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth;
    var top = r.top + window.scrollY, start = Math.max(0, Math.min(top - vh * 0.4, top - 60)), len = vh * 0.85;
    /* phones: starts when the tap hint is at mid screen and runs over a shorter scroll so it is clearly visible */
    if (window.matchMedia('(pointer: coarse)').matches) { var hb = hint ? hint.getBoundingClientRect().top + window.scrollY : top + r.height + 20; start = Math.max(0, hb - vh * 0.5); len = vh * 0.7; } /* vortex starts once the "Tap to sort" line reaches mid screen, so the pieces can be tapped before it */
    var p = Math.max(0, Math.min(1, (window.scrollY - start) / len));
    var s = scaleNow(), cx = CW / 2, cy = CH / 2, R = Math.max(vw, vh) * 0.85 / s;
    if (p <= 0) {
      if (vxOn) { vxOn = false; host.classList.remove('vortex'); if (heroEl) heroEl.classList.remove('tossing');
        items.forEach(function (it) { var e = it.el, w = e.firstElementChild; e.style.translate = ''; e.style.opacity = ''; w.style.rotate = ''; w.style.scale = ''; w.style.transition = ''; e.style.transition = ''; }); }
      host.style.setProperty('--vp', 0); return;
    }
    if (!vxOn) { vxOn = true; host.classList.add('vortex'); if (heroEl) heroEl.classList.add('tossing');
      items.forEach(function (it) { it.el.style.transition = 'none'; it.el.firstElementChild.style.transition = 'none'; }); }
    host.style.setProperty('--vp', p.toFixed(3));
    items.forEach(function (it) {
      var q = it.vx, b = cur(it), x0 = b.x + 18 - cx, y0 = b.y + 18 - cy;
      var k = Math.max(0, Math.min(1, (p - q.lag) / (1 - q.lag))), e = k * k;
      var r0 = Math.hypot(x0, y0) || 8, a0 = Math.atan2(y0, x0), rad = r0 + e * R * q.grow, ang = a0 + q.dir * q.turns * Math.PI * 2 * Math.pow(k, .8);
      var x = Math.cos(ang) * rad - x0, y = Math.sin(ang) * rad - y0;
      it.el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      var w = it.el.firstElementChild, sc = (1 + e * q.z * 2.4).toFixed(3);
      w.style.rotate = q.ax[0].toFixed(2) + ' ' + q.ax[1].toFixed(2) + ' ' + (q.ax[2] + .8).toFixed(2) + ' ' + (k * q.spin).toFixed(1) + 'deg';
      w.style.scale = sc + ' ' + sc + ' ' + sc;
      it.el.style.opacity = (k < .7 ? 1 : Math.max(0, 1 - (k - .7) / .3)).toFixed(3);
    });
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', function () { if (!vxRaf) vxRaf = requestAnimationFrame(vortex); }, { passive: true });
    window.addEventListener('resize', vortex); vortex();
  }
  /* Phones (iOS Safari/Chrome and Android): pieces drift as the phone tilts, and a shake goes to the next step */
  var touchy = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (touchy && ('DeviceOrientationEvent' in window || 'DeviceMotionEvent' in window)) {
    items.forEach(function (it) { it.el.style.setProperty('--k', (0.5 + Math.random()).toFixed(2)); });
    var raf = 0, gx = 0, gy = 0, base = null;
    var clamp = function (v) { return Math.max(-25, Math.min(25, v)); };
    var onTilt = function (e) {
      if (e.gamma == null || e.beta == null) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      gx = clamp(e.gamma - base.g) / 25 * 8; gy = clamp(e.beta - base.b) / 25 * 8;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; host.style.setProperty('--gx', gx.toFixed(2)); host.style.setProperty('--gy', gy.toFixed(2)); });
    };
    var last = null, lastShake = 0;
    var onMotion = function (e) {
      var now = Date.now(), hit = false, a = e.acceleration, g = e.accelerationIncludingGravity;
      if (a && a.x != null) { hit = Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z) > 13; }
      else if (g && g.x != null) {
        if (last) hit = Math.abs(g.x - last.x) + Math.abs(g.y - last.y) + Math.abs(g.z - last.z) > 14;
        last = { x: g.x, y: g.y, z: g.z };
      }
      if (hit && now - lastShake > 1000) { lastShake = now; next(); }
    };
    var on = false;
    var listenAll = function () {
      if (on) return; on = true;
      window.addEventListener('deviceorientation', onTilt);
      window.addEventListener('devicemotion', onMotion);
    };
    /* iOS 13+ asks for one "Motion & Orientation" permission, and only from a tap.
       Android and older iOS just send the events. */
    var askFn = (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') ? function () { return DeviceMotionEvent.requestPermission(); }
      : (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') ? function () { return DeviceOrientationEvent.requestPermission(); } : null;
    if (!askFn) { listenAll(); }
    else {
      var asked = false;
      var ask = function () {
        if (asked) return; asked = true;
        try { askFn().then(function (r) { if (r === 'granted') listenAll(); else asked = false; }).catch(function () { asked = false; }); } catch (err) { asked = false; }
      };
      host.addEventListener('click', ask);
      hint.addEventListener('click', ask);
    }
  }
  function cur(it) { return mode === 'd' ? it.d : mode === 's' ? it.s : it.m; }
  host.addEventListener('mouseenter', function () { set(cur, true); });
  host.addEventListener('mouseleave', function () { set(cur); });
})();

/* Let's talk: player 4's pieces gather in the seat as you scroll, and leave again on the way up */
(function () {
  var pile = document.querySelector('.seats .pile'); if (!pile) return;
  var T = '#5fd3c0', D = '#110c18';
  function sv(w, h, b, vb) { return '<svg width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 ' + w + ' ' + h) + '">' + b + '</svg>'; }
  var tpack = '<path d="M10 4.8 C10 2.2 14 2.2 14 4.8" fill="none" stroke="#1e8a7b" stroke-width="1.5" stroke-linecap="round"/>'
    + '<path d="M6.2 6 C6.2 5 7 4.5 8 4.5 H16 C17 4.5 17.8 5 17.8 6 L19.4 19.6 C19.5 21 18.6 22 17.2 22 H6.8 C5.4 22 4.5 21 4.6 19.6 Z" fill="#2fb3a0"/>'
    + '<path d="M5.8 7 C5.8 5.4 6.9 4.6 8 4.6 H16 C17.1 4.6 18.2 5.4 18.2 7 V10.8 C18.2 11.8 17.5 12.3 16.5 12.1 C13.5 11.5 10.5 11.5 7.5 12.1 C6.5 12.3 5.8 11.8 5.8 10.8 Z" fill="#8ee6d8"/>'
    + '<rect x="11.2" y="4.6" width="1.6" height="11.2" rx=".8" fill="#1e8a7b"/><path d="M12.4 15.6 L12.9 18" stroke="#1e8a7b" stroke-width="1.3" stroke-linecap="round"/>'
    + '<rect x="10.3" y="10.2" width="3.4" height="1.3" rx=".5" fill="#3a3245"/>';
  var defs = [
    { k: 'order', html: sv(40, 40, '<circle cx="17" cy="17" r="15" fill="' + T + '" stroke="' + D + '" stroke-width=".8" stroke-opacity=".5"/><circle cx="17" cy="17" r="11" fill="none" stroke="' + D + '" stroke-width="1.5" opacity=".5"/><path d="M11 20 L17 13 L23 20" stroke="' + D + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 34 34'), x: -50, y: -2, r: -10 },
    { k: 'loco', html: sv(34, 24, '<rect x="2" y="9" width="24" height="12" rx="2" fill="' + T + '"/><rect x="24" y="3" width="13" height="18" rx="2" fill="' + T + '"/><rect x="27" y="6" width="7" height="5" rx="1" fill="' + D + '"/><rect x="7" y="2" width="5" height="8" fill="' + T + '"/><circle cx="9" cy="24" r="4" fill="' + D + '" stroke="' + T + '" stroke-width="2"/><circle cx="20" cy="24" r="4" fill="' + D + '" stroke="' + T + '" stroke-width="2"/><circle cx="31" cy="24" r="4" fill="' + D + '" stroke="' + T + '" stroke-width="2"/>', '0 0 42 30'), x: -32, y: 0, r: -4 },
    { k: 'dino', html: sv(36, 25, '<path d="M1 19 C6 18 9 15 14 14 C20 12 26 13 29 15 L32 6 C33 3 37 2 40 3 C43 4 44 7 41 8 L37 8 L35 17 C37 20 36 23 33 24 L33 31 L29 31 L28 25 L19 25 L18 31 L14 31 L14 24 C10 23 6 21 1 19 Z" fill="' + T + '"/>', '0 0 46 32'), x: 2, y: 0, r: 3 },
    { k: 'card', html: sv(22, 30, '<rect x="1" y="1" width="30" height="42" rx="4" fill="' + T + '"/><rect x="4" y="4" width="24" height="36" rx="3" fill="#fbf8f2"/><g transform="translate(4,9)">' + tpack + '</g>', '0 0 32 44'), x: 20, y: -6, r: 12 },
    { k: 'meeple', html: sv(40, 40, '<path d="M18 2a6 6 0 0 1 6 6a6 6 0 0 1-1.5 4L33 15a3 3 0 0 1-1 5.5L24 20l4 13a2 2 0 0 1-2 2h-5l-3-8-3 8h-5a2 2 0 0 1-2-2l4-13-8 .5a3 3 0 0 1-1-5.5L13.5 12A6 6 0 0 1 12 8a6 6 0 0 1 6-6z" fill="' + T + '"/>', '0 0 36 36'), x: -18, y: -22, r: 0 }
  ];
  var totop = document.createElement('button');
  totop.className = 'totop'; totop.setAttribute('aria-label', 'Back to top');
  totop.innerHTML = '<svg width="40" height="40" viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="' + T + '" stroke="' + D + '" stroke-width=".8" stroke-opacity=".5"/><circle cx="17" cy="17" r="11" fill="none" stroke="' + D + '" stroke-width="1.5" opacity=".5"/><path d="M11 20 L17 13 L23 20" stroke="' + D + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(totop);
  totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  var hero = document.querySelector('.hero');
  function btnStart(d) {
    var b = totop.getBoundingClientRect(), pr = pile.getBoundingClientRect();
    return { x: b.left - (pr.left + pr.width / 2), y: b.top - (pr.bottom - d.h0) };
  }
  function syncBtn() { totop.classList.toggle('show', window.scrollY > (hero ? hero.offsetHeight * 0.8 : 600)); }
  window.addEventListener('scroll', syncBtn, { passive: true }); syncBtn();
  var n = defs.length;
  defs.forEach(function (d, i) {
    var el = document.createElement('span'); el.className = 'yp yp-' + d.k; el.innerHTML = d.html; pile.appendChild(el); d.el = el;
    d.w0 = el.offsetWidth || 30; d.h0 = el.offsetHeight || 30;
    d.ang = (-165 + i * 38 + Math.random() * 16) * Math.PI / 180; d.rad = 110 + Math.random() * 60; d.spin = Math.random() * 120 - 60;
    if (i === n - 1) { d.a = 0.8; d.b = 1; } else { d.a = i * 0.17; d.b = d.a + 0.32; }
    d.w = { x: 0, y: 0, r: 0 };
  });
  var meeple = defs[n - 1];
  function back(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function render(p) {
    defs.forEach(function (d) {
      var t = Math.max(0, Math.min(1, (p - d.a) / (d.b - d.a))), x, y, r, sc, op;
      if (d === meeple) {
        var e = back(t);
        x = -20 + d.w.x; y = 14 + (-3 - 14) * e + d.w.y; r = d.w.r; sc = 0.3 + 0.7 * e; op = Math.min(1, t * 2.5);
      } else if (d.k === 'order') {
        var k = Math.pow(t, 2.6), st = btnStart(d);
        x = st.x + (-d.w0 / 2 - st.x) * k; y = st.y + (-d.h0 / 2 + 4 - st.y) * k;
        r = k * 300; sc = 1; op = t <= 0 ? 0 : 1 - Math.max(0, (k - 0.75) / 0.25);
        totop.classList.toggle('gone', t > 0);
      } else {
        var k = Math.pow(t, 2.6);
        var ang = d.ang + k * 2.2, rad = d.rad * (1 - k);
        x = Math.cos(ang) * rad - d.w0 / 2; y = Math.sin(ang) * rad * 0.7 - d.h0 / 2 + 4;
        r = d.spin * (1 - k) + k * 240; sc = 1; op = t <= 0 ? 0 : Math.min(1, t * 6) * (1 - Math.max(0, (k - 0.75) / 0.25));
      }
      d.el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + sc + ')';
      d.el.style.opacity = op;
    });
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { render(1); totop.classList.remove('gone'); return; }
  /* The pieces follow the scroll with a soft delay: the target comes from the scroll, the pieces ease towards it */
  var cur = 0, target = 0, loop = 0;
  function measure() {
    var vh = window.innerHeight, y = window.scrollY, top = pile.getBoundingClientRect().top + y;
    var start = top - vh * 0.95, end = (document.scrollingElement || document.documentElement).scrollHeight - vh - 12;
    target = end <= start ? 1 : Math.max(0, Math.min(1, (y - start) / (end - start)));
    if (!loop) loop = requestAnimationFrame(tick);
  }
  function tick() {
    var diff = target - cur;
    cur = Math.abs(diff) < 0.0008 ? target : cur + diff * 0.07;
    render(cur);
    loop = cur === target ? 0 : requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure); measure();
  meeple.el.addEventListener('mouseenter', function () { if (cur < 1) return; meeple.w = { x: Math.random() * 12 - 6, y: -6 - Math.random() * 6, r: Math.random() * 24 - 12 }; render(cur); });
  meeple.el.addEventListener('mouseleave', function () { meeple.w = { x: 0, y: 0, r: 0 }; render(cur); });
})();

/* Trophy tokens on cards: small springy wiggle when hovered, like the table pieces */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.score-coin').forEach(function (c) {
    c.addEventListener('mouseenter', function () {
      var x = Math.random() * 12 - 6, y = -4 - Math.random() * 6, r = -8 + (Math.random() * 30 - 15);
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)';
    });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });
})();

/* Jump chips: smooth jump on click, the active chip follows the scroll */
(function () {
  var bar = document.querySelector('.jump'); if (!bar) return;
  var chips = [].slice.call(bar.querySelectorAll('.jchip'));
  var secs = chips.map(function (c) { return document.getElementById(c.dataset.t); });
  var lock = 0;
  function setOn(i) {
    chips.forEach(function (c, j) { c.classList.toggle('on', j === i); });
    var c = chips[i], w = bar.querySelector('.wrap');
    if (c && w.scrollWidth > w.clientWidth) w.scrollTo({ left: c.offsetLeft - 16, behavior: 'smooth' });
  }
  chips.forEach(function (c, i) {
    c.addEventListener('click', function (e) {
      e.preventDefault(); setOn(i); lock = Date.now() + 900;
      secs[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  var raf = 0, cur = 0;
  var contact = document.getElementById('contact');
  function spy() {
    raf = 0;
    if (contact) bar.classList.toggle('away', contact.getBoundingClientRect().top < window.innerHeight * 0.75);
    if (Date.now() < lock) return;
    var line = 140, i = 0;
    secs.forEach(function (s, j) { if (s && s.getBoundingClientRect().top <= line) i = j; });
    if (i !== cur) { cur = i; setOn(i); }
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(spy); }, { passive: true });
})();

/* Copy email button: same size as LinkedIn, label slides to "Copied" */
(function () {
  var ICO_COPY = '<svg class="btn-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  var ICO_OK = '<svg class="btn-ico cm-check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var btns = [].slice.call(document.querySelectorAll('.copy-mail'));
  btns.forEach(function (b) {
    var label = (b.querySelector('.cm-txt') || b).textContent.trim();
    b.innerHTML = '<span class="cm-stack"><span class="cm-a">' + label + ICO_COPY + '</span><span class="cm-b" aria-hidden="true">Copied' + ICO_OK + '</span></span>';
    var timer;
    b.addEventListener('click', function () {
      var m = b.dataset.mail;
      var done = function () {
        clearTimeout(timer); b.classList.add('done');
        timer = setTimeout(function () { b.classList.remove('done'); b.blur(); }, 1700);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(m).then(done, function () { location.href = 'mailto:' + m; });
      else { var ta = document.createElement('textarea'); ta.value = m; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { location.href = 'mailto:' + m; } ta.remove(); }
    });
  });
  function size() {
    btns.forEach(function (b) {
      var twin = b.parentElement && b.parentElement.querySelector('a.button');
      b.style.width = '';
      if (twin && twin.offsetWidth) b.style.width = twin.offsetWidth + 'px';
    });
  }
  size();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  window.addEventListener('resize', size);
})();

/* Inside a modal: hide the site chrome, send home links to the top window */
(function () {
  if (window.self === window.top) return;
  document.documentElement.classList.add('in-modal');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    if (/^index\.html|^resume\.html|^https?:|^mailto:|^tel:/.test(h)) a.target = '_top';
  }, true);
})();

/* Case studies open in a full screen sheet on the home page, close with X, Esc or Back */
(function () {
  if (window.self !== window.top) return;
  var links = document.querySelectorAll('#work a.card, #earlier a.card, .games a.more, .hero a.now');
  if (!links.length) return;
  var wrap = null, baseLen = 0;
  var SMALL = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches;
  var ORDER = ['vigil.html', 'eshop.html', 'sastrify-spend.html', 'foodcircle.html', 'design-review.html', 'my-memorial.html', 'min-gava.html'];
  function open(href, push) {
    if (wrap) return;
    wrap = document.createElement('div'); wrap.className = 'cmodal'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
    var ARW = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    wrap.innerHTML = '<div class="cm-sheet"><div class="cm-nav"><button class="cm-btn cm-prev" aria-label="Previous case study">' + ARW('M19 12H5M11 6l-6 6 6 6') + '</button><button class="cm-btn cm-next" aria-label="Next case study">' + ARW('M5 12h14M13 6l6 6-6 6') + '</button></div><button class="cm-btn cm-close" aria-label="Close case study">' + ARW('M6 6l12 12M18 6 6 18') + '</button><div class="cm-bar" aria-hidden="true"><div class="cm-thumb"></div></div><iframe title="Case study" src="' + href + '"></iframe></div>';
    document.body.appendChild(wrap); document.documentElement.classList.add('cm-lock');
    requestAnimationFrame(function () { wrap.classList.add('open'); });
    wrap.querySelector('.cm-close').addEventListener('click', shut);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) shut(); });
    wrap.tabIndex = -1; wrap.focus({ preventScroll: true });
    var frame = wrap.querySelector('iframe');
    function go(step) {
      var cur = (frame.contentWindow && frame.contentWindow.location.pathname.split('/').pop()) || href;
      var i = ORDER.indexOf(cur); if (i < 0) i = ORDER.indexOf(href);
      var nxt = ORDER[(i + step + ORDER.length) % ORDER.length];
      frame.classList.add('swap');
      setTimeout(function () { try { frame.contentWindow.location.replace(nxt); } catch (e) { frame.src = nxt; } }, 180);
    }
    var bar = wrap.querySelector('.cm-bar'), thumb = wrap.querySelector('.cm-thumb');
    function sync() {
      try {
        var w = frame.contentWindow, d = w.document.documentElement;
        var sh = d.scrollHeight, vh = w.innerHeight, track = bar.clientHeight;
        if (sh <= vh + 2) { bar.classList.add('none'); return; } bar.classList.remove('none');
        var th = Math.max(40, track * vh / sh);
        thumb.style.height = th + 'px';
        thumb.style.transform = 'translateY(' + ((track - th) * w.scrollY / (sh - vh)) + 'px)';
      } catch (e) { bar.classList.add('none'); }
    }
    thumb.addEventListener('pointerdown', function (e) {
      e.preventDefault(); thumb.setPointerCapture(e.pointerId); thumb.classList.add('drag');
      var w = frame.contentWindow, d = w.document.documentElement, y0 = e.clientY, s0 = w.scrollY;
      var ratio = (d.scrollHeight - w.innerHeight) / (bar.clientHeight - thumb.offsetHeight);
      function mv(ev) { var st = d.style.scrollBehavior; d.style.scrollBehavior = 'auto'; w.scrollTo(0, s0 + (ev.clientY - y0) * ratio); d.style.scrollBehavior = st; }
      function up() { thumb.classList.remove('drag'); thumb.removeEventListener('pointermove', mv); thumb.removeEventListener('pointerup', up); }
      thumb.addEventListener('pointermove', mv); thumb.addEventListener('pointerup', up);
    });
    bar.addEventListener('pointerdown', function (e) {
      if (e.target !== bar) return;
      var w = frame.contentWindow, r = bar.getBoundingClientRect();
      w.scrollTo({ top: (e.clientY - r.top) / r.height * (w.document.documentElement.scrollHeight - w.innerHeight), behavior: 'smooth' });
    });
    window.addEventListener('resize', sync);
    frame.addEventListener('load', function () {
      try { frame.contentWindow.addEventListener('scroll', sync, { passive: true }); frame.contentWindow.addEventListener('resize', sync); } catch (e) {}
      /* Links inside the case study replace the page in the sheet instead of stacking history entries */
      try {
        frame.contentDocument.addEventListener('click', function (ev) {
          var a = ev.target.closest && ev.target.closest('a[href]'); if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
          var h = a.getAttribute('href'); if (a.target === '_top' || a.target === '_blank') return;
          if (h.charAt(0) === '#') { var el = h.length > 1 && frame.contentDocument.getElementById(h.slice(1)); if (el) { ev.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } return; }
          var f = h.split('#')[0].split('/').pop(); if (ORDER.indexOf(f) > -1) { ev.preventDefault(); frame.classList.add('swap'); setTimeout(function () { frame.contentWindow.location.replace(f); }, 180); }
        });
      } catch (e) {}
      sync(); setTimeout(sync, 600); setTimeout(sync, 2000);
      frame.classList.remove('swap');
      try { var f = frame.contentWindow.location.pathname.split('/').pop(); if (ORDER.indexOf(f) > -1) { history.replaceState({ cm: f }, '', '#case-' + f.replace('.html', '')); } } catch (e) {}
    });
    wrap.querySelector('.cm-prev').addEventListener('click', function () { go(-1); });
    wrap.querySelector('.cm-next').addEventListener('click', function () { go(1); });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) wrap.querySelectorAll('.cm-btn').forEach(function (b) {
      b.addEventListener('mouseenter', function () {
        var x = Math.random() * 6 - 3, y = -3 - Math.random() * 3, r = Math.random() * 16 - 8;
        b.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    if (push) history.pushState({ cm: href }, '', '#case-' + href.replace('.html', ''));
    baseLen = history.length;
  }
  /* X, Esc and the backdrop always go straight back to the home page, however many case studies were opened */
  function shut() { if (!wrap) return; if (history.state && history.state.cm) { var extra = Math.max(0, history.length - baseLen); history.go(-(1 + extra)); setTimeout(function () { if (wrap) close(); }, 400); } else close(); }
  function close() {
    if (!wrap) return; var w = wrap; wrap = null;
    w.classList.remove('open'); document.documentElement.classList.remove('cm-lock');
    setTimeout(function () { w.remove(); }, 350);
  }
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault(); open(a.getAttribute('href'), true);
    });
  });
  document.addEventListener('keydown', function (e) { if (wrap && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest('input,textarea')) { wrap.querySelector(e.key === 'ArrowLeft' ? '.cm-prev' : '.cm-next').click(); } if (e.key === 'Escape' && wrap) shut(); });
  window.addEventListener('popstate', function (e) { if (wrap && !(e.state && e.state.cm)) close(); else if (!wrap && e.state && e.state.cm) open(e.state.cm, false); });
  var m = location.hash.match(/^#case-([\w-]+)$/);
  if (m) { history.replaceState({ cm: m[1] + '.html' }, '', location.hash); open(m[1] + '.html', false); }
})();

/* Long screenshots: scroll down on their own when in view (or on hover / tap), wait 2s at the bottom, roll back up, repeat */
(function () {
  document.querySelectorAll('.shot.scroll').forEach(function (f) {
    var img = f.querySelector('img:not(.sticky-bar)'); if (!img) return;
    var t = null;
    var SPEED = 220; /* px per second, the same for every screenshot */
    function dist() {
      var fw = f.clientWidth, fh = f.clientHeight, nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
      return Math.max(0, nh * Math.max(fw / nw, fh / nh) - fh);
    }
    f._dist = dist;
    /* screenshots side by side start together and take the same time, so they stay in step */
    function start(fromGroup) {
      if (f.classList.contains('play')) return; clearTimeout(t);
      var grp = f.closest('.shots');
      var mates = grp ? [].slice.call(grp.querySelectorAll('.shot.scroll')) : [f];
      var d = 0; mates.forEach(function (x) { d = Math.max(d, x._dist ? x._dist() : 0); });
      img.style.transition = 'object-position ' + Math.max(0.6, d / SPEED).toFixed(2) + 's ease-in-out';
      f.classList.add('play');
      if (fromGroup !== true) mates.forEach(function (x) { if (x !== f && x._start) x._start(true); });
    }
    f._start = start;
    function stop() { clearTimeout(t); img.style.transition = 'object-position .6s cubic-bezier(.2,.8,.2,1)'; f.classList.remove('play'); }
    var TOUCH = !window.matchMedia('(hover: hover)').matches;
    var vis = false, auto = null, RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function queue(ms) { clearTimeout(auto); if (vis && !RED) auto = setTimeout(function () { if (vis) start(); }, ms); }
    if (window.matchMedia('(hover: hover)').matches) f.addEventListener('mouseenter', start);
    else f.addEventListener('click', start);
    img.addEventListener('transitionend', function (e) {
      if (e.propertyName !== 'object-position') return;
      if (f.classList.contains('play')) t = setTimeout(stop, 1600); else if (!TOUCH) queue(1200);
    });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) queue(120); else { clearTimeout(auto); stop(); } }, { threshold: 0.25 }).observe(f);
  });
})();

/* Case study cards: a soft light follows the pointer over the visual */
(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.card').forEach(function (c) {
    var v = c.querySelector('.card-visual'); if (!v) return;
    c.addEventListener('mousemove', function (e) { var r = v.getBoundingClientRect(); v.style.setProperty('--mx', (e.clientX - r.left) + 'px'); v.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();

/* Quotes: a 3D meeple made of stacked layers */
(function () {
  document.querySelectorAll('.quote').forEach(function (q) {
    if (q.querySelector('.q-meeple')) return;
    var s = '<span class="q-meeple" aria-hidden="true"><span class="m3">';
    for (var i = 9; i >= 1; i--) s += '<i style="transform:translateZ(-' + (i * 1.3).toFixed(1) + 'px)"></i>';
    q.insertAdjacentHTML('afterbegin', s + '<i class="f"></i></span></span>');
    if (q.parentElement) q.parentElement.classList.add('q-wrap');
  });
})();

/* Audience cards: build the 3D pieces */
(function () {
  document.querySelectorAll('.duo-icon.piece').forEach(function (p) {
    var s = '<span class="m3">'; for (var i = 8; i >= 1; i--) s += '<i style="transform:translateZ(-' + (i * 1.2).toFixed(1) + 'px)"></i>';
    p.innerHTML = s + '<i class="f"></i></span>';
  });
})();

/* Stat cards: tilt toward the pointer, light follows it */
(function () {
  if (!window.matchMedia('(hover: hover)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.stat, .quote, .tldr > div, .duo-item, .insight, .lesson, .flow.path li, .next-turn, .persona div, .hmw div, .pains li, .chat, .ai-item, .skills li').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg');
    });
    c.addEventListener('mouseleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
})();

/* Foodcircle money flow: the steps light up one after another while in view */
(function () {
  var j = document.querySelector('.journey'); if (!j || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var li = j.querySelectorAll('li'), i = -1, t = null;
  function tick() { li.forEach(function (x) { x.classList.remove('lit'); }); i = (i + 1) % (li.length + 2); if (i < li.length) li[i].classList.add('lit'); }
  var TOUCHJ = window.matchMedia('(hover: none)').matches;
  new IntersectionObserver(function (e) { clearInterval(t); if (e[0].isIntersecting) { i = -1; tick(); t = setInterval(function () { tick(); if (TOUCHJ && i === li.length) clearInterval(t); }, 1300); } else { li.forEach(function (x) { x.classList.remove('lit'); }); i = -1; } }, { threshold: .35 }).observe(j);
})();

/* Touch screens: a card plays its hover only when tapped, then turns off by itself */
(function () {
  if (!window.matchMedia('(hover: none)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('.card, .stat, .quote, .tldr > div, .duo-item, .insight, .lesson, .flow.path li, .next-turn, .persona div, .hmw div, .pains li, .chat, .ai-item, .skills li, .kw-q');
  function pulse(el, wait) { clearTimeout(el._hv); el._hv = setTimeout(function () { el.classList.add('hov'); el._hv = setTimeout(function () { el.classList.remove('hov'); }, 900); }, wait || 0); }
  els.forEach(function (el) { el.addEventListener('click', function () { pulse(el, 0); }); });
})();

/* Game shelf bubbles: random pop per opening, whole bubble opens the case study, violet light follows the pointer */
(function () {
  var EASE = ['cubic-bezier(.3,1.5,.5,1)', 'cubic-bezier(.2,1.25,.4,1)', 'cubic-bezier(.34,1.7,.6,1)', 'cubic-bezier(.25,1.1,.35,1)'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  document.querySelectorAll('#games .gspot').forEach(function (s) {
    var b = s.querySelector('.gbubble'); if (!b) return;
    b.insertAdjacentHTML('afterbegin', '<i class="gb-glow" aria-hidden="true"></i><i class="gb-edge" aria-hidden="true"></i>');
    function shuffle() { var sm = matchMedia('(max-width: 640px)').matches ? .4 : 1;
      b.style.setProperty('--br0', (rnd(-9, 9) * sm).toFixed(1) + 'deg'); b.style.setProperty('--br', (rnd(-2.6, 2.6) * sm).toFixed(1) + 'deg');
      b.style.setProperty('--bd', rnd(0, .08).toFixed(2) + 's'); b.style.setProperty('--be', EASE[Math.floor(Math.random() * EASE.length)]); }
    shuffle();
    s.addEventListener('mouseleave', function () { setTimeout(shuffle, 260); });
    s.addEventListener('focusout', function () { setTimeout(shuffle, 260); });
    var mo = new MutationObserver(function () { if (!s.classList.contains('open')) setTimeout(shuffle, 260); }); mo.observe(s, { attributes: true, attributeFilter: ['class'] });
    var link = b.querySelector('a.more');
    if (link) b.addEventListener('click', function (e) { if (e.target.closest('a')) return; e.stopPropagation(); link.click(); });
    b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
})();

/* Kind words: build a layered 3D meeple on each note */
(function () {
  document.querySelectorAll('.kw-q').forEach(function (q) {
    if (q.querySelector('.kw-m')) return;
    var s = '<span class="kw-m" aria-hidden="true"><span class="m3">'; for (var i = 9; i >= 1; i--) s += '<i style="transform:translateZ(-' + (i * 1.1).toFixed(1) + 'px)"></i>';
    q.insertAdjacentHTML('afterbegin', s + '<i class="f"></i></span></span>');
  });
})();

/* Homepage boards: first the carousel slides to its end, then the page scrolls down, then back up, and again */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = !window.matchMedia('(hover: hover)').matches;
  document.querySelectorAll('.shot.hscroll').forEach(function (f) {
    var g = (f.dataset.g || '').split(' ').map(Number); if (g.length < 7) return;
    var pg = f.querySelector('.hs-pg'), win = f.querySelector('.hs-win'), strip = f.querySelector('.hs-strip');
    var s = 1, dx = 0, dy = 0, raf = 0, t0 = 0, vis = false, ph = [];
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function layout() {
      var fw = f.clientWidth, fh = f.clientHeight; if (!fw) return; s = fw / g[0];
      pg.style.height = (g[1] * s) + 'px';
      win.style.left = (g[2] * s) + 'px'; win.style.top = (g[3] * s) + 'px'; win.style.width = (g[4] * s) + 'px'; win.style.height = (g[5] * s) + 'px';
      strip.style.width = (g[6] * s) + 'px';
      f.querySelectorAll('.hs-arr').forEach(function (a) { var p = a.dataset.at.split(' ').map(Number); a.style.left = (p[0] * s) + 'px'; a.style.top = (p[1] * s) + 'px'; a.style.width = a.style.height = (56 * s) + 'px'; });
      dx = (g[6] - g[4]) * s; dy = Math.max(0, g[1] * s - fh);
      /* phase lengths in ms: wait, cards, wait, down, wait at bottom, up */
      ph = [900, Math.max(2200, dx / 180 * 1000), 700, Math.max(1500, dy / 220 * 1000), 1600, 1400];
    }
    var aL = f.querySelector('.hs-arr:not(.hs-r)'), aR = f.querySelector('.hs-arr.hs-r');
    function set(x, y) { strip.style.transform = 'translateX(' + (-x).toFixed(1) + 'px)'; if (aL) aL.classList.toggle('on', x > 1); if (aR) aR.classList.toggle('end', x >= dx - 1); pg.style.transform = 'translateY(' + (-y).toFixed(1) + 'px)'; }
    function frame(now) {
      var e = now - t0, x = 0, y = 0, a = ph[0], b = a + ph[1], c = b + ph[2], d = c + ph[3], h = d + ph[4], u = h + ph[5];
      if (e < a) { x = 0; y = 0; }
      else if (e < b) { x = dx * ease((e - a) / ph[1]); }
      else if (e < c) { x = dx; }
      else if (e < d) { var k = ease((e - c) / ph[3]); y = dy * k; x = y > (g[3] + g[5]) * s + 4 ? 0 : dx; }
      else if (e < h) { y = dy; }
      else if (e < u) { y = dy * (1 - ease((e - h) / ph[5])); }
      else { set(0, 0); if (!vis) { raf = 0; f.classList.remove('play'); return; } t0 = now; }
      set(x, y); raf = requestAnimationFrame(frame);
    }
    function start() { if (raf || RED) return; layout(); f.classList.add('play'); t0 = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { cancelAnimationFrame(raf); raf = 0; f.classList.remove('play'); set(0, 0); }
    layout(); window.addEventListener('resize', layout);
    if (strip.complete) layout(); else strip.addEventListener('load', layout);
    if (TOUCH) f.addEventListener('click', start);
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) start(); else stop(); }, { threshold: 0.25 }).observe(f);
    /* tabs switch panes: lay out again when shown */
    new MutationObserver(function () { layout(); }).observe(f.closest('.vpane') || f, { attributes: true, attributeFilter: ['hidden'] });
  });
})();

/* shared form-fill overlay for the condolence boards: placeholder patches, typed text, clear icons (coordinates are in image pixels) */
var CF_WORDS = 'May the love you shared continue to shine through the stories, the laughter, and the moments you hold close.', CF_NAME = 'Yannic Reetz', CF_MAIL = 'yannic.reetz@dmx.de';
function mkFill(host, F, later) {
  var root = document.createElement('div'); root.className = 'cx-root'; host.appendChild(root); var E = {};
  F.forEach(function (d) {
    var w = document.createElement('div'); w.className = 'cx-f ' + (d.cls || '');
    w.style.cssText = 'left:calc(var(--k)*' + d.x + ');top:calc(var(--k)*' + d.y + ');width:calc(var(--k)*' + d.w + ');height:calc(var(--k)*' + d.h + ')';
    var t = document.createElement('span'); t.className = 'cx-t'; t.style.cssText = 'left:calc(var(--k)*' + d.tx + ');top:calc(var(--k)*' + d.ty + ');width:calc(var(--k)*' + d.tw + ');line-height:calc(var(--k)*50)';
    var x = document.createElement('i'); x.className = 'cx-x'; if (d.xx) x.style.cssText = 'left:calc(var(--k)*' + d.xx + ');top:calc(var(--k)*' + d.xy + ')'; else x.style.display = 'none';
    root.appendChild(w); root.appendChild(t); root.appendChild(x); E[d.k] = { w: w, t: t, x: x, s: d.s, ph: d.ph };
  });
  function typeIn(o, ms, lead) { o.w.classList.add('on'); o.t.style.color = ''; o.t.textContent = ''; o.t.classList.add('typing'); for (var k = 1; k <= o.s.length; k++) (function (k) { later(function () { o.t.textContent = o.s.slice(0, k); if (k === o.s.length) later(function () { o.t.classList.remove('typing'); o.x.classList.add('on'); }, 400); }, lead + k * ms); })(k); }
  return {
    type: function (k, ms, lead) { typeIn(E[k], ms, lead || 0); },
    blank: function () { Object.keys(E).forEach(function (k) { var o = E[k]; o.w.classList.add('on'); o.t.style.color = '#8c877b'; o.t.textContent = o.ph || ''; o.t.classList.remove('typing'); o.x.classList.remove('on'); }); },
    some: function (ks) { ks.forEach(function (k) { var o = E[k]; o.w.classList.add('on'); o.t.style.color = ''; o.t.textContent = o.s; o.t.classList.remove('typing'); o.x.classList.add('on'); }); },
    all: function () { Object.keys(E).forEach(function (k) { var o = E[k]; o.w.classList.add('on'); o.t.style.color = ''; o.t.textContent = o.s; o.t.classList.remove('typing'); o.x.classList.add('on'); }); },
    clear: function () { Object.keys(E).forEach(function (k) { var o = E[k]; o.w.classList.remove('on'); o.t.textContent = ''; o.t.classList.remove('typing'); o.x.classList.remove('on'); }); }
  };
}

/* My Memorial condolence flow: memorial scrolls (name collapses, actions stay at the bottom), form, photo picker over it, review, posted with the photos sliding */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TCH = window.matchMedia('(hover: none)').matches;
  document.querySelectorAll('.shot.cflow').forEach(function (f) {
    var q = function (c) { return f.querySelector(c); }, p1 = q('.cf-p1'), top = q('.cf-top'), p2 = q('.cf-p2'), p4 = q('.cf-p4'), p5 = q('.cf-p5'), trig = q('.cf-trig'), strip = q('.cf-strip'), dots = f.querySelectorAll('.cf-dots i');
    var bt = f.parentNode.querySelectorAll('.flow-steps button'), step = 0, timers = [], vis = false, cycles = 0, raf = 0, hold = -1;
    var H = 871, P1 = 1810, P4 = 1007;
    var PS = f.querySelectorAll('.ps-s'), PC = q('.ps-cnt');
    var FX = mkFill(p2, [
      { k: 'w', x: 44, y: 438, w: 812, h: 160, tx: 72, ty: 466, tw: 758, s: CF_WORDS }
    ], later);
    var FB = mkFill(p4, [
      { k: 'n', x: 64, y: 1656, w: 772, h: 60, tx: 72, ty: 1661, tw: 700, s: CF_NAME, ph: 'First and last name', xx: 805, xy: 1675 },
      { k: 'm', x: 64, y: 1848, w: 772, h: 60, tx: 72, ty: 1853, tw: 700, s: CF_MAIL, ph: 'Email address', xx: 805, xy: 1867 }
    ], later);
    function u() { return f.clientWidth / 402; }
    function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function scroll(el, from, to, ms, onStep, done) { var t0 = performance.now(); (function fr(now) { var k = Math.min(1, (now - t0) / ms), y = from + (to - from) * ease(k); el._y = y; el.style.transform = 'translateY(' + (-y * u()).toFixed(1) + 'px)'; if (onStep) onStep(y); if (k < 1) raf = requestAnimationFrame(fr); else if (done) done(); })(t0); }
    function show(el, on) { el.style.opacity = on ? 1 : 0; }
    function slide(i) { strip.style.transform = 'translateX(' + (-25 * i) + '%)'; dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); }
    function setU() { f.style.setProperty('--u', u() + 'px'); }
    window.addEventListener('resize', setU);
    var started = false;
    function cb0(y) { show(top, y > 330 ? 1 : 0); show(trig, 1); }
    function reset() { clear(); setU(); f.classList.remove('s2'); [p2, p4, p5, top].forEach(function (e) { show(e, 0); }); show(p1, 1); show(trig, 1); p1.style.transform = ''; p1._y = 0; p4.style.transform = ''; p4._y = 0; p5.classList.add('nt'); p5.classList.remove('tg', 'up'); slide(0); void p5.offsetWidth; p5.classList.remove('nt'); }
    function go(n, auto) {
      var loop = n === step && started; started = true;
      step = n; bt.forEach(function (b, k) { b.classList.toggle('on', k === n); });
      var d = 0;
      FX.clear(); FB.clear(); f.classList.remove('tapping'); f.classList.remove('tapc'); PS.forEach(function (s) { s.classList.remove('on'); }); f.classList.remove('psfin'); PC.textContent = '0 of 4 selected';
      if (!loop) reset();
      else {
        /* replaying the same step: rewind quickly instead of jumping back */
        clear(); setU();
        if (n === 0 && p1._y > 1) { d = 700; scroll(p1, p1._y, 0, 600, cb0); }
        else if (n === 2) { f.classList.remove('s2'); d = 450; }
        else if (n === 3 && p4._y > 1) { d = 700; scroll(p4, p4._y, 0, 600); }
        else if (n === 4) { d = 800; p5.classList.remove('tg', 'up'); slide(0); }
      }
      var next = function (ms) { if (auto && !RED) later(function () { if (hold === n) { go(n, true); return; } var m = (n + 1) % 5; go(m, true); }, ms + d); };
      if (n === 0) {
        if (RED) { next(0); return; }
        later(function () { scroll(p1, 0, 1306, 4800, cb0); }, 700 + d);
        later(function () { scroll(p1, 1306, 0, 750, cb0); }, 5900 + d);
        next(6900);
      } else if (n === 1 || n === 2) {
        if (n === 1 && !RED) {
          p1.style.transform = ''; p1._y = 0; cb0(0); show(p1, 1); show(trig, 1); show(p2, 0); show(p4, 0); p4.style.transform = ''; p4._y = 0;
          later(function () { f.classList.add('tapc'); }, 150 + d); later(function () { f.classList.remove('tapc'); }, 700 + d);
          later(function () { show(p1, 0); show(trig, 0); show(p2, 1); }, 800 + d); d += 800;
        } else { show(p1, 0); show(trig, 0); show(p2, 1); show(p4, 0); p4.style.transform = ''; p4._y = 0; }
        if (n === 1) {
          if (RED) FX.all(); else later(function () { FX.type('w', 24, 0); }, 700 + d);
          next(4400);
        } else {
          FX.some(['w']);
          if (RED) { f.classList.add('s2'); next(0); return; }
          later(function () { f.classList.add('tapping'); }, 450 + d); later(function () { f.classList.remove('tapping'); }, 1500 + d);
          later(function () { f.classList.add('s2'); }, 950 + d);
          PS.forEach(function (s, i) { later(function () { s.classList.add('on'); PC.textContent = (i + 1) + ' of 4 selected'; }, 1900 + i * 520 + d); });
          later(function () { p4.style.transition = 'none'; show(p4, 1); FB.blank(); scroll(p4, 0, P4 - H, 1); void p4.offsetWidth; p4.style.transition = ''; show(p2, 0); }, 4400 + d);
          later(function () { f.classList.remove('s2'); }, 4500 + d);
          later(function () { FB.type('n', 70, 0); }, 5600 + d); later(function () { FB.type('m', 45, 0); }, 6700 + d);
          next(8400);
        }
      } else if (n === 3) {
        show(p1, 0); show(p2, 0); show(trig, 0); show(p4, 1);
        if (!RED) later(function () { scroll(p4, p4._y || 0, P4 - H, 1400); }, 1100 + d);
        next(3800);
      } else {
        show(p1, 0); show(p5, 1); show(trig, 1);
        if (RED) { p5.classList.add('tg', 'up'); next(0); return; }
        later(function () { p5.classList.add('tg'); }, 1300 + d); later(function () { p5.classList.add('up'); }, 1700 + d);
        [1, 2, 3].forEach(function (i) { later(function () { slide(i); }, 1200 + i * 1300 + d); });
        next(6600);
      }
    }
    bt.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); go(k, true); }); b.addEventListener('mouseenter', function () { if (TCH) return; hold = k; if (k !== step) go(k, true); }); b.addEventListener('mouseleave', function () { hold = -1; }); });
    f.addEventListener('click', function () { cycles = 0; go((step + 1) % 5, true); });
    new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) { cycles = 0; go(step, true); } else if (!vis) { clear(); } }, { threshold: .4 }).observe(f);
    new MutationObserver(function () { if (vis) go(step, true); }).observe(f.closest('.vpane') || f, { attributes: true, attributeFilter: ['hidden'] });
    reset();
  });
})();

/* My Memorial desktop condolence flow: page scrolls (actions stay on the right), modal opens, fills with photos, posted with photos sliding */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TCH = window.matchMedia('(hover: none)').matches;
  document.querySelectorAll('.shot.dflow').forEach(function (f) {
    var q = function (c) { return f.querySelector(c); }, p1 = q('.df-p1'), p4 = q('.df-p4'), L1 = p1.querySelector('.df-left'), L4 = p4.querySelector('.df-left'), trig = q('.df-trig'), strip = q('.df-strip'), dots = f.querySelectorAll('.df-dots i');
    var bt = f.parentNode.querySelectorAll('.flow-steps button'), step = 0, timers = [], vis = false, raf = 0, cycles = 0, VH = 982, hold = -1;
    function u() { return f.clientWidth / 1512; }
    function setU() { f.style.setProperty('--u', u() + 'px'); }
    function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    /* the left column sticks once it is fully visible, until the footer pushes it up */
    function stick(y, D) { return y <= 148 ? y : 148; }
    function setY(el, L, y, D) { el._y = y; el.style.transform = 'translateY(' + (-y * u()).toFixed(1) + 'px)'; if (L) L.style.transform = 'translateY(' + ((y - stick(y, D)) * u()).toFixed(1) + 'px)'; if (el === p1) trig.style.opacity = 1; }
    function scroll(el, L, D, from, to, ms) { var t0 = performance.now(); (function fr(now) { var k = Math.min(1, (now - t0) / ms), y = from + (to - from) * ease(k); setY(el, L, y, D); if (k < 1) raf = requestAnimationFrame(fr); })(t0); }
    var aL = f.querySelector('.df-al'), aR = f.querySelector('.df-ar');
    function slide(i) { strip.style.transform = 'translateX(' + (-25 * i) + '%)'; dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); aL.classList.toggle('on', i > 0); aR.classList.toggle('on', i < dots.length - 1); }
    var MOD = q('.df-modal');
    var FT = f.querySelectorAll('.fp-t'), FCNT = q('.fp-cnt'), FOPEN = q('.fp-open'), PICK = [1, 3, 4, 7];
    function fpClear() { f.classList.remove('btn-on', 'fp-on'); FT.forEach(function (t) { t.classList.remove('sel'); }); FOPEN.classList.remove('press'); FCNT.textContent = '0 selected'; }
    function fpPick(i, n) { FT[i].classList.add('sel'); FCNT.textContent = n + ' selected'; }
    var FX = mkFill(MOD, [
      { k: 'w', x: 60, y: 440, w: 984, h: 150, tx: 97, ty: 470, tw: 940, s: CF_WORDS },
      { k: 'n', cls: 'sh', x: 72, y: 1453, w: 456, h: 56, tx: 81, ty: 1456, tw: 420, s: CF_NAME, xx: 505, xy: 1470 },
      { k: 'm', cls: 'sh', x: 616, y: 1453, w: 456, h: 56, tx: 625, ty: 1456, tw: 420, s: CF_MAIL, xx: 1049, xy: 1470 }
    ], later);
    var started = false, MAX = 1420;
    function resetP4() { p4.classList.add('nt'); p4.classList.remove('tg', 'up'); setY(p4, L4, 0, 1380); slide(0); void p4.offsetWidth; p4.classList.remove('nt'); }
    function reset() { clear(); setU(); f.classList.remove('m-on', 'm-two'); p1.style.opacity = 1; p4.style.opacity = 0; setY(p1, L1, 0, 500); resetP4(); }
    function go(n, auto) {
      var loop = n === step && started, v1 = p1.style.opacity !== '0', v4 = p4.style.opacity === '1'; started = true;
      clear(); setU(); step = n; bt.forEach(function (b, k) { b.classList.toggle('on', k === n); });
      var d = 0;
      fpClear();
      f.classList.remove('tapc');
      if (n !== 2 || !loop) FX.clear();
      var next = function (ms) { if (auto && !RED) later(function () { if (hold === n) { go(n, true); return; } var m = (n + 1) % 5; go(m, true); }, ms + d); };
      if (n === 0) {
        f.classList.remove('m-on', 'm-two'); p1.style.opacity = 1; p4.style.opacity = 0; later(resetP4, 500);
        if (v1 && p1._y > 1) { d = 700; scroll(p1, L1, 500, p1._y, 0, 600); } else setY(p1, L1, 0, 500);
        if (!RED) { later(function () { scroll(p1, L1, 500, 0, MAX, 5000); }, 700 + d); later(function () { scroll(p1, L1, 500, MAX, 0, 750); }, 6100 + d); }
        next(RED ? 2600 : 7100);
      } else if (n >= 1 && n <= 3) {
        p1.style.opacity = 1; p4.style.opacity = 0; later(resetP4, 500);
        if (v1 && p1._y > 1 && !RED) { d = 600; scroll(p1, L1, 500, p1._y, 0, 550); } else setY(p1, L1, 0, 500);
        if (loop && n >= 2) { f.classList.remove('m-two'); d = Math.max(d, 450); }
        if (n === 1) f.classList.remove('m-two');
        if (n === 1 && !RED) { later(function () { f.classList.add('tapc'); }, 200 + d); later(function () { f.classList.remove('tapc'); }, 750 + d); d += 800; }
        later(function () { f.classList.add('m-on'); if (n === 3) f.classList.add('m-two'); }, d);
        if (n === 3 || RED) { FX.all(); if (RED) f.classList.add('m-two'); }
        else if (n === 1) { later(function () { FX.type('w', 26, 0); }, 900 + d); }
        else {
          FX.some(['w']);
          later(function () { f.classList.add('btn-on'); }, 700 + d);
          later(function () { f.classList.add('fp-on'); }, 1600 + d);
          later(function () { f.classList.remove('btn-on'); }, 1900 + d);
          PICK.forEach(function (t, i) { later(function () { fpPick(t, i + 1); }, 2500 + i * 450 + d); });
          later(function () { FOPEN.classList.add('press'); }, 4500 + d);
          later(function () { f.classList.remove('fp-on'); f.classList.add('m-two'); }, 4900 + d);
          later(function () { FX.type('n', 70, 0); }, 5800 + d); later(function () { FX.type('m', 45, 0); }, 6900 + d);
        }
        next(n === 1 ? 4600 : n === 2 ? 8700 : 3000);
      } else {
        f.classList.remove('m-on', 'm-two'); p1.style.opacity = 0; p4.style.opacity = 1; trig.style.opacity = 1;
        later(function () { setY(p1, L1, 0, 500); trig.style.opacity = 1; }, 500);
        if (loop && v4) { d = 800; p4.classList.remove('tg', 'up'); slide(0); scroll(p4, L4, 1380, p4._y || 0, 0, 600); } else resetP4();
        if (RED) { p4.classList.add('tg', 'up'); next(0); return; }
        later(function () { p4.classList.add('tg'); }, 1300 + d); later(function () { p4.classList.add('up'); }, 1700 + d);
        later(function () { scroll(p4, L4, 1380, 0, 155, 1000); }, 2300 + d);
        [1, 2, 3].forEach(function (i) { later(function () { slide(i); }, 2200 + i * 1300 + d); });
        next(7800);
      }
    }
    window.addEventListener('resize', function () { setU(); });
    bt.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); go(k, true); }); b.addEventListener('mouseenter', function () { if (TCH) return; hold = k; if (k !== step) go(k, true); }); b.addEventListener('mouseleave', function () { hold = -1; }); });
    f.addEventListener('click', function () { cycles = 0; go((step + 1) % 5, true); });
    new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) { cycles = 0; go(step, true); } else if (!vis) clear(); }, { threshold: .4 }).observe(f);
    new MutationObserver(function () { if (vis) go(step, true); }).observe(f.closest('.vpane') || f, { attributes: true, attributeFilter: ['hidden'] });
    reset();
  });
})();

/* Min Gåva desktop donation flow: page chrome stays, only the design component scrolls and fades; modals fade over it */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TCH = window.matchMedia('(hover: none)').matches;
  document.querySelectorAll('.shot.gflow').forEach(function (f) {
    var comp = f.querySelector('.gf-comp'), L = {}, bt = f.parentNode.querySelectorAll('.flow-steps button'), step = 0, timers = [], vis = false, raf = 0, hold = -1, started = false, cy = 0;
    f.querySelectorAll('.gf-l').forEach(function (i) { L[(i.className.match(/gf-s1d|gf-s1i|gf-s2t|gf-s2|gf-s3|gf-fin/) || [''])[0]] = i; });
    var MAX = { 'gf-s1d': 1785, 'gf-s1i': 1772, 'gf-s2': 1250, 'gf-s2t': 1572, 'gf-s3': 1070, 'gf-fin': 891 };
    var cur0 = 'gf-s1d';
    function mx(k) { return Math.max(0, MAX[k] - 930); }
    function thumb() { f.style.setProperty('--sf', Math.min(1, Math.max(0, cy / 50)).toFixed(2)); }
    function u() { return f.clientWidth / 1512; }
    function setU() { f.style.setProperty('--u', u() + 'px'); }
    function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function setY(y) { cy = y; comp.style.transform = 'translateY(' + (-y * u()).toFixed(1) + 'px)'; thumb(); }
    function scroll(from, to, ms) { cancelAnimationFrame(raf); var t0 = performance.now(); (function fr(now) { var k = Math.min(1, (now - t0) / ms); setY(from + (to - from) * ease(k)); if (k < 1) raf = requestAnimationFrame(fr); })(t0); }
    function show(k) { cur0 = k; thumb(); Object.keys(L).forEach(function (n) { L[n].classList.toggle('on', n === k); }); }
    function modal(c) { f.classList.remove('m-up', 'm-crop', 'm-prev', 'm-pay'); if (c) f.classList.add(c); }
    var tg = f.querySelector('.gf-tg'), tn = f.querySelector('.gf-tn'), GREET = 'Your memory will always be a blessing.', NAME = 'The Smiths';
    function typeIn(el, s, ms, lead) { el.textContent = ''; el.classList.add('typing'); for (var k = 1; k <= s.length; k++) (function (k) { later(function () { el.textContent = s.slice(0, k); if (k === s.length) later(function () { el.classList.remove('typing'); }, 500); }, lead + k * ms); })(k); }
    var FD = [
      ['phone', 'top', 0, 27, 664, 562, 37, 'Input phone number', '070 123 45 67', 0],
      ['first', 'top', 1, 27, 809, 269, 38, 'Input first name', 'Helena', 1],
      ['last', 'top', 1, 320, 809, 269, 38, 'Input last name', 'Fröberg', 1],
      ['mail', 'top', 1, 27, 896, 562, 37, 'Input e-mail address', 'h.fröberg@example.com', 1],
      ['pin', 'tax', 0, 51, 1133, 514, 38, 'Input personal identification number', '19680412-1234', 0],
      ['tfirst', 'tax', 1, 51, 1220, 249, 38, 'Input first name', 'Helena', 1],
      ['tlast', 'tax', 1, 316, 1220, 249, 38, 'Input last name', 'Fröberg', 1],
      ['addr', 'tax', 0, 51, 1306, 249, 38, 'Input address', 'Storgatan 12', 0],
      ['zip', 'tax', 0, 316, 1306, 249, 38, 'Input postal code', '114 55', 0],
      ['city', 'tax', 0, 51, 1392, 249, 38, 'Input city', 'Stockholm', 0],
      ['ctry', 'tax', 0, 316, 1392, 249, 38, 'Input country', 'Sweden', 0]
    ], FE = {};
    FD.forEach(function (d) {
      var e = document.createElement('div'); e.className = 'gf-f ' + d[1] + (d[2] ? ' pre' : '') + (d[9] ? ' hx' : '');
      e.style.cssText = 'left:calc(var(--u)*' + (d[3] + 2.5) + ');top:calc(var(--u)*' + (d[4] + 2.5) + ');width:calc(var(--u)*' + (d[5] - 5) + ');height:calc(var(--u)*' + (d[6] - 5) + ')';
      e.innerHTML = '<span class="ph">' + d[7] + '</span><span class="v"></span><b class="x">✕</b>';
      comp.appendChild(e); FE[d[0]] = { el: e, v: e.querySelector('.v'), s: d[8] };
    });
    function fillF(k, ms, lead) { var o = FE[k]; o.el.classList.add('on'); typeIn(o.v, o.s, ms, lead || 0); }
    function allF() { Object.keys(FE).forEach(function (k) { FE[k].el.classList.add('on'); FE[k].v.textContent = FE[k].s; }); }
    function clearFill() { f.classList.remove('ph-on', 'fl-g', 'fl-n', 'sh-on', 'f2', 't2'); tg.textContent = ''; tn.textContent = ''; tg.classList.remove('typing'); tn.classList.remove('typing'); Object.keys(FE).forEach(function (k) { FE[k].el.classList.remove('on'); FE[k].v.textContent = ''; FE[k].v.classList.remove('typing'); }); }
    function pay(on) { f.classList.remove('p-go', 'p-ok'); if (on) { void f.offsetWidth; f.classList.add('p-go'); } }
    function reset() { clear(); setU(); modal(''); pay(false); show('gf-s1d'); setY(0); }
    function go(n, auto) {
      clear(); setU(); started = true; step = n; modal(''); pay(false); clearFill();
      bt.forEach(function (b, k) { b.classList.toggle('on', k === n); });
      var cur = null; Object.keys(L).forEach(function (k) { if (L[k].classList.contains('on')) cur = k; });
      var d = 0, y0 = cy;
      var next = function (ms) { if (auto && !RED) later(function () { if (hold === n) { go(n, true); return; } go((n + 1) % 4, true); }, ms + d); };
      var start = function (k, y) { show(k); if (y0 > 1 && !RED && y !== y0) { d = 600; scroll(y0, y, 550); } else setY(y); };
      if (n === 0) {
        start('gf-s1d', 0);
        if (RED) { f.classList.add('ph-on', 'fl-g', 'fl-n', 'sh-on'); tg.textContent = GREET; tn.textContent = NAME; setY(mx('gf-s1d')); return; }
        d -= 1100;
        later(function () { scroll(0, 488, 2400); }, 1800 + d);
        later(function () { modal('m-up'); }, 4600 + d);
        later(function () { modal('m-crop'); }, 6000 + d);
        later(function () { modal(''); }, 7700 + d);
        later(function () { f.classList.add('ph-on'); }, 7900 + d);
        later(function () { scroll(488, mx('gf-s1d'), 3800); }, 8700 + d);
        later(function () { f.classList.add('fl-g'); typeIn(tg, GREET, 42, 100); }, 8900 + d);
        later(function () { f.classList.add('fl-n'); typeIn(tn, NAME, 80, 100); }, 11000 + d);
        later(function () { f.classList.add('sh-on'); }, 12000 + d);
        next(14200);
      } else if (n === 1) {
        start('gf-s2', 0); f.classList.add('f2');
        if (RED) { f.classList.add('t2'); show('gf-s2t'); allF(); setY(mx('gf-s2t')); return; }
        later(function () { scroll(0, mx('gf-s2'), 2800); }, 600 + d);
        later(function () { fillF('phone', 70, 100); }, 900 + d);
        later(function () { fillF('first', 90, 100); }, 2300 + d);
        later(function () { fillF('last', 90, 100); }, 3100 + d);
        later(function () { fillF('mail', 50, 100); }, 3900 + d);
        later(function () { f.classList.add('t2'); show('gf-s2t'); }, 5500 + d);
        later(function () { scroll(mx('gf-s2'), mx('gf-s2t'), 2400); }, 6300 + d);
        later(function () { fillF('pin', 60, 100); }, 6500 + d);
        later(function () { fillF('tfirst', 90, 100); }, 7700 + d);
        later(function () { fillF('tlast', 90, 100); }, 8400 + d);
        later(function () { fillF('addr', 70, 100); }, 9100 + d);
        later(function () { fillF('zip', 70, 100); }, 9900 + d);
        later(function () { fillF('city', 70, 100); }, 10500 + d);
        later(function () { fillF('ctry', 70, 100); }, 11200 + d);
        next(13000);
      } else if (n === 2) {
        start('gf-s3', 0);
        if (RED) { setY(mx('gf-s3')); return; }
        later(function () { modal('m-prev'); }, 1000 + d);
        later(function () { modal(''); }, 3000 + d);
        later(function () { scroll(0, mx('gf-s3'), 900); }, 3700 + d);
        next(5200);
      } else {
        start('gf-s3', mx('gf-s3'));
        if (RED) { show('gf-fin'); setY(0); return; }
        later(function () { modal('m-pay'); }, 500 + d);
        later(function () { pay(true); }, 1100 + d);
        later(function () { modal(''); show('gf-fin'); scroll(cy, 0, 700); }, 3600 + d);
        later(function () { f.classList.remove('p-go'); }, 4300 + d);
        next(7200);
      }
    }
    window.addEventListener('resize', function () { setU(); setY(cy); });
    bt.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); go(k, true); }); b.addEventListener('mouseenter', function () { if (TCH) return; hold = k; if (k !== step) go(k, true); }); b.addEventListener('mouseleave', function () { hold = -1; }); });
    f.addEventListener('click', function () { go((step + 1) % 4, true); });
    new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) go(step, true); else if (!vis) clear(); }, { threshold: .4 }).observe(f);
    new MutationObserver(function () { if (vis) go(step, true); }).observe(f.closest('.vpane') || f, { attributes: true, attributeFilter: ['hidden'] });
    reset();
  });
})();

/* Min Gåva mobile donation flow: same four steps as the desktop board, one phone screen that scrolls and fades */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TCH = window.matchMedia('(hover: none)').matches;
  document.querySelectorAll('.shot.mflow').forEach(function (f) {
    var comp = f.querySelector('.mf-comp'), L = {}, bt = f.parentNode.querySelectorAll('.flow-steps button'), step = 0, timers = [], vis = false, raf = 0, hold = -1, started = false, cy = 0, H = 871;
    f.querySelectorAll('.mf-l').forEach(function (i) { L[(i.className.match(/mf-s1|mf-s2t|mf-s2|mf-s3|mf-fin/) || [''])[0]] = i; });
    var MAX = { 'mf-s1': 1904, 'mf-s2': 1388, 'mf-s2t': 1691, 'mf-s3': 1228, 'mf-fin': 1012 };
    function mx(k) { return Math.max(0, MAX[k] - H); }
    function u() { return f.clientWidth / 402; }
    function setU() { f.style.setProperty('--u', u() + 'px'); }
    function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function setY(y) { cy = y; comp.style.transform = 'translateY(' + (-y * u()).toFixed(1) + 'px)'; }
    function scroll(from, to, ms) { cancelAnimationFrame(raf); var t0 = performance.now(); (function fr(now) { var k = Math.min(1, (now - t0) / ms); setY(from + (to - from) * ease(k)); if (k < 1) raf = requestAnimationFrame(fr); })(t0); }
    function show(k) { Object.keys(L).forEach(function (n) { L[n].classList.toggle('on', n === k); }); ['mf-s1', 'mf-s2', 'mf-s2t', 'mf-s3', 'mf-fin'].forEach(function (n) { f.classList.toggle('lyr-' + n.slice(3), n === k); }); }
    function modal(c) { f.classList.remove('m-act', 'm-crop', 'm-prev', 'm-pay'); if (c) f.classList.add(c); }
    function typeIn(el, s, ms, lead) { el.textContent = ''; el.classList.add('typing'); for (var k = 1; k <= s.length; k++) (function (k) { later(function () { el.textContent = s.slice(0, k); if (k === s.length) later(function () { el.classList.remove('typing'); el.parentNode.classList.add('done'); }, 400); }, lead + k * ms); })(k); }
    /* fields: key, group, prefilled in the design, x, y, w, h, placeholder, value, clear icon, padding-left, top-aligned offset */
    var FD = [
      ['greet', 'g1', 1, 34, 1286, 334, 50, 'Write some kind farewell words...', 'Your memory will always be a blessing.', 0, 14, 16],
      ['sender', 'g1', 0, 34, 1589, 334, 32, 'Input name or multiple names', 'The Smiths', 1, 14, 0],
      ['phone', 'g2', 0, 18, 708, 366, 34, 'Input phone number', '070 123 45 67', 0, 14, 0],
      ['first', 'g2', 1, 18, 853, 169, 34, 'Input first name', 'Helena', 1, 14, 0],
      ['last', 'g2', 1, 215, 853, 169, 34, 'Input last name', 'Fröberg', 1, 14, 0],
      ['mail', 'g2', 1, 18, 939, 366, 34, 'Input e-mail address', 'h.fröberg@example.com', 1, 14, 0],
      ['pin', 'g3', 0, 34, 1191, 334, 34, 'Input personal identification number', '19680412-1234', 0, 14, 0],
      ['tfirst', 'g3', 1, 34, 1277, 157, 34, 'Input first name', 'Helena', 1, 14, 0],
      ['tlast', 'g3', 1, 211, 1277, 157, 34, 'Input last name', 'Fröberg', 1, 14, 0],
      ['addr', 'g3', 0, 34, 1363, 157, 34, 'Input address', 'Storgatan 12', 0, 14, 0],
      ['zip', 'g3', 0, 211, 1363, 157, 34, 'Input postal code', '114 55', 0, 14, 0],
      ['city', 'g3', 0, 34, 1449, 157, 34, 'Input city', 'Stockholm', 0, 14, 0],
      ['ctry', 'g3', 0, 211, 1449, 157, 34, 'Input country', 'Sweden', 0, 14, 0]
    ], FE = {};
    FD.forEach(function (d) {
      var e = document.createElement('div'); e.className = 'mf-f ' + d[1] + (d[2] ? ' pre' : '') + (d[9] ? ' hx' : '') + (d[11] ? ' top' : '');
      e.style.cssText = 'left:calc(var(--u)*' + d[3] + ');top:calc(var(--u)*' + d[4] + ');width:calc(var(--u)*' + d[5] + ');height:calc(var(--u)*' + d[6] + ');padding-left:calc(var(--u)*' + d[10] + ');' + (d[11] ? 'padding-top:calc(var(--u)*' + d[11] + ')' : '');
      e.innerHTML = '<span class="ph">' + d[7] + '</span><span class="v"></span><i class="x">✕</i>';
      comp.appendChild(e); FE[d[0]] = { el: e, v: e.querySelector('.v'), s: d[8] };
    });
    function fillF(k, ms, lead) { var o = FE[k]; o.el.classList.add('on'); typeIn(o.v, o.s, ms, lead || 0); }
    function allF(g) { Object.keys(FE).forEach(function (k) { if (!g || FE[k].el.classList.contains(g)) { FE[k].el.classList.add('on'); FE[k].v.textContent = FE[k].s; } }); }
    function clearFill() { f.classList.remove('ph-on', 'sh-on'); Object.keys(FE).forEach(function (k) { FE[k].el.classList.remove('on', 'done'); FE[k].v.textContent = ''; FE[k].v.classList.remove('typing'); }); }
    function pay(on) { f.classList.toggle('m-pay', !!on); }
    function reset() { clear(); setU(); modal(''); clearFill(); show('mf-s1'); setY(0); }
    function go(n, auto) {
      clear(); setU(); started = true; step = n; modal(''); clearFill();
      bt.forEach(function (b, k) { b.classList.toggle('on', k === n); });
      var d = 0, y0 = cy;
      var next = function (ms) { if (auto && !RED) later(function () { if (hold === n) { go(n, true); return; } go((n + 1) % 4, true); }, ms + d); };
      var start = function (k, y) { show(k); if (y0 > 1 && !RED && y !== y0) { d = 600; scroll(y0, y, 550); } else setY(y); };
      if (n === 0) {
        start('mf-s1', 0);
        if (RED) { f.classList.add('ph-on', 'sh-on'); allF('g1'); setY(mx('mf-s1')); return; }
        var UP = 1067 - H / 2;
        d -= 800;
        later(function () { scroll(0, UP, 2400); }, 1500 + d);
        later(function () { modal('m-act'); }, 4500 + d);
        later(function () { modal('m-crop'); }, 6100 + d);
        later(function () { modal(''); }, 8700 + d);
        later(function () { f.classList.add('ph-on'); }, 8900 + d);
        later(function () { scroll(UP, mx('mf-s1'), 3600); }, 9700 + d);
        later(function () { fillF('greet', 42, 100); }, 9900 + d);
        later(function () { fillF('sender', 80, 100); }, 12000 + d);
        later(function () { f.classList.add('sh-on'); }, 13100 + d);
        next(15300);
      } else if (n === 1) {
        start('mf-s2', 0);
        if (RED) { show('mf-s2t'); allF('g2'); allF('g3'); setY(mx('mf-s2t')); return; }
        later(function () { scroll(0, mx('mf-s2'), 2800); }, 600 + d);
        later(function () { fillF('phone', 70, 100); }, 900 + d);
        later(function () { fillF('first', 90, 100); }, 2300 + d);
        later(function () { fillF('last', 90, 100); }, 3100 + d);
        later(function () { fillF('mail', 50, 100); }, 3900 + d);
        later(function () { show('mf-s2t'); }, 5500 + d);
        later(function () { scroll(mx('mf-s2'), mx('mf-s2t'), 2400); }, 6300 + d);
        later(function () { fillF('pin', 60, 100); }, 6500 + d);
        later(function () { fillF('tfirst', 90, 100); }, 7700 + d);
        later(function () { fillF('tlast', 90, 100); }, 8400 + d);
        later(function () { fillF('addr', 70, 100); }, 9100 + d);
        later(function () { fillF('zip', 70, 100); }, 9900 + d);
        later(function () { fillF('city', 70, 100); }, 10500 + d);
        later(function () { fillF('ctry', 70, 100); }, 11200 + d);
        next(13000);
      } else if (n === 2) {
        start('mf-s3', 0);
        if (RED) { setY(mx('mf-s3')); return; }
        later(function () { modal('m-prev'); }, 1000 + d);
        later(function () { modal(''); }, 3200 + d);
        later(function () { scroll(0, mx('mf-s3'), 900); }, 3900 + d);
        next(5400);
      } else {
        start('mf-s3', mx('mf-s3'));
        if (RED) { show('mf-fin'); setY(0); return; }
        later(function () { pay(true); }, 500 + d);
        later(function () { pay(false); show('mf-fin'); setY(0); }, 3600 + d);
        later(function () { scroll(0, mx('mf-fin'), 1400); }, 4600 + d);
        next(7600);
      }
    }
    window.addEventListener('resize', function () { setU(); setY(cy); });
    bt.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); go(k, true); }); b.addEventListener('mouseenter', function () { if (TCH) return; hold = k; if (k !== step) go(k, true); }); b.addEventListener('mouseleave', function () { hold = -1; }); });
    f.addEventListener('click', function () { go((step + 1) % 4, true); });
    new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) go(step, true); else if (!vis) clear(); }, { threshold: .4 }).observe(f);
    new MutationObserver(function () { if (vis) go(step, true); }).observe(f.closest('.vpane') || f, { attributes: true, attributeFilter: ['hidden'] });
    reset();
  });
})();

/* My Memorial: acquired platforms, crossfade between pages, each scrolls down slowly */
(function () {
  var RED = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TCH = window.matchMedia('(hover: none)').matches;
  document.querySelectorAll('.shot.oflow').forEach(function (f) {
    var L = f.querySelectorAll('.of-l'), bt = f.parentNode.querySelectorAll('.flow-steps button'), step = 0, timer = 0, raf = 0, vis = false, cycles = 0, hold = -1;
    /* Vigil: everything happens on one screen, so it runs about twice as fast */
    var K = f.classList.contains('vg') ? .55 : 1;
    if (K < 1) f.querySelectorAll('.fx > *').forEach(function (e) { var d = parseFloat(e.style.animationDelay) || 0; e.style.animationDelay = (d * K).toFixed(2) + 's'; });
    function clear() { clearTimeout(timer); cancelAnimationFrame(raf); }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function go(n, auto) {
      clear(); step = n;
      L.forEach(function (l, i) { var was = l.classList.contains('on'); l.classList.toggle('on', i === n); clearTimeout(l._rt); if (i === n) { if (!was) l.style.transform = ''; } else if (was) { l._rt = setTimeout(function () { if (!l.classList.contains('on')) l.style.transform = ''; }, 600); } });
      bt.forEach(function (b, i) { b.classList.toggle('on', i === n); });
      var fx = L[n].querySelector('.fx'); if (fx) { fx.classList.remove('run'); void fx.offsetWidth; fx.classList.add('run'); }
      var l = L[n], dy = Math.max(0, Math.min(l.offsetHeight - f.clientHeight, f.clientHeight * 1.4));
      if (RED) return;
      var m0 = /translateY\((-?[\d.]+)px\)/.exec(l.style.transform), from = m0 ? -parseFloat(m0[1]) : 0, back = (from > 1 ? 900 : 0) * K, t0 = performance.now() + 700 * K + back, ms = 3200 * K, tb = performance.now();
      (function fr(now) { var y; if (now < tb + back) { y = from * (1 - ease((now - tb) / back)); } else { y = dy * ease(Math.max(0, Math.min(1, (now - t0) / ms))); } l.style.transform = 'translateY(' + (-y).toFixed(1) + 'px)'; if (now < t0 + ms) raf = requestAnimationFrame(fr); })(performance.now());
      if (auto) timer = setTimeout(function () { if (hold === n) { go(n, true); return; } var m = (n + 1) % L.length; go(m, true); }, 5000 * K + back);
    }
    bt.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); go(k, true); }); b.addEventListener('mouseenter', function () { if (TCH) return; hold = k; if (k !== step) go(k, true); }); b.addEventListener('mouseleave', function () { hold = -1; }); });
    f.addEventListener('click', function () { cycles = 0; go((step + 1) % L.length, true); });
    new IntersectionObserver(function (e) { var was = vis; vis = e[0].isIntersecting; if (vis && !was) { cycles = 0; go(step, true); } else if (!vis) clear(); }, { threshold: .4 }).observe(f);
    L[0].classList.add('on');
  });
})();

/* Case study chapters: board track with a meeple, shown inside the case study, opens a chapter list on hover */
(function () {
  var eb = [].slice.call(document.querySelectorAll('section p.eyebrow')).filter(function (p) { return /^(\d\d · |Reflection)/.test(p.textContent.trim()); });
  if (eb.length < 3) return;
  var MP = '<svg viewBox="0 0 36 36"><defs><linearGradient id="tocg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f28c28"/><stop offset="1" stop-color="#7a52e0"/></linearGradient></defs><path d="M18 2a6 6 0 0 1 6 6a6 6 0 0 1-1.5 4L33 15a3 3 0 0 1-1 5.5L24 20l4 13a2 2 0 0 1-2 2h-5l-3-8-3 8h-5a2 2 0 0 1-2-2l4-13-8 .5a3 3 0 0 1-1-5.5L13.5 12A6 6 0 0 1 12 8a6 6 0 0 1 6-6z" fill="url(#tocg)"/></svg>';
  var toc = document.createElement('div'); toc.className = 'toc' + (/my-memorial/.test(location.pathname) ? ' calm' : ''); toc.setAttribute('role', 'navigation'); toc.setAttribute('aria-label', 'Chapters');
  var rail = document.createElement('div'); rail.className = 'toc-rail'; var panel = document.createElement('div'); panel.className = 'toc-panel'; panel.innerHTML = '<p>Chapters</p>';
  var mp = document.createElement('span'); mp.className = 'toc-mp'; mp.innerHTML = MP;
  var secs = eb.map(function (p, i) {
    var s = p.closest('section') || p, t = p.textContent.trim(), m = /^(\d\d) · (.*)$/.exec(t), id = s.id || ('ch-' + (i + 1));
    s.id = id; rail.appendChild(document.createElement('i'));
    var a = document.createElement('a'); a.href = '#' + id; a.innerHTML = '<b><span>' + (m ? m[1] : '✓') + '</span></b><span>' + (m ? m[2] : t) + '</span>';
    a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' }); });
    panel.appendChild(a); return s;
  });
  rail.appendChild(mp); toc.appendChild(rail); toc.appendChild(panel); document.body.appendChild(toc);
  var ticks = rail.querySelectorAll('i'), links = panel.querySelectorAll('a'), cur = -2, idle = 0;
  function place(k) { var t = ticks[Math.max(0, k)]; mp.style.transform = 'translateY(' + (t.offsetTop + 4 - 13) + 'px)'; mp.style.opacity = k < 0 ? 0 : 1; }
  function upd(fromScroll) {
    var y = window.innerHeight * .35, k = -1, last = secs[secs.length - 1].getBoundingClientRect(), inCase = secs[0].getBoundingClientRect().top < window.innerHeight * .8 && last.bottom > window.innerHeight * .3;
    toc.classList.toggle('in', inCase);
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) k = i; });
    if (fromScroll && inCase) { toc.classList.add('show'); clearTimeout(idle); idle = setTimeout(function () { toc.classList.remove('show'); }, 1600); }
    if (!inCase) toc.classList.remove('show');
    if (k === cur) return; var first = cur === -2; cur = k;
    for (var i = 0; i < secs.length; i++) { ticks[i].classList.toggle('on', i === k); ticks[i].classList.toggle('past', i < k); links[i].classList.toggle('on', i === k); links[i].classList.toggle('past', i < k); }
    place(k); if (!first && !toc.classList.contains('calm')) { mp.classList.remove('hop'); void mp.offsetWidth; mp.classList.add('hop'); }
  }
  window.addEventListener('scroll', function () { upd(true); }, { passive: true }); window.addEventListener('resize', function () { place(cur); }); upd(false);
})();
