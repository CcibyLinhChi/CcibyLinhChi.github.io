/* Cci.byLinhChi · page behaviour. The scrollcraft engine drives cues, reveals,
   the trứng pin, tilt; everything bespoke (tráp hero, box deck, stamp, slip)
   lives here. */
(function () {
  'use strict';
  var ZALO = 'https://zalo.me/0972588518';
  var STORE = 'ccbychiii-slip-v1';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var fmt = function (n) { return n.toLocaleString('vi-VN') + 'đ'; };

  if (reduce) { var tr = $('#trung'); if (tr) tr.setAttribute('data-sc-span', '1'); }
  if (window.ScrollCraft) ScrollCraft.mount(document.body);

  /* ---------------------------------------------------------- top bar -- */
  var bar = $('#bar');
  var links = $$('.index a');
  function barState() { bar.classList.toggle('is-solid', scrollY > innerHeight * 0.55); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var here = a.getAttribute('href') === '#' + e.target.id || (a.dataset.covers || '').split(' ').indexOf(e.target.id) >= 0;
          a.classList.toggle('is-here', here);
          if (here) a.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['chon', 'nt16', 'trung', 'goute', 'theoyeucau', 'hop', 'tin', 'phieu'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ------------------------------------------------------- hero tráp -- */
  var hero = $('#top'), stage = $('#hero'), trap = $('#trap');
  var layers = $$('.hl[data-depth]', stage).map(function (el) { return { el: el, d: parseFloat(el.dataset.depth) }; });
  var copy = $('.hero__copy', stage);
  var mx = 0, my = 0, tx = 0, ty = 0;
  if (finePointer && !reduce) {
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  }
  function heroP() {
    var r = hero.getBoundingClientRect(), span = hero.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 1;
  }
  function paintHero(p) {
    var o = reduce ? 1 : smooth(0.03, 0.5, p);
    trap.style.setProperty('--door-l', (-o * 104).toFixed(2) + 'deg');
    trap.style.setProperty('--door-r', (o * 104).toFixed(2) + 'deg');
    trap.style.setProperty('--in-b', (0.42 + o * 0.6).toFixed(3));
    trap.style.setProperty('--in-s', (1.2 - o * 0.2).toFixed(3));
    trap.style.setProperty('--glow', (smooth(0.15, 0.45, p) * (1 - smooth(0.6, 0.95, p)) * 0.9 + (reduce ? 0 : 0)).toFixed(3));
    stage.style.setProperty('--cap', (reduce ? 1 : smooth(0.42, 0.6, p)).toFixed(3));
    $('#trapCap').style.setProperty('--cap', (reduce ? 1 : smooth(0.42, 0.6, p)).toFixed(3));
    if (reduce) return;
    var vh = innerHeight;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      var y = -p * vh * (innerWidth < 900 ? 0.16 : 0.34) * (L.d - 0.5);
      var x = mx * L.d * 18, yy = my * L.d * 10;
      var s = L.el.classList.contains('hl-mai') ? 1 + p * 0.14 : (L.el.classList.contains('hl-trap') ? 1 + o * 0.05 : 1);
      L.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (y + yy).toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
    }
    copy.style.transform = 'translate3d(' + (mx * -6).toFixed(1) + 'px,' + (-p * 70).toFixed(1) + 'px,0)';
    copy.style.opacity = (1 - smooth(0.78, 1, p) * 0.6).toFixed(3);
  }

  /* dust: slow gold motes, only while the hero is on screen */
  var dust = $('#dust'), ctx = dust && dust.getContext('2d'), motes = [], heroOn = true, dpr = Math.min(devicePixelRatio || 1, 2);
  function sizeDust() {
    if (!ctx) return;
    dust.width = dust.clientWidth * dpr; dust.height = dust.clientHeight * dpr;
    var n = innerWidth < 700 ? 26 : 56; motes = [];
    for (var i = 0; i < n; i++) motes.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.00012 + Math.random() * 0.00035, w: Math.random() * 6.28, a: 0.25 + Math.random() * 0.6 });
  }
  function drawDust(t) {
    if (!ctx) return;
    var W = dust.width, H = dust.height;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.y -= m.v; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      var x = (m.x + Math.sin(t * 0.0004 + m.w) * 0.01) * W, y = m.y * H;
      var tw = 0.6 + 0.4 * Math.sin(t * 0.002 + m.w * 3);
      ctx.beginPath(); ctx.arc(x, y, m.r * dpr, 0, 6.283);
      ctx.fillStyle = 'rgba(240,207,122,' + (m.a * tw).toFixed(3) + ')'; ctx.fill();
    }
  }
  if (ctx && !reduce) {
    sizeDust(); addEventListener('resize', sizeDust);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; }).observe(stage);
  } else if (dust) { dust.remove(); dust = null; ctx = null; }

  /* ------------------------------------------------- option switching -- */
  $$('.set').forEach(function (sec) {
    var opts = $$('.opt', sec), add = $('.add', sec), img = $('.s-img', sec), boxes = $$('.cbox', sec);
    if (boxes.length) boxes[0].classList.add('is-picked');
    opts.forEach(function (o, i) {
      if (o.dataset.src) { var pre = new Image(); pre.src = o.dataset.src; }
      o.addEventListener('click', function () {
        opts.forEach(function (x) { x.setAttribute('aria-pressed', String(x === o)); });
        if (o.dataset.ground) sec.dataset.ground = o.dataset.ground;
        if (add) add.dataset.v = o.dataset.v;
        if (img && o.dataset.src && img.getAttribute('src') !== o.dataset.src) {
          img.style.opacity = '0';
          setTimeout(function () { img.src = o.dataset.src; img.alt = img.alt.replace(/(vàng|đỏ|lam)$/, o.dataset.v); img.onload = function () { img.style.opacity = '1'; }; }, 200);
        }
        if (boxes.length) boxes.forEach(function (b, j) { b.classList.toggle('is-picked', j === i); });
        refreshStamps();
      });
    });
    boxes.forEach(function (b, j) { b.addEventListener('click', function () { if (opts[j]) opts[j].click(); }); b.style.cursor = 'pointer'; });
  });

  /* ------------------------------------------------ picks by price -- */
  $$('.pick').forEach(function (card) {
    var img = $('.pick__media img', card), thumbs = $$('.pick__thumb', card), opts = $$('.opt', card);
    var add = $('.add', card), note = $('.pick__note', card);
    function photo(t) {
      thumbs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
      img.src = t.dataset.src;
    }
    function colour(v) {
      opts.forEach(function (o) {
        var on = o.dataset.v === v;
        o.setAttribute('aria-pressed', String(on));
        if (on && note) note.textContent = o.dataset.note;
      });
      add.dataset.v = v;
      refreshStamps();
    }
    thumbs.forEach(function (t) { t.addEventListener('click', function () { photo(t); if (t.dataset.v) colour(t.dataset.v); }); });
    opts.forEach(function (o) {
      o.addEventListener('click', function () {
        photo(thumbs.filter(function (t) { return t.dataset.v === o.dataset.v; })[0]);
        colour(o.dataset.v);
      });
    });
  });
  var filters = $$('.picks__filter .opt');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.pick').forEach(function (c) { c.hidden = b.dataset.f !== 'all' && c.dataset.group !== b.dataset.f; });
      dispatchEvent(new Event('resize'));
    });
  });

  /* ------------------------------------------------- peak: box deck -- */
  var MODELS = [
    { code: 'M01', name: 'Hộp lam men', ground: '#1C3A86' },
    { code: 'M02', name: 'Hộp gỗ mộc', ground: '#5E400C' },
    { code: 'M03', name: 'Hộp son đỏ', ground: '#8F1A1C' }
  ];
  var peak = $('#hop'), cards = $$('#deck .card'), ground = $('#peakGround'), giant = $('#peakGiant');
  var pkCode = $('#pkCode'), pkName = $('#pkName'), pkAdd = $('#pkAdd'), dots = $$('#pkDots i'), navs = $$('#pkNav button');
  var cur = -1;
  cards.forEach(function (c) {
    var im = $('img', c), i = new Image(); i.src = im.src;
    c.style.setProperty('--r', (im.getAttribute('width') / im.getAttribute('height')).toFixed(4));
  });
  function show(idx) {
    if (idx === cur) return;
    var mi = Math.floor(idx / 3), ai = idx % 3, m = MODELS[mi];
    var modelChanged = cur < 0 || Math.floor(cur / 3) !== mi;
    cards.forEach(function (c) {
      var cm = +c.dataset.m, ca = +c.dataset.a;
      c.className = 'card';
      if (cm < mi) c.classList.add('gone');
      else if (cm === mi) { var k = ca - ai; c.classList.add(k < 0 ? 'gone' : 'k' + k); }
    });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === ai); });
    if (modelChanged) {
      ground.style.backgroundColor = m.ground;
      giant.textContent = m.code; giant.classList.remove('is-swap'); void giant.offsetWidth; giant.classList.add('is-swap');
      pkCode.textContent = m.code; pkName.textContent = m.name;
      pkAdd.dataset.name = 'Hộp ' + m.code + ' ' + m.name.replace('Hộp ', '');
      pkAdd.textContent = 'Thêm ' + m.code + ' vào phiếu';
      navs.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === mi)); });
    }
    cur = idx;
    refreshStamps();
  }
  function peakP() {
    var r = peak.getBoundingClientRect(), span = peak.offsetHeight - innerHeight;
    return { p: span > 0 ? clamp(-r.top / span, 0, 0.9999) : 0, top: r.top + scrollY, span: span };
  }
  navs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (reduce) { show(i * 3); return; }
      var P = peakP();
      scrollTo({ top: P.top + P.span * ((i * 3 + 0.5) / 9), behavior: 'smooth' });
    });
  });
  if (reduce) { $('#pkDots').parentNode.addEventListener('click', function () { var mi = Math.floor(cur / 3); show(mi * 3 + ((cur % 3) + 1) % 3); }); }

  /* ------------------------------------------------------ lightbox -- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), deck = $('#deck');
  if (lb.showModal) {
    var group = [], at = 0, start = null, dragged = false;
    var lbCount = $('#lbCount'), lbPrev = $('#lbPrev'), lbNext = $('#lbNext');
    /* every photo of the set that was tapped, in the order the page shows them */
    var groupOf = function (img) {
      var card = img.closest('.pick'), sec = img.closest('section'), list;
      if (card) list = $$('.pick__thumb', card).map(function (t) { return t.dataset.src; });
      else if (img.closest('.card')) { var m = img.closest('.card').dataset.m; list = cards.filter(function (c) { return c.dataset.m === m; }).map(function (c) { return $('img', c).getAttribute('src'); }); }
      else if (img.closest('.cbox')) list = $$('.cbox img', sec).map(function (i) { return i.getAttribute('src'); });
      else list = $$('.opt[data-src]', sec).map(function (o) { return o.dataset.src; });
      return list.indexOf(img.getAttribute('src')) < 0 ? [img.getAttribute('src')] : list;
    };
    var preload = function (i) { new Image().src = group[(i + group.length) % group.length]; };
    var paint = function (dir) {
      lbImg.classList.remove('is-next', 'is-prev');
      lbImg.style.transform = '';
      lbImg.src = group[at];
      if (dir) { void lbImg.offsetWidth; lbImg.classList.add(dir > 0 ? 'is-next' : 'is-prev'); }
      lbCount.textContent = (at + 1) + ' / ' + group.length;
      preload(at + 1); preload(at - 1);
    };
    var step = function (dir) {
      if (group.length < 2) return;
      at = (at + dir + group.length) % group.length;
      paint(dir);
    };
    var openPhoto = function (img) {
      group = groupOf(img);
      at = group.indexOf(img.getAttribute('src'));
      lb.classList.toggle('lb--one', group.length < 2);
      lbImg.alt = img.alt;
      start = null; dragged = false;
      paint(0);
      document.documentElement.classList.add('lb-open');
      lb.showModal();
    };
    var photoHosts = $$('.set__media').concat(deck);
    photoHosts.forEach(function (host) {
      var find = function () { return host === deck ? $('.card.k0 img', deck) : $('img', host); };
      host.classList.add('zoomable');
      host.tabIndex = 0;
      host.setAttribute('role', 'button');
      host.setAttribute('aria-label', host === deck ? 'Xem ảnh hộp toàn màn hình' : 'Xem ảnh toàn màn hình: ' + find().alt);
      host.addEventListener('click', function (e) {
        if (host === deck && !e.target.closest('.card.k0')) return;
        openPhoto(find());
      });
      host.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        host.click();
        if (host === deck) openPhoto(find());
      });
    });
    lbPrev.addEventListener('click', function () { step(-1); });
    lbNext.addEventListener('click', function () { step(1); });
    $('#lbClose').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb && !dragged) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
    /* swipe with a finger or drag with the mouse; the photo follows along */
    var zoomed = function () { return window.visualViewport && visualViewport.scale > 1.05; };
    var release = function () { start = null; lbImg.style.transform = ''; lbImg.classList.remove('is-drag'); };
    lb.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { release(); return; }
      dragged = false;
      if (e.button || e.target.closest('button') || zoomed()) return;
      start = { x: e.clientX, y: e.clientY };
    });
    lb.addEventListener('pointermove', function (e) {
      if (!start || !e.isPrimary) return;
      var dx = e.clientX - start.x;
      if (!dragged && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.y))) return;
      if (!dragged) { dragged = true; lb.setPointerCapture(e.pointerId); lbImg.classList.remove('is-next', 'is-prev'); lbImg.classList.add('is-drag'); }
      lbImg.style.transform = 'translateX(' + (group.length > 1 ? dx : dx / 4) + 'px)';
    });
    lb.addEventListener('pointerup', function (e) {
      if (!start || !e.isPrimary) return;
      var dx = e.clientX - start.x, far = dragged && Math.abs(dx) > 45;
      release();
      if (far) step(dx < 0 ? 1 : -1);
    });
    lb.addEventListener('pointercancel', release);
    if (window.visualViewport) visualViewport.addEventListener('resize', function () { lb.classList.toggle('lb--zoomed', !!zoomed()); });
    lb.addEventListener('close', function () { document.documentElement.classList.remove('lb-open'); });
  }

  /* ------------------------------------------------------- the slip -- */
  var slip = [];
  try { slip = JSON.parse(localStorage.getItem(STORE) || '[]') || []; } catch (e) { slip = []; }
  var list = $('#slipList'), totalEl = $('#slipTotal'), note = $('#slipNote'), empty = $('#slipEmpty');
  var goBtn = $('#slipGo'), status = $('#slipStatus'), textEl = $('#slipText'), details = $('#slipDetails');
  var counts = [$('#barCount'), $('#mCount')];
  var idOf = function (name, v) { return name + '|' + (v || ''); };
  var label = function (it) { return it.v ? it.name + ' (' + it.v + ')' : it.name; };

  function save() { try { localStorage.setItem(STORE, JSON.stringify(slip)); } catch (e) {} }
  function slipText() {
    var lines = ['Chào Cci.byLinhChi, mình muốn đặt quà Tết:'];
    slip.forEach(function (it) { lines.push('- ' + label(it) + ' x' + it.qty + ': ' + (it.price ? fmt(it.price * it.qty) : 'liên hệ')); });
    var sum = slip.reduce(function (s, it) { return s + (it.price ? it.price * it.qty : 0); }, 0);
    var contact = slip.some(function (it) { return !it.price; });
    lines.push('Tạm tính: ' + fmt(sum) + (contact ? ' (chưa gồm set liên hệ)' : ''));
    lines.push('Nhờ shop báo giá cuối và phí giao giúp mình.');
    return lines.join('\n');
  }
  function render() {
    list.innerHTML = '';
    slip.forEach(function (it, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="seal" aria-hidden="true">Cci</span><span class="nm"></span>' +
        '<span class="step"><button type="button" data-i="' + i + '" data-d="-1" aria-label="Bớt một">−</button><span></span><button type="button" data-i="' + i + '" data-d="1" aria-label="Thêm một">+</button></span>' +
        '<span class="ln"></span>';
      li.querySelector('.nm').innerHTML = '';
      li.querySelector('.nm').append(it.name);
      if (it.v) { var sm = document.createElement('small'); sm.textContent = it.v; li.querySelector('.nm').append(sm); }
      li.querySelector('.step > span').textContent = it.qty;
      li.querySelector('.ln').textContent = it.price ? fmt(it.price * it.qty) : 'Liên hệ';
      list.appendChild(li);
    });
    var sum = slip.reduce(function (s, it) { return s + (it.price ? it.price * it.qty : 0); }, 0);
    var contact = slip.some(function (it) { return !it.price; });
    var count = slip.reduce(function (s, it) { return s + it.qty; }, 0);
    totalEl.textContent = (sum === 0 && contact) ? 'Liên hệ' : fmt(sum);
    note.textContent = contact ? 'Chưa gồm các set "Liên hệ", shop sẽ báo giá.' : '';
    empty.hidden = slip.length > 0;
    goBtn.disabled = slip.length === 0;
    counts.forEach(function (c) { if (c) c.textContent = count; });
    textEl.value = slip.length ? slipText() : '';
    save();
    refreshStamps();
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var it = slip[+b.dataset.i]; it.qty += +b.dataset.d;
    if (it.qty <= 0) slip.splice(+b.dataset.i, 1);
    render();
  });

  /* stamps: a seal sits on every photo whose current choice is in the slip */
  function targetsFor(btn) {
    if (btn === pkAdd) { var mi = Math.floor(cur / 3); return cards.filter(function (c) { return +c.dataset.m === mi; }); }
    var sec = btn.closest('.pick, section');
    if (sec.id === 'theoyeucau') { var p = $('.cbox.is-picked', sec); return p ? [p] : []; }
    var f = $('.set__media', sec); return f ? [f] : [];
  }
  function refreshStamps(fresh) {
    $$('.add').forEach(function (btn) {
      var id = idOf(btn.dataset.name, btn.dataset.v);
      var inSlip = slip.some(function (it) { return idOf(it.name, it.v) === id; });
      var tg = targetsFor(btn);
      // clear stamps from this button's family that no longer match
      var family = btn === pkAdd ? cards : (btn.closest('.pick, section') ? $$('.set__media', btn.closest('.pick, section')) : []);
      family.forEach(function (f) { var s = $('.stamp', f); if (s && (!inSlip || tg.indexOf(f) < 0 || s.dataset.id !== id)) s.remove(); });
      if (inSlip) tg.forEach(function (f) {
        if ($('.stamp', f)) return;
        var s = document.createElement('span'); s.className = 'stamp'; s.dataset.id = id; s.setAttribute('aria-hidden', 'true');
        s.innerHTML = '<b>Cci</b><small>đã chọn</small>';
        f.appendChild(s);
        if (fresh === id && !reduce && (f.classList.contains('k0') || !f.classList.contains('card'))) {
          s.classList.add('is-new');
          var ring = document.createElement('span'); ring.className = 'ink-ring'; f.appendChild(ring);
          setTimeout(function () { ring.remove(); }, 750);
          f.classList.remove('thud'); void f.offsetWidth; f.classList.add('thud');
        }
      });
      btn.classList.toggle('is-done', inSlip);
    });
  }
  function flyTo(btn) {
    var target = counts.filter(function (c) { return c && c.offsetParent; })[0];
    if (!target || reduce || !btn.animate) { bump(); return; }
    var a = btn.getBoundingClientRect(), b = target.getBoundingClientRect();
    var f = document.createElement('span'); f.className = 'seal fly'; f.textContent = 'Cci'; document.body.appendChild(f);
    var x0 = a.left + a.width / 2 - 17, y0 = a.top + a.height / 2 - 17, x1 = b.left + b.width / 2 - 17, y1 = b.top + b.height / 2 - 17;
    var anim = f.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1.3) rotate(-10deg)', opacity: 1 },
      { transform: 'translate(' + ((x0 + x1) / 2) + 'px,' + (Math.min(y0, y1) - 80) + 'px) scale(1) rotate(8deg)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.5) rotate(0deg)', opacity: 0.2 }
    ], { duration: 720, easing: 'cubic-bezier(.3,.7,.3,1)' });
    anim.onfinish = function () { f.remove(); bump(); };
  }
  function bump() { counts.forEach(function (c) { if (!c) return; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.add'); if (!b) return;
    var price = b.dataset.price ? +b.dataset.price : null;
    var id = idOf(b.dataset.name, b.dataset.v);
    var found = slip.filter(function (it) { return idOf(it.name, it.v) === id; })[0];
    if (found) found.qty++; else slip.push({ name: b.dataset.name, v: b.dataset.v || '', price: price, qty: 1 });
    var keep = b.textContent;
    render();
    refreshStamps(id);
    flyTo(b);
    if (!b.dataset.keep) { b.dataset.keep = keep; }
    b.textContent = found ? 'Thêm một nữa' : 'Đã đóng dấu vào phiếu';
    clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = b === pkAdd ? 'Thêm ' + MODELS[Math.floor(cur / 3)].code + ' vào phiếu' : b.dataset.keep; }, 1600);
  });

  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return legacyCopy(t); });
    return Promise.resolve(legacyCopy(t));
  }
  function legacyCopy(t) {
    try { textEl.value = t; textEl.removeAttribute('readonly'); textEl.select(); var ok = document.execCommand('copy'); textEl.setAttribute('readonly', ''); return ok; } catch (e) { return false; }
  }
  var toast = $('#toast'), toastT;
  function say(msg) {
    status.textContent = msg; toast.textContent = msg; toast.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 6000);
  }
  function sendSlip() {
    var t = slipText();
    var win = window.open('about:blank', '_blank');
    copyText(t).then(function (ok) {
      if (ok) {
        say('Đã chép phiếu. Dán vào khung chat Zalo rồi gửi.');
        if (win) win.location.href = ZALO; else location.href = ZALO;
      } else {
        if (win) win.close();
        say('Trình duyệt chặn chép tự động. Chép nội dung phiếu rồi mở Zalo.');
        details.open = true; textEl.value = t; details.scrollIntoView({ block: 'center' }); textEl.focus(); textEl.select();
      }
    });
  }
  goBtn.addEventListener('click', function () { if (slip.length) sendSlip(); });
  /* every other Zalo link takes the slip with it, once there is one */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="' + ZALO + '"]');
    if (!a || !slip.length) return;
    e.preventDefault();
    sendSlip();
  });

  /* ------------------------------------------------------- frame loop -- */
  function frame(t) {
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
    var hp = heroP();
    if (heroOn || hp < 1) paintHero(hp);
    if (ctx && heroOn) drawDust(t);
    if (!reduce) {
      var P = peakP();
      var r = peak.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        show(Math.min(8, Math.floor(P.p * 9)));
        giant.style.setProperty('--gy', (((P.p * 9) % 1) - 0.5) * -46 + 'px');
      }
    }
    barState();
    requestAnimationFrame(frame);
  }
  show(0);
  render();
  paintHero(heroP());
  requestAnimationFrame(frame);
})();

