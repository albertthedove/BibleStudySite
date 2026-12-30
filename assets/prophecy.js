/* Prophecies fulfilled: arcs from Old Testament passages to their New Testament fulfilment */
(async function () {
  const D = await VB.getJSON('data/prophecies.json');
  const esc = VB.esc, svg = document.getElementById('arcs');
  VB.transSwitch();
  const OTEND = D.books[38].x1, BASE = 330;
  // the OT gets 58% of the width, the NT 38%, so the NT books can be told apart
  const X = p => p <= OTEND ? 20 + (p / OTEND) * 560 : 610 + ((p - OTEND) / (1 - OTEND)) * 370;
  const groups = [['Law', 0, 4], ['History', 5, 16], ['Poetry', 17, 21], ['Prophets', 22, 38], ['Gospels', 39, 42], ['Acts', 43, 43], ['Letters', 44, 64], ['Rev.', 65, 65]];
  let h = `<line class="base" x1="20" x2="980" y1="${BASE}" y2="${BASE}"/>`;
  D.books.forEach((b, i) => { const x0 = X(b.x0), x1 = X(b.x1); h += `<rect class="bk ${i % 2 ? 'alt' : ''}" x="${x0.toFixed(1)}" y="${BASE - 5}" width="${Math.max(.8, x1 - x0 - .6).toFixed(1)}" height="10"><title>${esc(b.n)}</title></rect>`; });
  groups.forEach(([n, a, z]) => { const x = (X(D.books[a].x0) + X(D.books[z].x1)) / 2; h += `<text class="glbl" x="${x.toFixed(1)}" y="${BASE + 30}" text-anchor="middle">${n}</text>`; });
  h += `<text class="tlbl" x="300" y="${BASE + 58}" text-anchor="middle">OLD TESTAMENT</text><text class="tlbl" x="795" y="${BASE + 58}" text-anchor="middle">NEW TESTAMENT</text>`;
  const arc = (a, b) => { const x1 = X(a), x2 = X(b), m = (x1 + x2) / 2, r = Math.max(40, (x2 - x1) * .52); return `M${x1.toFixed(1)},${BASE} Q${m.toFixed(1)},${(BASE - r * 1.1).toFixed(1)} ${x2.toFixed(1)},${BASE}`; };
  D.items.forEach((it, i) => it.ntpos.forEach((p, j) => {
    const d = arc(it.otpos, p);
    h += `<g class="st-${it.stage}" data-i="${i}"><path class="arc${j ? ' extra' : ''}" d="${d}" ${j ? 'stroke-dasharray="5 4"' : ''}/><path class="hit" d="${d}"><title>${esc(it.t)}: ${esc(it.ot.ref)} → ${esc(it.nt[j].ref)}</title></path></g>`;
  }));
  svg.setAttribute('viewBox', `0 ${BASE - 240} 1000 310`);
  svg.innerHTML = h;
  document.getElementById('legend').innerHTML = Object.entries(D.stages).map(([k, v]) => `<span class="st-${k}"><i></i>${esc(v)}</span>`).join('') + '<span>Dashed: the same passage quoted again elsewhere</span>';
  let stage = '', sel = 0;
  const st = document.getElementById('fst');
  st.innerHTML = `<button type="button" data-s="" aria-pressed="true">All (${D.items.length})</button>` + Object.entries(D.stages).map(([k, v]) => `<button type="button" data-s="${k}" aria-pressed="false">${esc(v)}</button>`).join('');
  const list = document.getElementById('plist'), det = document.getElementById('detail');
  function renderList() {
    let out = '';
    Object.entries(D.stages).forEach(([k, v]) => {
      if (stage && stage !== k) return;
      out += `<h3>${esc(v)}</h3>` + D.items.map((it, i) => it.stage === k ? `<button type="button" class="st-${k}" data-i="${i}" aria-pressed="${i === sel}">${esc(it.t)}<small>${esc(it.ot.ref)} → ${esc(it.nt.map(n => n.ref).join('; '))}</small></button>` : '').join('');
    });
    list.innerHTML = out;
    svg.querySelectorAll('g[data-i]').forEach(g => {
      const it = D.items[+g.dataset.i];
      g.querySelector('.arc').classList.toggle('dim', !!stage && it.stage !== stage);
      g.querySelector('.arc').classList.toggle('sel', +g.dataset.i === sel);
    });
  }
  function select(i, scroll) {
    sel = i; const it = D.items[i];
    det.className = 'panel pdetail st-' + it.stage;
    det.innerHTML = `<span class="badge">${esc(D.stages[it.stage])}</span><h2>${esc(it.t)}</h2>
      <div class="pcols"><div><h3>Promised</h3>${VB.verse(it.ot)}</div><div class="arrow" aria-hidden="true">→</div>
      <div><h3>Fulfilled in Jesus</h3>${it.nt.map(v => VB.verse(v)).join('')}</div></div>
      <p class="how">The New Testament introduces it with: <i>“${esc(it.how)}”</i> (KJV).${it.note ? ' ' + esc(it.note) : ''}</p>`;
    renderList();
    history.replaceState(null, '', '?p=' + i);
    if (scroll) det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  svg.addEventListener('click', e => { const g = e.target.closest('g[data-i]'); if (g) select(+g.dataset.i, true); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(+b.dataset.i, true); });
  st.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); stage = b.dataset.s;
    if (stage && D.items[sel].stage !== stage) select(D.items.findIndex(x => x.stage === stage)); else renderList();
  });
  const q = +VB.q.get('p');
  select(q >= 0 && q < D.items.length ? q : 0);
})();
