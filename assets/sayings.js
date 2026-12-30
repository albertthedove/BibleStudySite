/* I am sayings, miracles and parables */
(async function () {
  const [D, JM] = await Promise.all([VB.getJSON('data/sayings.json'), VB.getJSON('data/jesus-journeys.json').catch(() => null)]);
  const esc = VB.esc, G = VB.GKEYS;
  VB.transSwitch();
  const pname = id => (JM && JM.C[id] ? JM.C[id].n : id);
  const where = x => x.place ? VB.placeLink(x.place, pname(x.place)) : esc(x.where || '');
  document.getElementById('iamlist').innerHTML = D.iam.map((s, i) => `<article class="panel"><span class="num">${i + 1} of ${D.iam.length}</span><h2>${esc(s.t)}</h2>${VB.verse(s.v)}${s.also.length ? `<p class="small">Also: ${s.also.map(v => VB.ref(v.ref)).join('; ')}</p>` : ''}<p class="set">${esc(s.setting)} ${s.place ? '· ' + VB.placeLink(s.place, 'On the map') : ''}</p></article>`).join('');
  const KINDS = { healing: 'Healing', deliverance: 'Deliverance', raising: 'Raising the dead', nature: 'Power over nature' };
  const stats = (list, el, word) => document.getElementById(el).innerHTML = G.map(g => {
    const n = list.filter(x => x.refs[g]).length, only = list.filter(x => x.refs[g] && G.filter(k => x.refs[k]).length === 1).length;
    return `<div class="panel stat"><span style="color:var(--g${g});font-weight:700">${VB.GOSPELS[g]}</span><b>${n}</b>${word} · ${only} only here</div>`;
  }).join('');
  stats(D.miracles, 'mstats', 'miracles'); stats(D.parables, 'pstats', 'parables');
  const row = (x, extra) => `<div class="row" tabindex="0"><div class="t">${esc(x.t)}${extra || ''}</div><div>${VB.gospelDots(x.refs)}</div><div class="w">${where(x)}</div><div class="more">${VB.gospelRefs(x.refs)}${x.note ? `<p class="small">${esc(x.note)}</p>` : ''}</div></div>`;
  let tab = 'iam', f = '';
  const filt = document.getElementById('filt');
  function chips() {
    const opts = tab === 'mir' ? [['', 'All'], ...Object.entries(KINDS)] : tab === 'par' ? [['', 'All'], ...G.map(g => [g, VB.GOSPELS[g]])] : [];
    filt.innerHTML = opts.map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${esc(v)}</button>`).join('');
    filt.hidden = !opts.length;
  }
  function render() {
    document.getElementById('mlist').innerHTML = D.miracles.filter(m => !f || tab !== 'mir' || m.kind === f).map(m => row(m, `<span class="kind k-${m.kind}">${esc(KINDS[m.kind])}</span>`)).join('');
    document.getElementById('plist').innerHTML = D.parables.filter(p => !f || tab !== 'par' || p.refs[f]).map(p => row(p)).join('');
  }
  document.querySelectorAll('[role=tab]').forEach(b => b.addEventListener('click', () => {
    tab = b.getAttribute('aria-controls'); f = '';
    document.querySelectorAll('[role=tab]').forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    chips(); render(); history.replaceState(null, '', '?tab=' + tab);
  }));
  filt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; f = b.dataset.f; chips(); render(); });
  ['click', 'keydown'].forEach(ev => document.addEventListener(ev, e => {
    if (e.target.closest('a')) return; const r = e.target.closest('.row'); if (r && (ev === 'click' || e.key === 'Enter')) r.classList.toggle('open');
  }));
  chips(); render();
  const t = VB.q.get('tab'); if (t === 'mir' || t === 'par') document.querySelector(`[aria-controls=${t}]`).click();
})();