/* Falling mai blossoms: a few, slow, never under the pointer's way. */
(function () {
  'use strict';
  var cv = document.getElementById('petals');
  if (!cv) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.remove(); return; }
  var ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), P = [], W = 0, H = 0;
  function make(top) {
    var flower = Math.random() < 0.45;
    return { x: Math.random() * W, y: top ? -20 * dpr - Math.random() * H * 0.3 : Math.random() * H,
      s: (flower ? 5 + Math.random() * 4 : 3 + Math.random() * 3) * dpr, f: flower,
      vy: (0.25 + Math.random() * 0.45) * dpr, sw: Math.random() * 6.28, sa: 0.4 + Math.random() * 0.8,
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02, a: 0.55 + Math.random() * 0.35 };
  }
  function size() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    var n = innerWidth < 700 ? 9 : 16; P = [];
    for (var i = 0; i < n; i++) P.push(make(false));
  }
  function petal(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a;
    ctx.fillStyle = '#F2C14E';
    if (p.f) {
      for (var k = 0; k < 5; k++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.ellipse(0, -p.s * 0.55, p.s * 0.36, p.s * 0.52, 0, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = '#9A4A0C'; ctx.beginPath(); ctx.arc(0, 0, p.s * 0.22, 0, 6.283); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.5, p.s, 0, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }
  function tick(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      p.y += p.vy; p.x += Math.sin(t * 0.0008 + p.sw) * p.sa * dpr * 0.6; p.r += p.vr;
      if (p.y > H + 20 * dpr) P[i] = make(true);
      petal(p);
    }
    requestAnimationFrame(tick);
  }
  size(); addEventListener('resize', size);
  requestAnimationFrame(tick);
})();

