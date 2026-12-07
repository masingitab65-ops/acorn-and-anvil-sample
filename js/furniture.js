/* Furniture page: gallery, product dialog, WhatsApp quote form. Uses window.AA. */
(() => {
  const { $, $$, esc, wa, rise } = window.AA;
  // id | title | fact | price | category | tile shape | small [w,h] | full [w,h]
  const P = [
    ['f-patio-2', 'Patio table, 12 seater', 'Solid white oak, X legs', '', 'tables', 'big', [640, 480], [1280, 960]],
    ['f-bedside', 'Bedside table', 'Oak and duco, hairpin legs', '', 'storage', 't', [570, 760], [1125, 1500]],
    ['f-teak', 'Dining table, 10 seater', 'Solid 40mm Rhodesian teak', '', 'tables', 'w', [640, 480], [1500, 1125]],
    ['f-kiaat', 'Patio table, 8 seater', 'Solid kiaat', '', 'tables', 't', [570, 760], [1125, 1500]],
    ['f-games', 'Dining and games table', 'American ash wood', '', 'tables', 't', [570, 760], [768, 1024]],
    ['f-atomic', 'Atomic side table', 'Solid wood and steel', 'From R1 800', 'tables', '', [640, 650], [1260, 1280]],
    ['f-ofram', 'Coffee table', 'Black Ofram', '', 'tables', 't', [570, 760], [768, 1024]],
    ['f-stools', 'Obelisk stool', 'Full grain veg tanned leather and solid wood', 'From R2 600', 'seating', '', [640, 678], [1209, 1280]],
    ['f-cellar', 'Wine cellar', 'Solid oak and veneer', '', 'bars', 'big', [640, 480], [1280, 960]],
    ['f-entrance', 'Entrance console', 'Solid white oak on a steel frame', '', 'tables', 't', [570, 760], [768, 1024]],
    ['f-recliner', 'Reedbuck recliner chair', '', '', 'seating', '', [640, 547], [1280, 1094]],
    ['f-cupboards', 'Under counter cupboards', 'Solid white oak, built in', '', 'storage', 'w', [640, 480], [1280, 960]],
    ['f-console', 'Dining console', 'Solid white oak on a steel frame', '', 'tables', 't', [570, 760], [768, 1024]],
    ['f-dogbed', 'Bella Vita dog bed', 'Solid white beech, 600 x 800mm, removable patio fabric cover', 'From R2 250', 'seating', '', [640, 685], [959, 1027]],
    ['f-pizzabar-2', 'Mobile pizza bar', 'Solid woods, Caesarstone tops, stainless steel drop-ins', '', 'bars', 'w', [640, 480], [1500, 1125]],
    ['f-steps', 'Cube climbing drawer steps', 'Stained oak drawers', '', 'storage', 't', [570, 760], [1125, 1500]],
    ['f-coffeebar', 'Mobile coffee bar', 'Solid white oak with stainless steel tops', '', 'bars', '', [640, 480], [1024, 768]],
    ['f-entertainment', 'Entertainment unit', 'Solid French oak', '', 'storage', 'w', [640, 480], [1500, 1125]],
    ['f-backbar', 'Back bar', 'Mixed material', '', 'bars', '', [640, 480], [1024, 768]],
    ['f-crates', 'Wine crates', 'Solid American ash', '', 'storage', 'w', [640, 279], [915, 399]]
  ].map(([id, title, fact, price, cat, shape, sm, full]) => ({ id, title, fact, price: price || 'Price on quote', cat, shape, sm, full }));

  const mosaic = $('#mosaic'), count = $('#gcount'), dlg = $('#pdlg');
  let cat = 'all', current = null;

  const alt = p => `${p.title}${p.fact ? ', ' + p.fact.charAt(0).toLowerCase() + p.fact.slice(1) : ''}, made by Acorn & Anvil`;
  const show = () => {
    const list = P.filter(p => cat === 'all' || p.cat === cat);
    mosaic.innerHTML = list.map(p => `<button class="tile ${p.shape}" type="button" data-id="${p.id}" aria-haspopup="dialog"><img src="images/site/${p.id}-sm.webp" width="${p.sm[0]}" height="${p.sm[1]}" loading="lazy" alt="${esc(alt(p))}"><span class="cap"><b>${esc(p.title)}</b><small>${esc(p.price)}</small></span></button>`).join('');
    count.textContent = `Showing ${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
    $$('#gfilter .opt').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    rise(mosaic.parentNode);
  };
  $('#gfilter').addEventListener('click', e => { const b = e.target.closest('.opt'); if (b) { cat = b.dataset.cat; show(); } });

  mosaic.addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    const p = P.find(x => x.id === t.dataset.id); current = p;
    const img = $('#pd-img');
    img.src = `images/site/${p.id}.webp`; img.width = p.full[0]; img.height = p.full[1]; img.alt = alt(p);
    $('#pd-title').textContent = p.title;
    $('#pd-fact').textContent = p.fact; $('#pd-fact').hidden = !p.fact;
    $('#pd-price').textContent = p.price;
    dlg.showModal();
  });
  $('#pd-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('#pd-ask').addEventListener('click', () => {
    dlg.close();
    const piece = $('#q-piece'); if (current) piece.value = current.title;
    $('#e-piece').textContent = ''; $('#e-piece').closest('.field').removeAttribute('data-bad'); piece.removeAttribute('aria-invalid');
    $('#quote').scrollIntoView({ behavior: window.AA.calm ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => ($('#q-name').value ? $('#q-size') : $('#q-name')).focus({ preventScroll: true }), window.AA.calm ? 0 : 450);
  });

  /* ---------- quote form ---------- */
  const form = $('#qf'), status = $('#qstatus');
  const bad = (id, msg) => { const i = $('#' + id), e = $('#e-' + id.slice(2)); e.textContent = msg; i.closest('.field').toggleAttribute('data-bad', !!msg); msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); return !msg; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => form.elements[n].value.trim();
    const okName = bad('q-name', v('name') ? '' : 'Please tell us your name.');
    const okPiece = bad('q-piece', v('piece') ? '' : 'Please say which piece you want.');
    if (!okName || !okPiece) { status.textContent = 'Please fix the fields above.'; (okName ? $('#q-piece') : $('#q-name')).focus(); return; }
    const lines = ['Hello Grant, I would like a quote for furniture.', '', `Name: ${v('name')}`];
    [['Suburb', 'suburb'], ['Piece', 'piece'], ['Rough size', 'size'], ['Wood or finish', 'wood'], ['Message', 'message']].forEach(([l, n]) => { if (v(n)) lines.push(`${l}: ${v(n)}`); });
    const url = wa(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
    status.innerHTML = `WhatsApp should open in a new tab. If it did not, <a href="${esc(url)}" target="_blank" rel="noopener">tap here to send your message</a>.`;
  });
  ['q-name', 'q-piece'].forEach(id => $('#' + id).addEventListener('input', () => { if ($('#' + id).value.trim()) bad(id, ''); }));

  show();
})();
