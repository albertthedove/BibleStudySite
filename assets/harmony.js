/* Gospel harmony: events in rows, the four Gospels in columns */
(async function () {
  const [D, JM] = await Promise.all([VB.getJSON('data/harmony.json'), VB.getJSON('data/jesus-journeys.json').catch(() => null)]);
  const esc = VB.esc, G = VB.GKEYS;
  const placeName = id => (JM && JM.C[id] ? JM.C[id].n : id);
  const all = []; D.groups.forEach(g => g.events.forEach(e => { e.group = g.name; e.n = G.filter(k => e.refs[k]).length; all.push(e); }));
  const short = (g, r) => r.replace(VB.GOSPELS[g] + ' ', '');
  // per-Gospel totals
  document.getElementById('stats').innerHTML = G.map(g => {
    const n = all.filter(e => e.refs[g]).length, only = all.filter(e => e.refs[g] && e.n === 1).length;
    return `<div class="panel stat"><b class="g-${g}" style="color:var(--g${g})">${VB.GOSPELS[g]}</b><div class="bar"><i style="width:${(100 * n / all.length).toFixed(1)}%;background:var(--g${g})"></i></div><small>${n} of ${all.length} events · ${only} only here</small></div>`;
  }).join('');
  let show = 'all', gos = '';
  const tb = document.querySelector('#hz tbody');
  function render() {
    let h = '';
    D.groups.forEach(grp => {
      const ev = grp.events.filter(e => (show === 'all' || (show === 'four' ? e.n === 4 : e.n === 1)) && (!gos || e.refs[gos]));
      if (!ev.length) return;
      h += `<tr class="grp"><td colspan="6">${esc(grp.name)}</td></tr>`;
      ev.forEach(e => {
        const i = all.indexOf(e);
        h += `<tr class="ev" data-i="${i}" tabindex="0" aria-expanded="false"><td class="t">${esc(e.t)}</td>` +
          G.map(g => `<td class="c g-${g}">${e.refs[g] ? `<span class="cell">${esc(e.refs[g].map(r => short(g, r)).join('; '))}</span><span class="gd on g-${g} mk"></span><span class="sr">${VB.GOSPELS[g]} records this</span>` : '<span class="sr">not in ' + VB.GOSPELS[g] + '</span>'}</td>`).join('') +
          `<td class="w">${e.place ? esc(placeName(e.place)) : esc(e.where || '')}</td></tr>`;
      });
    });
    tb.innerHTML = h || '<tr><td colspan="6">No events match.</td></tr>';
  }
  function toggle(tr) {
    const nx = tr.nextElementSibling;
    if (nx && nx.classList.contains('det')) { nx.remove(); tr.setAttribute('aria-expanded', 'false'); return; }
    const e = all[+tr.dataset.i];
    const where = e.place ? `<p class="small">Where: ${VB.placeLink(e.place, placeName(e.place))}</p>` : e.where ? `<p class="small">Where: ${esc(e.where)}</p>` : '';
    tr.insertAdjacentHTML('afterend', `<tr class="det"><td colspan="6">${VB.gospelRefs(e.refs)}${where}${e.note ? `<p class="small">${esc(e.note)}</p>` : ''}</td></tr>`);
    tr.setAttribute('aria-expanded', 'true');
  }
  tb.addEventListener('click', e => { if (e.target.closest('a')) return; const tr = e.target.closest('tr.ev'); if (tr) toggle(tr); });
  tb.addEventListener('keydown', e => { const tr = e.target.closest('tr.ev'); if (tr && e.key === 'Enter') toggle(tr); });
  const chips = (id, attr, set) => document.getElementById(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); set(b.dataset[attr]); render();
  });
  chips('fshow', 'f', v => { show = v; }); chips('fg', 'g', v => { gos = v; });
  render();
})();
