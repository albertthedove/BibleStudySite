/* Seven churches of Revelation: map, summary table and a card per church */
(async function () {
  const [D, LAND] = await Promise.all([VB.getJSON('data/seven-churches.json'), VB.getJSON('data/land.json')]);
  const esc = VB.esc, C = D.churches;
  VB.transSwitch();
  const W = 900, H = 700, LON0 = 25.9, LON1 = 29.7, KX = W / (LON1 - LON0), KY = KX / Math.cos(38.3 * Math.PI / 180), LAT1 = 39.45;
  const xy = (lon, lat) => [(lon - LON0) * KX, (LAT1 - lat) * KY];
  // land outline from the site's built-in Natural Earth data, clipped to the view by the SVG itself
  let land = '';
  LAND.features.forEach(f => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    polys.forEach(poly => {
      const ring = poly[0];
      if (!ring.some(([lo, la]) => lo > LON0 - 1 && lo < LON1 + 1 && la > 36 && la < 40.5)) return;
      land += 'M' + ring.map(([lo, la]) => xy(lo, la).map(n => n.toFixed(1)).join(',')).join('L') + 'Z';
    });
  });
  const P = c => xy(c.ll[1], c.ll[0]);
  const lab = { ephesus: [-18, 6, 'end'], smyrna: [-18, 6, 'end'], pergamos: [18, 6, 'start'], thyatira: [18, 6, 'start'], sardis: [18, 6, 'start'], philadelphia: [18, 22, 'start'], laodicea: [0, 42, 'middle'] };
  const pm = xy(D.patmos.ll[1], D.patmos.ll[0]), eph = P(C[0]);
  let h = `<path class="land" d="${land}"/>
    <text class="sea" x="${xy(26.05, 38.75)[0]}" y="${xy(26.05, 38.75)[1]}">AEGEAN SEA</text>
    <path class="msg" d="M${pm[0]},${pm[1]} Q${(pm[0] + eph[0]) / 2},${pm[1] - 70} ${eph[0]},${eph[1]}"/>
    <path class="route" d="M${C.map(c => P(c).map(n => n.toFixed(1)).join(',')).join(' L')}"/>
    <g class="pin patmos"><circle cx="${pm[0]}" cy="${pm[1]}" r="9"/><text class="nm" x="${pm[0]}" y="${pm[1] + 34}" text-anchor="middle">Patmos</text></g>`;
  C.forEach((c, i) => {
    const [x, y] = P(c), [dx, dy, a] = lab[c.id];
    h += `<g class="pin" data-id="${c.id}" tabindex="0" role="button" aria-label="${i + 1}. ${esc(c.n)}"><circle cx="${x}" cy="${y}" r="15"/><text class="num" x="${x}" y="${y + 6}" text-anchor="middle">${i + 1}</text><text class="nm" x="${x + dx}" y="${y + dy}" text-anchor="${a}">${esc(c.n)}</text></g>`;
  });
  const svg = document.getElementById('cmap');
  svg.innerHTML = h;
  const mark = (b, t) => b ? `<span class="yes" aria-label="${t}">✓</span>` : '<span class="no" aria-label="none">—</span>';
  document.querySelector('#matrix tbody').innerHTML = C.map((c, i) => `<tr data-id="${c.id}" tabindex="0"><td>${i + 1}. ${esc(c.n)}</td><td>${mark(c.praise.length, 'yes')}</td><td>${mark(c.against.length, 'yes')}</td><td>${mark(c.promise.length, 'yes')}</td></tr>`).join('');
  const sec = (cls, title, list, none) => `<h3 class="c-${cls}">${title}</h3>` + (list.length ? list.map(v => VB.verse(v)).join('') : `<p class="none">${none}</p>`);
  document.getElementById('cards').innerHTML = C.map((c, i) => `<article class="panel ccard" id="${c.id}">
    <h2><span class="n">${i + 1}</span>${esc(c.n)}</h2><p class="sub">${esc(c.m)} · ${VB.ref(c.ref)}</p>
    ${sec('christ', 'How Jesus names himself', [c.christ])}
    ${sec('praise', 'What he praises', c.praise, 'No praise is given to this church.')}
    ${sec('against', 'What he has against them', c.against, 'No correction is given to this church.')}
    ${sec('counsel', 'His counsel', c.counsel)}
    ${sec('promise', 'His promise to the one who overcomes', c.promise)}
    ${c.also ? `<p class="small">${esc(c.also)}${c.link ? ` <a href="${c.link}">See it on Paul’s map</a>.` : ''}</p>` : ''}
  </article>`).join('');
  function select(id, scroll) {
    svg.querySelectorAll('.pin[data-id]').forEach(g => g.classList.toggle('sel', g.dataset.id === id));
    document.querySelectorAll('#matrix tr[data-id]').forEach(r => r.classList.toggle('sel', r.dataset.id === id));
    document.querySelectorAll('.ccard').forEach(a => a.classList.toggle('sel', a.id === id));
    if (scroll) document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
  }
  const pick = e => { const t = e.target.closest('[data-id]'); if (t && (e.type === 'click' || e.key === 'Enter')) select(t.dataset.id, true); };
  ['click', 'keydown'].forEach(ev => { svg.addEventListener(ev, pick); document.getElementById('matrix').addEventListener(ev, pick); });
  const hash = location.hash.slice(1);
  if (C.some(c => c.id === hash)) select(hash, true);
})();
