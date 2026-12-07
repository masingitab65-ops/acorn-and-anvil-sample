/* Shop page: filters, sort, 3D toggle, URL sync. Uses window.AA and window.CATALOG. */
(() => {
  const { $, $$, esc, card, rise } = window.AA;
  const items = window.CATALOG || [];
  const RANGES = {
    belts: ['Belts', 'Full grain veg tan leather, burnished by hand and stitched to our buckles.'],
    buckles: ['Buckles', 'Buckles for the belts we make.'],
    wallets: ['Outlaw wallets', 'Wallets named after the outlaws.'],
    aprons: ['Aprons', 'Two aprons: The Culinary Kilt and The Artisan’s Armour.'],
    bags: ['Bags', 'Leather bags and totes made by hand.'],
    hooks: ['Wall hooks', 'The Roaming Antelope hooks, one animal at a time.'],
    boards: ['Boards', 'Boards for carving, chopping, serving and pizza, plus a wax to look after them.'],
    fire: ['Fire & kitchen', 'Tools for the fire and the kitchen.'],
    desk: ['Desk & table', 'Leather for your desk and your table.']
  };
  const keys = Object.keys(RANGES);
  const low = it => Math.min(...it.variants.map(v => v.price));
  const state = { range: 'all', sort: 'featured', d3: false };

  const q = new URLSearchParams(location.search);
  if (keys.includes(q.get('range'))) state.range = q.get('range');
  if (['low', 'high'].includes(q.get('sort'))) state.sort = q.get('sort');
  state.d3 = q.get('3d') === '1';

  const grid = $('#grid'), count = $('#count'), sel = $('#sort'), t3 = $('#only3d');
  const sorter = list => {
    const l = list.slice();
    if (state.sort === 'low') l.sort((a, b) => low(a) - low(b));
    if (state.sort === 'high') l.sort((a, b) => low(b) - low(a));
    return l;
  };
  const cards = list => `<div class="cards">${sorter(list).map((it, i) => card(it).replace('<a class="card"', `<a class="card rise" style="--i:${i % 4}"`)).join('')}</div>`;

  const sync = () => {
    const p = new URLSearchParams();
    if (state.range !== 'all') p.set('range', state.range);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    if (state.d3) p.set('3d', '1');
    const s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  };

  const render = () => {
    const pool = items.filter(i => !state.d3 || i.model);
    const shown = state.range === 'all' ? pool : pool.filter(i => i.range === state.range);
    let html = '';
    const group = k => {
      const l = pool.filter(i => i.range === k);
      if (!l.length) return '';
      return `<div class="group rise"><h2>${RANGES[k][0]}</h2><p class="sub">${RANGES[k][1]}</p>${cards(l)}</div>`;
    };
    if (state.range === 'all') {
      keys.forEach(k => {
        html += group(k);
        if (k === 'buckles') html += '<div class="promo rise"><h2>Don\u2019t see yours? Design it.</h2><p>Tell us what you have in mind and we will make it for you.</p><a class="btn" href="forge.html">Design yours</a></div>';
      });
    } else {
      html = `<div class="group"><h2 class="sr">${RANGES[state.range][0]}</h2><p class="sub">${RANGES[state.range][1]}</p>${shown.length ? cards(shown) : ''}</div>`;
    }
    if (!shown.length) html = '<p class="empty">Nothing here matches. Try another range, or switch off the 3D filter.</p>' + (state.range === 'all' ? '' : '');
    grid.innerHTML = html;
    count.textContent = `Showing ${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}`;
    $$('#ranges .opt').forEach(b => b.setAttribute('aria-pressed', b.dataset.range === state.range));
    t3.setAttribute('aria-pressed', state.d3);
    sel.value = state.sort;
    rise(grid);
    sync();
  };

  $('#ranges').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    state.range = b.dataset.range; render();
  });
  t3.addEventListener('click', () => { state.d3 = !state.d3; render(); });
  sel.addEventListener('change', () => { state.sort = sel.value; render(); });
  render();
})();
