/* VizBible shared helpers for the Life of Jesus pages: data loading, KJV/WEB switch, verse blocks and reference links.
   Every verse is rendered in both translations; the switch only changes which one is shown (html[data-trans]). */
(function () {
  const VB = window.VB = {};
  VB.getJSON = u => fetch(u + (u.includes('?') ? '&' : '?') + 'v=f9fe33a1').then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  VB.esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  VB.GOSPELS = { m: 'Matthew', k: 'Mark', l: 'Luke', j: 'John' };
  VB.GKEYS = ['m', 'k', 'l', 'j'];

  // translation: KJV by default, remembered per browser when storage is available
  let trans = 'kjv';
  try { const s = localStorage.getItem('vb-trans'); if (s === 'web' || s === 'kjv') trans = s; } catch (e) { /* storage unavailable */ }
  const root = document.documentElement;
  root.dataset.trans = trans;
  VB.setTrans = t => {
    trans = t; root.dataset.trans = t;
    try { localStorage.setItem('vb-trans', t); } catch (e) { /* ignore */ }
    document.querySelectorAll('.transsw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  };
  // a KJV / WEB switch; put <div class="transsw"></div> anywhere
  VB.transSwitch = () => {
    document.querySelectorAll('.transsw').forEach(el => {
      el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Bible translation');
      el.innerHTML = '<button type="button" data-t="kjv" title="King James Version">KJV</button><button type="button" data-t="web" title="World English Bible">WEB</button>';
      el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => VB.setTrans(b.dataset.t)));
    });
    VB.setTrans(trans);
  };

  const GW = { kjv: 'KJV', web: 'WEB' };
  VB.url = (ref, t) => 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref.replace(/–/g, '-')) + '&version=' + GW[t || 'kjv'];
  // a reference that opens the passage in the chosen translation
  VB.ref = ref => `<a class="ref t-kjv" href="${VB.url(ref, 'kjv')}" target="_blank" rel="noopener">${VB.esc(ref)}</a><a class="ref t-web" href="${VB.url(ref, 'web')}" target="_blank" rel="noopener">${VB.esc(ref)}</a>`;
  VB.refs = list => (list || []).map(VB.ref).join('; ');
  // a quoted verse {ref, kjv, web}
  VB.verse = (v, cls) => v ? `<blockquote class="vq ${cls || ''}"><p><span class="t-kjv">${VB.esc(v.kjv)}</span><span class="t-web">${VB.esc(v.web)}</span></p><footer>${VB.ref(v.ref)} <span class="tl t-kjv">KJV</span><span class="tl t-web">WEB</span></footer></blockquote>` : '';
  // four Gospel cells for a refs object {m:[...], k:[...], ...}
  VB.gospelDots = refs => VB.GKEYS.map(g => `<span class="gd g-${g}${refs[g] ? ' on' : ''}" title="${VB.GOSPELS[g]}${refs[g] ? ': ' + VB.esc(refs[g].join('; ')) : ' does not record this'}"><span class="sr">${VB.GOSPELS[g]}${refs[g] ? '' : ': not recorded'}</span></span>`).join('');
  VB.gospelRefs = refs => VB.GKEYS.filter(g => refs[g]).map(g => `<span class="gr g-${g}"><b>${VB.GOSPELS[g]}</b> ${VB.refs(refs[g])}</span>`).join('');
  VB.placeLink = (id, label) => id ? `<a href="jesusmap.html?city=${encodeURIComponent(id)}">${VB.esc(label)}</a>` : VB.esc(label || '');
  VB.q = new URLSearchParams(location.search);
})();
