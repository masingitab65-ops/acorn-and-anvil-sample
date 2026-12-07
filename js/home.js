/* Home: the bench tabs, Wanted posters, the paragraph that fills as you scroll, and the last line of stitching. */
(() => {
  const { $, $$, esc, byId, priceOf, calm } = AA;

  /* ---------- bench ---------- */
  const PIECES = [
    ['Buckle', 'western-belt-buckles', { metal: 'Brass' }, [['Metal', 'Brass, copper or aluminium'], ['Look for', 'Scrollwork around the acorn and anvil']]],
    ['Belt', 'leather-dress-belt', { metal: 'Copper', leather: 'Black' }, [['Leather', 'Full grain, vegetable tanned'], ['Look for', 'The acorn rivet on the keeper']]],
    ['Wallet', 'jesse-james', {}, [['Holds', '4 cards, notes in a brass clip'], ['Look for', 'Stitching done by hand']]],
    ['Apron', 'the-culinary-kilt', {}, [['Leather', 'Full grain pull-up, Tobacco'], ['Look for', 'Bottle opener and tong holder']]],
    ['Bag', 'the-bushwalker', {}, [['Leather', 'Full grain, vegetable tanned'], ['Look for', 'Not a stitch anywhere']]],
    ['Wall hook', 'roaming-antelope-wall-hooks-kudu', {}, [['Steel', '3mm mild steel, matt black'], ['Size', '130mm x 250mm']]],
    ['Board', 'pizza-board', {}, [['Wood', 'Solid beech, 30mm thick'], ['Size', '360 x 330mm']]],
  ];
  const tabs = $('.tabs'), stage = $('#bench'); let want = 0;
  const spec = i => { const it = byId(PIECES[i][1]); return { kind: it.model, ...it.params, ...PIECES[i][2] }; };
  const tell = i => { const [, id, , rows] = PIECES[i], it = byId(id); $('#spec').innerHTML = `<h3>${esc(it.title.replace('Roaming Antelope Wall Hooks - ', 'Wall hook: '))}</h3><dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}<div><dt>Price</dt><dd>${priceOf(it)}</dd></div></dl><a class="btn iron" href="product.html?item=${id}" style="justify-self:start">See this piece</a>`; };
  tabs.innerHTML = PIECES.map((p, i) => `<button type="button" class="opt" data-i="${i}" aria-pressed="${!i}">${p[0]}</button>`).join(''); tell(0);
  const flat = i => { const p = $('.poster', stage), it = byId(PIECES[i][1]); p.src = `images/shop/${it.photos[0]}.webp`; p.alt = it.title; };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; want = +b.dataset.i; $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', x === b)); tell(want); if (stage.viewer) stage.viewer.show(spec(want)); else flat(want); });
  stage.addEventListener('ready3d', () => { if (!stage.viewer) flat(want); else if (want) stage.viewer.show(spec(want)); });

  /* ---------- Wanted posters: the stories are the shop's own, shortened ---------- */
  const OUTLAWS = [
    ['butch-cassidy', 'Butch Cassidy', 'A butcher turned train robber. He led the Wild Bunch on a robbing spree across the United States, with the law in hot pursuit, before escaping to South America.', 'Holds 6 cards, with two inserts for cash and slips.'],
    ['jesse-james', 'Jesse James', 'A preacher\'s son who took to robbing banks and coaches. He lived undetected under the name Tom Howard until one of his own gang turned on him for the reward.', 'Holds 4 cards, with a solid brass clip for notes.'],
    ['billy-the-kid', 'Billy the Kid', 'Orphaned at 15 and quick with a gun. He kept escaping from jail until Lawman Pat Garrett caught up with him on 15 July 1881.', 'Holds 4 cards, with a slot for cash.'],
    ['bonnie-parker', 'Bonnie Parker', 'Blue eyed and armed with a machine gun. She and Clyde Barrow robbed their way through the 1930s, until the law stopped them on 23 May 1934.', 'Holds 6 cards, with a zip section for coins.'],
  ];
  $('#wanted').innerHTML = OUTLAWS.map(([id, name, story, holds]) => { const it = byId(id); return `<article class="poster3"><div class="flip"><div class="face front"><span class="w1">Wanted</span><img src="images/shop/${it.photos[0]}-sm.webp" width="600" height="600" loading="lazy" alt="${name} leather wallet"><h3>${name}</h3><span class="rw">Reward ${priceOf(it)}</span><button type="button" class="go">Read the story</button></div><div class="face back" inert><div style="display:grid;gap:12px"><h3>${name}</h3><p>${story}</p><p><b>${holds}</b></p></div><div style="display:grid;gap:8px"><a class="go" href="product.html?item=${id}">See the wallet</a><button type="button" class="go alt">Turn back</button></div></div></div></article>`; }).join('');
  $('#wanted').addEventListener('click', e => { if (!e.target.matches('button.go')) return; const p = e.target.closest('.poster3'), on = p.classList.toggle('on'), [f, b] = $$('.face', p); f.inert = on; b.inert = !on; setTimeout(() => $(on ? 'a.go' : 'button.go', on ? b : f).focus({ preventScroll: true }), 120); });

  if (calm) return;
  /* ---------- words fill as you scroll; they stay readable before ---------- */
  const creed = $('#creed'); creed.innerHTML = creed.textContent.split(' ').map(w => `<span>${esc(w)}</span>`).join(' '); const words = $$('span', creed), path = $('.last .cut'), last = $('.last svg'); let raf = 0;
  const fill = () => {
    raf = 0; const r = creed.getBoundingClientRect(), p = (innerHeight * .86 - r.top) / (r.height + innerHeight * .34);
    words.forEach((w, i) => { w.style.opacity = Math.min(1, Math.max(.5, .5 + (p * words.length - i) * .2)); });
    const q = (innerHeight * .98 - last.getBoundingClientRect().top) / (innerHeight * .34); path.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, q));
  };
  addEventListener('scroll', () => raf ||= requestAnimationFrame(fill), { passive: true }); fill();
})();
