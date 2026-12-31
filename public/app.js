{
const $ = i => document.getElementById(i), KEY = 'viesu-kalendars-1', now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), p2 = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, un = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LIM = { wd: [0, 9999], we: [0, 9999], inc: [1, 99], max: [1, 99], more: [0, 999], min: [1, 7] };
const fit = (k, v) => Math.min(LIM[k][1], Math.max(LIM[k][0], Math.round(+v) || 0));
// Для примера: занята каждая третья пара выходных и две будние ночи.
const sample = () => { const o = []; for (let i = 1; i < 150; i++) { const d = add(today, i), w = d.getDay(); if ((w === 5 || w === 6) && Math.floor((i - (w === 6 ? 1 : 0)) / 7) % 3 === 1) o.push(iso(d)); if (i % 23 === 4 && w > 0 && w < 5) o.push(iso(d)); } return o; };
const st = { lang: 'lv', c: structuredClone(DEF), busy: sample(), a: '', b: '', g: 4, on: [0], mode: 'guest' };
let T, m = 0;
const busy = d => st.busy.includes(iso(d)), free = (a, b) => { for (let d = a; d < b; d = add(d, 1)) if (busy(d)) return false; return true; };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && TXT[s.lang] && Array.isArray(s.busy) && Array.isArray(s.c?.ex) && s.c.ex.length === 3) { st.lang = s.lang; st.busy = s.busy.filter(x => /^\d{4}-\d\d-\d\d$/.test(x)); for (const k in LIM) st.c[k] = fit(k, s.c[k]); st.c.ex = s.c.ex.map(x => [String(x[0]).slice(0, 40), Math.min(9999, Math.max(0, +x[1] || 0))]); st.g = Math.min(st.c.max, Math.max(1, +s.g || 1)); st.on = [0, 1, 2].filter(i => s.on?.includes(i)); } } catch {}
if (TXT[location.hash.slice(1)]) st.lang = location.hash.slice(1);
for (let i = 2; i < 90; i++) { const d = add(today, i); if (d.getDay() === 5 && free(d, add(d, 2))) { st.a = iso(d); st.b = iso(add(d, Math.max(2, st.c.min))); if (!free(d, un(st.b))) st.b = ''; m = (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth(); break; } }
const tr = [...document.querySelectorAll('[data-r]')].map(e => [e, { lv: e.textContent, ru: e.dataset.r }]);
const eur = v => v.toLocaleString(T.loc, { useGrouping: 'always' }).replace(/\s/g, '\u00a0') + '\u00a0€';
const day = s => un(s).toLocaleDateString(T.loc, { weekday: 'short', day: 'numeric', month: 'long' });
const nights = () => st.a && st.b ? Math.round((un(st.b) - un(st.a)) / 864e5) : 0, ok = () => nights() >= st.c.min;
const exName = i => st.c.ex[i][0].trim() || T.ex[i];
function lines() {
  const n = nights(), c = st.c, o = []; if (!ok()) return o;
  let we = 0; for (let i = 0; i < n; i++) { const w = add(un(st.a), i).getDay(); if (w === 5 || w === 6) we++; }
  o.push([`${T.house}, ${T.nights(n)}`, (n - we) * c.wd + we * c.we]);
  if (st.g > c.inc && c.more) o.push([T.extra(st.g - c.inc), (st.g - c.inc) * c.more * n]);
  for (const i of st.on) if (c.ex[i][1]) o.push([exName(i), c.ex[i][1]]);
  return o;
}
const total = () => lines().reduce((a, l) => a + l[1], 0);
function month() {
  const f = new Date(today.getFullYear(), today.getMonth() + m, 1), len = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), own = st.mode === 'owner', a = st.a && un(st.a), b = st.b && un(st.b);
  let h = `<div class="mh"><button type="button" id="prev" aria-label="${T.prev}"${m ? '' : ' disabled'}>‹</button><b>${f.toLocaleDateString(T.loc, { month: 'long', year: 'numeric' })}</b><button type="button" id="next" aria-label="${T.next}"${m > 11 ? ' disabled' : ''}>›</button></div><div class="dg">${T.wd.map(x => `<i>${x}</i>`).join('')}`;
  for (let i = 1; i <= len; i++) { const d = new Date(f.getFullYear(), f.getMonth(), i), s = iso(d), past = d < today, bz = busy(d), out = a && !b && d > a && free(a, d), A = !own && s === st.a, B = !own && s === st.b, mid = !own && b && d > a && d < b;
    h += `<button type="button" data-d="${s}" id="d${s}"${i === 1 ? ` style="grid-column:${(f.getDay() + 6) % 7 + 1}"` : ''} class="${past ? 'past' : A || B ? 'end' : mid ? 'mid' : bz ? 'bz' : ''}${A ? ' s' : ''}${B || (A && !b) ? ' e' : ''}" aria-label="${day(s)}${bz ? ', ' + T.busy : ''}" aria-pressed="${own ? bz : A || B}"${past || (!own && bz && !out) ? ' disabled' : ''}>${i}</button>`; }
  return h + '</div>';
}
function letter() { const l = lines(); return l.length ? [`${day(st.a)} – ${day(st.b)}`, T.guests(st.g), '', ...l.map(x => `${x[0]}: ${eur(x[1])}`), `${T.total}: ${eur(total())}`].join('\n') : T.wait; }
function draw() {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  const act = document.activeElement?.id, c = st.c; st.g = Math.min(st.g, c.max);
  $('cal').innerHTML = month();
  $('hint').textContent = st.mode === 'owner' ? T.hint.o : !st.a ? T.hint.a : !st.b ? T.hint.b : ok() ? T.hint.c : T.min(c.min);
  $('gv').hidden = st.mode === 'owner';
  $('g').textContent = st.g; $('gm').disabled = st.g <= 1; $('gp').disabled = st.g >= c.max;
  $('gex').innerHTML = c.ex.map((x, i) => x[1] ? `<label class="ex"><input type="checkbox" id="x${i}"${st.on.includes(i) ? ' checked' : ''}><span>${esc(exName(i))}</span><b>${eur(x[1])}</b></label>` : '').join('');
  const l = lines(); $('sum').innerHTML = l.map(x => `<div><dt>${esc(x[0])}</dt><dd>${eur(x[1])}</dd></div>`).join('');
  $('tot').textContent = l.length ? eur(total()) : '–'; $('msg').textContent = letter();
  if (act && act !== document.activeElement?.id) $(act)?.focus({ preventScroll: true });
}
function lang() {
  T = TXT[st.lang]; document.documentElement.lang = st.lang;
  for (const [e, t] of tr) e.textContent = t[st.lang].replace('{fee}', FEE).replace('{trial}', TRIAL);
  for (const l of ['lv', 'ru']) $('l' + l).checked = l === st.lang;
  $('ph').alt = T.alt; $('mode').setAttribute('aria-label', T.modes); $('gm').setAttribute('aria-label', T.less); $('gp').setAttribute('aria-label', T.more);
  $('oex').innerHTML = st.c.ex.map((x, i) => `<div class="oe"><input id="n${i}" maxlength="40" value="${esc(x[0] || T.ex[i])}" aria-label="${T.exn(i + 1)}"><span class="eu"><input id="p${i}" type="number" inputmode="numeric" min="0" max="9999" value="${x[1]}" aria-label="${T.exp(i + 1)}">€</span></div>`).join('');
  $('priv').href = `https://klikweb.lv/${st.lang}/dati/`;
  for (const k in LIM) $('c-' + k).value = st.c[k];
  $('sent').textContent = ''; $('cp').hidden = true; draw();
}
$('own').oninput = e => { const id = e.target.id, i = +id[1]; if (id.startsWith('c-')) { const k = id.slice(2); st.c[k] = fit(k, e.target.value); } else if (id[0] === 'n') st.c.ex[i][0] = e.target.value === T.ex[i] ? '' : e.target.value; else st.c.ex[i][1] = Math.min(9999, Math.max(0, Math.round(+e.target.value) || 0)); draw(); };
$('own').onchange = e => { const id = e.target.id; if (id.startsWith('c-')) e.target.value = st.c[id.slice(2)]; else if (id[0] === 'p') e.target.value = st.c.ex[+id[1]][1]; else e.target.value = exName(+id[1]); };
$('cal').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'prev') m--; else if (b.id === 'next') m++; else { const s = b.dataset.d; if (st.mode === 'owner') { st.busy = st.busy.includes(s) ? st.busy.filter(x => x !== s) : [...st.busy, s]; if (st.a && (busy(un(st.a)) || (st.b && !free(un(st.a), un(st.b))))) st.a = st.b = ''; } else if (st.a && !st.b && un(s) > un(st.a) && free(un(st.a), un(s))) st.b = s; else { st.a = s; st.b = ''; } } draw(); };
$('cal').onkeydown = e => { const s = e.target.dataset?.d, n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!s || !n) return; e.preventDefault(); for (let d = add(un(s), n), i = 0; i < 40; i++, d = add(d, n)) { const b = $('d' + iso(d)); if (!b) return; if (!b.disabled) return b.focus(); } };
$('mode').onchange = e => { st.mode = e.target.value; draw(); };
$('gm').onclick = () => { st.g--; draw(); }; $('gp').onclick = () => { st.g++; draw(); };
$('gex').onchange = e => { const i = +e.target.id[1]; st.on = [0, 1, 2].filter(x => x === i ? e.target.checked : st.on.includes(x)); draw(); };
for (const l of ['lv', 'ru']) $('l' + l).onchange = () => { st.lang = l; lang(); };
$('fm').onsubmit = async e => {
  e.preventDefault(); const c = st.c, body = [`${T.nm}: ${$('who').value}`, $('how').value, `${T.site}: ${$('site').value || '–'}`, '', ...(JSON.stringify(c) === JSON.stringify(DEF) ? [T.same] : [T.pr, `${T.wdl}: ${eur(c.wd)}`, `${T.wel}: ${eur(c.we)}`, `${T.incl}: ${c.inc}`, `${T.moreL}: ${eur(c.more)}`, `${T.maxL}: ${c.max}`, `${T.minL}: ${c.min}`, ...c.ex.map((x, i) => x[1] ? `${exName(i)}: ${eur(x[1])}` : '').filter(Boolean)])].join('\n');
  const show = t => { $('sent').textContent = t + '\n\n' + body; $('cp').hidden = false; $('cp').textContent = T.copy; $('cp').onclick = async () => { try { await navigator.clipboard.writeText(body); $('cp').textContent = T.done; } catch { getSelection().selectAllChildren($('sent')); } }; };
  if (FORM) {
    const b = $('go'); b.disabled = true; $('cp').hidden = true; $('sent').textContent = T.busyS;
    try { const r = await fetch(FORM, { method: 'POST', body: new URLSearchParams({ name: $('who').value, contact: $('how').value, type: 'Viesu kalendārs', about: body.split('\n').slice(2).join('\n'), website: $('trap').value }), headers: { Accept: 'application/json' } }); if (!r.ok) throw 0; $('sent').textContent = T.okS; $('fm').reset(); }
    catch { show(T.fail(CONTACT.email)); }
    b.disabled = false; return;
  }
  show(CONTACT.email ? T.on(CONTACT.email) : T.off);
  if (CONTACT.email) location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(T.mail)}&body=${encodeURIComponent(body)}`;
};
lang();
}
