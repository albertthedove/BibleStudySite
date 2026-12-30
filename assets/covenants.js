/* Covenant spine: one card per covenant, every line a quotation */
(async function () {
  const D = await VB.getJSON('data/covenants.json');
  const esc = VB.esc;
  VB.transSwitch();
  document.getElementById('spine').innerHTML = D.covenants.map((c, i) => `<article class="panel cv${c.id === 'new' ? ' final' : ''}" id="${c.id}" data-n="${i + 1}">
    <h2>${esc(c.name)}</h2><p class="when">${esc(c.when)} · ${esc(c.date)}</p>
    <p class="small">Read: ${VB.refs(c.refs)}</p>
    <h3>Made with</h3>${VB.verse(c.whom)}
    <h3>What God promised</h3>${VB.verse(c.promise)}
    ${c.sign ? `<h3>The sign</h3>${VB.verse(c.sign)}` : '<h3>The sign</h3><p class="small">Scripture names no sign for this covenant.</p>'}
    <h3 class="christ">Pointing to Jesus</h3>${VB.verse(c.christ, 'gold')}<p class="nt">${esc(c.christ_note)}</p>
  </article>`).join('');
})();
