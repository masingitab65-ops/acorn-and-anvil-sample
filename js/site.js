/* Shared shell: menu, cart, strap scroll bar, hammer, reveals, 3D loader. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement; root.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERSION = new URL(document.currentScript.src).search;
  const PHONE = '27834680055';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'R' + Math.round(n).toLocaleString('en-ZA').replace(/[\s ,]/g, ' ');
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
  const ACORN = '<svg viewBox="0 0 100 110" fill="currentColor" aria-hidden="true"><path d="M44 4h12l-2 15c22 2 36 12 38 24 1 6-3 8-9 8H17c-6 0-10-2-9-8 2-12 16-22 38-24zM15 58h70c1 22-12 36-29 42l-6 8-6-8C27 94 14 80 15 58z"/></svg>';
  const byId = id => (window.CATALOG || []).find(i => i.id === id);
  const priceOf = it => { const p = it.variants.map(v => v.price), lo = Math.min(...p); return (Math.max(...p) > lo ? 'From ' : '') + money(lo); };
  const card = it => `<a class="card" href="product.html?item=${it.id}">${it.model ? '<span class="b3d">Turn it in 3D</span>' : ''}<img src="images/shop/${it.photos[0]}-sm.webp" width="${it.sizes[0][0]}" height="${it.sizes[0][1]}" loading="lazy" alt="${esc(it.title)}"><div><h3>${esc(it.title.replace('Roaming Antelope Wall Hooks - ', 'Wall Hook: '))}</h3><b>${priceOf(it)}</b></div></a>`;

  /* ---------- loading screen: let the hammer land, then lift off on a strike ---------- */
  const load = $('#load'), hold = []; // 3D that should be standing before the curtain lifts
  if (root.classList.contains('loading')) {
    const T = 780, first = 320, t0 = performance.now(), done = () => { load.classList.add('out'); root.classList.remove('loading'); setTimeout(() => load.remove(), 600); };
    const ready = Promise.race([Promise.all([document.readyState === 'complete' || new Promise(r => addEventListener('load', r)), document.fonts?.ready]).then(() => Promise.allSettled(hold)), new Promise(r => setTimeout(r, 5500))]);
    ready.then(() => { const hit = $('.sledge', load).getAnimations()[0], now = calm ? 600 : Math.max(0, first + T + 60 - (performance.now() - t0)); setTimeout(() => setTimeout(done, hit ? T - (hit.currentTime + 460) % T + 50 : 0), now); });
  }
  const SMITHY = $('.smithy', load)?.cloneNode(true), smithy = el => SMITHY && el.append(SMITHY.cloneNode(true));

  /* ---------- menu ---------- */
  const burger = $('.burger'), nav = $('.top nav');
  burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));

  /* ---------- cart ---------- */
  let cart = store.get('aa-cart') || [];
  const drawer = $('.cart');
  const draw = () => {
    const n = cart.reduce((a, l) => a + l.qty, 0);
    $$('.count').forEach(c => c.textContent = n || '');
    if (!drawer) return;
    $('.lines', drawer).innerHTML = cart.length ? cart.map((l, i) => `<div class="line"><img src="images/shop/${esc(l.photo)}-sm.webp" width="78" height="78" alt=""><div><b>${esc(l.title)}</b><small>${esc(l.opts.join(', '))}</small><span class="qty"><button data-d="-1" data-i="${i}" aria-label="One less ${esc(l.title)}">−</button><output>${l.qty}</output><button data-d="1" data-i="${i}" aria-label="One more ${esc(l.title)}">+</button></span></div><b>${money(l.price * l.qty)}</b></div>`).join('') : '<p style="padding:30px 0">Nothing on the bench yet. <a class="link" href="shop.html">Browse the shop</a></p>';
    $('.sum b', drawer).textContent = money(cart.reduce((a, l) => a + l.qty * l.price, 0));
    $('.checkout', drawer).hidden = !cart.length;
  };
  const addToCart = line => {
    const same = cart.find(l => l.variant === line.variant);
    same ? same.qty++ : cart.push({ ...line, qty: 1 });
    store.set('aa-cart', cart); draw();
    if (calm) return drawer.showModal();
    const s = document.createElement('div'); s.className = 'stampbox'; s.innerHTML = `<div class="patch">${ACORN}</div>`; document.body.append(s);
    setTimeout(() => ring(150, .5), 360);
    setTimeout(() => { s.remove(); drawer.showModal(); }, 850);
  };
  drawer?.addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (b) { const l = cart[b.dataset.i]; l.qty += +b.dataset.d; if (l.qty < 1) cart.splice(b.dataset.i, 1); store.set('aa-cart', cart); draw(); }
    if (e.target === drawer || e.target.closest('.shut')) drawer.close();
    if (e.target.closest('.checkout')) { $('.demo', drawer).hidden = false; }
  });
  $$('.open-cart').forEach(b => b.addEventListener('click', () => drawer.showModal()));
  draw();

  /* ---------- sound (off until asked for) ---------- */
  let ac, loud = store.get('aa-sound') === true;
  const ring = (f = 1, vol = 1) => {
    if (!loud) return;
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const low = f > 10; // a thud for the stamp, a ring for the hammer
    (low ? [[f, .12]] : [[2150, .5], [3380, .32], [5120, .2], [840, .08]]).forEach(([hz, d], i) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz * (1 + Math.random() * .01);
      g.gain.setValueAtTime(.06 * vol / (i + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    });
  };
  const sb = $('.sound'), label = () => { if (sb) { sb.textContent = loud ? 'Turn anvil sound off' : 'Turn anvil sound on'; sb.setAttribute('aria-pressed', loud); } };
  sb?.addEventListener('click', () => { loud = !loud; store.set('aa-sound', loud); label(); ring(); }); label();

  /* ---------- hammer ---------- */
  // an open cart sits above the page and has its own coordinates
  const host = () => { const d = $('dialog[open]'), q = d?.getBoundingClientRect(); return d ? [d, q.left, q.top] : [document.body, 0, 0]; };
  const sparks = (px, py) => {
    if (calm) return; const [on, ox, oy] = host(), x = px - ox, y = py - oy;
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('i'); s.className = 'spark'; on.append(s);
      const a = -Math.PI * (.08 + .84 * Math.random()), d = 26 + Math.random() * 44, r = a + Math.PI / 2;
      s.animate([{ transform: `translate(${x}px,${y}px) rotate(${r}rad)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d + 18}px) rotate(${r}rad) scaleY(.3)`, opacity: 0 }], { duration: 280 + Math.random() * 220, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove();
    }
  };
  const HIT = 'a,button,summary,label,input[type=range],[data-hit]', TYPE = 'input:not([type=range],[type=checkbox],[type=radio]),textarea,select', HAMMER = '<svg viewBox="0 0 74 60" aria-hidden="true"><path d="M20 25c14 0 34-1 49 2 3 1 3 6 0 7-15 3-35 2-49 2z" fill="#9a6234" stroke="#3b2211" stroke-width="1.5"/><path d="M26 28.500c12-.8 26-.6 40 1" stroke="#d09a64" stroke-width="1.500" fill="none"/><path d="M11 9q5-5 10 0l2 12v19l2 4v6H7v-6l2-4V21z" fill="#5d6166" stroke="#17181a" stroke-width="1.500"/><path d="M12 11l-1 12v17" stroke="#b9c0c6" stroke-width="2" fill="none"/><path d="M8 48h16" stroke="#d7dce0" stroke-width="2"/></svg>';
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) {
    const h = document.createElement('div'), aim = document.createElement('i'); h.className = 'hammer'; aim.className = 'aim'; h.innerHTML = HAMMER; document.body.append(h, aim);
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('smith'); const t = e.target.closest ? e.target : document.body, [on, ox, oy] = host();
      const quiet = t.closest(TYPE + ',.stage canvas,.strap');
      h.style.transform = aim.style.transform = `translate(${e.clientX - ox}px,${e.clientY - oy}px)`;
      h.classList.toggle('on', !quiet); aim.classList.toggle('on', !quiet); if (h.parentNode !== on) on.append(h, aim);
    }, { passive: true });
    root.addEventListener('mouseleave', () => { h.classList.remove('on'); aim.classList.remove('on'); });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && h.classList.contains('on')) { h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); } }, { passive: true });
  }
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.target.closest?.(HIT)) { setTimeout(() => sparks(e.clientX, e.clientY), 80); ring(); } }, { passive: true });

  /* on a touch screen the hammer drops where you tap; a swipe is left alone */
  let finger = null, tapped = 0;
  const strike = (x, y) => {
    $$('.hammer.tap').forEach(o => o.remove()); const [on, ox, oy] = host(), h = document.createElement('div'); h.className = 'hammer tap'; h.innerHTML = HAMMER; on.append(h);
    const at = `translate(${x - ox}px,${y - oy}px) scale(${x > innerWidth - 90 ? -1.25 : 1.25},1.25)`; // swings from the other side near the right edge
    h.animate([{ transform: at, opacity: 0 }, { transform: at, opacity: 1, offset: .08 }, { transform: at, opacity: 1, offset: .74 }, { transform: at, opacity: 0 }], { duration: 480, fill: 'forwards' }).onfinish = () => h.remove();
    h.firstElementChild.animate([{ transform: 'rotate(48deg)', easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: 'rotate(0)', offset: .27 }, { transform: 'rotate(10deg)', offset: .42 }, { transform: 'rotate(0)', offset: .56 }, { transform: 'rotate(22deg)' }], { duration: 480, fill: 'forwards' });
    setTimeout(() => sparks(x, y), 130);
  };
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') finger = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.timeStamp, on: e.target } : null; }, { passive: true, capture: true });
  addEventListener('pointercancel', () => finger = null, { passive: true, capture: true });
  addEventListener('pointerup', e => {
    const f = finger; finger = null; if (!f || e.pointerType === 'mouse' || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 12 || e.timeStamp - f.t > 700 || f.on.closest?.(TYPE + ',input[type=range]')) return;
    tapped = e.timeStamp; ring(); if (!calm) strike(e.clientX, e.clientY);
  }, { passive: true, capture: true });
  // let the blow land before leaving for another page of this site
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (calm || !a || e.defaultPrevented || e.timeStamp - tapped > 400 || a.target || a.origin !== location.origin || (a.pathname === location.pathname && a.hash)) return; e.preventDefault(); setTimeout(() => location.href = a.href, 190); });

  /* ---------- strap that unrolls as you scroll ---------- */
  const strap = $('.strap');
  if (strap) {
    const cv = $('canvas', strap), c = cv.getContext('2d'); let W, H, marks = [], raf = 0, small;
    const max = () => Math.max(1, root.scrollHeight - innerHeight);
    const paint = () => {
      raf = 0; const p = Math.min(1, Math.max(0, scrollY / max())), dpr = Math.min(2, devicePixelRatio || 1);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const sw = small ? 8 : 21, x = small ? 3 : 5, bk = small ? 0 : 30, r0 = small ? 11 : 21, r1 = small ? 3 : 6;
      const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * p), end = H - bk - r * 2, y = 6 + (end - 6) * p;
      c.strokeStyle = 'rgba(160,140,120,.28)'; c.lineWidth = 2; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(x + sw / 2, 6); c.lineTo(x + sw / 2, H - bk); c.stroke(); c.setLineDash([]);
      // flat strap
      let g = c.createLinearGradient(x, 0, x + sw, 0); g.addColorStop(0, '#5b3117'); g.addColorStop(.18, '#a7683a'); g.addColorStop(.6, '#b8753f'); g.addColorStop(1, '#69391b');
      c.fillStyle = g; c.beginPath(); c.roundRect(x, 0, sw, y + r, [sw / 2, sw / 2, 0, 0]); c.fill();
      if (!small) {
        c.strokeStyle = '#f2d9b4'; c.lineWidth = 1.2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(x + 3.5, 12); c.lineTo(x + 3.5, y + r); c.moveTo(x + sw - 3.5, 12); c.lineTo(x + sw - 3.5, y + r); c.stroke(); c.setLineDash([]);
        for (const m of marks) { const my = 6 + (H - bk - r1 * 2 - 6) * m; if (my < y + r * .4) { c.fillStyle = '#1a0f08'; c.beginPath(); c.arc(x + sw / 2, my, 3.1, 0, 7); c.fill(); c.strokeStyle = '#d9b25f'; c.lineWidth = 1.3; c.stroke(); } }
        // buckle waiting at the bottom
        c.strokeStyle = '#8d6a28'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 2, H - bk + 3, sw + 4, bk - 7, 5); c.stroke(); c.strokeStyle = '#e6c477'; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.moveTo(x + sw / 2, H - bk + 4); c.lineTo(x + sw / 2, H - 5); c.strokeStyle = '#e6c477'; c.lineWidth = 2.5; c.stroke();
      }
      // the roll: a cylinder seen slightly from the right
      const cy = y + r, k = .42, cx = x + sw;
      g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#8a5029'); g.addColorStop(.3, '#cf8c55'); g.addColorStop(.62, '#8f542b'); g.addColorStop(1, '#3f200f');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, cy, r * k * .5, r, 0, Math.PI / 2, Math.PI * 1.5); c.lineTo(cx, cy - r); c.lineTo(cx, cy + r); c.fill();
      c.fillStyle = '#5a3118'; c.beginPath(); c.ellipse(cx, cy, r * k, r, 0, 0, 7); c.fill();
      const turns = Math.max(1.2, r / (small ? 2.6 : 4)), spin = p * 26; c.strokeStyle = '#d79b66'; c.lineWidth = small ? .8 : 1.3; c.beginPath();
      for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * turns * 6.283 + spin, q = t * r * .95; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q * k, cy + Math.sin(a) * q); } c.stroke();
    };
    const ask = () => raf ||= requestAnimationFrame(paint);
    const size = () => { const b = strap.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); small = b.width < 30; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; marks = $$('main > section').map(s => Math.min(1, (s.getBoundingClientRect().top + scrollY - 90) / max())).filter(m => m > .02); paint(); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', size); new ResizeObserver(size).observe(document.body); size();
    let drag = false; const to = e => { const b = strap.getBoundingClientRect(); scrollTo({ top: max() * Math.min(1, Math.max(0, (e.clientY - b.top - 16) / (b.height - 60))), behavior: 'instant' }); };
    strap.addEventListener('pointerdown', e => { drag = true; strap.setPointerCapture(e.pointerId); to(e); });
    strap.addEventListener('pointermove', e => drag && to(e)); strap.addEventListener('pointerup', () => drag = false); strap.addEventListener('pointercancel', () => drag = false);
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  const rise = (r = document) => $$('.rise:not(.in)', r).forEach(e => io.observe(e)); rise();

  /* ---------- 3D loader: fetched once, only when a stage is near the screen ---------- */
  let lib; const load3D = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/aa3d.js' + VERSION; s.onload = () => ok(window.AA3D); s.onerror = no; document.head.append(s); });
  const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
  const mount = async (el, spec, opt) => { if (!hasGL()) { el.classList.add('flat'); return null; } el.classList.add('warming'); const A = await load3D(); const v = new A.Viewer(el, opt); await v.show(spec); el.classList.add('live'); return v; };
  /* When to build 3D. It keeps the processor busy for a moment, so never in the middle of a swipe.
     Behind the loading screen: at once. Touch: as soon as the page has loaded and the finger is still. Mouse: on first movement. */
  let moved = 0, down = 0; addEventListener('scroll', () => moved = performance.now(), { passive: true }); addEventListener('touchstart', () => down = 1, { passive: true }); ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { down = 0; moved = performance.now(); }, { passive: true }));
  const still = () => new Promise(ok => { const look = () => !down && performance.now() - moved > 350 ? ok() : setTimeout(look, 120); look(); });
  const settle = (go, wait = 4500) => {
    if (root.classList.contains('loading')) { hold.push(Promise.resolve(go())); return; }
    if (matchMedia('(pointer: coarse)').matches) { const then = () => setTimeout(() => still().then(go), 200); document.readyState === 'complete' ? then() : addEventListener('load', then); return; }
    const on = ['pointermove', 'pointerdown', 'keydown', 'scroll'], start = () => { if (start.done) return; start.done = 1; on.forEach(n => removeEventListener(n, start)); go(); }; on.forEach(n => addEventListener(n, start, { passive: true })); setTimeout(start, wait);
  };
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; near.unobserve(e.target);
    const go = () => mount(e.target, JSON.parse(e.target.dataset.model), JSON.parse(e.target.dataset.opt || '{}')).then(v => { e.target.viewer = v; e.target.dispatchEvent(new CustomEvent('ready3d', { detail: v })); }).catch(err => { e.target.classList.add('flat'); console.warn('3D unavailable', err); });
    e.target.dataset.eager !== undefined ? go() : settle(go);
  }), { rootMargin: '300px' });
  $$('.stage[data-model]').forEach(s => near.observe(s));

  window.AA = { $, $$, esc, money, wa, store, byId, priceOf, card, addToCart, rise, mount, smithy, settle, load3D, hasGL, calm, sparks, ring, ACORN };
})();
