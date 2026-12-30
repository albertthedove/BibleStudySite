/* Passion Week: day buttons, a sketch map of Jerusalem and the events of each day with their Gospel references */
(async function () {
  const D = await VB.getJSON('data/passion-week.json');
  const esc = VB.esc, P = D.places;
  VB.transSwitch();

  // simple projection for the Jerusalem area (equal scale in x and y)
  const LON0 = 35.2212, LAT0 = 31.7868, KX = 960 / 0.0335, KY = KX / Math.cos(31.78 * Math.PI / 180);
  const xy = ([lat, lon]) => [(lon - LON0) * KX, (LAT0 - lat) * KY];
  const pts = a => a.map(p => xy(p).map(n => n.toFixed(1)).join(',')).join(' ');
  const svg = document.getElementById('jmap');
  const BET = [31.7712, 35.2518];   // Bethany drawn closer than it is (about 3 km), behind a break mark
  const at = id => id === 'bethany' ? BET : P[id].ll;
  const ridge = xy([31.7790, 35.2447]), bet = xy(BET), brk = xy([31.7712, 35.2492]);
  const wall = [[31.7769, 35.2276], [31.7771, 35.2306], [31.7800, 35.2311], [31.7809, 35.2340], [31.7810, 35.2368], [31.7761, 35.2367], [31.7706, 35.2349], [31.7697, 35.2287]];
  const tm = [[31.7809, 35.2343], [31.7809, 35.2369], [31.7762, 35.2367], [31.7762, 35.2342]];
  const kidron = [[31.7865, 35.2381], [31.7800, 35.2383], [31.7760, 35.2381], [31.7710, 35.2368], [31.7680, 35.2360]];
  const hinnom = [[31.7768, 35.2262], [31.7730, 35.2268], [31.7695, 35.2280], [31.7685, 35.2320], [31.7682, 35.2358]];
  const line = a => 'M' + a.map(p => xy(p).map(n => n.toFixed(1)).join(',')).join(' L');
  let h = `<ellipse class="ridge" cx="${ridge[0]}" cy="${ridge[1]}" rx="100" ry="290"/>
    <ellipse class="ridge" cx="${bet[0]}" cy="${bet[1]}" rx="70" ry="70" opacity=".6"/>
    <path class="road" d="M${xy([31.7790,35.2468]).join(",")} Q${brk[0]-20},${brk[1]-30} ${bet[0]},${bet[1]}"/>
    <text class="lbl it" x="${brk[0]}" y="${brk[1]+34}" text-anchor="middle">≈ about 3 km</text>
    <path class="valley" d="${line(kidron)}"/><path class="valley" d="${line(hinnom)}"/>
    <polygon class="wall" points="${pts(wall)}"/><polygon class="tmount" points="${pts(tm)}"/>`;
  const lab = (ll, t, cls, anchor) => { const [x, y] = xy(ll); return `<text class="lbl ${cls || ''}" x="${x}" y="${y}" text-anchor="${anchor || 'middle'}">${t}</text>`; };
  h += lab([31.7728, 35.2384], 'Kidron', 'it', 'start') + lab([31.7720, 35.2384], 'Valley', 'it', 'start').replace('y="', 'dy="20" y="') + lab([31.7676, 35.2296], 'Hinnom Valley', 'it') +
    lab([31.7850, 35.2448], 'MOUNT OF OLIVES', '') + lab([31.7745, 35.2312], 'Jerusalem', 'it') +
    lab([31.7850, 35.2216], '← to Emmaus (Luke 24:13)', 'it', 'start');
  h += '<path id="route" class="route" d=""/><g id="pins"></g>';
  svg.innerHTML = h;
  const label = { olivet: [0, -14, 'middle'], bethphage: [0, -14, 'middle'], gethsemane: [10, 4, 'start'], temple: [14, -8, 'start'],
    upperroom: [-14, 24, 'end'], highpriest: [14, 24, 'start'], praetorium: [6, 28, 'start'], herod: [0, -16, 'middle'],
    golgotha: [-12, -12, 'end'], tomb: [-14, 22, 'end'], bethany: [0, -18, 'middle'], olivet: [0, 30, 'middle'], bethphage: [0, -18, 'middle'], gethsemane: [14, 6, 'start'], temple: [16, -10, 'start'] };
  document.getElementById('pins').innerHTML = Object.entries(P).map(([id, p]) => {
    const [x, y] = xy(at(id)), [dx, dy, a] = label[id] || [10, 4, 'start'];
    return `<g class="pin" data-id="${id}" tabindex="0" role="button" aria-label="${esc(p.n)}"><circle cx="${x}" cy="${y}" r="9"/><text x="${x + dx}" y="${y + dy}" text-anchor="${a}">${esc(p.n)}</text></g>`;
  }).join('');

  const daysEl = document.getElementById('days'), dayEl = document.getElementById('day');
  daysEl.innerHTML = D.days.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false">${esc(d.label)}<small>${esc(d.id === 'sat0' ? 'John 12:1' : d.id === 'sun2' ? 'Risen' : d.id === 'fri' ? 'Crucified' : d.id === 'sun' ? 'Palm Sunday' : '')}</small></button>`).join('');
  const placeInfo = id => {
    const p = P[id]; if (!p) return;
    const box = document.getElementById('pinfo');
    if (box) box.innerHTML = `<b>${esc(p.n)}</b> · ${esc(p.m)}${p.note ? '. ' + esc(p.note) : ''}`;
  };
  const highlight = id => {
    svg.querySelectorAll('.pin').forEach(g => g.classList.toggle('hl', g.dataset.id === id));
    dayEl.querySelectorAll('.ev li').forEach(li => li.classList.toggle('hl', li.dataset.place === id));
    placeInfo(id);
  };
  let cur = 0;
  function show(i) {
    cur = Math.max(0, Math.min(D.days.length - 1, i));
    const d = D.days[cur];
    daysEl.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === cur));
    const stops = [];
    d.events.forEach(e => { if (e.place && stops[stops.length - 1] !== e.place) stops.push(e.place); });
    if (d.end && stops[stops.length - 1] !== d.end) stops.push(d.end);
    document.getElementById('route').setAttribute('d', stops.length > 1 ? 'M' + stops.map(s => xy(at(s)).map(n => n.toFixed(1)).join(',')).join(' L') : '');
    svg.querySelectorAll('.pin').forEach(g => { g.classList.toggle('on', stops.includes(g.dataset.id)); g.classList.remove('hl'); });
    dayEl.innerHTML = `<span class="badge">${esc(d.label)}</span><h2>${esc(d.name)}</h2><p class="sum">${esc(d.sum)}</p>${VB.verse(d.key)}
      <ol class="ev">${d.events.map(e => `<li data-place="${e.place || ''}" tabindex="0"><h3>${esc(e.t)}<span class="where">${e.place ? esc(P[e.place].n) : ''}</span></h3>${VB.gospelRefs(e.refs)}</li>`).join('')}</ol>
      ${d.end ? `<p class="pnote">At evening he returns to ${esc(P[d.end].n)}.</p>` : ''}
      <p class="pnote" id="pinfo"></p>
      <div class="daynav"><button class="vbtn ghost" type="button" id="prev" ${cur ? '' : 'disabled'}>← Previous day</button><button class="vbtn ghost" type="button" id="next" ${cur < D.days.length - 1 ? '' : 'disabled'}>Next day →</button></div>`;
    dayEl.querySelector('#prev').onclick = () => go(cur - 1);
    dayEl.querySelector('#next').onclick = () => go(cur + 1);
    dayEl.querySelectorAll('.ev li').forEach(li => {
      const f = e => { if (e.target.closest('a')) return; if (li.dataset.place) highlight(li.dataset.place); };
      li.addEventListener('click', f); li.addEventListener('keydown', e => { if (e.key === 'Enter') f(e); });
    });
  }
  function go(i) { show(i); history.replaceState(null, '', '?day=' + D.days[cur].id); }
  daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  svg.addEventListener('click', e => { const g = e.target.closest('.pin'); if (g) highlight(g.dataset.id); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.pin'); if (g && e.key === 'Enter') highlight(g.dataset.id); });
  document.addEventListener('keydown', e => {
    if (/input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1);
  });
  const want = D.days.findIndex(d => d.id === VB.q.get('day'));
  show(want > -1 ? want : 1);
})();
