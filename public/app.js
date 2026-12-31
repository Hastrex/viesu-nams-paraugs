{
const $ = i => document.getElementById(i), KEY = 'piladzu-krasts-1', now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, un = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const st = { lang: 'lv', kind: 'stay', a: '', b: '', g: 2, ex: ['breakfast'], m: 0 };
for (let i = 1; i < 90; i++) { const d = add(today, i); if (d.getDay() === 5 && !isBusy(d) && !isBusy(add(d, 1))) { st.a = iso(d); st.b = iso(add(d, 2)); break; } }
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && TXT[s.lang] && PRICE && MAX[s.kind] && Array.isArray(s.ex) && s.g >= 1 && s.g <= MAX[s.kind]) { st.lang = s.lang; st.kind = s.kind; st.g = s.g; st.ex = s.ex; if (s.a && un(s.a) >= today && free(un(s.a), s.b && un(s.b))) { st.a = s.a; st.b = s.b; } } } catch {}
const H = location.hash.slice(1); if (TXT[H]) st.lang = H;
if (st.a) { const a = un(st.a); st.m = (a.getFullYear() - today.getFullYear()) * 12 + a.getMonth() - today.getMonth(); }
let T, focus = '';
const tr = [...document.querySelectorAll('[data-r]')].map(e => [e, { lv: e.textContent, ru: e.dataset.r, en: e.dataset.e }]);
function free(a, b) { if (isBusy(a)) return false; for (let d = a; b && d < b; d = add(d, 1)) if (isBusy(d)) return false; return true; }
const eur = v => v.toLocaleString(T.loc, { useGrouping: 'always' }).replace(/\s/g, '\u00a0') + '\u00a0€';
const day = (s, o = { weekday: 'short', day: 'numeric', month: 'long' }) => un(s).toLocaleDateString(T.loc, o);
const nights = () => st.a && st.b ? Math.round((un(st.b) - un(st.a)) / 864e5) : 0;
function lines() {
  const s = st.kind === 'sauna', n = nights(); if (s ? !st.a : !n) return [];
  const o = []; if (s) o.push([T.saunaL, PRICE.sauna]); else {
    const we = Array.from({ length: n }, (_, i) => add(un(st.a), i).getDay()).filter(d => d === 5 || d === 6).length, p = st.kind === 'stay' ? PRICE.room : PRICE.house, r = st.kind === 'stay' ? Math.ceil(st.g / 2) : 1;
    o.push([(st.kind === 'stay' ? T.rooms(r) : T.house) + ', ' + T.nights(n), r * ((n - we) * p[0] + we * p[1])]); }
  for (const k of EXTRAS[st.kind]) if (st.ex.includes(k)) o.push([T.ex[k], k === 'breakfast' ? PRICE.breakfast * st.g * n : PRICE[k]]);
  return o;
}
const total = () => lines().reduce((a, l) => a + l[1], 0);
const when = () => !st.a || (st.kind !== 'sauna' && !st.b) ? T.none : st.kind === 'sauna' ? day(st.a) : `${day(st.a)} – ${day(st.b)}`;
const mine = () => { const l = lines(); return [T.kind[st.kind][0], when(), T.guests(st.g), ...(l.length ? ['', ...l.map(x => `${x[0]}: ${eur(x[1])}`), `${T.total}: ${eur(total())}`] : [])].join('\n'); };
function month(k) {
  const f = new Date(today.getFullYear(), today.getMonth() + st.m + k, 1), len = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), off = (f.getDay() + 6) % 7, a = st.a && un(st.a), b = st.b && un(st.b), pick = a && !b && st.kind !== 'sauna';
  let h = `<div><div class="mh">${k ? '<span></span>' : `<button type="button" id="prev" aria-label="${T.prev}"${st.m ? '' : ' disabled'}>‹</button>`}<span>${f.toLocaleDateString(T.loc, { month: 'long', year: 'numeric' })}</span>`;
  h += `<button type="button" id="next${k}" class="nx${k}" aria-label="${T.next}"${st.m > 15 ? ' disabled' : ''}>›</button></div><div class="dg">${T.wd.map(x => `<i>${x}</i>`).join('')}`;
  for (let i = 1; i <= len; i++) { const d = new Date(f.getFullYear(), f.getMonth(), i), s = iso(d), past = d < today, bz = isBusy(d), out = pick && d > a && free(a, d), dis = past || (bz && !out), A = s === st.a, B = s === st.b;
    h += `<button type="button" data-d="${s}" id="d${s}"${i === 1 ? ` style="grid-column:${off + 1}"` : ''} class="${past ? 'past' : A || B ? 'end' : b && d > a && d < b ? 'mid' : bz ? 'bz' : ''}${A ? ' s' : ''}${B || (A && !b) ? ' e' : ''}" aria-label="${day(s)}${bz && !A && !B ? ', ' + T.busy : ''}" aria-pressed="${A || B}"${dis ? ' disabled' : ''}>${i}</button>`; }
  return h + '</div></div>';
}
function draw() {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  T = TXT[st.lang]; document.documentElement.lang = st.lang; const act = document.activeElement?.id;
  for (const [e, t] of tr) e.textContent = t[st.lang];
  for (const l of ['lv', 'ru', 'en']) $('l' + l).checked = l === st.lang;
  $('i0').alt = T.alt; $('kinds').setAttribute('aria-label', T.group); $('gm').setAttribute('aria-label', T.less); $('gp').setAttribute('aria-label', T.more);
  $('kinds').innerHTML = Object.keys(MAX).map(k => `<label><input type="radio" name="kind" id="k-${k}" value="${k}"${k === st.kind ? ' checked' : ''}><b>${T.kind[k][0]}</b><span>${T.kind[k][1]}</span></label>`).join('');
  $('cal').innerHTML = month(0) + month(1);
  $('hint').textContent = st.kind === 'sauna' ? T.hint.s : !st.a ? T.hint.a : !st.b ? T.hint.b : T.hint.c;
  $('g').textContent = st.g; $('gm').disabled = st.g <= 1; $('gp').disabled = st.g >= MAX[st.kind];
  $('ex').innerHTML = EXTRAS[st.kind].map(k => `<label class="ex"><input type="checkbox" id="x-${k}"${st.ex.includes(k) ? ' checked' : ''}><span>${T.ex[k]}</span><b>${k === 'breakfast' ? PRICE[k] + ' ' + T.pp : eur(PRICE[k])}</b></label>`).join('');
  $('warn').textContent = st.kind === 'party' && st.g > BEDS ? T.beds : '';
  const l = lines(); $('sum').innerHTML = `<div><dt>${when()}</dt></div>` + l.map(x => `<div><dt>${x[0]}</dt><dd>${eur(x[1])}</dd></div>`).join('');
  $('tot').textContent = l.length ? eur(total()) : '–'; $('mine').textContent = mine();
  const R = T.rows.map(r => `<tr><td>${r[0]}</td><td>${eur(r.length > 2 ? PRICE[r[1]][r[2]] : PRICE[r[1]])}</td></tr>`); $('pr').innerHTML = [R.slice(0, 5), R.slice(5)].map(x => `<table><tbody>${x.join('')}</tbody></table>`).join('');
  if (act && act !== document.activeElement?.id) $(act)?.focus({ preventScroll: true });
}
$('cal').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'prev') st.m--; else if (b.id.startsWith('next')) st.m++; else { const s = b.dataset.d; if (st.kind === 'sauna') { st.a = s; st.b = ''; } else if (st.a && !st.b && un(s) > un(st.a) && free(un(st.a), un(s))) st.b = s; else { st.a = s; st.b = ''; } } draw(); };
$('cal').onkeydown = e => { const s = e.target.dataset?.d, n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!s || !n) return; e.preventDefault(); for (let d = add(un(s), n), i = 0; i < 60; i++, d = add(d, n)) { const b = $('d' + iso(d)); if (!b) return; if (!b.disabled) return b.focus(); } };
$('kinds').onchange = e => { const was = st.kind; st.kind = e.target.value; st.g = Math.min(st.g, MAX[st.kind]); if (st.kind === 'party' && st.g < 10) st.g = 16; if (st.kind === 'stay' && was === 'party') st.g = 2; if (st.kind === 'sauna') st.b = ''; else if (was === 'sauna' && st.a) { st.b = iso(add(un(st.a), 1)); } draw(); };
$('gm').onclick = () => { st.g--; draw(); }; $('gp').onclick = () => { st.g++; draw(); };
$('ex').onchange = e => { const k = e.target.id.slice(2); st.ex = st.ex.includes(k) ? st.ex.filter(x => x !== k) : [...st.ex, k]; draw(); };
for (const l of ['lv', 'ru', 'en']) $('l' + l).onchange = () => { st.lang = l; $('sent').textContent = ''; draw(); };
$('fm').onsubmit = e => { e.preventDefault(); $('sent').textContent = T.sent + '\n\n' + [$('who').value, $('how').value, $('msg').value, '', mine()].filter((x, i) => x || i > 2).join('\n'); };
draw();
}