/* Finale "Khai xuân". Pinned for two viewports; scroll scrubs every layer:
   couplets unroll, lanterns drop, 2027 settles, the wish rises word by word,
   mai branches grow and bloom, then the CC seal is pressed. Fireworks are
   launched when the scroll crosses each mark and keep going while the
   page holds on the last frame. */
(function () {
  'use strict';
  var fin = document.getElementById('chuc');
  if (!fin) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var $$ = function (s) { return Array.prototype.slice.call(fin.querySelectorAll(s)); };

  var stick = document.getElementById('finStick');
  var stamp = document.getElementById('finStamp');
  var words = $$('.wish__title .w');
  var lans = $$('.flan');
  var cps = $$('.couplet');
  var blooms = [$$('.fbranch--l .bl'), $$('.fbranch--r .bl')];
  /* main limb first, then each twig from the point where it leaves the limb */
  var GROW = [[0.44, 0.58], [0.51, 0.62], [0.56, 0.67], [0.48, 0.58], [0.54, 0.64]];
  var limbs = $$('.fbranch path');
  var landed = false;

  function measure() { cps.forEach(function (c) { c._h = c.querySelector('.couplet__paper').offsetHeight; }); }
  function prog() {
    var r = fin.getBoundingClientRect(), h = fin.offsetHeight;
    /* head start: the wish is already rising when the section fills the screen */
    return { p: h > innerHeight ? clamp(0.24 + (innerHeight - r.top) / h, 0, 1) : 1, vis: r.bottom > 0 && r.top < innerHeight };
  }
  function set(el, k, v) { el.style.setProperty(k, typeof v === 'number' ? v.toFixed(3) : v); }

  function paint(p) {
    cps.forEach(function (c, i) {
      var u = smooth(0.1 + i * 0.04, 0.3 + i * 0.04, p);
      set(c, '--u', u); set(c, '--uy', ((u - 1) * (c._h || 0)).toFixed(1) + 'px');
    });
    lans.forEach(function (l, i) { set(l, '--d', smooth(0.16 + i * 0.04, 0.3 + i * 0.04, p)); });
    set(stick, '--y', smooth(0.2, 0.46, p));
    set(stick, '--k', smooth(0.3, 0.36, p));
    words.forEach(function (w, i) { var at = 0.33 + i * 0.3 / words.length; set(w, '--t', smooth(at, at + 0.1, p)); });
    limbs.forEach(function (l, i) { var w = GROW[i % 5]; var v = smooth(w[0], w[1], p); l.style.strokeDashoffset = (1 - v).toFixed(3); l.style.opacity = v > 0.002 ? 1 : 0; });
    blooms.forEach(function (list) {
      list.forEach(function (b, i) { var v = smooth(0.54 + i * 0.016, 0.62 + i * 0.016, p); b.style.transform = 'scale(' + v.toFixed(3) + ')'; });
    });
    set(stick, '--sb', smooth(0.66, 0.73, p));
    var s = smooth(0.78, 0.85, p);
    set(stick, '--s', s);
    set(stick, '--fp', smooth(0.55, 0.92, p));
    if (s > 0.995 && !landed) {
      landed = true;
      if (!reduce) { var r = document.createElement('span'); r.className = 'finale__ring'; stamp.appendChild(r); setTimeout(function () { r.remove(); }, 900); }
    } else if (s < 0.5) landed = false;
  }

  measure();
  addEventListener('resize', measure);
  if (reduce) { paint(1); return; }

  /* fireworks */
  var cv = document.getElementById('fw'), c = cv.getContext && cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, bursts = [], flash = 0, lastAmb = 0, dirty = false;
  var COLS = ['#F0CF7A', '#FFE7A8', '#FF8A5B', '#F2C14E', '#FFC2B0', '#FFFFFF'];
  var MARKS = [
    { t: 0.5, x: 0.24, y: 0.30 }, { t: 0.56, x: 0.77, y: 0.24 }, { t: 0.62, x: 0.5, y: 0.17 },
    { t: 0.68, x: 0.34, y: 0.2 }, { t: 0.73, x: 0.68, y: 0.33 }, { t: 0.79, x: 0.18, y: 0.18 }, { t: 0.85, x: 0.84, y: 0.3 }
  ];
  MARKS.forEach(function (m) { m.on = false; });
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  size(); addEventListener('resize', size);

  function launch(x, y, now) {
    var n = W < 700 ? 46 : 72, parts = [], col = COLS[(Math.random() * COLS.length) | 0], col2 = COLS[(Math.random() * COLS.length) | 0];
    for (var i = 0; i < n; i++) parts.push({ a: i / n * Math.PI * 2 + Math.random() * 0.12, v: 0.55 + Math.random() * 0.45, c: Math.random() < 0.7 ? col : col2 });
    bursts.push({ x: x * W, y: y * H, sx: x * W + (Math.random() - 0.5) * 60, born: now, R: Math.min(W, H) * (W < 700 ? 0.3 : 0.26) * (0.8 + Math.random() * 0.4), parts: parts });
  }
  var RISE = 560, LIFE = 2600;
  function draw(now) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    bursts = bursts.filter(function (b) { return now - b.born < RISE + LIFE; });
    bursts.forEach(function (b) {
      var age = now - b.born;
      if (age < RISE) {
        var k = age / RISE, e = 1 - Math.pow(1 - k, 3);
        var x = b.sx + (b.x - b.sx) * e, y = H + (b.y - H) * e;
        c.strokeStyle = 'rgba(255,226,160,.85)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - (b.x - b.sx) * 0.04, y + 26 * (1 - k) + 8); c.stroke();
        return;
      }
      var q = (age - RISE) / LIFE;
      if (q < 0.06) flash = Math.max(flash, 1 - q / 0.06);
      var ex = 1 - Math.pow(1 - q, 3), q0 = Math.max(0, q - 0.09), ex0 = 1 - Math.pow(1 - q0, 3);
      var g = 70 * q * q, alpha = Math.pow(1 - q, 1.3);
      if (q < 0.25) {
        var core = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.R * 0.5);
        core.addColorStop(0, 'rgba(255,214,140,' + (0.35 * (1 - q / 0.25)).toFixed(3) + ')');
        core.addColorStop(1, 'rgba(255,200,120,0)');
        c.fillStyle = core; c.beginPath(); c.arc(b.x, b.y, b.R * 0.5, 0, Math.PI * 2); c.fill();
      }
      c.lineWidth = 2.6; c.lineCap = 'round';
      b.parts.forEach(function (pt) {
        var r1 = b.R * pt.v * ex, r0 = b.R * pt.v * ex0;
        var x1 = b.x + Math.cos(pt.a) * r1, y1 = b.y + Math.sin(pt.a) * r1 + g;
        var x0 = b.x + Math.cos(pt.a) * r0, y0 = b.y + Math.sin(pt.a) * r0 + 70 * q0 * q0;
        c.globalAlpha = alpha * (0.75 + 0.25 * Math.sin(now / 60 + pt.a * 7));
        c.strokeStyle = pt.c;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        if (q > 0.1) { c.fillStyle = pt.c; c.fillRect(x1 - 1.3, y1 - 1.3, 2.6, 2.6); }
      });
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  function frame(now) {
    var P = prog();
    if (P.vis) {
      paint(P.p);
      MARKS.forEach(function (m) {
        if (!m.on && P.p >= m.t) { m.on = true; launch(m.x, m.y, now); }
        else if (m.on && P.p < m.t - 0.03) m.on = false;
      });
      if (P.p > 0.88 && now - lastAmb > 1500) {
        lastAmb = now;
        launch(0.2 + Math.random() * 0.6, 0.14 + Math.random() * 0.2, now);
      }
    }
    if (c && bursts.length) { draw(now); dirty = true; }
    else if (c && dirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); dirty = false; }
    if (flash > 0.001 || P.vis) { flash *= 0.9; set(stick, '--fl', flash); }
    requestAnimationFrame(frame);
  }
  paint(prog().p);
  requestAnimationFrame(frame);
})();
