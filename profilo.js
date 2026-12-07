'use strict';
// =============================================================================
// PROFILO · tre parti: Profilo (tu, chi ti segue, cosa hai pubblicato, impostazioni),
// Percorso (peso, misure, foto) e Punti (livello, come si guadagnano, medaglie, classifica).
// La stessa giornata delle altre pagine: giovedì 10 dicembre.
// =============================================================================
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? f; } catch { return f; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fmtN = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
const fmtK = (n) => String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dLabel = (iso) => { const d = new Date(`${iso}T12:00:00`); return `${d.getDate()} ${MESI[d.getMonth()]}`; };

// ---- tu ---------------------------------------------------------------------------
const ACC = (() => { try { return JSON.parse(localStorage.getItem('livness-account') || 'null'); } catch { return null; } })();
const ME = load('livness-profilo', { name: ACC?.nome || 'Nik', photo: null, code: NUOVO ? `LV-${String(Math.floor(1000 + Math.random() * 9000))}-${(ACC?.nome || 'XX').slice(0, 2).toUpperCase()}` : 'LV-4821-NK', since: NUOVO ? (ACC?.creato || '2026-12-10') : '2026-10-12', goal: NUOVO ? null : 75 });
ME.gallery ||= []; // le foto e i video del profilo pubblico (al massimo 9)
const saveMe = () => save('livness-profilo', ME);
const FOLLOW = NUOVO ? [] : [
  { n: 'Giulia Rossi', r: 'Nutrizionista', since: 'Dal 12 ottobre', ic: 'leaf', c: 'var(--m-pranzo)' },
  { n: 'Marco Bianchi', r: 'Personal trainer', since: 'Dal 20 ottobre', ic: 'dumbbell', c: 'var(--sc-2)' },
];
// ---- il percorso: le misure, dalla prima all'ultima -------------------------------------
const M0 = [
  { d: '2026-10-12', peso: 81.0, vita: 92, fianchi: 101, petto: 104, braccio: 33, coscia: 58 },
  { d: '2026-10-19', peso: 80.6 }, { d: '2026-10-26', peso: 80.1 },
  { d: '2026-11-02', peso: 79.9, vita: 90.5, fianchi: 100, petto: 104, braccio: 33.5, coscia: 57.5 },
  { d: '2026-11-09', peso: 79.4 }, { d: '2026-11-16', peso: 79.0 }, { d: '2026-11-23', peso: 78.9 },
  { d: '2026-11-30', peso: 78.6, vita: 89, fianchi: 99, petto: 104.5, braccio: 34, coscia: 57 },
  { d: '2026-12-07', peso: 78.4 },
];
let MIS = load('livness-misure', NUOVO ? [{ d: ACCOUNT?.creato || '2026-12-10', peso: ACCOUNT?.peso || 70 }] : M0);
const saveMis = () => save('livness-misure', MIS);
let PHOTOS = load('livness-foto-percorso', []);
// dall'alto del corpo in giù: la lista, la sagoma e i campi seguono questo ordine
const MEAS = [['petto', 'Petto'], ['braccio', 'Braccio'], ['vita', 'Vita'], ['fianchi', 'Fianchi'], ['coscia', 'Coscia']];
const last = (k) => [...MIS].reverse().find((x) => x[k] != null);
const first = (k) => MIS.find((x) => x[k] != null);
// ---- i LivPoint (LP) ------------------------------------------------------------------------
// Si guadagnano solo in quattro modi (vedi EARN e il regolamento): pochi LP al giorno.
// 5 livelli (Inizio, In cammino, Costante, Esempio, Maestro), ognuno con 4 tappe: 20 traguardi in
// tutto, e per arrivare al successivo servono sempre un po' più LP del precedente.
const LV_AT = [0, 10, 25, 45, 70, 100, 140, 185, 240, 300, 370, 450, 545, 650, 770, 900, 1050, 1220, 1400, 1600];
const LV_NAME = ['Inizio', 'In cammino', 'Costante', 'Esempio', 'Maestro'];
const LEVELS = LV_AT.map((a, i) => [a, LV_NAME[Math.floor(i / 4)]]);
// dove sei: il livello (1–5), il suo nome, la tappa (1–4) e quanto manca al traguardo dopo
const lvInfo = (pt) => { const k = levelOf(pt); const L = Math.floor(k / 4); const t = k % 4; const nx = LV_AT[k + 1];
  return { k, lv: L + 1, name: LV_NAME[L], tappa: t + 1, nx, f: nx ? (pt - LV_AT[k]) / (nx - LV_AT[k]) : 1,
    next: nx == null ? null : t === 3 ? `al livello ${L + 2}, ${LV_NAME[L + 1]}` : `alla tappa ${t + 2}` }; };
const PTS = NUOVO ? { total: 0, week: [0, 0, 0, 0, 0, 0, 0] } : { total: 212, week: [5, 6.5, 3, 7, 4.5, 6, 5] };
// i punti possono avere la mezza: 6,5
const fmtP = (n) => (Number(n) % 1 ? String(Math.round(n * 10) / 10).replace('.', ',') : fmtK(n));
// LO SLANCIO: i giorni di fila in cui guadagni almeno un LP. Perderlo non toglie niente; tenerlo più di
// due settimane, dalla terza vale un bonus: +0,25 LP in più per ognuna delle categorie (vedi il regolamento)
const STREAK = NUOVO ? 0 : 23;
const STREAK_BONUS = 15; // dal quindicesimo giorno di fila (la terza settimana)
const streakOn = () => STREAK >= STREAK_BONUS;
const EARN = [
  ['pencil', 'Il registro del mattino e della sera', '2 LP al giorno, solo se li compili entrambi', '+2'],
  ['camera', 'La foto di un pasto', '0,5 LP a foto · al massimo 3 LP al giorno', '+0,5'],
  ['dumbbell', 'Un allenamento completato', '1 LP · al massimo 2 LP al giorno', '+1'],
  ['star', 'Un preferito ricevuto nella community', '0,5 LP per ogni preferito', '+0,5'],
];
// i widget del Profilo, nell'ordine in cui li vuoi (on = visibile)
const WDEF = { quest: 'Il tuo questionario', benessere: 'Indice di benessere', cerca: 'Trova un professionista', punti: 'I LivPoint', seguono: 'Chi ti segue' };
let PW = load('livness-profilo-widget', null);
PW = (PW || []).filter((w) => WDEF[w.k]);
if (!PW.length) PW = [{ k: 'benessere', on: true }, { k: 'cerca', on: true }, { k: 'punti', on: true }, { k: 'seguono', on: false }];
// il questionario sta in cima finché non è completo (poi sparisce: resta nelle Impostazioni)
if (!PW.some((w) => w.k === 'quest')) PW.unshift({ k: 'quest', on: true });
// il widget per cercare nutrizionisti e personal trainer è nuovo: chi aveva già i suoi widget lo trova acceso, dopo il benessere
if (!PW.some((w) => w.k === 'cerca')) PW.splice(Math.max(0, PW.findIndex((w) => w.k === 'benessere') + 1), 0, { k: 'cerca', on: true });
if (!PW.some((w) => w.k === 'benessere')) PW.unshift({ k: 'benessere', on: true });
Object.keys(WDEF).forEach((k) => { if (!PW.some((w) => w.k === k)) PW.push({ k, on: false }); });
// aperto di default solo se l'hai chiesto (tenendo premuta l'intestazione); toccando si apre e si chiude e basta
PW.forEach((w) => { if (w.open === undefined) w.open = w.closed === false; delete w.closed; });
const savePW = () => save('livness-profilo-widget', PW);
const PWO = {}; // aperto o chiuso adesso (solo finché resti nella pagina)
// tenendo premuta l'intestazione di un widget: tenerlo sempre aperto, o tornare chiuso di default
holdMenu('#pw > .block > .block-h', (h) => { if (wEdit) return null; const w = PW.find((x) => x.k === h.closest('[data-w]').dataset.w);
  return [w.open ? { i: 'chevD', t: 'Chiudi di default', s: 'Si apre quando lo tocchi', act: 'hPin', data: { w: w.k } } : { i: 'checks', t: 'Tieni sempre aperto', s: 'Anche le prossime volte', act: 'hPin', data: { w: w.k } }]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hPin"]'); if (!el) return; const w = PW.find((x) => x.k === el.dataset.w); w.open = !w.open; savePW();
  const blk = $(`#pw-${w.k}`); const isOpen = !blk.classList.contains('closed'); if (w.open !== isOpen) { toggleBlock($('.block-h', blk)); } PWO[w.k] = w.open;
  toast(w.open ? `${WDEF[w.k]}: sempre aperto` : `${WDEF[w.k]}: chiuso di default`);
});
// l'intestazione di ogni widget, come le sezioni della Home: icona, titolo, una riga di riassunto
// (resta leggibile anche col widget chiuso)
const WHEAD = {
  benessere: { i: 'pulse', s: () => (NUOVO ? 'Arriva dopo la prima settimana' : `${WB30.at(-1)} su 100 · ${wbWord(WB30.at(-1)).toLowerCase()}`) },
  quest: { i: 'list', s: () => (qDoneN() ? `${qDoneN()} di ${QPARTS.length} parti · lo compili una volta sola` : `${QPARTS.length} parti · circa 15 minuti, anche a pezzi`) },
  cerca: { i: 'search', s: () => `${proList().length} tra nutrizionisti e personal trainer` },
  punti: { i: 'trophy', s: () => { const I = lvInfo(PTS.total); return `${I.name} · tappa ${I.tappa} · ${fmtP(PTS.total)} LP`; } },
  seguono: { i: 'users', s: () => `${FOLLOW.length} ${FOLLOW.length === 1 ? 'persona' : 'persone'}` },
};
let wEdit = false;
// le chat: con chi ti segue e con le persone della community
const CH0 = {
  'Giulia Rossi': { role: 'Nutrizionista', c: 'var(--m-pranzo)', msgs: [{ me: false, t: 'Ciao Nik! Ho visto le foto della cena: ottimo. Domani prova la colazione salata, ti tiene sazio fino a pranzo.', at: '9:12' }], unread: 1 },
  'Marco Bianchi': { role: 'Personal trainer', c: 'var(--sc-2)', msgs: [{ me: true, t: 'Stasera ripetute in pista!', at: 'Ieri' }, { me: false, t: 'Perfetto. Tieni il ritmo: la sesta come la prima.', at: 'Ieri' }], unread: 0 },
};
let CH = load('livness-chat', NUOVO ? {} : CH0);
const saveCH = () => save('livness-chat', CH);
const LEAGUE_P = [['Sara L.', 48], ['Giulia M.', 46.5], ['Marco R.', 45], ['Andrea B.', 44], ['Elena P.', 43], ['Luca T.', 42.5], ['Chiara V.', 41.5], ['Paolo S.', 40.5], ['Marta F.', 40], ['Davide C.', 39.5], ['Ilaria N.', 39], ['Fabio G.', 38.5], ['Sofia R.', 38], ['Nicola B.', 35.5], ['Irene D.', 33], ['Tommaso P.', 31], ['Anna M.', 28.5], ['Pietro L.', 24], ['Alice F.', 19], ['Matteo S.', 15]];
const weekPts = () => PTS.week.reduce((a, b) => a + b, 0);
const league = () => [...LEAGUE_P, ['Tu', weekPts()]].sort((a, b) => b[1] - a[1]);
const myRank = () => league().findIndex(([n]) => n === 'Tu') + 1;

// =============================================================================
// Le parti: Profilo · Percorso · Punti (anche nell'indirizzo: #percorso, #punti)
// =============================================================================
const PARTS = ['profilo', 'percorso', 'chat'];
let part = 'profilo';
const TOP = {
  profilo: () => (wEdit ? [{ ic: 'plus', label: 'Aggiungi un widget', act: 'wAdd' }, { ic: 'check', label: 'Fine', act: 'wDone' }]
    : [{ ic: 'eye', label: 'Il tuo profilo pubblico', act: 'pub' }, { ic: 'gear', label: 'Impostazioni', act: 'settings' }]),
  percorso: () => [{ ic: 'plus', label: 'Aggiungi le misure di oggi', act: 'addMis' }, { ic: 'camera', label: 'Aggiungi una foto', act: 'addPhoto' }],
  chat: () => [{ ic: 'archive', label: CHA ? 'Torna alle chat' : 'Le chat archiviate', act: 'chArch', on: CHA }, { ic: 'plus', label: 'Nuova chat', act: 'newChat' }],
};
const RENDER = { profilo: () => renderProfilo(), percorso: () => renderPercorso(), chat: () => renderChat() };
function showPart(v, animate = true) {
  if (!PARTS.includes(v)) v = 'profilo';
  const from = part; part = v; if (from !== v && wEdit) { wEdit = false; }
  PARTS.forEach((k) => { $(`#v-${k}`).hidden = k !== v; });
  RENDER[v]();
  setTopActions(TOP[v](), animate && from !== v);
  const btns = $$('#dnav button'); const on = btns.find((b) => b.dataset.v === v);
  btns.forEach((b) => { b.classList.toggle('on', b === on); b.setAttribute('aria-selected', String(b === on)); });
  liquid($('#dnav .seg-ind'), on, animate && from !== v && !reduce);
  if (animate && from !== v) {
    scrollTo({ top: 0 });
    const dir = PARTS.indexOf(v) > PARTS.indexOf(from) ? 1 : -1;
    if (!reduce) [...$(`#v-${v}`).children].slice(0, 6).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }
  const want = v === 'profilo' ? '' : `#${v}`;
  if (location.hash !== want) history.replaceState(null, '', want || location.pathname + location.search);
}

// =============================================================================
// PROFILO — chi sei (foto, nome, codice da dare a chi ti segue), chi ti segue,
// cosa hai pubblicato nelle community, le impostazioni. Niente altro.
// =============================================================================
function myPosts() {
  const pl = load('livness-piatti', {}); const pa = load('livness-all-community', {});
  const d = (pl.posts || []).map((p) => ({ t: p.name, s: 'Dieta', ic: 'leaf', k: p.slot, ex: { photo: p.photo || null, fav: (p.saves || 0) + ((pl.saved || []).includes(p.id) ? 1 : 0) }, href: `dieta.html${location.search}#post=${p.id}` }));
  const a = (pa.mine || []).map((p) => ({ t: p.title, s: 'Allenamento', ic: 'pulse', k: p.type, ex: { photo: p.photo || null, c: p.c, fav: (p.stars || 0) + ((pa.fav || []).includes(p.id) ? 1 : 0) }, href: `allenamento.html${location.search}#post=${p.id}` }));
  return [...d, ...a];
}
const myPostsT = () => myPosts().map((p) => [p.t, p.s, p.href.replace(location.search, ''), p.k, p.ex]);
const row = (ic2, t, s2, act = '') => `<button type="button" class="prow tap tap-soft" ${act ? `data-act="${act}"` : ''}><span class="pico">${ic(ic2, 19, 2)}</span><span class="grow"><b>${t}</b>${s2 ? `<small>${s2}</small>` : ''}</span>${ic('chevR', 16, 2.2)}</button>`;
// ogni widget: una sezione bianca col suo titolo
// l'indice di benessere (0–100): sonno, alimentazione, allenamento e umore insieme, giorno per giorno
let WBR = 14;
const WB30 = [64, 66, 63, 67, 69, 68, 70, 66, 65, 69, 71, 72, 70, 68, 70, 73, 72, 71, 74, 73, 70, 72, 75, 74, 73, 76, 77, 75, 76, 78];
const WBP = [['Sonno', 64], ['Alimentazione', 81], ['Allenamento', 82], ['Umore', 78]];
// L'indice di benessere è una rosa: un petalo per area, lungo quanto il suo valore, il totale al
// centro. Toccando un petalo (o la sua riga) al centro compare quell'area.
const WBC = ['--c-sleep', '--c-meal', '--c-train', '--c-mood'];
let WBSEL = null;
let WBSL = 0; // la pagina del benessere che stai guardando (resta quella anche ridisegnando)
document.addEventListener('scroll', (e) => { const c = e.target; if (!c || c.id !== 'wb-car') return; const k = Math.round(c.scrollLeft / c.clientWidth); if (k !== WBSL) { WBSL = k; $$('.wb-dots i').forEach((x, i) => x.classList.toggle('on', i === k)); } }, true);
const wbRestore = () => { const c = $('#wb-car'); if (c && WBSL) { c.style.scrollBehavior = 'auto'; c.scrollLeft = c.clientWidth * WBSL; c.style.scrollBehavior = ''; } };
const wbWord = (v) => (v >= 80 ? 'Ottimo' : v >= 65 ? 'Buono' : v >= 50 ? 'Così così' : 'Da curare');
function arcPath(cx, cy, r0, r1, a0, a1) {
  const p = (r, a) => `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`; const big = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 ${big} 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 ${big} 0 ${p(r0, a0)} Z`;
}
function wbRose(now) {
  const S2 = 220; const c = S2 / 2; const r0 = S2 * 0.27; const rMax = S2 * 0.49; const n = WBP.length; const gap = 0.07; const step = (2 * Math.PI) / n;
  const petals = WBP.map(([l, v], i) => { const a0 = i * step + gap / 2; const a1 = (i + 1) * step - gap / 2; const r1 = r0 + (v / 100) * (rMax - r0);
    return `<g class="petal ${WBSEL != null && WBSEL !== i ? 'dim' : ''}" data-act="wbSel" data-k="${i}" style="--c:var(${WBC[i]})"><title>${l}: ${v}</title><path class="pt-bg" d="${arcPath(c, c, r0, rMax, a0, a1)}"/><path class="pt-v" d="${arcPath(c, c, r0, Math.max(r0 + 4, r1), a0, a1)}"/></g>`; }).join('');
  const sel = WBSEL != null ? WBP[WBSEL] : null;
  return `<svg viewBox="0 0 ${S2} ${S2}" role="img" aria-label="Le aree del benessere">${petals}</svg>
    <div class="wb-in" ${sel ? `style="--c:var(${WBC[WBSEL]})"` : ''}><b class="num">${sel ? sel[1] : now}</b><span>${sel ? sel[0] : wbWord(now)}</span></div>`;
}
function wbHTML() {
  if (NUOVO) return '<p class="sub" style="margin:0;font-size:15px;line-height:1.5">Si calcola dal registro di ogni giorno (sonno, energia, umore) e da come segui dieta e allenamenti. Dopo la prima settimana lo vedi qui.</p>';
  const vals = WB30.slice(-WBR); const start = new Date('2026-12-10T12:00:00'); start.setDate(start.getDate() - (vals.length - 1));
  const pts = vals.map((v, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return { d: d.toISOString().slice(0, 10), v }; });
  const now = vals.at(-1); const prev = vals.at(-8) ?? vals[0]; const dd = now - prev;
  // due pagine che scorrono: la rosa (con le quattro aree sotto) e l'andamento; i pallini dicono dove sei
  return `<div class="wb-car" id="wb-car">
      <div class="wb-sl"><div class="wb-rose" id="wb-rose">${wbRose(now)}</div>
        <p class="wb-d"><span class="mdelta ${dd > 0 ? 'down' : dd < 0 ? 'up' : 'equal'}">${dd > 0 ? '+' : dd < 0 ? '−' : ''}${Math.abs(dd) || '='}</span> rispetto a 7 giorni fa</p>
        <div class="wb-leg">${WBP.map(([l, v], j) => `<button type="button" class="wbl tap ${WBSEL === j ? 'on' : ''}" data-r="14" data-act="wbSel" data-k="${j}" style="--c:var(${WBC[j]})"><i></i><span>${l}</span><b class="num">${v}</b></button>`).join('')}</div></div>
      <div class="wb-sl"><p class="pbox-t" style="margin:4px 4px 0">Andamento</p>
        <div class="seg-w full" style="margin:10px 0 0">${segHTML('wbr', ['2 settimane', '1 mese'], WBR === 14 ? '2 settimane' : '1 mese')}</div>
        ${lineChart('ch-wb', pts, '', null, 'var(--c-prot)')}</div>
    </div>
    <div class="wb-dots" aria-hidden="true"><i class="${WBSL ? '' : 'on'}"></i><i class="${WBSL ? 'on' : ''}"></i></div>`;
}
// I PROFESSIONISTI — non una lista della spesa: schede come biglietti da visita (foto, nome, cosa fa, due righe su
// di sé, di cosa si occupa, dove riceve e quanto è lontano). Nel widget del Profilo: chi ti segue, la ricerca e la
// mappa della tua città (se non ti segue nessuno, i più vicini); poi «Tutti i professionisti», la pagina intera.
let FPQ = ''; let FPK = 'Tutti'; let PDQ = ''; let PDK = 'Tutti';
const MYCITY = () => { let n = 'Firenze'; try { n = JSON.parse(localStorage.getItem('livness-posizione') || 'null')?.n || ACC?.citta || 'Firenze'; } catch {} const g = CITY_GEO[String(n).toLowerCase()] || CITY_GEO.firenze; return { n, g }; };
const kmTo = (g) => { if (!g) return null; const a = MYCITY().g; const r = (v) => (v * Math.PI) / 180; const h = Math.sin(r(g[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(g[0])) * Math.sin(r(g[1] - a[1]) / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
const proKm = (p) => (p.dove?.includes('Studio') ? kmTo(p.geo) : null);
const kmLab = (km) => (km == null ? 'Online' : km < 1 ? 'A meno di 1 km' : km < 30 ? `A ${Math.round(km)} km` : null);
function proFilter(q0, k) {
  const q = String(q0 || '').trim().toLowerCase().replace(/^@/, '');
  return proList().filter((p) => (k === 'Tutti' || (k === 'Nutrizionisti' ? p.k !== 'pt' : p.k !== 'nutri'))
    && (!q || `${p.n} ${p.tag} ${p.citta} ${p.tipo} ${(p.spec || []).join(' ')}`.toLowerCase().includes(q)))
    .sort((x, y) => (proKm(x) ?? 9999) - (proKm(y) ?? 9999));
}
const fpList = () => proFilter(FPQ, FPK);
// i risultati della ricerca nel widget: al massimo tre schede (tutti gli altri nella pagina)
function fpListHTML() { const q = FPQ.trim(); if (!q) return ''; const list = fpList().slice(0, 3); return list.length ? `<div class="prc-list">${list.map((x) => proCard(x)).join('')}</div>` : `<p class="fp-none">Nessuno con «${esc(q)}».</p>`; }
// la scheda di un professionista (mini = quella stretta che scorre di lato)
function proCard(p, mini = false) {
  const km = proKm(p); const where = kmLab(km) || p.citta || 'In studio';
  const av = p.photo ? `<img class="pav" style="width:${mini ? 48 : 56}px;height:${mini ? 48 : 56}px" src="${p.photo}" alt="">` : avHTML(p.n, p.c, mini ? 48 : 56);
  return `<button type="button" class="prc ${mini ? 'mini' : ''} tap tap-soft" data-r="20" data-act="person" data-n="${esc(p.n)}">
    <span class="prc-h">${av}<span class="grow"><b>${esc(p.n)}</b><small>${esc(p.tipo)}</small></span></span>${(() => { const R = proRating(p); return R.n ? `<span class="prc-r">${starsHTML(R.v, 14)}<b>${String(R.v).replace('.', ',')}</b><small>${R.n} opinioni</small></span>` : '<span class="prc-r none">Ancora nessuna opinione</span>'; })()}
    ${mini ? '' : `<span class="prc-q">${esc(p.bio || '')}</span>${p.spec?.length ? `<span class="prc-t">${p.spec.slice(0, 3).map((x) => `<i>${esc(x)}</i>`).join('')}</span>` : ''}`}
    <span class="prc-f">${ic(km == null ? 'video' : 'pin', 13, 2.2)}<span class="prc-w">${esc(where)}${!mini && p.dove?.length === 2 && km != null ? ' · anche online' : ''}</span>${p.albo ? `<em>${ic('shield', 13, 2.2)}Verificato</em>` : ''}</span></button>`;
}
function questWidget() {
  const q = qLoad(); const n = qDoneN(q); const nx = QPARTS.find((x) => !q.done[x.id]);
  return `<div class="qw"><p class="qw-why">Lo compili una volta e vale per sempre: chi ti segue lo legge senza richiedertelo, e l'app ti dà consigli su misura.</p>
    <div class="meter"><i style="transform:scaleX(${n / QPARTS.length})"></i></div><p class="qw-n">${n} di ${QPARTS.length} parti${nx ? ` · la prossima: ${esc(nx.title.toLowerCase())}` : ''}</p>
    <button type="button" class="btn green block tap" data-r="20" data-act="qPart" data-p="${nx?.id || QPARTS[0].id}">${n ? 'Continua' : 'Inizia'}</button>
    <button type="button" data-r="20" class="btn ghost center tap" data-act="qOpen">Tutte le parti</button></div>`;
}
function widgetHTML(k) {
  if (k === 'quest') return questWidget();
  if (k === 'benessere') return wbHTML();
  if (k === 'cerca') {
    const mine = myPros().map(proFind).filter(Boolean); const near = mine.length ? [] : fpList().filter((p) => proKm(p) != null).slice(0, 4);
    return `<div class="fp">${mine.length ? `<p class="pbox-t">Chi ti segue</p><div class="prc-row">${mine.map((x) => proCard(x, true)).join('')}</div>` : ''}
      <label class="fp-q" data-r="16">${ic('search', 18, 2)}<input id="fp-q" type="search" enterkeyhint="search" placeholder="Cerca un nutrizionista o un trainer" value="${esc(FPQ)}" autocomplete="off" aria-label="Cerca un professionista"></label>
      <div class="fp-res" id="fp-l">${fpListHTML()}</div>
      <div class="fp-map" data-r="16" id="fp-map" aria-label="La mappa degli studi"><span class="fp-map-n" id="fp-map-n">${ic('pin', 14, 2.2)}${esc(MYCITY().n)}</span>${MAPCTL}</div>
      ${near.length ? `<p class="pbox-t">Vicino a te</p><div class="prc-row">${near.map((x) => proCard(x, true)).join('')}</div>` : ''}
      <button type="button" class="btn tonal block tap" data-r="20" data-act="proDir">${ic('users', 18, 2)}Tutti i professionisti</button></div>`;
  }
  if (k === 'seguono') {
    return `<h3 class="title">Chi ti segue</h3><div class="plist">${FOLLOW.map((f) => `<button type="button" class="prow tap tap-soft" data-act="person" data-n="${esc(f.n)}"><span class="pico" style="background:${f.c};color:var(--ink)">${esc(f.n.charAt(0))}</span><span class="grow"><b>${esc(f.n)}</b><small>${f.r} · ${f.since.toLowerCase()}</small></span>${ic('chevR', 16, 2.2)}</button>`).join('')}</div>`;
  }
  const I = lvInfo(PTS.total);
  return `<h3 class="title">I LivPoint</h3>
    <div class="lvl in"><span class="lvl-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="t" cx="60" cy="60" r="52"/><circle class="p" cx="60" cy="60" r="52" pathLength="100" style="stroke-dashoffset:${100 - I.f * 100}"/></svg><b class="num">${I.lv}</b><small>Liv</small></span>
      <span class="grow"><span class="eyebrow">${I.name} · tappa ${I.tappa}</span><b class="lvl-n num">${fmtP(PTS.total)} LP</b></span></div>
    ${barsHTML(72)}
    <button type="button" class="medal-link tap tap-soft" data-r="18" data-act="points"><span class="mstack">${[...MEDALS].sort((a, b) => leagueOf(b) - leagueOf(a)).slice(0, 3).map((x) => coinHTML(x, 38)).join('')}</span>
      <span class="grow"><b>Medaglie e classifica</b><small>${MEDALS.filter((x) => leagueOf(x) >= 0).length ? `${MEDALS.filter((x) => leagueOf(x) >= 0).length} medaglie vinte` : 'La prima arriva presto'} · ${myRank()}° nella tua tappa</small></span>${ic('chevR', 18, 2.2)}</button>`;
}
const DAYS7 = ['Ven', 'Sab', 'Dom', 'Lun', 'Mar', 'Mer', 'Gio'];
const barsHTML = (hMax) => { const max = Math.max(...PTS.week); return `<div class="pbars" style="height:${hMax + 48}px">${PTS.week.map((v, i) => `<button type="button" class="pb ${i === 6 ? 'today' : ''}" data-act="pbar" aria-label="${DAYS7[i]}: ${fmtP(v)} LP"><span class="pv num">${fmtP(v)}</span><i style="height:${Math.max(6, (v / max) * hMax)}px"></i><span class="pd">${DAYS7[i]}</span></button>`).join('')}</div>`; };
function renderProfilo() {
  const g = ME.gallery; const posts = myPosts();
  $('#v-profilo').innerHTML = `
    <section class="me-all rise" style="--d:2" data-r="30">
      <div class="me">
        <label class="me-ph tap" aria-label="Cambia la foto">${ME.photo ? `<img src="${ME.photo}" alt="">` : `<span>${esc(ME.name.charAt(0))}</span>`}<i>${ic('camera', 14, 2.2)}</i><input type="file" accept="image/*" id="me-file" hidden></label>
        <span class="grow"><b class="me-n">${esc(ME.name)}</b><small><span style="color:var(--g);font-weight:600">@${esc(accUser())}</span></small></span>
        <button type="button" class="ib tap" data-r="16" data-act="account" aria-label="Il tuo account: nome, Livtag, email, password">${ic('pencil', 18, 2)}</button>
      </div>
      <div class="me-part">
        <div class="pgrid g3">${g.map((x, i) => `<button type="button" class="pph sq tap" data-r="16" data-act="gal" data-k="${i}" style="background-image:url(${x.src})" aria-label="Foto ${i + 1}"></button>`).join('')}
          ${g.length < 9 ? `<label class="pph sq add tap" data-r="16">${ic('plus', 22, 2.2)}<input type="file" accept="image/*" id="gal-file" hidden></label>` : ''}</div></div>
      <div class="me-part">${pubHTML(myPostsT(), 'Ancora niente: quello che pubblichi nelle community lo ritrovi qui.')}</div>
    </section>
    <div class="wbox rise" style="--d:3" id="pw">${PW.filter((w) => !(w.k === 'quest' && qComplete())).map((w) => `<section class="block pw-sec ${PWO[w.k] ?? w.open ? '' : 'closed'}" data-r="30" id="pw-${w.k}" data-w="${w.k}" ${w.on ? '' : 'hidden'}>
      <button type="button" class="block-h" data-fold="pw-${w.k}" aria-expanded="${Boolean(PWO[w.k] ?? w.open)}">
        <span class="sec-ic solo"><span class="in">${ic(WHEAD[w.k].i, 22)}</span></span>
        <span class="grow"><h2 class="title">${WDEF[w.k]}</h2><p class="sub">${WHEAD[w.k].s()}</p></span>
        <span class="chev">${ic('chevD', 22)}</span></button>
      <div class="block-b"><div class="block-in pw-in">${widgetHTML(w.k).replace(/^\s*<h3 class="title">[^<]*<\/h3>/, '')}</div></div></section>`).join('')}</div>
    ${wEdit ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="wDone">${ic('check', 18, 2.4)}Fine</button>`
      : `<button type="button" class="btn ghost edit-w tap" data-act="wEdit"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`}`;
  sqScan($('#v-profilo'));
  segsIn($('#v-profilo')); requestAnimationFrame(wbRestore); const wbs = WB30.slice(-WBR); if ($('#ch-wb')) { const st = new Date('2026-12-10T12:00:00'); st.setDate(st.getDate() - (wbs.length - 1)); chartHover('ch-wb', wbs.map((v, i) => { const d2 = new Date(st); d2.setDate(st.getDate() + i); return { d: d2.toISOString().slice(0, 10), v }; })); }
  wDrag($('#pw'), (order) => { PW = order.map((k) => PW.find((w) => w.k === k)).concat(PW.filter((w) => !order.includes(w.k))); savePW(); });
  if (wEdit) wEditOn($('#pw'), true);
  if ($('#pw-cerca') && !$('#pw-cerca').classList.contains('closed')) setTimeout(fpMap, 120);
}
// LA PAGINA DEI LIVPOINT — in alto il riquadro fisso (livello, le 4 tappe su una linea, slancio, settimana,
// medaglie, gli ultimi 7 giorni); sotto i widget: chiudibili, da riordinare, togliere e rimettere
// («Modifica widget»), e da tenere sempre aperti col tocco prolungato. Salvati in «livness-punti-widget».
const PTDEF = {
  medaglie: { t: 'Le medaglie', i: 'trophy', s: () => `${MEDALS.filter((x) => leagueOf(x) >= 0).length} vinte su ${MEDALS.length}` },
  classifica: { t: 'La classifica', i: 'users', s: () => `${myRank()}° nella tua tappa · ${fmtP(weekPts())} LP` },
  regole: { t: 'LivPoint e regole', i: 'star', s: () => 'I quattro modi e le regole' },
};
let PTW = load('livness-punti-widget', null);
PTW = (PTW || []).filter((w) => PTDEF[w.k]);
Object.keys(PTDEF).forEach((k) => { if (!PTW.some((w) => w.k === k)) PTW.push({ k, on: true, open: false }); });
const savePTW = () => save('livness-punti-widget', PTW);
const PTO = {}; let ptEdit = false;
function ptBody(k, I) {
  if (k === 'medaglie') return `<p class="sub pt-s">Quattro leghe per ognuna: Bronzo, Argento, Oro, Diamante. Tocca una medaglia.</p>
    <div class="medals">${MEDALS.map((x) => { const l = leagueOf(x); const next = x.at[l + 1]; const pr = next ? Math.min(1, x.v / next) : 1;
      return `<button type="button" class="medal tap" data-r="24" data-act="medal" data-k="${x.k}">${coinHTML(x, 84)}
        <b>${x.t}</b><span class="lg ${l < 0 ? 'lock' : LEAGUES[l][0]}">${l < 0 ? 'Da vincere' : LEAGUES[l][1]}</span>
        <span class="mbar"><i style="--f:${pr}"></i></span><small class="num">${next ? `${fmtK(x.v)} / ${fmtK(next)} · ${l < 0 ? 'Bronzo' : `poi ${LEAGUES[l + 1][1]}`}` : 'Lega più alta'}</small></button>`; }).join('')}</div>`;
  if (k === 'classifica') { const L = league(); const top = L.slice(0, 3); const me = myRank(); const left = 7 - wdOf(new Date());
    return `<p class="sub pt-s">Solo chi è a ${I.name}, tappa ${I.tappa}, come te. Lunedì tutti ripartono da 0 · ${left === 1 ? 'si chiude stasera' : 'si chiude domenica sera'}</p>
      <div class="podium">${[1, 0, 2].map((i) => top[i] ? `<div class="pod pd${i + 1} ${top[i][0] === 'Tu' ? 'me' : ''}"><span class="pod-av">${esc(top[i][0].charAt(0))}</span><b>${esc(top[i][0])}</b><small class="num">${fmtP(top[i][1])}</small><span class="pod-b" data-r="14"><span class="num">${i + 1}</span></span></div>` : '').join('')}</div>
      ${L.slice(3, 5).map(([n, pt], i) => `<div class="hrow ${n === 'Tu' ? 'me-r' : ''}"><span class="rk num">${i + 4}</span><span class="grow"><b>${esc(n)}</b></span><span class="v">${fmtP(pt)} LP</span></div>`).join('')}
      ${me > 5 ? `<div class="rk-gap" aria-hidden="true">···</div><div class="hrow me-r"><span class="rk num">${me}</span><span class="grow"><b>Tu</b><small>${fmtP(L[me - 2][1] - L[me - 1][1] + 0.5)} LP per salire al ${me - 1}°</small></span><span class="v">${fmtP(L[me - 1][1])} LP</span></div>`
        : L[5] ? `<div class="hrow"><span class="rk num">6</span><span class="grow"><b>${esc(L[5][0])}</b></span><span class="v">${fmtP(L[5][1])} LP</span></div>` : ''}`; }
  return `${EARN.map(([i2, t, d, v]) => `<div class="hrow"><span class="pico">${ic(i2, 18, 2)}</span><span class="grow"><b>${t}</b><small>${d}</small></span><span class="v">${v}</span></div>`).join('')}
    <div class="hrow"><span class="pico">${ic('flame', 18, 2)}</span><span class="grow"><b>Lo slancio</b><small>Più di due settimane di fila: +0,25 LP per ogni categoria</small></span><span class="v">+0,25</span></div>
    <button type="button" class="btn tonal block tap" data-r="16" data-act="rules">${ic('list', 18, 2)}Leggi il regolamento</button>`;
}
function openPoints() {
  const el = $('#mreel'); const I = lvInfo(PTS.total); const wk = weekPts();
  const nMed = MEDALS.filter((x) => leagueOf(x) >= 0).length;
  // le 4 tappe del livello su una linea: piena fino a dove sei (dentro la tappa, quanto manca alla prossima)
  const fill = Math.min(1, (I.tappa - 1 + (I.tappa < 4 ? I.f : 0)) / 3);
  const track = `<div class="tp" aria-label="${I.name}: tappa ${I.tappa} di 4"><div class="tp-line"><i style="--f:${fill}"></i></div>
    ${[1, 2, 3, 4].map((t) => `<span class="tp-pt ${t < I.tappa ? 'done' : t === I.tappa ? 'cur' : ''}" style="--x:${(t - 1) / 3}"><i>${t < I.tappa ? ic('check', 11, 3) : ''}</i><small>Tappa ${t}</small></span>`).join('')}</div>`;
  el.innerHTML = `<div class="mr pts"><header class="lst-h"><h1 class="display">I LivPoint</h1></header>
    <section class="pts-hero" data-r="32">
      <div class="pts-lv"><span class="lvl-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="t" cx="60" cy="60" r="52"/><circle class="p" cx="60" cy="60" r="52" pathLength="100" style="stroke-dashoffset:${100 - I.f * 100}"/></svg><b class="num">${I.lv}</b><small>Liv</small></span>
        <span class="grow"><span class="eyebrow">Livello ${I.lv} · ${I.name}</span><b class="pts-n num">${fmtP(PTS.total)} <small class="lp">LP</small></b></span></div>
      ${track}
      <div class="pst">
        <button type="button" class="pst-t pst-go tap" data-r="16" data-act="streak" aria-label="Lo slancio: ${STREAK} giorni di fila. Apri il calendario"><span class="pst-v">${ic('flame', 18, 2.2)}<b class="num">${STREAK}</b></span><small>${STREAK === 1 ? 'giorno' : 'giorni'} di slancio</small></button>
        <button type="button" class="pst-t pst-go tap" data-r="16" data-act="ptWeek" aria-label="${fmtP(wk)} LP questa settimana: guarda i giorni"><span class="pst-v"><b class="num">+${fmtP(wk)}</b></span><small>LP questa settimana</small></button>
        <button type="button" class="pst-t pst-go tap" data-r="16" data-act="ptGo" data-k="medaglie" aria-label="${nMed} medaglie: vai alle medaglie"><span class="pst-v">${ic('trophy', 17, 2.2)}<b class="num">${nMed}</b></span><small>medaglie</small></button>
      </div>
      <div class="pts-week"><p class="pts-wt">Gli ultimi 7 giorni</p>${barsHTML(72)}</div>
    </section>
    <div class="wbox" id="ptw">${PTW.map((w) => `<section class="block pt-sec ${(PTO[w.k] ?? w.open) && !ptEdit ? '' : 'closed'}" data-r="30" id="pt-${w.k}" data-w="${w.k}" ${w.on ? '' : 'hidden'}>
      <button type="button" class="block-h" data-fold="pt-${w.k}" aria-expanded="${Boolean(PTO[w.k] ?? w.open)}"><span class="sec-ic solo"><span class="in">${ic(PTDEF[w.k].i, 22)}</span></span>
        <span class="grow"><h2 class="title">${PTDEF[w.k].t}</h2><p class="sub">${PTDEF[w.k].s()}</p></span><span class="chev">${ic('chevD', 22)}</span></button>
      <div class="block-b"><div class="block-in pt-in">${ptBody(w.k, I)}</div></div></section>`).join('')}</div>
    ${ptEdit ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="ptDone">${ic('check', 18, 2.4)}Fine</button>`
      : `<button type="button" class="btn ghost edit-w center tap" data-act="ptEditGo"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`}</div>`;
  showMreel(ptEdit ? [{ ic: 'plus', label: 'Aggiungi un widget', act: 'ptAdd' }, { ic: 'check', label: 'Fine', act: 'ptDone' }] : [{ ic: 'bulb', label: 'Il regolamento', act: 'howPts' }, { ic: 'share', label: 'Condividi il tuo livello', act: 'sharePts' }]);
  coinTilt(el);
  wDrag($('#ptw'), (order) => { PTW = order.map((k) => PTW.find((w) => w.k === k)).concat(PTW.filter((w) => !order.includes(w.k))); savePTW(); });
  if (ptEdit) wEditOn($('#ptw'), true);
}
function ptRedraw() { const el = $('#mreel'); const y = el.scrollTop; openPoints(); el.scrollTop = y; }
// tenendo premuta l'intestazione di un widget dei LivPoint: tenerlo sempre aperto, o chiuso di default
holdMenu('#ptw > .block > .block-h', (h) => { if (ptEdit) return null; const w = PTW.find((x) => x.k === h.closest('[data-w]').dataset.w);
  return [w.open ? { i: 'chevD', t: 'Chiudi di default', s: 'Si apre quando lo tocchi', act: 'hPtPin', data: { w: w.k } } : { i: 'checks', t: 'Tieni sempre aperto', s: 'Anche le prossime volte', act: 'hPtPin', data: { w: w.k } }]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hPtPin"]'); if (!el) return; const w = PTW.find((x) => x.k === el.dataset.w); w.open = !w.open; savePTW();
  const blk = $(`#pt-${w.k}`); if (w.open === blk.classList.contains('closed')) toggleBlock($('.block-h', blk)); PTO[w.k] = w.open;
  toast(w.open ? `${PTDEF[w.k].t}: sempre aperto` : `${PTDEF[w.k].t}: chiuso di default`);
});
// IL REGOLAMENTO DEI PUNTI — tutto preciso: come si guadagnano, i limiti, i livelli, la classifica
function openRules() {
  const el = $('#mreel'); navPush(() => openPoints());
  const sec = (t, inner) => `<section class="mr-sec" data-r="28"><h3 class="title">${t}</h3>${inner}</section>`;
  const p = (t) => `<p class="rl-p">${t}</p>`;
  el.innerHTML = `<div class="mr rules"><header class="lst-h"><h1 class="display">Il regolamento</h1><p class="sub">Come funzionano i LivPoint, i livelli e la classifica</p></header>
    ${sec('Come si guadagnano', `${EARN.map(([i2, t, d, v]) => `<div class="hrow"><span class="pico">${ic(i2, 18, 2)}</span><span class="grow"><b>${t}</b><small>${d}</small></span><span class="v">${v}</span></div>`).join('')}
      ${p('I LivPoint (LP) si guadagnano solo in questi quattro modi. Niente altro (acqua, task, spesa…) ne dà.')}`)}
    ${sec('Le regole, una per una', `${p('<b>Il registro.</b> Valgono 2 LP al giorno solo se compili sia quello del mattino sia quello della sera, nello stesso giorno. Uno solo: 0 LP.')}
      ${p('<b>Le foto dei pasti.</b> 0,5 LP per ogni foto di un pasto della giornata. Al massimo 3 LP al giorno (cioè 6 foto): dalla settima in poi non contano.')}
      ${p('<b>Gli allenamenti.</b> 1 LP per ogni allenamento completato: finito con «Termina» o segnato «Già fatto» con la sua durata. Al massimo 2 LP al giorno.')}
      ${p('<b>I preferiti.</b> 0,5 LP per ogni preferito che ricevi su quello che pubblichi nella community. Non c\'è un massimo.')}
      ${p('Senza i preferiti e senza lo slancio, in un giorno si fanno al massimo 7 LP; in una settimana 49.')}`)}
    ${sec('Lo slancio', `${p('Lo slancio sono i giorni di fila in cui guadagni almeno un LP. Lo vedi col fuoco accanto ai giorni di fila: toccandolo si apre il calendario.')}
      ${p('<b>Se lo perdi non succede nulla</b>: ricomincia da capo, senza togliere LP.')}
      ${p('<b>Se lo tieni per più di due settimane</b>, dalla terza (il 15° giorno di fila) ogni categoria in cui guadagni LP quel giorno ne dà 0,25 in più: il registro, le foto, gli allenamenti, i preferiti. Fino a +1 LP al giorno.')}`)}
    ${sec('I livelli e le tappe', `${p('Ci sono 5 livelli, ognuno con 4 tappe: 20 traguardi in tutto. Per arrivare al traguardo dopo servono sempre un po\' più LP: all\'inizio si sale in fretta, poi serve costanza. Gli LP non si perdono e non si torna mai indietro.')}
      <div class="rl-lv">${LV_NAME.map((n, L) => `<p class="rl-lvh"><b>Livello ${L + 1}</b> · ${n}</p>${[0, 1, 2, 3].map((t) => { const k = L * 4 + t; return `<div class="hrow ${k === levelOf(PTS.total) ? 'me-r' : ''}"><span class="rk num">${t + 1}</span><span class="grow"><b>Tappa ${t + 1}</b></span><span class="v">${LV_AT[k] ? `da ${fmtK(LV_AT[k])} LP` : 'all\'inizio'}</span></div>`; }).join('')}`).join('')}</div>`)}
    ${sec('La classifica', `${p('Sei in classifica solo con chi è alla tua stessa tappa (stesso livello, stessa tappa). Contano soltanto gli LP della settimana: il lunedì alle 00:00 tutti ripartono da 0, la domenica alle 23:59 la classifica si chiude.')}
      ${p('A parità di LP è più in alto chi li ha raggiunti prima. Vedi i primi cinque e, sotto, la tua posizione: se entri nel podio, la riga in basso sparisce.')}`)}</div>`;
  sqScan(el); el.scrollTop = 0; setTopActions([{ ic: 'trophy', label: 'I tuoi LivPoint', act: 'points' }, { ic: 'share', label: 'Condividi il tuo livello', act: 'sharePts' }], false);
  if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 50, easing: SPRING_SOFT, fill: 'backwards' }));
}
// LO SLANCIO — il calendario del mese: i giorni di fila col fuoco, e il bonus dalla terza settimana
function openStreak() {
  const t = new Date(); const y = t.getFullYear(); const m = t.getMonth(); const n = new Date(y, m + 1, 0).getDate(); const pad = (new Date(y, m, 1).getDay() + 6) % 7;
  const on = (d) => { const diff = Math.round((new Date(y, m, t.getDate()) - new Date(y, m, d)) / 864e5); return diff >= 0 && diff < STREAK; };
  const bonusFrom = (d) => { const diff = Math.round((new Date(y, m, t.getDate()) - new Date(y, m, d)) / 864e5); return STREAK - diff >= STREAK_BONUS; };
  const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  openSheet({ title: `${STREAK} ${STREAK === 1 ? 'giorno' : 'giorni'} di fila`, sub: 'I giorni in cui hai guadagnato almeno un LP',
    body: `<div class="stk" data-r="20"><p class="stk-m">${mesi[m].replace(/^./, (c) => c.toUpperCase())} ${y}</p>
      <div class="stk-g">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((w) => `<span class="stk-w">${w}</span>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({ length: n }, (_, i) => i + 1).map((d) => { const col = (pad + d - 1) % 7; const st = on(d) && (d === 1 || !on(d - 1) || col === 0); const en = on(d) && (d === n || !on(d + 1) || col === 6); return `<span class="stk-d ${on(d) ? 'on' : ''} ${st ? 'st' : ''} ${en ? 'en' : ''} ${on(d) && bonusFrom(d) ? 'bonus' : ''} ${d === t.getDate() ? 'today' : ''}">${on(d) ? ic('flame', 15, 2.2) : ''}<b class="num">${d}</b></span>`; }).join('')}</div></div>
      ${pbox('Il bonus dello slancio', `<div class="hrow"><span class="pico">${ic('flame', 18, 2)}</span><span class="grow"><b>${streakOn() ? 'Attivo' : `Ancora ${STREAK_BONUS - STREAK} ${STREAK_BONUS - STREAK === 1 ? 'giorno' : 'giorni'}`}</b><small>${streakOn() ? 'Oggi ogni categoria in cui guadagni LP ne dà 0,25 in più' : 'Dal 15° giorno di fila ogni categoria vale 0,25 LP in più'}</small></span><span class="v">+0,25</span></div>`)}
      <p class="sub stk-n">Se perdi lo slancio non succede nulla: ricomincia da capo, senza togliere LP.</p>` });
}
// toccando una medaglia: la moneta grande (si gira col dito) e la scala delle quattro leghe
function openMedal(k) {
  const x = MEDALS.find((y) => y.k === k); const l = leagueOf(x);
  openSheet({ title: x.t, sub: x.s,
    body: `<div class="m-big">${coinHTML(x, 150)}</div>
      <p class="m-now">${l < 0 ? `Ancora <b class="num">${fmtK(x.at[0] - x.v)}</b> ${x.u} per il Bronzo` : x.at[l + 1] ? `Lega <b>${LEAGUES[l][1]}</b> · ancora <b class="num">${fmtK(x.at[l + 1] - x.v)}</b> ${x.u} per ${LEAGUES[l + 1][1]}` : `Lega <b>Diamante</b>: la più alta`}</p>
      <div class="ladder">${LEAGUES.map(([c, lab], i) => `<div class="rung ${i <= l ? 'won' : ''} ${i === l + 1 ? 'next' : ''}" data-r="20">${coinHTML(x, 46, i <= l ? i : -1)}<span class="grow"><b>${lab}</b><small class="num">${fmtK(x.at[i])} ${x.u}</small></span>${i <= l ? `<span class="ok">${ic('check', 16, 2.8)}</span>` : i === l + 1 ? `<span class="pct num">${Math.round(Math.min(1, x.v / x.at[i]) * 100)}%</span>` : `<span class="lk">${ic('flag', 15, 2)}</span>`}</div>`).join('')}</div>` });
  setTimeout(() => coinTilt($('#sheet')), 50);
}
// le monete si inclinano seguendo il dito; un tocco le fa girare
function coinTilt(root) {
  $$('.medal .coin, .m-big .coin', root).forEach((c) => {
    const inn = $('.coin-in', c); if (c._tilt) return; c._tilt = true;
    const host = c.closest('.medal, .m-big');
    host.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); const dx = (e.clientX - (r.left + r.width / 2)) / r.width; const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      inn.style.animation = 'none'; inn.style.transform = `rotateY(${dx * 50}deg) rotateX(${-dy * 40}deg)`; });
    host.addEventListener('pointerleave', () => { inn.style.transform = ''; inn.style.animation = ''; });
    if (host.classList.contains('m-big')) host.addEventListener('click', () => { if (reduce) return; inn.style.animation = 'none'; inn.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(720deg)' }], { duration: 1400, easing: SPRING }).onfinish = () => { inn.style.animation = ''; }; navigator.vibrate?.(10); });
  });
}
function setWEdit(on) {
  wEdit = on; renderProfilo(); setTopActions(TOP.profilo(), true);
  if (on) toast('Tieni premuta una sezione e spostala'); else toast('Widget salvati');
}
function sheetWAdd() {
  const off = PW.filter((w) => !w.on);
  openSheet({ title: 'Aggiungi un widget', body: off.length ? off.map((w) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="wShow" data-w="${w.k}"><span class="grow"><b>${WDEF[w.k]}</b></span>${ic('plus', 20, 2.2)}</button>`).join('') : '<p class="sub" style="margin:0 2px">Ci sono già tutti.</p>' });
}

// ---- le impostazioni: una pagina a parte ---------------------------------------------------
// le pagine del questionario: l'elenco delle parti e una parte alla volta (le risposte si salvano mentre rispondi)
let QP = null;
function openQuest() {
  mrSet({ k: 'quest' }); const q = qLoad(); const n = qDoneN(q); QP = null;
  $('#mreel').innerHTML = `<div class="mr"><header class="lst-h"><h1 class="display">Il tuo questionario</h1><p class="sub">${n === QPARTS.length ? 'Compilato: aggiorni le parti quando la tua vita cambia' : `${n} di ${QPARTS.length} parti · circa 15 minuti, anche a pezzi`}</p></header>
    <section class="mr-sec qw-sec" data-r="28"><p class="qw-why">Serve a due cose: chi ti segue (oggi o domani) lo legge senza farti rispondere di nuovo, e l'app usa le risposte per consigli più mirati su pasti, spesa e allenamenti. Le parti sulla salute le vedono solo i professionisti che scegli tu.</p></section>
    <div class="opts">${QPARTS.map((x, i) => { const tot = x.questions.length; const fat = x.questions.filter((qq) => q.a[qq.id] != null && q.a[qq.id] !== '').length;
      const lk = qLocked(i, q); return `<button type="button" class="opt tap tap-soft qp-row ${lk ? 'lock' : ''}" data-r="20" data-act="qPart" data-p="${x.id}" ${lk ? `aria-disabled="true" aria-label="${esc(x.title)}, si apre dopo la parte ${i}"` : ''}><span class="qp-n ${q.done[x.id] ? 'on' : ''}">${q.done[x.id] ? ic('check', 16, 2.8) : lk ? ic('lock', 15, 2.2) : i + 1}</span><span class="grow"><b>${esc(x.title)}</b></span>${lk ? '' : ic('chevR', 16, 2.2)}</button>`; }).join('')}</div></div>`;
  showMreel([{ ic: 'list', label: 'Le parti', act: 'qOpen', on: true }, { ic: 'gear', label: 'Impostazioni', act: 'settings' }]);
}
// il cursore dell'ora: cielo, sole e luna che si muovono mentre scorri (alba, giorno, tramonto, notte)
const SKY = [[0, '#0a0e2a', '#1c2255'], [5, '#1b2250', '#5a4a86'], [6.5, '#ff9a6b', '#ffd9a0'], [9, '#6fbfff', '#d3ecff'], [13, '#3d9cf5', '#a9dcff'], [17, '#6aaef0', '#ffe0ae'], [19.5, '#ff7a59', '#ffb86b'], [21, '#35295a', '#1b1f4a'], [23, '#0a0e2a', '#1c2255'], [24, '#0a0e2a', '#1c2255']];
function skyCol(h) {
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  let i = SKY.findIndex((k) => k[0] > h); if (i < 1) i = SKY.length - 1; const a = SKY[i - 1]; const b = SKY[i]; const t = (h - a[0]) / (b[0] - a[0]);
  const mix = (x, y) => { const u = hx(x); const w = hx(y); return `rgb(${u.map((n, j) => Math.round(n + (w[j] - n) * t)).join(',')})`; };
  return [mix(a[1], b[1]), mix(a[2], b[2])];
}
function skyVars(m, lo, hi) {
  const h = m / 60; const [c1, c2] = skyCol(h); const x = (m - lo) / (hi - lo); let alt; let moon = false;
  if (h >= 6 && h <= 20) alt = Math.sin(Math.PI * (h - 6) / 14); else { moon = true; alt = Math.sin(Math.PI * (((h - 20 + 24) % 24) / 10)); }
  const st = Math.max(0, Math.min(1, h < 5 || h >= 22 ? 1 : h < 6.5 ? (6.5 - h) / 1.5 : h > 20.5 ? (h - 20.5) / 1.5 : 0));
  return { moon, css: `--c1:${c1};--c2:${c2};--ox:${(8 + x * 84).toFixed(1)};--oy:${(60 - Math.max(alt, 0) * 25).toFixed(1)};--p:${(x * 100).toFixed(1)};--n:${((hi - lo) / 60).toFixed(2)};--st:${st.toFixed(2)};--oc:${moon ? '#f4f1e4' : alt < 0.3 ? '#ff8a4c' : '#ffd54a'}` };
}
function skyPaint(sky, m, ms = m) {
  const v = skyVars(m, Number(sky.dataset.lo), Number(sky.dataset.hi)); sky.style.cssText = v.css; sky.classList.toggle('moon', v.moon);
  $('.sky-t b', sky).textContent = skyHM(ms); $('.sky-t span', sky).textContent = sky.classList.contains('set') ? skyName(ms) : 'Scorri per scegliere';
}
// l'ora: l'indicatore verde sta fermo al centro e il dito fa scorrere il righello sotto (anche col mouse), con
// l'inerzia del lancio e la tacca che si aggancia; il cielo segue in continuo. Tutto il giorno, 0–24.
const SKY_W = 14;
function skyHTML(qq, v) {
  const set = skyMin(v) != null; const lo = qq.min * 60; const hi = qq.max * 60; const m = set ? skyMin(v) : skyMin(qq.def); const vr = skyVars(m, lo, hi);
  const n = Math.round((hi - lo) / qq.step); const every = (hi - lo) / 60 > 12 ? 3 : 1;
  const ticks = Array.from({ length: n + 1 }, (_, i) => { const mm = lo + i * qq.step; const h = mm % 60 === 0; const lab = h && (mm / 60) % every === 0;
    return `<i class="${h ? 'h' : ''}"${lab ? ` data-l="${String(mm / 60).padStart(2, '0')}"` : ''}></i>`; }).join('');
  return `<div class="sky ${set ? 'set' : ''} ${vr.moon ? 'moon' : ''}" data-lo="${lo}" data-hi="${hi}" data-step="${qq.step}" data-m="${m}" style="${vr.css}">
    <div class="sky-sc" role="slider" tabindex="0" data-skyin="${qq.id}" aria-label="${esc(qq.label)}" aria-valuemin="${lo}" aria-valuemax="${hi}" aria-valuenow="${m}" aria-valuetext="${skyHM(m)}">
    <div class="sky-dec" aria-hidden="true"><i class="sky-st"></i><i class="sky-glow"></i><i class="sky-cl a"></i><i class="sky-cl b"></i><i class="sky-orb"></i>
      <svg class="sky-hl h-back" viewBox="0 0 400 70" preserveAspectRatio="none"><path d="M0 30C50 8 110 6 170 22S300 40 400 14V70H0Z"/></svg>
      <svg class="sky-hl h-front" viewBox="0 0 400 70" preserveAspectRatio="none"><path d="M0 26C70 10 130 14 200 24S330 34 400 20V70H0Z"/></svg>
      <div class="sky-t"><b>${skyHM(m)}</b><span>${set ? skyName(m) : 'Scorri per scegliere'}</span></div>
      <div class="sky-rl"><div class="sky-tk">${ticks}</div></div><i class="sky-ind"></i></div></div></div>`;
}
function skyInit(root = document) {
  $$('.sky-sc[data-skyin]:not([data-on])', root).forEach((sc) => {
    sc.dataset.on = '1'; const sky = sc.closest('.sky'); const lo = Number(sky.dataset.lo); const hi = Number(sky.dataset.hi); const step = Number(sky.dataset.step);
    const kMax = (hi - lo) / step; const rl = $('.sky-rl', sky); const tk = $('.sky-tk', sky); const ind = $('.sky-ind', sky);
    let cur = Number(sky.dataset.m); let k = (cur - lo) / step; let st = null; let tw = 0;
    const place = () => { tk.style.transform = `translate3d(${(rl.clientWidth / 2 - k * SKY_W - SKY_W / 2).toFixed(2)}px,0,0)`; };
    const paint = (kk) => { k = kk; place(); const kc = Math.max(0, Math.min(kMax, kk)); const ms = lo + Math.round(kc) * step;
      sky.classList.add('set'); skyPaint(sky, lo + kc * step, ms);
      if (ms !== cur) { cur = ms; navigator.vibrate?.(2); sc.setAttribute('aria-valuenow', ms); sc.setAttribute('aria-valuetext', skyHM(ms)); } };
    const save = () => { const q = qLoad(); q.a[sc.dataset.skyin] = skyHM(cur); qSave(q); sky.closest('.qq')?.classList.remove('miss'); };
    place(); requestAnimationFrame(place); new ResizeObserver(place).observe(rl);
    // verso una tacca: frena come un lancio vero (più lontano, più lungo) e si posa
    const glide = (to, v0 = 0) => { cancelAnimationFrame(tw); const from = k; const dist = Math.abs(to - from); const dur = reduce ? 1 : Math.min(900, 260 + dist * 22); const t0 = performance.now();
      const f = (now) => { const t = Math.min(1, (now - t0) / dur); const e = 1 - (1 - t) ** 3; ind.style.setProperty('--v', (Math.min(1, Math.abs(v0)) * (1 - e)).toFixed(2)); paint(from + (to - from) * e);
        if (t < 1) tw = requestAnimationFrame(f); else { ind.style.setProperty('--v', 0); paint(to); save(); } };
      tw = requestAnimationFrame(f); };
    const rubber = (kk) => (kk < 0 ? kk / 3 : kk > kMax ? kMax + (kk - kMax) / 3 : kk);
    sc.addEventListener('pointerdown', (e) => { if (e.button > 0) return; cancelAnimationFrame(tw); st = { x: e.clientX, y: e.clientY, k0: k, moved: false, id: e.pointerId, lx: e.clientX, lt: performance.now(), v: 0 }; });
    sc.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (!st.moved) { if (Math.abs(e.clientX - st.x) < 5) return; if (Math.abs(e.clientY - st.y) > Math.abs(e.clientX - st.x)) { st = null; return; } st.moved = true; st.x = e.clientX; sc.setPointerCapture(e.pointerId); sky.classList.add('drag'); }
      const now = performance.now(); const dt = Math.max(1, now - st.lt); st.v = 0.7 * ((e.clientX - st.lx) / dt) + 0.3 * st.v; st.lx = e.clientX; st.lt = now;
      ind.style.setProperty('--v', Math.min(1, Math.abs(st.v) / 1.4).toFixed(2)); paint(rubber(st.k0 - (e.clientX - st.x) / SKY_W));
    });
    const end = (e) => { if (!st || e.pointerId !== st.id) return; const s0 = st; st = null; sky.classList.remove('drag');
      if (!s0.moved) { const r = rl.getBoundingClientRect(); glide(Math.max(0, Math.min(kMax, Math.round(k + (e.clientX - (r.left + r.width / 2)) / SKY_W)))); return; }
      const fresh = performance.now() - s0.lt < 80 ? s0.v : 0; // un lancio: le tacche continuano un po' da sole
      glide(Math.max(0, Math.min(kMax, Math.round(k - Math.max(-24, Math.min(24, (fresh * 240) / SKY_W))))), fresh / 1.4); };
    sc.addEventListener('pointerup', end); sc.addEventListener('pointercancel', (e) => { if (st?.moved) end(e); else st = null; });
    sc.addEventListener('keydown', (e) => { const dd = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; const to = e.key === 'Home' ? 0 : e.key === 'End' ? kMax : dd ? Math.max(0, Math.min(kMax, Math.round(k) + dd)) : null; if (to == null) return; e.preventDefault(); glide(to); });
  });
}
// «Altro»: si aggiunge più di una voce, ognuna diventa un chip che si toglie toccandolo
function qAddAlt(id, inp) {
  const t = (inp?.value || '').trim().replace(/\s+/g, ' '); if (!t) return false;
  const q = qLoad(); const list = qAlt(q.a, id); const qq = QPARTS.flatMap((x) => x.questions).find((x) => x.id === id);
  if (!list.some((x) => x.toLowerCase() === t.toLowerCase()) && !qOpts(qq, q.a).some((x) => x.toLowerCase() === t.toLowerCase())) list.push(t);
  q.a[`${id}_altro`] = list;
  if (Array.isArray(q.a[id])) q.a[id] = q.a[id].filter((x) => x !== 'Altro' && x !== qq.none); else q.a[id] = []; // il chip «Altro» si chiude: restano le voci aggiunte
  qSave(q); qUpdate(id); return true;
}
document.addEventListener('keydown', (e) => { const i = e.target.closest?.('[data-qadd]'); if (i && e.key === 'Enter') { e.preventDefault(); qAddAlt(i.dataset.qadd, i); } });
function qCtrl(qq, v) {
  const on = (x) => (Array.isArray(v) ? v.includes(x) : v === x);
  const extra = (a) => { const sel = Array.isArray(v) ? v : [v];
    if (qq.other && sel.includes('Altro') && qq.type === 'multi') return `<div class="q-add"><input class="input q-more" data-qadd="${qq.id}" maxlength="40" enterkeyhint="done" placeholder="Scrivi e premi +" aria-label="Aggiungi" autocomplete="off"><button type="button" class="ib tap" data-r="16" data-act="qAdd" data-q="${qq.id}" aria-label="Aggiungi">${ic('plus', 20, 2.4)}</button></div>`;
    if (qq.other && (Array.isArray(v) ? v : [v]).includes('Altro')) return `<input class="input q-more" data-qo="${qq.id}_altro" maxlength="80" value="${esc(qAlt(a, qq.id)[0] || '')}" placeholder="Scrivi cosa (obbligatorio)" autocomplete="off">`;
    if (qq.detail && v === qq.detail.when) return `<input class="input q-more" data-qo="${qq.id}_det" maxlength="120" value="${esc(a[`${qq.id}_det`] || '')}" placeholder="${esc(qq.detail.placeholder || 'Scrivi qui')}" aria-label="${esc(qq.detail.label)}" autocomplete="off">`;
    return ''; };
  const A = qLoad().a;
  if (qq.type === 'single') return `<div class="opts">${qq.options.map((o) => `<button type="button" class="opt tap tap-soft ${on(o) ? 'on' : ''}" data-r="20" data-act="qa" data-q="${qq.id}" data-v="${esc(o)}" aria-pressed="${on(o)}"><span class="grow"><b>${esc(o)}</b></span><span class="radio"></span></button>`).join('')}</div>${extra(A)}`;
  if (qq.type === 'multi') { const chip = (o) => `<button type="button" class="chip tap ${on(o) ? 'on' : ''}" data-act="qa" data-q="${qq.id}" data-v="${esc(o)}" aria-pressed="${on(o)}">${esc(o)}</button>`;
    const mine = qAlt(A, qq.id).map((x, i) => `<button type="button" class="chip tap on q-mine" data-act="qAltDel" data-q="${qq.id}" data-i="${i}" aria-pressed="true" aria-label="Togli ${esc(x)}">${esc(x)}${ic('x', 14, 2.4)}</button>`).join('');
    if (!qq.other) return `<div class="chips">${qOpts(qq, A).map(chip).join('')}</div>${extra(A)}`;
    // «Altro» è un + in fondo a destra: apre il campo per aggiungere voci tue (che diventano chip)
    const all = qOpts(qq, A).filter((o) => o !== 'Altro'); const none = all.filter((o) => o === qq.none); const rest = all.filter((o) => o !== qq.none);
    const plus = `<button type="button" class="chip tap q-plus ${on('Altro') ? 'on' : ''}" data-act="qa" data-q="${qq.id}" data-v="Altro" aria-pressed="${on('Altro')}" aria-label="Aggiungi un'altra voce">${ic(on('Altro') ? 'x' : 'plus', 18, 2.4)}</button>`;
    return `<div class="chips">${rest.map(chip).join('')}${mine}${none.map(chip).join('')}${plus}</div>${extra(A)}`; }
  if (qq.type === 'scale') return `<div class="seg-w full">${segHTML(`q-${qq.id}`, [1, 2, 3, 4, 5], v ?? null)}${qq.labels ? `<div class="seg-ends"><span>${esc(qq.labels[0])}</span><span>${esc(qq.labels[1])}</span></div>` : ''}</div>`;
  if (qq.type === 'freq') return `<div class="qf">${qq.items.map((it) => `<div class="qf-r"><b>${esc(it)}</b><div class="seg-w full">${segHTML(`qf-${qq.id}-${it}`, [1, 2, 3, 4, 5], v?.[it] ?? null)}</div></div>`).join('')}</div>`;
  if (qq.type === 'week') { const W = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']; const T = [['m', 'Mattina'], ['p', 'Pomeriggio'], ['s', 'Sera']];
    return `<div class="qwk"><span></span>${T.map(([, l]) => `<small>${l}</small>`).join('')}${W.map((d) => `<b>${d}</b>${T.map(([k]) => { const id = `${d}-${k}`; const o = Boolean(v?.[id]); return `<button type="button" class="qwk-c tap ${o ? 'on' : ''}" data-act="qwk" data-q="${qq.id}" data-v="${id}" aria-pressed="${o}" aria-label="${d} ${k}"></button>`; }).join('')}`).join('')}</div>
      <div class="chips"><button type="button" class="chip tap ${A[`${qq.id}_none`] ? 'on' : ''}" data-act="qwkNone" data-q="${qq.id}" aria-pressed="${Boolean(A[`${qq.id}_none`])}">${esc(qq.noneLabel || 'Nessuno')}</button></div>`; }
  if (qq.type === 'sky') return skyHTML(qq, v);
  if (qq.type === 'rank') { const arr = Array.isArray(v) ? v : v ? [v] : [];
    return `<div class="opts">${qq.options.map((o) => { const n = arr.indexOf(o) + 1; return `<button type="button" class="opt tap tap-soft ${n ? 'on' : ''}" data-r="20" data-act="qRank" data-q="${qq.id}" data-v="${esc(o)}" aria-pressed="${Boolean(n)}"${n ? ` aria-label="${esc(o)}, priorità ${n}"` : ''}><span class="grow"><b>${esc(o)}</b></span><span class="q-rank ${n ? 'on' : ''}">${n || ''}</span></button>`; }).join('')}</div>${extra(A)}`; }
  if (qq.type === 'days') return `<div class="seg-w full">${segHTML(`q-${qq.id}`, Array.from({ length: qq.max - qq.min + 1 }, (_, i) => qq.min + i), v ?? null)}<div class="seg-ends"><span>Pochi</span><span>Tutti i giorni</span></div></div>`;
  if (qq.type === 'number' || qq.type === 'time' || qq.type === 'date') return `<div class="fields one"><label class="fld" data-r="16"><span>${esc(qq.unit || (qq.type === 'time' ? 'Ora' : qq.type === 'date' ? 'Giorno' : 'Numero'))}</span><input data-qi="${qq.id}" type="${qq.type === 'number' ? 'text' : qq.type}" ${qq.type === 'number' ? 'inputmode="numeric"' : ''} value="${esc(v ?? '')}" autocomplete="off"></label></div>`;
  return `<textarea class="input" data-qi="${qq.id}" rows="3" maxlength="400" placeholder="${esc(qq.placeholder || 'Scrivi qui, se vuoi')}">${esc(v ?? '')}</textarea>`;
}
const qSec = (qq, q) => `<section class="mr-sec qq" data-r="28" data-stroke data-qq="${qq.id}"><h3 class="title">${esc(qq.label)}${qq.optional ? ' <small class="qq-opt">facoltativo</small>' : ''}</h3>${qq.sub ? `<p class="sub">${esc(qq.sub)}</p>` : ''}${qCtrl(qq, q.a[qq.id])}${qq.why ? `<p class="qq-why">${ic('bulb', 14, 2)}${esc(qq.why)}</p>` : ''}<p class="qq-need">${ic('bolt', 13, 2.4)}Manca la risposta</p></section>`;
const qList = (P, q) => P.questions.filter((qq) => qShow(qq, q.a)).map((qq) => qSec(qq, q)).join('');
// dopo un tocco: si ridisegna solo quella domanda (niente pagina che lampeggia); se una domanda dipende da lei
// (compare o sparisce) si ridisegna l'elenco, restando fermi nello stesso punto
// le domande che compaiono o spariscono secondo un'altra risposta: se cambia qualcosa, si ridisegna l'elenco (fermi)
function qDeps() {
  const P = QPARTS.find((x) => x.id === QP); const q = qLoad(); const list = $('#qq-list'); if (!P || !list) return false;
  const shown = [...list.children].map((x) => x.dataset.qq).join(); const want = P.questions.filter((qq) => qShow(qq, q.a)).map((qq) => qq.id).join();
  if (shown === want) return false; const y = $('#mreel').scrollTop; list.innerHTML = qList(P, q); sqScan(list); segsIn(list); skyInit(list); $('#mreel').scrollTop = y; return true;
}
function qUpdate(id, focus = false) {
  const P = QPARTS.find((x) => x.id === QP); const q = qLoad(); if (!P) return;
  if (qDeps()) return;
  const sec = $(`#qq-list [data-qq="${id}"]`); if (!sec) return; const qq = P.questions.find((x) => x.id === id);
  const miss = sec.classList.contains('miss'); const tmp = document.createElement('div'); tmp.innerHTML = qSec(qq, q); const ns = tmp.firstElementChild;
  if (miss && !qAnswered(qq, q.a)) ns.classList.add('miss'); ns.style.animation = 'none'; sec.replaceWith(ns); sqScan(ns); segsIn(ns); skyInit(ns);
  const mo = $('.q-more', ns); if (focus && mo && !mo.value) mo.focus({ preventScroll: true });
}
function openQPart(id) {
  mrSet({ k: 'part', id }, { quest: true });
  const q = qLoad(); const k = QPARTS.findIndex((x) => x.id === id); const P = QPARTS[k]; QP = id; const y = QP === id && $('#mreel').classList.contains('on') ? $('#mreel').scrollTop : 0;
  $('#mreel').innerHTML = `<div class="mr"><header class="lst-h"><span class="eyebrow">Parte ${k + 1} di ${QPARTS.length} · ${P.minutes} min</span><h1 class="display" style="margin-top:8px">${esc(P.title)}</h1><p class="sub">${esc(P.sub)}</p></header>
    <div class="qq-list" id="qq-list">${qList(P, q)}</div>
    <button type="button" class="btn green block tap" data-r="20" data-act="qNext" data-p="${P.id}">${k < QPARTS.length - 1 ? 'Salva e vai avanti' : 'Fatto'}</button></div>`;
  const was = $('#mreel').classList.contains('on'); showMreel([{ ic: 'list', label: 'Le parti', act: 'qOpen' }, { ic: 'gear', label: 'Impostazioni', act: 'settings' }]); segsIn($('#mreel')); skyInit($('#mreel')); if (was) $('#mreel').scrollTop = y;
}
document.addEventListener('input', (e) => { const i = e.target.closest?.('[data-qi], [data-qo]'); if (!i) return; const q = qLoad(); q.a[i.dataset.qi || i.dataset.qo] = i.value.trim(); qSave(q); if (i.value.trim()) i.closest('.qq')?.classList.remove('miss'); });
function openSettings() {
  mrSet({ k: 'settings' });
  const el = $('#mreel');
  el.innerHTML = `<div class="mr"><header class="lst-h"><h1 class="display">Impostazioni</h1></header>
    <section class="mr-sec" data-r="28"><div class="plist">
      ${row('sun', 'Aspetto', { auto: 'Come il telefono', chiaro: 'Chiaro', scuro: 'Scuro' }[themePref()] || 'Come il telefono', 'theme0')}
      ${row('bell', 'Notifiche', 'Pasti, acqua, allenamento, sera', 'notif')}
      ${row('list', 'Il tuo questionario', qComplete() ? 'Compilato · lo aggiorni quando vuoi' : `${qDoneN()} di ${QPARTS.length} parti`, 'qOpen')}
      ${row('copy', 'Il tuo codice', ME.code, 'invite')}
      ${row('user', 'Account', 'Nome, email, password, esci', 'account')}</div></section>
    <section class="mr-sec" data-r="28"><div class="plist">
      ${row('users', 'LIVnESS Studio', 'Solo nel prototipo: l\'app per nutrizionisti e trainer', 'toStudio')}
      <div class="prow"><span class="pico">${ic('bulb', 19, 2)}</span><span class="grow"><b>Dati di prova</b><small>Solo nel prototipo: riempie l'app con dieta, schede e storico d'esempio</small></span>${switchHTML(!ACC?.nuovo, 'data-act="demoData" aria-label="Dati di prova"')}</div></div></section></div>`;
  showMreel([{ ic: 'sun', label: 'Aspetto', act: 'theme0' }, { ic: 'user', label: 'Account', act: 'account' }]);
}
// ---- l'account: righe semplici (come Aspetto), niente riquadri nei riquadri -----------------
const ACCX = {};
const reopenS = (fn) => { const was = $('#sheet').classList.contains('on'); closeSheet(); setTimeout(fn, was ? 280 : 0); };
// il Livtag (scelto al primo avvio); per gli account di prima, il vecchio nome utente
const accUser = () => ACC?.tag || ACC?.utente || (ACC?.nome || ME.name || 'utente').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function accSave(patch) { Object.assign(ACC || {}, patch); try { localStorage.setItem('livness-account', JSON.stringify({ ...(ACC || {}), ...patch })); } catch {} }
function sheetAccount() {
  const via = ACC?.via && ACC.via !== 'email' ? ACC.via : null;
  const r = (i, t, v, act) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="${act}"><span class="ico">${ic(i, 20)}</span><span class="grow"><b>${t}</b></span><span class="v">${esc(v)}</span>${ic('chevR', 16, 2.2)}</button>`;
  openSheet({ title: 'Account', sub: via ? `Entri con ${via}` : 'Entri con email e password',
    body: `<div class="acc-rows">${r('pencil', 'Nome', ME.name, 'accName')}${r('user', 'Livtag', `@${accUser()}`, 'accUser')}${r('send', 'Email', ACC?.email || '–', 'accMail')}${r('eye', 'Password', via && !ACC?.conPassword ? 'Nessuna' : '••••••••', 'accPw')}${r('down', 'Scarica i tuoi dati', '', 'accData')}</div>
      <div class="acc-btns"><button type="button" class="btn danger block tap" data-r="20" data-act="logout">${ic('back', 18, 2.2)}Esci</button>
      <button type="button" class="btn danger block tap" data-r="20" data-act="accDel">${ic('trash', 18, 2)}Elimina l'account</button></div>` });
}
// le pagine che si aprono una dentro l'altra (impostazioni → questionario → una parte): «indietro» fa un passo alla volta
let MRS = []; let MRV = null; let mrBacking = false; let mrRep = false;
function mrSet(v, { quest = false } = {}) {
  const on = $('#mreel').classList.contains('on');
  if (!on) { MRS = quest ? [{ k: 'quest' }] : []; } else if (!mrBacking && !mrRep && MRV && !(MRV.k === v.k && MRV.id === v.id)) MRS.push(MRV);
  mrRep = false; MRV = v;
}
function mrPop() {
  if (!MRS.length) return closeSettingsV();
  const v = MRS.pop(); mrBacking = true; try { if (v.k === 'settings') openSettings(); else if (v.k === 'quest') openQuest(); else openQPart(v.id); } finally { mrBacking = false; }
  navPush(mrPop); return true;
}
function showMreel(acts) {
  const el = $('#mreel'); sqScan(el); el.scrollTop = 0;
  if (!el.classList.contains('on')) navPush(mrPop);
  el.classList.add('on'); document.documentElement.style.overflow = 'hidden'; document.documentElement.classList.add('det-on'); $('#b-back').classList.add('on');
  setTopActions(acts, false);
  if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 50, easing: SPRING_SOFT, fill: 'backwards' }));
}
function closeSettingsV() { MRS = []; MRV = null; const el = $('#mreel'); if (!el.classList.contains('on')) return false; el.classList.remove('on'); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('det-on'); $('#b-back').classList.remove('on'); setTopActions(TOP[part](), false); renderProfilo(); return true; }
// il tuo profilo come lo vedono gli altri (senza codice)
function openPublic() {
  PPSELF = { acts: [{ ic: 'eye', label: "Esci dall'anteprima", act: 'pubClose', on: true }, { ic: 'user', label: 'Il tuo account: nome, Livtag, foto', act: 'account' }],
    onName: (v) => { ME.name = v; saveMe(); accSave({ nome: v }); renderProfilo(); toast('Nome cambiato'); },
    onOrder: (order) => { ME.gallery = order.map((i) => ME.gallery[i]); saveMe(); renderProfilo(); toast('Foto spostate'); },
    restore: () => setTopActions(TOP[part](), false) };
  openPerson(ME.name, { n: ME.name, tag: accUser(), since: dLabel(ME.since), photo: ME.photo, gallery: ME.gallery.length ? ME.gallery : null, c: 'var(--g-soft)', posts: myPostsT() });
}
// l'anteprima aperta si aggiorna quando cambi qualcosa del profilo
const pubRefresh = () => { if (PPSELF && $('#pp')?.classList.contains('on')) { const y = $('#pp').scrollTop; openPublic(); $('#pp').scrollTop = y; } };

// =============================================================================
// CHAT — con chi ti segue (nutrizionista, trainer) e con le persone che segui. Una riga per
// persona: l'ultimo messaggio e un puntino se è nuovo. Toccando si apre la conversazione.
// =============================================================================
// LE CHAT: in alto il box con l'archivio e il + (nuova chat). Ogni chat: tocchi per aprirla, la scorri da destra a
// sinistra per eliminarla, la tieni premuta per archiviarla o segnarla come letta. Niente altri tasti in fondo.
let CHA = false; // stai guardando le archiviate
function renderChat() {
  const all = Object.entries(CH); const list = all.filter(([, c]) => Boolean(c.arch) === CHA).sort((x, y) => (Boolean(y[1].fav) - Boolean(x[1].fav)) || (y[1].unread || 0) - (x[1].unread || 0));
  const nArch = all.filter(([, c]) => c.arch).length;
  const head = CHA ? '<p class="ch-t rise" style="--d:2;margin-top:16px">Chat archiviate</p>' : '';
  if (!list.length) { $('#v-chat').innerHTML = `${head}<div class="pempty rise" style="--d:2;margin-top:16px;padding:30px 22px" data-r="30"><span class="pi" style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--g-soft);color:var(--g);margin-bottom:6px">${ic(CHA ? 'archive' : 'chat', 24, 2)}</span><b>${CHA ? 'Nessuna chat archiviata' : 'Ancora nessuna chat'}</b><p>${CHA ? 'Tieni premuta una chat per archiviarla: la ritrovi qui.' : 'Tocca + in alto per scrivere al tuo nutrizionista, al tuo trainer o a chi segui.'}</p></div>`; sqScan($('#v-chat')); return; }
  $('#v-chat').innerHTML = `${head}<section class="mr-sec rise" style="--d:2;margin-top:16px" data-r="28"><div class="plist">${list.map(([n, c]) => { const m = c.msgs.at(-1);
      return chswHTML(n, `<button type="button" class="prow chrow tap tap-soft" data-act="openChat" data-n="${esc(n)}">${avHTML(n, c.c, 44)}<span class="grow"><b>${esc(n)}</b><small>${m ? `${m.me ? 'Tu: ' : ''}${esc(m.t)}` : esc(c.role || '')}</small></span><span class="ch-r"><small>${m?.at || ''}</small>${c.fav ? `<span class="fav-s">${ic('star', 13, 2.4)}</span>` : ''}${c.unread ? '<i class="udot"></i>' : ''}</span></button>`, c); }).join('')}</div></section>
    ${!CHA && nArch ? `<button type="button" class="btn ghost edit-w tap" data-act="chArch"><span class="ic">${ic('archive', 18, 1.9)}</span>Archiviate · ${nArch}</button>` : ''}`;
  sqScan($('#v-chat'));
}
function chatDel(n) { if (!CH[n]) return; sw3Done(n, true, () => { delete CH[n]; saveCH(); renderChat(); toast('Chat eliminata'); }); }
holdMenu('#v-chat .chrow', (el) => { const n = el.dataset.n; const c = CH[n]; if (!c) return null;
  return [{ i: 'archive', t: c.arch ? 'Riporta tra le chat' : 'Archivia', s: c.arch ? '' : 'La ritrovi nelle archiviate', act: 'chArchOne', data: { n } }, { i: 'check', t: c.unread ? 'Segna come letta' : 'Segna come da leggere', act: 'chRead', data: { n } }, { i: 'trash', t: 'Elimina la chat', act: 'chDel', data: { k: n }, danger: true }]; });
let CHAT = null;
function openChat(n, push = true) {
  if (!CH[n]) { const p = person(n); const pr = proFind(n); CH[n] = { role: pr ? pr.tipo : p ? 'Community' : '', c: pr?.c || p?.c || 'var(--g-soft)', msgs: [], unread: 0 }; saveCH(); }
  CHAT = n; CH[n].unread = 0; saveCH();
  const v = $('#chatv'); const c = CH[n];
  v.innerHTML = `<header class="cv-h" data-r="24" data-act="chatPerson" role="button" tabindex="0" aria-label="Il profilo di ${esc(n)}">${avHTML(n, c.c, 44)}<span class="grow"><b>${esc(n)}</b><small>${esc(c.role || 'Community')}${c.role && c.role !== 'Community' ? ' · di solito risponde in giornata' : ''}</small></span><span class="cv-go">${ic('chevR', 18, 2.2)}</span></header>
    <div class="cv-m" id="cv-m">${msgsHTML(c.msgs) || `<p class="sub cv-empty">Scrivi il primo messaggio a ${esc(n)}.</p>`}</div>
    <form class="cv-in" id="cv-form"><input class="input" id="cv-t" placeholder="Scrivi un messaggio" autocomplete="off" aria-label="Messaggio"><button type="submit" class="ib tap" data-r="16" aria-label="Invia">${ic('send', 20, 2)}</button></form>`;
  if (!v.classList.contains('on') && push) navPush(closeChatV);
  sqScan(v); v.classList.add('on'); document.documentElement.classList.add('chat-on'); $('#b-back').classList.add('on');
  setTopActions([{ ic: 'user', label: 'Il suo profilo', act: 'chatPerson' }, { ic: 'more', label: 'Altro', act: 'chatMore' }], false);
  const m = $('#cv-m'); m.scrollTop = m.scrollHeight;
  if (!reduce) v.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
// i messaggi: separati per giorno («Ieri», «Oggi»), l'ora in fondo a ogni fumetto
function msgsHTML(list) {
  let day = null;
  return list.map((m) => { const d = m.at === 'Ieri' ? 'Ieri' : 'Oggi'; const sep = d !== day ? `<p class="cv-day"><span>${d}</span></p>` : ''; day = d;
    return `${sep}<div class="bub ${m.me ? 'me' : ''} ${m.att ? 'has-att' : ''}">${bubAtt(m)}<span class="bt">${esc(m.t)}</span>${m.at !== 'Ieri' ? `<small class="bat num">${m.at}</small>` : ''}</div>`; }).join('');
}
function closeChat() { if (!$('#chatv').classList.contains('on')) return false; navDrop((f) => f === closeChatV); return closeChatV(); }
function closeChatV() { const v = $('#chatv'); if (!v.classList.contains('on')) return false; v.classList.remove('on'); document.documentElement.classList.remove('chat-on'); $('#b-back').classList.remove('on'); CHAT = null; setTopActions(TOP[part](), false); renderChat(); return true; }
function sendMsg() {
  const i = $('#cv-t'); const t = i.value.trim(); if (!t || !CHAT) return;
  const at = new Date().toTimeString().slice(0, 5); CH[CHAT].msgs.push({ me: true, t, at }); saveCH(); studioInbox(CHAT, t); i.value = '';
  $('.cv-empty')?.remove(); const lastDay = [...$$('#cv-m .cv-day')].pop()?.textContent; $('#cv-m').insertAdjacentHTML('beforeend', `${lastDay !== 'Oggi' ? '<p class="cv-day"><span>Oggi</span></p>' : ''}<div class="bub me"><span class="bt">${esc(t)}</span><small class="bat num">${at}</small></div>`);
  const b = $('#cv-m').lastElementChild; if (!reduce) b.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SPRING_SOFT });
  $('#cv-m').scrollTop = $('#cv-m').scrollHeight;
}
// la nuova chat: la ricerca e, senza niente scritto, al massimo 5 suggerimenti: prima chi ti segue (nutrizionista,
// trainer), poi qualcuno di quelli che segui. Si cerca tra i professionisti e le persone delle community
function sheetNewChat() {
  const opt = (n, c, sub) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="openChatS" data-n="${esc(n)}">${avHTML(n, c, 40)}<span class="grow"><b>${esc(n)}</b><small>${esc(sub)}</small></span>${ic('chat', 18, 2)}</button>`;
  sheetChatNew((q0) => {
    const q = String(q0 || '').trim().toLowerCase().replace(/^@/, '');
    if (!q) {
      const pros = FOLLOW.map((f) => ({ n: f.n, c: f.c, s: `${f.r} · ti segue` })); const ppl = following().filter((n) => !pros.some((x) => x.n === n)).map(person).filter(Boolean).map((x) => ({ n: x.n, c: x.c, s: `@${x.tag}` }));
      const sug = [...pros, ...ppl].slice(0, 5);
      return sug.length ? `<p class="pbox-t">Suggeriti</p>${sug.map((x) => opt(x.n, x.c, x.s)).join('')}` : '<p class="ptxt">Cerca la persona a cui scrivere.</p>';
    }
    const hits = [...proList().map((x) => ({ n: x.n, c: x.c, s: `${x.tipo} · @${x.tag}`, k: `${x.n} ${x.tag}` })), ...PEOPLE.map((x) => ({ n: x.n, c: x.c, s: `@${x.tag}`, k: `${x.n} ${x.tag}` }))]
      .filter((x) => x.k.toLowerCase().split(/[\s.]+/).some((w) => w.startsWith(q)) || x.k.toLowerCase().includes(q)).slice(0, 6);
    return hits.length ? hits.map((x) => opt(x.n, x.c, x.s)).join('') : `<p class="ptxt">Nessuno con «${esc(q0.trim())}».</p>`;
  });
}

// =============================================================================
// PERCORSO — il peso (il numero, quanto è cambiato, l'obiettivo, l'andamento), le misure
// con la differenza dall'inizio, le foto. Si aggiunge dall'alto: + misure, fotocamera.
// =============================================================================
// un grafico a una linea: i valori nel tempo, l'eventuale obiettivo tratteggiato; al tocco il valore del giorno
function lineChart(id, pts, unit, goal = null, c = null) {
  const W = 320; const H = 120; const pad = { l: 6, r: 6, t: 14, b: 8 };
  const vs = pts.map((x) => x.v); const lo = Math.min(...vs, goal ?? Infinity) - 0.5; const hi = Math.max(...vs, goal ?? -Infinity) + 0.5;
  const X = (k) => pad.l + (k / Math.max(1, pts.length - 1)) * (W - pad.l - pad.r); const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const d = pts.map((x, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(x.v).toFixed(1)}`).join(' ');
  const area = `${d} L${X(pts.length - 1).toFixed(1)} ${H - pad.b} L${X(0).toFixed(1)} ${H - pad.b} Z`;
  return `<div class="wchart" id="${id}" data-unit="${unit}" ${c ? `style="--wc:${c}"` : ''}><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      ${goal != null ? `<line class="goal" x1="${pad.l}" x2="${W - pad.r}" y1="${Y(goal)}" y2="${Y(goal)}"/>` : ''}<path class="area" d="${area}"/><path class="line" d="${d}"/>
      ${pts.map((x, k) => `<circle class="pt" cx="${X(k)}" cy="${Y(x.v)}" r="2.6"/>`).join('')}<circle class="dot" cx="${X(pts.length - 1)}" cy="${Y(pts.at(-1).v)}" r="4.5"/>
      <line class="cross" x1="0" x2="0" y1="${pad.t - 6}" y2="${H - pad.b}"/></svg><span class="wtip"></span>
    <div class="wax"><span>${dLabel(pts[0].d)}</span>${goal != null ? `<span class="g">Obiettivo ${fmtN(goal)} ${unit}</span>` : ''}<span>${dLabel(pts.at(-1).d)}</span></div>
    <table class="sr"><caption>Misura per misura</caption>${pts.map((x) => `<tr><td>${dLabel(x.d)}</td><td>${fmtN(x.v)} ${unit}</td></tr>`).join('')}</table></div>`;
}
const series = (k) => MIS.filter((x) => x[k] != null).map((x) => ({ d: x.d, v: x[k] }));
// le zone sulla sagoma: [parte del corpo, y inizio, y fine]
const BZ = { petto: ['torso', 62, 80], braccio: ['arms', 70, 92], vita: ['torso', 100, 116], fianchi: ['torso', 126, 144], coscia: ['legs', 160, 184] };
const BZ_SH = {
  torso: 'M44,44 Q60,38 76,44 Q86,48 86,60 L84,96 Q82,108 82,118 Q84,132 86,146 Q86,152 80,152 L40,152 Q34,152 34,146 Q36,132 38,118 Q38,108 36,96 L34,60 Q34,48 44,44 Z',
  arms: 'M30,50 Q22,52 21,62 L18,128 Q18,136 24,136 Q29,136 29,128 L33,66 Q34,54 30,50 Z M90,50 Q98,52 99,62 L102,128 Q102,136 96,136 Q91,136 91,128 L87,66 Q86,54 90,50 Z',
  legs: 'M40,150 L59,150 L58,236 Q58,244 50,244 Q42,244 42,236 Z M61,150 L80,150 L78,236 Q78,244 70,244 Q62,244 62,236 Z',
};
function bodyHTML(sel) {
  const [part, y0, y1] = BZ[sel] || BZ.vita;
  const fig = `<svg class="bz-fig" viewBox="10 0 100 250" aria-hidden="true"><defs>${Object.entries(BZ_SH).map(([k, d]) => `<clipPath id="bz-${k}"><path d="${d}"/></clipPath>`).join('')}</defs>
    <g class="bz-sil"><circle cx="60" cy="22" r="15"/><rect x="54" y="34" width="12" height="10" rx="4"/>${Object.values(BZ_SH).map((d) => `<path d="${d}"/>`).join('')}</g>
    <rect class="bz-band" x="0" y="${y0}" width="120" height="${y1 - y0}" clip-path="url(#bz-${part})"/></svg>`;
  const rows = MEAS.map(([k, l]) => { const x = last(k); const f = first(k); const dd = x && f ? x[k] - f[k] : 0;
    return `<button type="button" class="bz-r tap ${k === sel ? 'on' : ''}" data-r="16" data-act="bodySel" data-k="${k}" aria-pressed="${k === sel}"><span class="bz-n">${l}</span><span class="bz-v num">${x ? fmtN(x[k]) : '–'}<small> cm</small></span>${Math.abs(dd) >= 0.3 ? `<span class="bz-d ${dd < 0 ? 'dn' : 'up'}">${dd < 0 ? '−' : '+'}${fmtN(Math.abs(dd))}</span>` : '<span class="bz-d"></span>'}</button>`; }).join('');
  return `<div class="bz">${fig}<div class="bz-list" role="group" aria-label="Le zone del corpo">${rows}</div></div>`;
}
let BSEL = 'vita';
// il periodo in breve: allenamenti, sonno, pasti come da piano, motivazione
let PER = 'mese';
const PERIOD = {
  sett: { tr: 3, h: 2.8, sl: 6.9, slL: 'Quasi giusto', ml: 86, mlL: 'Ottima costanza', mo: 4.1, moL: 'Alta' },
  mese: { tr: 9, h: 8.5, sl: 6.7, slL: 'Un po\' poco', ml: 81, mlL: 'Ottima costanza', mo: 3.9, moL: 'Buona' },
  tre: { tr: 26, h: 24.5, sl: 6.8, slL: 'Un po\' poco', ml: 77, mlL: 'Buona costanza', mo: 3.8, moL: 'Buona' },
};
let PSEL = null;
// quello che hai saltato: oggi viene dalla Home (stesso salvataggio), il resto è la storia del periodo
const todaySkips = () => { try { const d = JSON.parse(localStorage.getItem('livness-giornata') || '{}'); return { m: Object.entries(d.meals || {}).filter(([, v]) => v === 'skipped').length, wk: d.wk === 'skipped' }; } catch { return { m: 0, wk: false }; } };
const SKIP_PAST = { sett: { tr: 1, ml: 3 }, mese: { tr: 2, ml: 9 }, tre: { tr: 5, ml: 24 } };
const skipCount = (k) => { const t = todaySkips(); return SKIP_PAST[PER][k] + (k === 'tr' ? (t.wk ? 1 : 0) : t.m); };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const PT = {
  tr: { c: 'var(--c-train)', i: 'dumbbell', l: 'allenamenti' },
  sl: { c: 'var(--c-sleep)', i: 'clock', l: 'di sonno a notte' },
  ml: { c: 'var(--c-meal)', i: 'leaf', l: 'pasti come da piano' },
  mo: { c: 'var(--c-mood)', i: 'bolt', l: 'di motivazione' },
};
// i dati giorno per giorno (o settimana per settimana) dietro ai quattro numeri
const PEND = new Date('2026-12-10T12:00:00');
function perData(k) {
  const x = PERIOD[PER]; const daily = PER === 'sett' || (PER === 'mese' && (k === 'sl' || k === 'mo')); const n = PER === 'sett' ? 7 : daily ? 30 : PER === 'mese' ? 4 : 12;
  const step = daily ? 1 : 7; const dates = Array.from({ length: n }, (_, i) => { const d = new Date(PEND); d.setDate(d.getDate() - (n - 1 - i) * step); return d; });
  let seed = { tr: 3, sl: 5, ml: 7, mo: 11 }[k] * 31 + n; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; };
  const around = (mean, amp, lo, hi, dec = 1) => { const z = dates.map(() => r() * amp); const m = z.reduce((a, b) => a + b, 0) / n; return z.map((v) => Math.max(lo, Math.min(hi, +(mean + v - m).toFixed(dec)))); };
  const labels = dates.map((d) => (PER === 'sett' ? ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'][d.getDay()] : (() => { const s0 = new Date(d); s0.setDate(s0.getDate() - 6); return `${s0.getDate()}/${s0.getMonth() + 1}`; })()));
  const tk = todaySkips();
  if (k === 'tr') return PER === 'sett' ? { kind: 'bars', vals: [55, 0, 60, 0, 0, 53, 0], skip: [4, ...(tk.wk ? [6] : [])], labels, unit: 'min', t: 'Minuti di allenamento', s: 'giorno per giorno' }
    : { kind: 'bars', vals: PER === 'mese' ? [2, 3, 2, 2] : [2, 2, 3, 2, 1, 2, 3, 2, 2, 3, 2, 2], labels, unit: 'allenamenti', t: 'Allenamenti', s: 'settimana per settimana' };
  if (k === 'ml') return { kind: 'bars', goal: 100, vals: PER === 'sett' ? [100, 75, 100, 75, 100, 75, Math.max(0, 100 - 25 * tk.m)] : around(x.ml, 16, 55, 100, 0), labels, unit: '%', fmt: (v) => `${v}%`, t: 'Pasti come da piano', s: PER === 'sett' ? 'giorno per giorno' : 'settimana per settimana' };
  const pts = (vals) => vals.map((v, i) => ({ d: ymd(dates[i]), v }));
  if (k === 'sl') return { kind: 'line', pts: pts(around(x.sl, 2.2, 5, 9)), unit: 'h', goal: 8, t: 'Ore di sonno', s: daily ? 'notte per notte' : 'media della settimana' };
  return { kind: 'line', pts: pts(around(x.mo, 1.6, 1, 5)), unit: '/5', t: 'Motivazione', s: daily ? 'da 1 a 5, giorno per giorno' : 'da 1 a 5, media della settimana' };
}
function perChart(k) {
  const g = perData(k); const c = PT[k].c;
  return `<div class="per-ch" style="--c:${c}"><p class="per-ch-t"><i></i>${g.t} <small>· ${g.s}</small></p>
    ${g.kind === 'bars' ? pillBars(g.vals, { goal: g.goal, labels: g.labels, fmt: g.fmt || fmtN, color: c, unit: g.unit, every: g.vals.length > 8 ? 2 : 1, skip: g.skip || (k === 'ml' && PER === 'sett' ? g.vals.map((v, i) => (v < 100 ? i : -1)).filter((i) => i >= 0) : []) }) : lineChart('ch-per', g.pts, g.unit, g.goal ?? null, c)}
    ${k === 'tr' || k === 'ml' ? `<div class="per-sk"><span><i>${ic('x', 11, 2.8)}</i>${k === 'tr' ? plural(skipCount('tr'), 'allenamento saltato', 'allenamenti saltati') : plural(skipCount('ml'), 'pasto saltato', 'pasti saltati')} nel periodo</span></div>` : ''}</div>`;
}
const perHover = () => { if (PSEL === 'sl' || PSEL === 'mo') chartHover('ch-per', perData(PSEL).pts); };
function perBlock() { if (NUOVO) return '<p class="sub" id="per-b" style="margin:0;font-size:15px;line-height:1.5">Qui vedrai allenamenti, sonno, pasti e motivazione del periodo. Si riempie giorno dopo giorno.</p>'; const x = PERIOD[PER];
  const tile = (k, big, small, warn = false) => `<button type="button" class="ptile tap ${PSEL === k ? 'on' : ''}" data-r="22" data-act="perTile" data-k="${k}" style="--c:${PT[k].c}" aria-expanded="${PSEL === k}"><span class="pt-ic">${ic(PT[k].i, 18, 2.2)}</span><b class="num">${big}</b><span class="pt-l">${PT[k].l}</span><small class="${warn ? 'warn' : ''}">${small}</small></button>`;
  return `<div id="per-b"><div class="per-g">
    ${tile('tr', x.tr, `${fmtN(x.h)} h in tutto · ${skipCount('tr')} saltati`, skipCount('tr') > 0)}${tile('sl', `${fmtN(x.sl)}<em>h</em>`, x.slL, x.sl < 7)}${tile('ml', `${x.ml}<em>%</em>`, `${x.mlL} · ${skipCount('ml')} saltati`)}${tile('mo', `${fmtN(x.mo)}<em>/5</em>`, x.moL)}</div>
    <div class="per-ch-w" ${PSEL ? '' : 'hidden'}>${PSEL ? perChart(PSEL) : ''}</div></div>`; }
// la sezione «Le misure»: la sagoma, le zone, la misura scelta col grafico, e Aggiungi misura
function misInner() {
  const ml = MEAS.find((m) => m[0] === BSEL)[1]; const ms = series(BSEL); const mdd = ms.length ? ms.at(-1).v - ms[0].v : 0;
  return `<h3 class="title">Le misure</h3><p class="sub">Tocca una zona per vedere come cambia</p>
      ${bodyHTML(BSEL)}
      <div class="msel"><div class="msel-h"><b>${ml}</b><span class="num">${ms.length ? `${fmtN(ms.at(-1).v)} cm` : '–'}</span>${ms.length > 1 ? `<span class="mdelta ${Math.abs(mdd) < 0.3 ? 'equal' : mdd < 0 ? 'down' : 'up'}">${Math.abs(mdd) < 0.3 ? '=' : `${mdd < 0 ? '−' : '+'}${fmtN(Math.abs(mdd))}`}</span>` : ''}</div>
        ${ms.length > 1 ? lineChart('ch-mis', ms, 'cm', null, 'var(--c-kcal)') : ''}</div><button type="button" class="btn tonal block tap" data-r="16" data-act="addMisK" data-k="${BSEL}">${ic('plus', 18, 2.4)}Aggiungi misura</button>`;
}
// L'OBIETTIVO — in cima al Percorso, in evidenza: cosa vuoi raggiungere (un peso forma, più massa, il girovita, la
// costanza), da dove sei partito, quanto manca, e le tappe (un quarto, metà, tre quarti, traguardo) che si accendono:
// ognuna è un piccolo traguardo raggiunto. Lo scegli tu (o con chi ti segue); salvato in ME.obi.
const OBK = {
  peso: { t: 'Peso forma', i: 'down', u: 'kg', s: 'Arrivare al tuo peso' },
  massa: { t: 'Più massa', i: 'dumbbell', u: 'kg', s: 'Mettere su chili buoni' },
  vita: { t: 'Girovita', i: 'target', u: 'cm', s: 'Meno centimetri in vita' },
  costanza: { t: 'Costanza', i: 'flame', u: 'settimane', s: 'Settimane di fila col piano' },
};
if (ME.obi === undefined || (ME.obi && ME.obi.seen != null && ME.obi.seen !== 'fatto')) { ME.obi = NUOVO ? null : { k: 'peso', target: 75, start: 81, d0: '2026-10-12', by: '2027-03-01' }; }
// un obiettivo libero (lo scrive il professionista: «10 trazioni di fila»): il suo nome e la sua unità
const obiK = (o) => OBK[o.k] || { t: o.what || 'Obiettivo', i: 'target', u: o.u || '' };
const obiTitle = (o) => (o.k === 'altro' ? o.what || 'Obiettivo' : obiK(o).t);
const obiNow = (o) => (o.k === 'altro' ? o.cur ?? 0 : o.k === 'costanza' ? Math.floor(STREAK / 7) : (series(o.k === 'vita' ? 'vita' : 'peso').at(-1)?.v ?? o.start));
const obiProg = (o) => { const now = obiNow(o); if (o.k === 'costanza') return Math.max(0, Math.min(1, now / Math.max(1, o.target))); const span = o.target - o.start; return span ? Math.max(0, Math.min(1, (now - o.start) / span)) : 1; };
// IL SUGGERIMENTO: chi non sa che obiettivo darsi lo riceve dall'app, dai dati che ha già dato all'inizio (altezza,
// peso, cosa vuole). Il peso forma è quello con un indice di massa corporea tra 20 e 25; il primo traguardo è realistico
// (mai più del 10% del peso) e si raggiunge piano: mezzo chilo a settimana al massimo.
function obiSuggest() {
  const alt = Number(ACC?.alt) || 175; const h = alt / 100; const p = series('peso').at(-1)?.v || Number(ACC?.peso) || 70;
  const lo = Math.round(20 * h * h); const hi = Math.round(25 * h * h); const half = (x) => Math.round(x * 2) / 2; const want = ACC?.obi;
  if (want === 'massa') return { k: 'massa', target: half(p + 3), why: `Per mettere massa senza ingrassare: tre chili buoni, con calma.` };
  if (p > hi) { const t = half(Math.max(hi, p * 0.9)); return { k: 'peso', target: t, why: `Per i tuoi ${alt} cm il peso forma va da ${lo} a ${hi} kg. Un primo traguardo alla portata: ${fmtN(t)} kg.` }; }
  if (want === 'perdere' || want === 'definire') { const t = half(Math.max(lo + 1, p - 3)); return { k: 'peso', target: t, why: `Sei già nel tuo peso forma (${lo}–${hi} kg): per ${want === 'definire' ? 'definirti' : 'stare più leggero'} bastano un paio di chili.` }; }
  return { k: 'costanza', target: 8, why: `Sei nel tuo peso forma (${lo}–${hi} kg): il traguardo è tenere il ritmo, otto settimane di fila col piano.` };
}
// a che ritmo vai: i chili a settimana dall'inizio dell'obiettivo, e quando ci arrivi così
function obiPace(o) {
  if (o.k === 'costanza' || o.k === 'altro') return null; const s0 = series(o.k === 'vita' ? 'vita' : 'peso').filter((x) => x.d >= (o.d0 || '0')); if (s0.length < 2) return null;
  const wk = Math.max(1, (new Date(s0.at(-1).d) - new Date(s0[0].d)) / 6048e5); const per = (s0.at(-1).v - s0[0].v) / wk; const left = o.target - s0.at(-1).v;
  if (!per || Math.sign(per) !== Math.sign(left)) return { per, eta: null };
  const eta = new Date(s0.at(-1).d); eta.setDate(eta.getDate() + Math.round((left / per) * 7)); return { per, eta: ymd(eta) };
}
// L'OBIETTIVO, come una strada: parti dal tuo numero, la bandierina è il traguardo, il tuo pallino è dove sei adesso.
// Sopra, grande, quanto manca; sotto il ritmo e quando ci arrivi. Su una card colorata, come il pasto della Home.
function obiHTML() {
  const o = ME.obi;
  if (!o) {
    const pro = myPros().map(proFind).filter(Boolean)[0];
    return `<section class="meal obi2 rise" style="--d:2;--mc:var(--m-pranzo)" data-r="32"><div class="meal-in">
      <div class="meal-top"><span class="eyebrow">Il tuo obiettivo</span></div>
      <span class="meal-name">Dove vuoi arrivare?</span>
      <p class="obi2-why">${pro ? `Lo può impostare ${esc(pro.n)} con te, oppure lo costruisci tu: ti guidiamo passo per passo, con i numeri giusti per te.` : 'Lo costruiamo insieme in cinque passi: cosa vuoi, da dove parti, dove arrivare e con che ritmo. Con numeri sani, pensati per te.'}</p>
      <div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="obiGuide">Imposta il tuo obiettivo</button>${pro ? `<button type="button" class="ib on-c tap" data-r="20" data-act="obiAsk" data-n="${esc(pro.n)}" aria-label="Chiedilo a ${esc(pro.n)}">${ic('chat', 20, 2)}</button>` : ''}</div></div></section>`;
  }
  const f = obiProg(o); const now = obiNow(o); const K = obiK(o); const left = Math.abs(o.target - now); const done = f >= 1; const pace = obiPace(o);
  const big = done ? 'Ce l\'hai fatta' : o.k === 'costanza' ? `${o.target - now} ${o.target - now === 1 ? 'settimana' : 'settimane'}` : `${fmtN(left)} ${K.u}`;
  const sub = done ? `${obiTitle(o)}: traguardo raggiunto` : o.k === 'costanza' ? `e arrivi a ${o.target} di fila` : `al traguardo: ${fmtN(o.target)} ${K.u}`;
  const chip = (i, t) => `<span class="chip-time">${ic(i, 14, 2)}${t}</span>`;
  const chips = [o.k !== 'costanza' && pace ? chip(pace.per < 0 ? 'down' : 'up', `${pace.per < 0 ? '−' : '+'}${fmtN(Math.abs(pace.per))} ${K.u} a settimana`) : '',
    pace?.eta && !done ? chip('flag', `Ci arrivi verso il ${dLabel(pace.eta)}`) : o.by && !done ? chip('flag', `Entro il ${dLabel(o.by)}`) : '',
    o.k === 'costanza' ? chip('flame', `${STREAK} giorni di fila adesso`) : ''].join('');
  const startL = o.k === 'costanza' ? '0' : `${fmtN(o.start)} ${K.u}`; const endL = o.k === 'costanza' ? `${o.target} sett.` : `${fmtN(o.target)} ${K.u}`;
  return `<section class="meal obi2 rise" style="--d:2;--mc:var(--m-pranzo)" data-r="32" id="obi2"><div class="meal-in">
    <div class="meal-top"><span class="eyebrow">Il tuo obiettivo · ${o.pro ? `con ${esc(o.pro.split(' ')[0])}` : K.t}</span><button type="button" class="ib on-c obi2-ed tap" data-r="15" data-act="obiEdit" aria-label="Cambia l'obiettivo">${ic('pencil', 17, 2)}</button></div>
    <span class="meal-name obi2-big">${done ? `${ic('trophy', 30, 1.8)} ` : 'Ancora '}${big}</span><span class="obi2-sub">${sub}</span>
    <div class="obi2-road" style="--f:${f}"><svg viewBox="0 0 320 84" preserveAspectRatio="none" aria-hidden="true"><path class="rb" d="M14 62 C 70 62, 70 22, 130 26 S 200 70, 250 52 S 296 20, 306 24"/><path class="rp" pathLength="100" d="M14 62 C 70 62, 70 22, 130 26 S 200 70, 250 52 S 296 20, 306 24" style="stroke-dashoffset:${100 - f * 100}"/></svg>
      <span class="ob-start"></span><span class="ob-flag"></span><span class="ob-me">${esc(ME.name.charAt(0))}</span></div>
    <div class="obi2-ends"><span>${startL}<small>partenza</small></span><span>${Math.round(f * 100)}%<small>della strada</small></span><span>${endL}<small>traguardo</small></span></div>
    ${chips ? `<div class="obi2-chips">${chips}</div>` : ''}</div></section>`;
}
// il pallino sulla strada: si mette nel punto giusto della curva (si calcola dopo averla disegnata)
function obiPlace() {
  const box = $('#obi2 .obi2-road'); if (!box) return; const path = $('.rb', box); const svg = $('svg', box); const f = Number(getComputedStyle(box).getPropertyValue('--f')) || 0;
  const L = path.getTotalLength(); const r = svg.getBoundingClientRect(); const sx = r.width / 320; const sy = r.height / 84;
  const put = (el, t) => { const pt = path.getPointAtLength(L * t); el.style.left = `${pt.x * sx}px`; el.style.top = `${pt.y * sy}px`; };
  put($('.ob-start', box), 0); put($('.ob-flag', box), 1); put($('.ob-me', box), Math.min(1, f));
}
// il traguardo raggiunto: una festa, una volta sola
function obiCheck() {
  requestAnimationFrame(obiPlace);
  const o = ME.obi; if (!o || o.seen === 'fatto') return;
  if (obiProg(o) >= 1) { o.seen = 'fatto'; saveMe(); setTimeout(() => toast('Obiettivo raggiunto: bravissimo lavoro'), 700); navigator.vibrate?.([10, 40, 14]); }
}
function sheetObi(k0) {
  const o = ME.obi; const sg = obiSuggest(); const k = k0 || o?.k || sg.k; ui_obiK = k;
  const now = obiNow({ k, start: 0 }); const K = OBK[k];
  const def = o && o.k === k ? o.target : sg.k === k ? sg.target : k === 'costanza' ? 8 : k === 'massa' ? Math.round((now || 70) + 3) : k === 'vita' ? Math.round((now || 90) - 4) : Math.round((now || 75) - 4);
  openSheet({ title: o ? "Cambia l'obiettivo" : 'Il tuo obiettivo', sub: `Il consiglio per te: ${sg.k === 'costanza' ? `${sg.target} settimane di fila` : `${fmtN(sg.target)} ${OBK[sg.k].u}`}`,
    body: `${pbox('Che cosa', `<div class="opts">${Object.entries(OBK).map(([kk, x]) => `<button type="button" class="opt tap tap-soft ${kk === k ? 'on' : ''}" data-r="20" data-act="obiK" data-k="${kk}" aria-pressed="${kk === k}"><span class="ico">${ic(x.i, 20, 2)}</span><span class="grow"><b>${x.t}</b><small>${x.s}</small></span><span class="radio"></span></button>`).join('')}</div>`)}
      ${pbox('Il traguardo', `<div class="fields"><label class="fld" data-r="16"><span>${k === 'costanza' ? 'Settimane' : K.u === 'kg' ? 'Chili' : 'Centimetri'}${k !== 'costanza' && now ? ` · ora ${fmtN(now)}` : ''}</span><input id="ob-t" inputmode="decimal" value="${fmtN(def)}" autocomplete="off"></label><label class="fld" data-r="16"><span>Entro · facoltativo</span><input id="ob-by" type="date" value="${o?.by || ''}"></label></div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="obiSave">Salva l'obiettivo</button>
      ${o ? '<button type="button" class="btn danger block tap" data-r="20" data-act="obiDel">Togli l\'obiettivo</button>' : ''}` });
}
// L'OBIETTIVO GUIDATO — cinque passi in una finestra: 1 cosa vuoi, 2 da dove parti (peso o girovita, altezza),
// 3 dove vuoi arrivare (con l'intervallo sano per la tua altezza e un avviso se esageri), 4 con che ritmo (calmo,
// equilibrato, deciso: la data la calcoliamo noi), 5 il riassunto. Niente numeri decisi al posto tuo.
let OW = null;
const OW_STEPS = ['Cosa vuoi', 'Da dove parti', 'Dove arrivare', 'Il ritmo', 'Riassunto'];
const PACES = { peso: [['calmo', 'Con calma', 0.25], ['equilibrato', 'Equilibrato', 0.5], ['deciso', 'Deciso', 0.75]], massa: [['calmo', 'Con calma', 0.15], ['equilibrato', 'Equilibrato', 0.25], ['deciso', 'Deciso', 0.4]], vita: [['calmo', 'Con calma', 0.25], ['equilibrato', 'Equilibrato', 0.5], ['deciso', 'Deciso', 0.75]] };
function obiGuide(step = 0) {
  if (step === 0 && !OW) { const k0 = { perdere: 'peso', massa: 'massa', definire: 'vita' }[ACC?.obi] || null; OW = { k: k0, alt: Number(ACC?.alt) || 175, now: null, target: null, pace: 'equilibrato', weeks: 8 }; }
  OW.step = step; const k = OW.k; const K = k && OBK[k];
  const bar = `<div class="ow-steps">${OW_STEPS.map((t, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const nextB = (lab, ok = true) => `<button type="button" class="btn green block tap" data-r="20" data-act="owNext" ${ok ? '' : 'disabled'}>${lab}</button>`;
  let body = ''; let title = ''; let sub = '';
  if (step === 0) {
    title = 'Cosa vuoi ottenere?'; sub = 'Scegli quello che conta di più adesso';
    body = `<div class="opts">${Object.entries(OBK).map(([kk, x]) => `<button type="button" class="opt tap tap-soft ${kk === k ? 'on' : ''}" data-r="20" data-act="owK" data-k="${kk}" aria-pressed="${kk === k}"><span class="ico">${ic(x.i, 20, 2)}</span><span class="grow"><b>${x.t}</b><small>${x.s}</small></span><span class="radio"></span></button>`).join('')}</div>${nextB('Avanti', Boolean(k))}`;
  } else if (step === 1) {
    const cur = k === 'costanza' ? Math.floor(STREAK / 7) : obiNow({ k, start: 0 }) || (k === 'vita' ? '' : Number(ACC?.peso) || '');
    OW.now ??= cur || null;
    title = 'Da dove parti'; sub = k === 'costanza' ? 'Quante settimane di fila hai già' : 'Il tuo punto di partenza: controlla che sia giusto';
    body = k === 'costanza' ? `<div class="ow-info" data-r="20">${ic('flame', 20, 2)}<span>Adesso sei a <b>${STREAK} giorni di fila</b>: ${Math.floor(STREAK / 7)} settimane piene. Ogni giorno in cui segui il piano conta.</span></div>${nextB('Avanti')}`
      : `<div class="fields"><label class="fld" data-r="16"><span>${k === 'vita' ? 'Girovita (cm)' : 'Peso di oggi (kg)'}</span><input id="ow-now" inputmode="decimal" value="${OW.now ? fmtN(OW.now) : ''}" placeholder="${k === 'vita' ? '90' : '75'}" autocomplete="off"></label><label class="fld" data-r="16"><span>Altezza (cm)</span><input id="ow-alt" inputmode="numeric" value="${OW.alt}" autocomplete="off"></label></div>${nextB('Avanti')}`;
  } else if (step === 2) {
    const h = OW.alt / 100; const lo = Math.round(18.5 * h * h); const fo = Math.round(20 * h * h); const hi = Math.round(25 * h * h);
    title = 'Dove vuoi arrivare'; sub = k === 'costanza' ? 'Quante settimane di fila vuoi raggiungere' : `Oggi sei a ${fmtN(OW.now)} ${K.u}`;
    const info = k === 'peso' || k === 'massa' ? `<div class="ow-info" data-r="20">${ic('target', 20, 2)}<span>Per i tuoi <b>${OW.alt} cm</b> il peso forma va da <b>${fo} a ${hi} kg</b>. Sotto i ${lo} kg è troppo poco per la tua salute.</span></div>`
      : k === 'vita' ? `<div class="ow-info" data-r="20">${ic('target', 20, 2)}<span>Un girovita sotto i <b>${ACC?.sesso === 'F' ? 80 : 94} cm</b> è considerato in salute. Pochi centimetri fanno già una grande differenza.</span></div>`
        : `<div class="ow-info" data-r="20">${ic('flame', 20, 2)}<span>Otto settimane di fila sono un traguardo bello e realistico: dopo, le abitudini restano.</span></div>`;
    body = `${info}<div class="fields one"><label class="fld" data-r="16"><span>Il tuo traguardo (${k === 'costanza' ? 'settimane' : K.u})</span><input id="ow-t" inputmode="decimal" value="${OW.target ? fmtN(OW.target) : ''}" placeholder="${k === 'costanza' ? '8' : k === 'massa' ? fmtN(Math.round((OW.now || 70) + 3)) : fmtN(Math.round((OW.now || 80) - 4))}" autocomplete="off"></label></div><p class="ow-warn" id="ow-warn"></p>${nextB('Avanti')}`;
  } else if (step === 3) {
    if (k === 'costanza') { step = 4; return obiGuide(4); }
    title = 'Con che ritmo'; sub = `Da ${fmtN(OW.now)} a ${fmtN(OW.target)} ${K.u}: ${fmtN(Math.abs(OW.target - OW.now))} ${K.u}`;
    body = `<div class="opts">${PACES[k].map(([pk, l, v]) => { const wk = Math.ceil(Math.abs(OW.target - OW.now) / v); const dd = new Date(); dd.setDate(dd.getDate() + wk * 7);
      return `<button type="button" class="opt tap tap-soft ${OW.pace === pk ? 'on' : ''}" data-r="20" data-act="owPace" data-k="${pk}" aria-pressed="${OW.pace === pk}"><span class="grow"><b>${l} · ${fmtN(v)} ${K.u} a settimana</b><small>${wk} settimane · ci arrivi verso il ${dLabel(ymd(dd))}${pk === 'deciso' ? ' · più fatica, meglio con un professionista' : pk === 'equilibrato' ? ' · il più consigliato' : ''}</small></span><span class="radio"></span></button>`; }).join('')}</div>${nextB('Avanti')}`;
  } else {
    const v = k === 'costanza' ? null : PACES[k].find(([pk]) => pk === OW.pace)[2]; const wk = k === 'costanza' ? OW.target - Math.floor(STREAK / 7) : Math.ceil(Math.abs(OW.target - OW.now) / v); const dd = new Date(); dd.setDate(dd.getDate() + Math.max(1, wk) * 7); OW.by = ymd(dd);
    title = 'Il tuo obiettivo'; sub = 'Lo vedi in cima al Percorso, e lo vede chi ti segue';
    body = `<div class="ow-sum" data-r="24"><span class="eyebrow">${K.t}</span><b>${k === 'costanza' ? `${OW.target} settimane di fila` : `${fmtN(OW.now)} → ${fmtN(OW.target)} ${K.u}`}</b>
      <div class="ow-sum-r"><span>${ic('calendar', 15, 2)}Entro il ${dLabel(OW.by)}</span>${v ? `<span>${ic(k === 'massa' ? 'up' : 'down', 15, 2)}${fmtN(v)} ${K.u} a settimana</span>` : ''}</div></div>
      <button type="button" class="btn green block tap" data-r="20" data-act="owSave">Inizia</button>`;
  }
  openSheet({ title, sub, body: `${bar}${body}${step ? '<button type="button" data-r="20" class="btn ghost center tap" data-act="owBack">Indietro</button>' : ''}` });
  if (step === 2) owCheck();
}
// mentre scrivi il traguardo: un avviso se è troppo (sotto il peso sano, più del 15% in un colpo, nel verso sbagliato)
function owCheck() {
  const i = $('#ow-t'); const w = $('#ow-warn'); if (!i || !w) return; const t = Number(String(i.value).replace(',', '.')); const k = OW.k; const h = OW.alt / 100; let m = '';
  if (t > 0 && k === 'peso') { if (t >= OW.now) m = 'Per perdere peso il traguardo deve essere sotto il peso di oggi.'; else if (t < 18.5 * h * h) m = 'È sotto il peso sano per la tua altezza: scegli un numero più alto.'; else if (OW.now - t > OW.now * 0.15) m = 'È più del 15% del tuo peso: meglio un primo traguardo più vicino, poi il prossimo.'; }
  if (t > 0 && k === 'massa' && t <= OW.now) m = 'Per mettere massa il traguardo deve essere sopra il peso di oggi.';
  if (t > 0 && k === 'massa' && t - OW.now > 8) m = 'Più di 8 kg sono tanti: un primo traguardo più vicino è più sano.';
  if (t > 0 && k === 'vita' && t >= OW.now) m = 'Il traguardo deve essere sotto il girovita di oggi.';
  if (t > 0 && k === 'costanza' && t > 52) m = 'Un anno intero! Parti da qualcosa di più vicino, poi alzi.';
  w.textContent = m; w.classList.toggle('on', Boolean(m)); const b = $('#sheet [data-act="owNext"]'); if (b) b.disabled = !(t > 0) || (Boolean(m) && !/più vicino|Parti da/.test(m));
}
document.addEventListener('input', (e) => { if (e.target.id === 'ow-t') owCheck(); });
let ui_obiK = null;
// IL PESO: il numero, quanto è cambiato, l'andamento con la linea del traguardo (le altre misure sono sotto, nella sagoma)
function metHTML() {
  const ws = series('peso'); const a = ws[0]; const b = ws.at(-1);
  const goal = ME.obi && ['peso', 'massa'].includes(ME.obi.k) ? ME.obi.target : null;
  return `<section class="fuel rise" style="--d:3" data-r="30"><span class="eyebrow">Peso${b ? ` · ${dLabel(b.d)}` : ''}</span>
    ${b ? `<div class="fuel-k"><span class="fuel-n num">${fmtN(b.v)}</span><small>kg${ws.length > 1 ? ` · ${b.v - a.v <= 0 ? '−' : '+'}${fmtN(Math.abs(b.v - a.v))} kg dal ${dLabel(a.d)}` : ''}</small></div>
      ${ws.length > 1 ? lineChart('ch-peso', ws, 'kg', goal, 'var(--c-sleep)') : '<p class="sub" style="margin:12px 2px 0;font-size:14px">Il tuo punto di partenza: pesati una volta a settimana e qui vedrai come cambia.</p>'}`
      : '<p class="sub" style="margin:12px 2px 0;font-size:14px">Ancora nessun peso: lo aggiungi col + in alto.</p>'}</section>`;
}
function renderPercorso() {
  const ws = series('peso'); const a = ws[0]; const b = ws.at(-1); const diff = b.v - a.v; const toGo = b.v - ME.goal;
  const prog = Math.max(0, Math.min(1, (a.v - b.v) / Math.max(0.1, a.v - ME.goal)));
  const ms = series(BSEL); const ml = MEAS.find((m) => m[0] === BSEL)[1]; const mdd = ms.length ? ms.at(-1).v - ms[0].v : 0;
  // rispetto all'inizio: una barra per misura, a sinistra se è scesa (verde), a destra se è salita
  const ch = MEAS.map(([k, l]) => { const s2 = series(k); return s2.length > 1 ? [k, l, s2.at(-1).v - s2[0].v] : null; }).filter(Boolean);
  const mx = Math.max(1, ...ch.map((x) => Math.abs(x[2])));
  $('#v-percorso').innerHTML = `
    ${obiHTML()}
    ${metHTML()}
    <section class="mr-sec rise" style="--d:3" data-r="28"><h3 class="title">Il periodo in breve</h3>
      <div class="seg-w full" style="margin-bottom:12px">${segHTML('per', ['Settimana', 'Mese', '3 mesi'], { sett: 'Settimana', mese: 'Mese', tre: '3 mesi' }[PER])}</div>${perBlock()}</section>
    <section class="mr-sec rise" style="--d:3" data-r="28" id="mis-sec">${misInner()}</section>
    <section class="mr-sec rise" style="--d:4" data-r="28"><h3 class="title">Dall'inizio a oggi</h3><p class="sub">In centimetri, dal ${dLabel(first('vita')?.d || a.d)}</p>
      <div class="dbars">${ch.map(([k, l, v]) => `<button type="button" class="dbar tap" data-act="bodySel" data-k="${k}"><span class="dl">${l}</span><span class="dt"><span class="mid"></span><i class="${v < 0 ? 'dn' : 'up'}" style="width:${(Math.abs(v) / mx) * 50}%"></i></span><span class="dv num">${v < 0 ? '−' : v > 0 ? '+' : ''}${fmtN(Math.abs(v))}</span></button>`).join('')}</div>
      <div class="dleg"><span><i class="dn"></i>Scesa</span><span><i class="up"></i>Salita</span></div></section>
    <section class="mr-sec rise" style="--d:5" data-r="28"><h3 class="title">Le foto</h3>
      <div class="pgrid">${PHOTOS.map((p2, k) => `<button type="button" class="pph tap" data-r="18" data-act="photo" data-k="${k}" style="background-image:url(${p2.src})"><span>${dLabel(p2.d)}</span></button>`).join('')}
        <label class="pph add tap" data-r="18">${ic('camera', 22, 2)}<span>Aggiungi</span><input type="file" accept="image/*" id="ph-file" hidden></label></div></section>`;
  sqScan($('#v-percorso')); segsIn($('#v-percorso')); perHover(); { const mw = series('peso'); if (mw.length > 1) chartHover('ch-peso', mw); } obiCheck(); if (ms.length > 1) chartHover('ch-mis', ms);
}
function chartHover(id, pts) {
  const box = $(`#${id}`); if (!box) return; const unit = box.dataset.unit;
  const show = (e) => { const r = box.getBoundingClientRect(); const i = Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))));
    const x = 6 + (i / Math.max(1, pts.length - 1)) * 308; const cr = $('.cross', box); cr.setAttribute('x1', x); cr.setAttribute('x2', x); box.classList.add('hov');
    const tip = $('.wtip', box); tip.innerHTML = `<b class="num">${fmtN(pts[i].v)} ${unit}</b><small>${dLabel(pts[i].d)}</small>`; tip.style.left = `${Math.max(44, Math.min(r.width - 44, (x / 320) * r.width))}px`; };
  box.addEventListener('pointermove', show); box.addEventListener('pointerdown', show);
  box.addEventListener('pointerleave', () => box.classList.remove('hov'));
}
function sheetMis() {
  const b = last('peso');
  openSheet({ title: 'Le misure di oggi', sub: 'Scrivi solo quelle che hai preso',
    body: `${pbox('Peso', `<div class="fields one"><label class="fld" data-r="18"><span>Chili</span><input data-m="peso" inputmode="decimal" placeholder="${fmtN(b.peso)}" autocomplete="off"></label></div>`)}
      ${pbox('Circonferenze', `<div class="fields">${MEAS.map(([k, l]) => `<label class="fld" data-r="18"><span>${l} (cm)</span><input data-m="${k}" inputmode="decimal" placeholder="${last(k) ? fmtN(last(k)[k]) : '–'}" autocomplete="off"></label>`).join('')}</div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="misSave">${ic('check', 18, 2.4)}Salva</button>` });
}

function levelOf(p) { let k = 0; LEVELS.forEach(([min], i) => { if (p >= min) k = i; }); return k; }

// azzera i dati salvati dell'app (non l'account, il tema e lo Studio): serve per passare dai dati di prova all'app vuota
function appReset() {
  const keep = ['livness-account', 'livness-tema', 'livness-studio-4'];
  try { Object.keys(localStorage).filter((k) => k.startsWith('livness-') && !keep.includes(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); } catch {}
  try { indexedDB.deleteDatabase('livness-video'); } catch {}
}
function notifRows() { return []; }
// la ricerca dei professionisti: si aggiorna solo l'elenco (il campo tiene il cursore)
document.addEventListener('input', (e) => { if (e.target.id !== 'fp-q') return; FPQ = e.target.value; const l = $('#fp-l'); if (l) { l.innerHTML = fpListHTML(); sqScan(l); } fpMapSync(); });
// LA MAPPA degli studi (Leaflet, mappe grigie di Esri chiare o scure come l'app), centrata sulla tua città: tu sei il
// pallino verde, ogni professionista che riceve in studio è un tondo col suo colore e l'iniziale. Toccandolo il nome
// esce di lato (con una transizione morbida); ritoccandolo si apre il suo profilo. La mappa si allarga e si stringe.
// i tasti sulla mappa: allarga/stringi in alto, + e − per lo zoom; sotto, l'anteprima del professionista toccato
const MAPCTL = `<button type="button" class="fp-exp tap" data-act="mapBig" aria-label="Allarga la mappa">${ic('expand', 18, 2)}</button><span class="fp-zoom"><button type="button" class="tap" data-act="mapZoom" data-d="1" aria-label="Avvicina">${ic('plus', 18, 2.2)}</button><button type="button" class="tap" data-act="mapZoom" data-d="-1" aria-label="Allontana">${ic('minus', 18, 2.2)}</button></span><div class="fp-prev" aria-live="polite"></div>`;
function fpDark() { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function fpLeaflet() {
  if (window.L) return Promise.resolve(window.L); if (fpLeaflet.p) return fpLeaflet.p;
  fpLeaflet.p = new Promise((ok, ko) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c);
    const j = document.createElement('script'); j.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; j.onload = () => ok(window.L); j.onerror = ko; document.head.appendChild(j); });
  return fpLeaflet.p;
}
function mapMount(box, getList) {
  if (!box || !box.offsetHeight) return;
  if (box._m) { box._m.map.invalidateSize(); mapSync(box); return; }
  fpLeaflet().then((L) => {
    if (!box.isConnected || box._m) return; const me = MYCITY();
    const map = L.map(box, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, zoomSnap: 1 }).setView(me.g, 12);
    map.on('zoomend', () => fpDeclutter(box)); // solo con lo zoom: spostando la mappa i segnaposti restano dove sono
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${fpDark() ? 'Dark' : 'Light'}_Gray_Base/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 16, attribution: '© Esri' }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.marker(me.g, { icon: L.divIcon({ className: '', html: '<span class="fp-me"></span>', iconSize: [18, 18] }), interactive: false }).addTo(map);
    box._m = { map, layer: L.layerGroup().addTo(map), L, getList }; map.on('click', () => { $$('.fp-pin.open', box).forEach((x) => x.classList.remove('open')); $('.fp-prev', box)?.classList.remove('on'); }); mapSync(box, true);
  }).catch(() => { const n = $('.fp-map-n', box); if (n) n.textContent = 'La mappa non si carica: sei offline?'; });
}
// due segnaposti troppo vicini non si coprono: dall'alto in basso, chi si sovrappone scende sotto l'altro
function fpDeclutter(box) {
  const M = box?._m; if (!M) return; const W = box.clientWidth; const H = box.clientHeight; const placed = []; const items = [];
  M.layer.eachLayer((m) => { const el = m.getElement()?.querySelector('.fp-pin'); if (el) items.push({ el, pt: M.map.latLngToLayerPoint(m.getLatLng()), w: el.offsetWidth, h: el.offsetHeight }); });
  items.sort((x, y) => x.pt.y - y.pt.y || x.pt.x - y.pt.x);
  // dove provare a metterlo: al suo posto, poi sopra/sotto, poi ai lati, poi in diagonale
  const tries = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -2], [0, 2], [-2, 0], [2, 0], [-1, -2], [1, -2], [-1, 2], [1, 2]];
  items.forEach((it) => {
    let best = null; let any = null;
    for (const [kx, ky] of tries) {
      const dx = kx * (it.w + 6); const dy = ky * (it.h + 6); const x0 = it.pt.x + dx - it.w / 2; const y0 = it.pt.y + dy - it.h / 2;
      const inside = true; // la posizione dipende solo dallo zoom, non da dove stai guardando la mappa
      const free = !placed.some((o) => x0 < o.x1 + 4 && x0 + it.w > o.x0 - 4 && y0 < o.y1 + 4 && y0 + it.h > o.y0 - 4);
      if (free && !any) any = [dx, dy];
      if (free && inside) { best = [dx, dy]; break; }
    }
    best = best || any || [0, 0];
    const x0 = it.pt.x + best[0] - it.w / 2; const y0 = it.pt.y + best[1] - it.h / 2; placed.push({ x0, y0, x1: x0 + it.w, y1: y0 + it.h });
    it.el.style.translate = best[0] || best[1] ? `${best[0]}px ${best[1]}px` : '';
  });
}
function mapSync(box, first = false) {
  const M = box?._m; if (!M || !box.isConnected) return; const { L, map, layer } = M; layer.clearLayers(); const me = MYCITY();
  const vis = M.getList().filter((p) => p.geo && p.dove?.includes('Studio') && (proKm(p) ?? 999) < 40);
  vis.forEach((p, i) => { const g = [p.geo[0] + (i % 2 ? 0.0025 : 0), p.geo[1] + (i % 3 ? 0.003 : 0)];
    const m = L.marker(g, { icon: L.divIcon({ className: '', html: `<span class="fp-pin" style="--c:${p.c}"><b>${esc(p.n.charAt(0).toUpperCase())}</b>${(() => { const R = proRating(p); return R.n ? `<span class="fp-v">${ic('star', 12, 2.4)}${String(R.v).replace('.', ',')}</span>` : '<span class="fp-v new">Nuovo</span>'; })()}</span>`, iconSize: [0, 0], iconAnchor: [0, 0] }), title: p.n, keyboard: true, riseOnHover: true }).addTo(layer);
    m.on('click', (ev) => { L.DomEvent.stopPropagation(ev); const el = m.getElement()?.querySelector('.fp-pin'); if (!el) return; if (el.classList.contains('open')) { openPerson(p.n); return; } $$('.fp-pin.open', box).forEach((x) => x.classList.remove('open')); el.classList.add('open'); m.setZIndexOffset(1000); const pv = $('.fp-prev', box); if (pv) { pv.innerHTML = proCard(p, true); pv.classList.add('on'); sqScan(pv); } map.panTo(g, { animate: !reduce }); }); });
  requestAnimationFrame(() => fpDeclutter(box));
  const n = $('.fp-map-n', box); if (n) n.innerHTML = `${ic('pin', 14, 2.2)}${esc(me.n)} · ${vis.length ? `${vis.length} ${vis.length === 1 ? 'studio' : 'studi'}` : 'nessuno studio vicino'}`;
  if (vis.length) map.flyToBounds(L.latLngBounds([me.g, ...vis.map((p) => p.geo)]).pad(0.3), { maxZoom: 14, duration: first || reduce ? 0 : 0.8 }); else map.setView(me.g, 12);
}
const fpMap = () => mapMount($('#fp-map'), fpList);
const fpMapSync = () => mapSync($('#fp-map'));
// LA PAGINA DEI PROFESSIONISTI: la ricerca, nutrizionisti o trainer, la mappa grande, le schede dal più vicino
function openProDir() {
  $('#mreel').innerHTML = `<div class="mr pdir"><header class="lst-h"><h1 class="display">Professionisti</h1><p class="sub">Nutrizionisti e personal trainer, verificati da LIVnESS</p></header>
    <label class="fp-q" data-r="16">${ic('search', 18, 2)}<input id="pd-q" type="search" enterkeyhint="search" placeholder="Nome, città o di cosa si occupa" value="${esc(PDQ)}" autocomplete="off" aria-label="Cerca un professionista"></label>
    <div class="seg-w full">${segHTML('pdk', ['Tutti', 'Nutrizionisti', 'Personal trainer'], PDK)}</div>
    <div class="fp-map pd-map" data-r="24" id="pd-map" aria-label="La mappa degli studi"><span class="fp-map-n">${ic('pin', 14, 2.2)}${esc(MYCITY().n)}</span>${MAPCTL}</div>
    <div class="prc-list" id="pd-l">${pdListHTML()}</div></div>`;
  showMreel([{ ic: 'pin', label: 'Cambia città', act: 'pdCity' }, { ic: 'search', label: 'Cerca', act: 'pdFocus' }]); segsIn($('#mreel')); setTimeout(() => mapMount($('#pd-map'), () => proFilter(PDQ, PDK)), 350);
}
const ui_pdOpen = () => $('#mreel').classList.contains('on') && Boolean($('#mreel .pdir'));
function pdListHTML() { const l = proFilter(PDQ, PDK); return l.length ? l.map((x) => proCard(x)).join('') : `<p class="fp-none">Nessuno${PDQ.trim() ? ` con «${esc(PDQ.trim())}»` : ''}.</p>`; }
function pdSync() { const l = $('#pd-l'); if (l) { l.innerHTML = pdListHTML(); sqScan(l); } mapSync($('#pd-map')); }
document.addEventListener('input', (e) => { if (e.target.id === 'pd-q') { PDQ = e.target.value; pdSync(); } });
document.addEventListener('click', (e) => { if (e.target.closest('[data-fold="pw-cerca"]')) setTimeout(fpMap, 700); });
document.addEventListener('proreq', () => { const l = $('#fp-l'); if (l) { l.innerHTML = fpListHTML(); sqScan(l); } if (part === 'chat') renderChat(); }); // i messaggi non letti sono tra gli avvisi comuni (ds.js)

// =============================================================================
// Tocchi
// =============================================================================
document.addEventListener('click', (e) => {
  const fold = e.target.closest('[data-fold]');
  if (fold) { if (fold.closest('#ptw') && ptEdit) return; toggleBlock(fold); const w = PW.find((x) => `pw-${x.k}` === fold.dataset.fold); if (w) PWO[w.k] = !$(`#pw-${w.k}`).classList.contains('closed'); const pw2 = PTW.find((x) => `pt-${x.k}` === fold.dataset.fold); if (pw2) PTO[pw2.k] = !$(`#pt-${pw2.k}`).classList.contains('closed'); return; }
  const el = e.target.closest('[data-act]'); if (!el) return; const d = el.dataset;
  switch (d.act) {
    case 'part': showPart(d.v); break;
    case 'back': navBack(() => { if (!closeChatV()) mrPop(); }); break;
    case 'points': openPoints(); break;
    case 'rules': openRules(); break;
    case 'wbSel': { const k = Number(d.k); WBSEL = WBSEL === k ? null : k; const r = $('#wb-rose'); if (r) r.innerHTML = wbRose(WB30.at(-1)); $$('.wbl').forEach((b) => b.classList.toggle('on', Number(b.dataset.k) === WBSEL)); break; }
    case 'medal': openMedal(d.k); break;
    case 'settings': openSettings(); break;
    case 'qOpen': openQuest(); break;
    case 'pubcDel': { const id = (/#post=([\w-]+)/.exec(d.h) || [])[1]; if (!id) break;
      if (d.h.startsWith('dieta')) { const pl = load('livness-piatti', { mine: [], saved: [], posts: [], fav: [] }); pl.posts = (pl.posts || []).filter((p) => p.id !== id); save('livness-piatti', pl); }
      else { const pa = load('livness-all-community', { fav: [], mine: [], hide: [] }); const p = (pa.mine || []).find((x) => x.id === id); pa.mine = (pa.mine || []).filter((x) => x.id !== id); if (p) { pa.drafts ||= []; pa.drafts.unshift({ type: p.type, title: p.title, text: p.text, c: p.c, photo: p.photo, steps: p.tips || [], did: `bz${Date.now()}` }); } save('livness-all-community', pa); }
      renderProfilo(); toast('Tolto dalla community: resta tra i tuoi creati'); break; }
    case 'qPart': { const i = QPARTS.findIndex((x) => x.id === d.p); if (qLocked(i)) { { const q0 = qLoad(); const nx = QPARTS.find((x) => !q0.done[x.id]); toast(`Prima completa «${nx.title}»`); }; navigator.vibrate?.([8, 40, 8]); el.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 }); break; } openQPart(d.p); break; }
    case 'qa': { const q = qLoad(); const P = QPARTS.find((x) => x.questions.some((qq) => qq.id === d.q)); const qq = P.questions.find((x) => x.id === d.q);
      if (qq.type === 'multi') { let v = Array.isArray(q.a[d.q]) ? q.a[d.q] : []; if (v.includes(d.v)) v = v.filter((x) => x !== d.v); else v = d.v === qq.none ? [d.v] : [...v.filter((x) => x !== qq.none), d.v]; q.a[d.q] = v;
        if (qq.none && v.includes(qq.none)) q.a[`${d.q}_altro`] = []; }
      else q.a[d.q] = q.a[d.q] === d.v ? null : d.v;
      // le domande che prendono le scelte da questa (esercizi ← sport): si aggiornano e perdono le voci che non ci sono più
      QPARTS.forEach((x) => x.questions.forEach((o) => { if (o.optionsFrom?.q.includes(d.q) && Array.isArray(q.a[o.id])) { const ok = qOpts(o, q.a); q.a[o.id] = q.a[o.id].filter((z) => ok.includes(z)); } }));
      qSave(q); qUpdate(d.q, d.v === 'Altro'); QPARTS.forEach((x) => x.questions.forEach((o) => { if (o.optionsFrom?.q.includes(d.q) && $(`#qq-list [data-qq="${o.id}"]`)) qUpdate(o.id); })); break; }
    case 'qRank': { const q = qLoad(); const qq = QPARTS.flatMap((x) => x.questions).find((x) => x.id === d.q); let arr = Array.isArray(q.a[d.q]) ? q.a[d.q] : q.a[d.q] ? [q.a[d.q]] : [];
      if (arr.includes(d.v)) arr = arr.filter((x) => x !== d.v); else if (arr.length >= (qq.max || 3)) { toast(`Al massimo ${qq.max || 3}: togline uno prima`); navigator.vibrate?.([8, 40, 8]); break; } else arr = [...arr, d.v];
      q.a[d.q] = arr; if (!arr.includes('Altro')) q.a[`${d.q}_altro`] = ''; qSave(q); qUpdate(d.q, d.v === 'Altro' && arr.includes('Altro')); break; }
    case 'qAdd': qAddAlt(d.q, $(`[data-qadd="${d.q}"]`)); break;
    case 'qAltDel': { const q = qLoad(); const l = qAlt(q.a, d.q); l.splice(Number(d.i), 1); q.a[`${d.q}_altro`] = l; qSave(q); qUpdate(d.q); break; }
    case 'qwkNone': { const q = qLoad(); const on = !q.a[`${d.q}_none`]; q.a[`${d.q}_none`] = on; if (on) q.a[d.q] = {}; qSave(q); qUpdate(d.q); break; }
    case 'qwk': { const q = qLoad(); const v = { ...(q.a[d.q] || {}) }; if (v[d.v]) delete v[d.v]; else v[d.v] = 1; q.a[d.q] = v; const had = q.a[`${d.q}_none`]; q.a[`${d.q}_none`] = false; qSave(q); if (had) { qUpdate(d.q); break; } el.classList.toggle('on', Boolean(v[d.v])); el.setAttribute('aria-pressed', String(Boolean(v[d.v]))); el.closest('.qq')?.classList.remove('miss'); break; }
    case 'qNext': { $$('#qq-list [data-qadd]').forEach((i) => { if (i.value.trim()) qAddAlt(i.dataset.qadd, i); }); const q = qLoad(); const P = QPARTS.find((x) => x.id === d.p);
      const miss = P.questions.filter((qq) => qShow(qq, q.a) && !qAnswered(qq, q.a));
      $$('#qq-list .qq').forEach((sec) => sec.classList.toggle('miss', miss.some((qq) => qq.id === sec.dataset.qq)));
      if (miss.length) { const f = $(`#qq-list [data-qq="${miss[0].id}"]`); const r = $('#mreel'); r.scrollTo({ top: r.scrollTop + f.getBoundingClientRect().top - 90, behavior: reduce ? 'auto' : 'smooth' }); toast(miss.length === 1 ? 'Manca una risposta' : `Mancano ${miss.length} risposte`); navigator.vibrate?.([8, 40, 8]); break; }
      q.done[d.p] = true; qSave(q); const k = QPARTS.findIndex((x) => x.id === d.p);
      mrRep = true; if (k < QPARTS.length - 1) { openQPart(QPARTS[k + 1].id); $('#mreel').scrollTop = 0; toast(`Parte ${k + 1} salvata`); } else { openQuest(); toast('Questionario completo: grazie'); } if (part === 'profilo') renderProfilo(); break; }
    case 'toStudio': location.href = 'studio.html'; break;
    case 'demoData': { const on = Boolean(ACC?.nuovo); accSave({ nuovo: !on }); appReset(); el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); toast(on ? 'Dati di prova accesi' : 'Dati di prova spenti: l\'app torna vuota'); setTimeout(() => location.reload(), 900); break; }
    case 'pub': openPublic(); break;
    case 'pubClose': navBack(closePerson); break;
    case 'wEdit': setWEdit(true); break;
    case 'wDone': setWEdit(false); break;
    case 'wAdd': sheetWAdd(); break;
    case 'wShow': { PW.find((w) => w.k === d.w).on = true; savePW(); closeSheet(); const sec = $(`#pw-${d.w}`); if (sec) { setTimeout(() => wReveal(sec), 280); } else renderProfilo(); toast(`${WDEF[d.w]}: aggiunto`); break; }
    case 'wHide': if (el.closest('#ptw')) { const w = PTW.find((x) => x.k === d.w); w.on = false; savePTW(); wRemove(el.parentElement.closest('[data-w]')); toast(`${PTDEF[d.w].t}: tolto · lo rimetti col +`); break; }
    { const w = PW.find((x) => x.k === d.w); w.on = false; savePW(); wRemove(el.parentElement.closest('[data-w]')); toast(`${WDEF[d.w]}: tolto · lo rimetti col +`); } break;
    case 'gal': { const k = Number(d.k); openSheet({ title: 'La tua foto', body: `<img class="pbig" src="${ME.gallery[k].src}" alt=""><button type="button" class="btn danger block tap" data-r="20" data-act="galDel" data-k="${k}">${ic('trash', 18, 2)}Togli dal profilo</button>` }); break; }
    case 'galDel': ME.gallery.splice(Number(d.k), 1); saveMe(); closeSheet(); renderProfilo(); toast('Foto tolta'); break;
    case 'openChat': if (part !== 'chat') showPart('chat', false); openChat(d.n); break;
    case 'openChatS': closeSheet(); setTimeout(() => openChat(d.n), 220); break;
    case 'newChat': sheetNewChat(); break;
    case 'chatPerson': openPerson(CHAT); break;
    case 'chatMore': openTopMenu(el, [{ i: 'archive', t: CH[CHAT]?.arch ? 'Riporta tra le chat' : 'Archivia', act: 'chArchOne', data: { n: CHAT } }, { i: 'trash', t: 'Elimina la conversazione', danger: true, act: 'chatDel' }]); break;
    case 'chatDel': { const n = CHAT; closeChat(); delete CH[n]; saveCH(); renderChat(); toast('Conversazione eliminata'); break; }
    case 'chDel': chatDel(d.k); break;
    case 'chFav': { const c = CH[d.k]; if (!c) break; c.fav = !c.fav; saveCH(); sw3Done(d.k, false, renderChat); toast(c.fav ? 'Tra le preferite: sta in cima' : 'Tolta dalle preferite'); break; }
    case 'chArchSw': { const c = CH[d.k]; if (!c) break; c.arch = !c.arch; saveCH(); sw3Done(d.k, true, () => { renderChat(); setTopActions(TOP.chat(), false); }); toast(c.arch ? 'Chat archiviata' : 'Chat riportata tra le altre'); break; }
    case 'chArch': CHA = !CHA; renderChat(); setTopActions(TOP.chat(), false); scrollTo({ top: 0 }); break;
    case 'chArchOne': { const n = d.n || CHAT; const c = CH[n]; if (!c) break; if (CHAT === n && $('#chatv').classList.contains('on')) closeChat(); c.arch = !c.arch; saveCH(); renderChat(); setTopActions(TOP.chat(), false); toast(c.arch ? 'Chat archiviata' : 'Chat riportata tra le altre'); break; }
    case 'chRead': { const c = CH[d.n]; if (!c) break; c.unread = c.unread ? 0 : 1; saveCH(); renderChat(); break; }
    case 'close': closeSheet(); break;
    case 'copyCode': navigator.clipboard?.writeText(ME.code).then(() => toast('Codice copiato: dallo a chi ti segue'), () => toast(ME.code)); break;
    case 'theme0': sheetTheme(); break;
    case 'logout': closeSheet(); setTimeout(() => openSheet({ title: 'Vuoi uscire?', sub: 'I tuoi dati restano salvati: rientri quando vuoi.', body: `<button type="button" class="btn danger block tap" data-r="20" data-act="logoutGo">Esci</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Resto</button>` }), 220); break;
    case 'logoutGo': try { localStorage.setItem('livness-account', JSON.stringify({ ...ACC, fuori: true })); sessionStorage.clear(); } catch {} location.href = `accesso.html${location.search.replace(/[?&]demo\b/, '')}`; break;
    case 'pbar': $$('.pb', el.parentElement).forEach((b) => b.classList.toggle('sel', b === el)); break;
    case 'bodySel': { BSEL = d.k; const sec = $('#mis-sec'); if (sec) { keepSegs(sec, () => { sec.innerHTML = misInner(); }); sqScan(sec); { const ms2 = series(BSEL); if (ms2.length > 1) chartHover('ch-mis', ms2); } if (el.closest('.dbars')) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } const m = $('.msel'); if (m && !reduce) m.animate([{ opacity: 0.4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); break; }
    case 'invite': openSheet({ title: 'Collega un professionista', sub: 'Dagli il tuo codice: ti trova con questo', body: `<button type="button" class="opt tap tap-soft" data-r="20" data-act="copyCode"><span class="ico">${ic('copy', 20)}</span><span class="grow"><b class="num">${ME.code}</b><small>Tocca per copiarlo</small></span></button>` }); break;
    case 'notif': openSheet({ title: 'Notifiche', sub: 'Quando ti scriviamo', body: `<div class="opts">${[['Pasti', 'Un promemoria prima di ogni pasto', true], ['Acqua', 'Se sei indietro col bicchiere', true], ['Allenamento', 'La sera prima e un\'ora prima', true], ['La sera', 'Il riepilogo della giornata', false]].map(([t, s, on], i) => `<div class="opt" data-r="20"><span class="grow"><b>${t}</b><small>${s}</small></span>${switchHTML(on, `data-act="nt" data-i="${i}" aria-label="${t}"`)}</div>`).join('')}</div>` }); break;
    case 'nt': { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); break; }
    case 'account': sheetAccount(); break;
    case 'accName': reopenS(() => openSheet({ title: 'Il tuo nome', sub: 'Lo vedono chi ti segue e la community', body: `<input class="input" id="acc-n" maxlength="30" value="${esc(ME.name)}" autocomplete="given-name" aria-label="Il tuo nome"><button type="button" class="btn green block tap" data-r="20" data-act="accNameOk">${ic('check', 18, 2.4)}Salva</button>`, onOpen: () => setTimeout(() => $('#acc-n')?.focus(), 360) })); break;
    case 'accNameOk': { const v = $('#acc-n').value.trim(); if (v.length < 2) { toast('Scrivi il tuo nome'); break; } ME.name = v; saveMe(); accSave({ nome: v }); reopenS(sheetAccount); renderProfilo(); pubRefresh(); toast('Nome cambiato'); break; }
    case 'accUser': reopenS(() => openSheet({ title: 'Il tuo Livtag', sub: 'Ti trovano così nella community', body: `<label class="fld" data-r="18"><span>Livtag</span><input id="acc-u" maxlength="24" value="${esc(accUser())}" autocomplete="username" autocapitalize="off" aria-label="Nome utente"></label><p class="sub" style="margin:8px 4px 0">Da 3 a 20: lettere minuscole, numeri, punto e trattino basso. Deve essere solo tuo.</p><button type="button" class="btn green block tap" data-r="20" data-act="accUserOk">${ic('check', 18, 2.4)}Salva</button>`, onOpen: () => setTimeout(() => $('#acc-u')?.focus(), 360) })); break;
    case 'accUserOk': { const raw = $('#acc-u').value.trim().replace(/^@/, '').toLowerCase(); const v = tagClean(raw); if (v !== raw || !tagOk(v)) { toast('Da 3 a 20: lettere minuscole, numeri, punto e trattino basso'); break; } if (v !== ACC?.tag && tagTaken(v)) { toast(`@${v} è già preso`); break; } accSave({ tag: v, utente: v }); reopenS(sheetAccount); toast(`Ora sei @${v}`); break; }
    case 'accMail': reopenS(() => openSheet({ title: 'Cambia email', sub: `Adesso è ${esc(ACC?.email || '–')}`, body: `<label class="fld" data-r="18"><span>Email nuova</span><input id="acc-m" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="nome@email.it" aria-label="Email nuova"></label><p class="sub" style="margin:8px 4px 0">Ti mandiamo un codice per confermarla: finché non lo scrivi resta quella di prima.</p><button type="button" class="btn green block tap" data-r="20" data-act="accMailGo">Mandami il codice</button>`, onOpen: () => setTimeout(() => $('#acc-m')?.focus(), 360) })); break;
    case 'accMailGo': { const v = $('#acc-m').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { toast('Controlla l\'email'); break; } ACCX.mail = v;
      reopenS(() => openSheet({ title: 'Il codice', sub: `L'abbiamo scritto a ${esc(v)}`, body: `<label class="fld" data-r="18"><span>Codice di 8 cifre</span><input id="acc-c" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="••••••••" aria-label="Codice"></label><button type="button" class="btn green block tap" data-r="20" data-act="accMailOk">${ic('check', 18, 2.4)}Conferma</button>`, onOpen: () => setTimeout(() => $('#acc-c')?.focus(), 360) })); break; }
    case 'accMailOk': { if (!/^\d{8}$/.test($('#acc-c').value.trim())) { toast('Il codice ha 8 cifre'); break; } accSave({ email: ACCX.mail }); reopenS(sheetAccount); toast('Email cambiata'); break; }
    case 'accPw': reopenS(() => openSheet({ title: ACC?.via && ACC.via !== 'email' ? 'Crea una password' : 'Cambia password', sub: ACC?.via && ACC.via !== 'email' ? `Adesso entri con ${ACC.via}: con una password potrai entrare anche con l'email` : 'Almeno 8 caratteri',
      body: `${ACC?.via && ACC.via !== 'email' && !ACC?.conPassword ? '' : `<label class="fld" data-r="18"><span>Password attuale</span><input id="acc-p0" type="password" autocomplete="current-password" aria-label="Password attuale"></label>`}
        <label class="fld" data-r="18" style="margin-top:8px"><span>Password nuova</span><input id="acc-p1" type="password" autocomplete="new-password" aria-label="Password nuova"></label>
        ${ACC?.via && ACC.via !== 'email' && !ACC?.conPassword ? '' : `<button type="button" class="link tap" data-act="accForgot">Non ricordi quella attuale?</button>`}
        <button type="button" class="btn green block tap" data-r="20" data-act="accPwOk">${ic('check', 18, 2.4)}Salva</button>` })); break;
    case 'accPwOk': { const p0 = $('#acc-p0'); if (p0 && p0.value.length < 8) { toast('Scrivi la password attuale'); p0.focus(); break; } if ($('#acc-p1').value.length < 8) { toast('La nuova ha almeno 8 caratteri'); $('#acc-p1').focus(); break; } if (ACC?.via && ACC.via !== 'email') accSave({ conPassword: true }); reopenS(sheetAccount); toast('Password cambiata'); break; }
    case 'accForgot': closeSheet(); toast(`Ti abbiamo mandato un codice a ${ACC?.email || 'la tua email'}`); break;
    case 'accData': { const out = {}; Object.keys(localStorage).filter((k) => k.startsWith('livness-')).forEach((k) => { try { out[k] = JSON.parse(localStorage.getItem(k)); } catch { out[k] = localStorage.getItem(k); } });
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })); a.download = 'i-miei-dati-livness.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('I tuoi dati: scaricati'); break; }
    case 'accDel': reopenS(() => openSheet({ title: 'Eliminare l\'account?', sub: 'Si cancellano il profilo, la dieta, gli allenamenti, le foto e i messaggi. Non si torna indietro.',
      body: `<button type="button" class="btn danger block tap" data-r="20" data-act="accDelGo">${ic('trash', 18, 2)}Elimina per sempre</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Annulla</button>` })); break;
    case 'accDelGo': Object.keys(localStorage).filter((k) => k.startsWith('livness-') && k !== 'livness-tema').forEach((k) => localStorage.removeItem(k)); try { sessionStorage.clear(); } catch {} location.href = 'accesso.html'; break;
    case 'addMis': sheetMis(); break;
    case 'perTile': {
      const w = $('.per-ch-w'); const h0 = w.hidden ? 0 : w.offsetHeight; PSEL = PSEL === d.k ? null : d.k;
      $$('.ptile').forEach((t) => { const on = t.dataset.k === PSEL; t.classList.toggle('on', on); t.setAttribute('aria-expanded', String(on)); });
      if (PSEL) { w.innerHTML = perChart(PSEL); w.hidden = false; perHover(); }
      const h1 = PSEL ? w.offsetHeight : 0;
      if (reduce) { if (!PSEL) { w.hidden = true; w.innerHTML = ''; } break; }
      w.style.overflow = 'hidden';
      w.animate([{ height: `${h0}px`, opacity: h0 ? 1 : 0 }, { height: `${h1}px`, opacity: h1 ? 1 : 0 }], { duration: PSEL ? 600 : 360, easing: PSEL ? SPRING_SOFT : 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { w.style.overflow = ''; if (!PSEL) { w.hidden = true; w.innerHTML = ''; } };
      break; }
    case 'addMisK': { const l = (MEAS.find(([k]) => k === d.k) || [d.k, d.k])[1]; const b = last(d.k);
      openSheet({ title: l, sub: 'La misura di oggi',
        body: `${pbox('Centimetri', `<div class="fields one"><label class="fld" data-r="18"><span>${l} (cm)</span><input data-m="${d.k}" inputmode="decimal" placeholder="${b ? fmtN(b[d.k]) : '–'}" autocomplete="off"></label></div>`)}
          <button type="button" class="btn green block tap" data-r="20" data-act="misSave">${ic('check', 18, 2.4)}Salva</button>`,
        onOpen: () => setTimeout(() => $(`.sheet [data-m="${d.k}"]`)?.focus(), 360) }); break; }
    case 'seg': { const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); liquid($('.seg-ind', segEl), el);
      if (d.name === 'per') { PER = { Settimana: 'sett', Mese: 'mese', '3 mesi': 'tre' }[d.v]; setTimeout(() => { $('#per-b').outerHTML = perBlock(); sqScan($('#per-b')); perHover(); }, 160); }
      if (d.name.startsWith('q-') || d.name.startsWith('qf-')) { const q = qLoad(); const v = Number(d.v); if (d.name.startsWith('q-')) q.a[d.name.slice(2)] = v; else { const [, qid, ...it] = d.name.split('-'); q.a[qid] = { ...(q.a[qid] || {}), [it.join('-')]: v }; } qSave(q);
        const sec = el.closest('.qq'); const qq0 = sec && QPARTS.flatMap((x) => x.questions).find((x) => x.id === sec.dataset.qq); if (qq0 && qAnswered(qq0, q.a)) sec.classList.remove('miss'); setTimeout(qDeps, 380); }
      if (d.name === 'pdk') { PDK = d.v; setTimeout(pdSync, 150); }
      if (d.name === 'fpk') { FPK = d.v; const l = $('#fp-l'); if (l) { l.innerHTML = fpListHTML(); sqScan(l); } fpMapSync(); }
      if (d.name === 'wbr') { WBR = d.v === '2 settimane' ? 14 : 30; setTimeout(() => { const y = scrollY; renderProfilo(); scrollTo(0, y); }, 200); }
      break; }
    case 'proDir': openProDir(); break;
    case 'mapZoom': { const box = el.closest('.fp-map'); box?._m?.map[d.d === '1' ? 'zoomIn' : 'zoomOut'](); break; }
    case 'pdFocus': $('#pd-q')?.focus(); break;
    case 'pdCity': openSheet({ title: 'La tua città', sub: 'La mappa e i professionisti partono da qui', body: `<div class="opts">${Object.keys(CITY_GEO).sort().map((c) => { const n = c.replace(/(^|\s)\S/g, (x) => x.toUpperCase()); const on = MYCITY().n.toLowerCase() === c; return `<button type="button" class="opt tap tap-soft ${on ? 'on' : ''}" data-r="20" data-act="pdCityOk" data-v="${esc(n)}" aria-pressed="${on}"><span class="grow"><b>${esc(n)}</b></span><span class="radio"></span></button>`; }).join('')}</div>` }); break;
    case 'pdCityOk': { let pos = {}; try { pos = JSON.parse(localStorage.getItem('livness-posizione') || '{}') || {}; } catch {} pos.n = d.v; try { localStorage.setItem('livness-posizione', JSON.stringify(pos)); } catch {} closeSheet();
      $$('.fp-map').forEach((b) => { if (b._m) { b._m.map.remove(); b._m = null; } }); if (ui_pdOpen()) openProDir(); renderProfilo(); toast(`Ora sei a ${d.v}`); break; }
    case 'mapBig': { const box = el.closest('.fp-map'); const on = !box.classList.contains('big'); box.classList.toggle('big', on); el.innerHTML = ic(on ? 'x' : 'expand', 18, 2); el.setAttribute('aria-label', on ? 'Stringi la mappa' : 'Allarga la mappa');
      const t0 = performance.now(); const step = () => { box._m?.map.invalidateSize(); if (performance.now() - t0 < 700) requestAnimationFrame(step); else mapSync(box); }; requestAnimationFrame(step); if (on) setTimeout(() => box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 80); break; }
    case 'obiEdit': if (ME.obi?.pro) { openSheet({ title: 'Il tuo obiettivo', sub: `L'ha impostato ${esc(ME.obi.pro)} con te`, body: `<p class="ptxt">Per cambiarlo parlane con ${esc(ME.obi.pro.split(' ')[0])}: lo aggiorna dallo Studio e qui si aggiorna da solo.</p><a class="btn green block tap" data-r="20" href="profilo.html${location.search}#chat=${encodeURIComponent(ME.obi.pro)}">${ic('chat', 18, 2)}Scrivi a ${esc(ME.obi.pro.split(' ')[0])}</a><button type="button" data-r="20" class="btn ghost center tap" data-act="obiGuideNew">Lo imposto io</button>` }); break; } OW = null; obiGuide(0); break;
    case 'obiGuide': case 'obiGuideNew': OW = null; obiGuide(0); break;
    case 'obiAsk': proChatSay(d.n, 'Ciao! Mi aiuti a impostare il mio obiettivo?'); toast(`Chiesto a ${d.n}: ti risponde in chat`); break;
    case 'owK': OW.k = d.k; OW.now = null; OW.target = null; obiGuide(0); break;
    case 'owPace': OW.pace = d.k; obiGuide(3); break;
    case 'owBack': obiGuide(Math.max(0, OW.step - (OW.step === 4 && OW.k === 'costanza' ? 2 : 1))); break;
    case 'owNext': {
      if (OW.step === 1 && OW.k !== 'costanza') { const n = Number(String($('#ow-now').value).replace(',', '.')); const a2 = Number($('#ow-alt').value); if (!(n > 0)) { toast('Scrivi da dove parti'); break; } if (!(a2 > 120 && a2 < 230)) { toast("Scrivi l'altezza in centimetri"); break; } OW.now = n; OW.alt = a2; }
      if (OW.step === 2) { const t = Number(String($('#ow-t').value).replace(',', '.')); if (!(t > 0)) break; OW.target = t; }
      obiGuide(OW.step + 1); break; }
    case 'owSave': { const k = OW.k; ME.obi = { k, target: OW.target, start: k === 'costanza' ? 0 : OW.now, d0: calToday(), by: OW.by, pace: OW.pace };
      if (k === 'peso' || k === 'massa') { ME.goal = OW.target; if (!series('peso').length || Math.abs(series('peso').at(-1).v - OW.now) > 0.05) { MIS.push({ d: calToday(), peso: OW.now }); saveMis(); } }
      if (k === 'vita' && (!series('vita').length || series('vita').at(-1).v !== OW.now)) { MIS.push({ d: calToday(), vita: OW.now }); saveMis(); }
      if (OW.alt && ACC) accSave({ alt: OW.alt }); saveMe(); OW = null; closeSheet(); renderPercorso(); toast('Obiettivo impostato: buon viaggio'); break; }
    case 'obiK': sheetObi(d.k); break;
    case 'obiSave': { const t = Number(String($('#ob-t').value).replace(',', '.')); if (!(t > 0)) { toast('Scrivi il traguardo'); break; } const k = ui_obiK || 'peso';
      const start = k === 'costanza' ? 0 : obiNow({ k, start: t }); if (k !== 'costanza' && Math.abs(start - t) < 0.1) { toast('Il traguardo è dove sei già: scegline un altro'); break; }
      ME.obi = { k, target: t, start, d0: calToday(), by: $('#ob-by').value || '' }; if (k === 'peso' || k === 'massa') ME.goal = t; saveMe(); closeSheet(); renderPercorso(); toast('Obiettivo salvato'); break; }
    case 'obiDel': ME.obi = null; ME.goal = null; saveMe(); closeSheet(); renderPercorso(); toast('Obiettivo tolto'); break;
    case 'misSave': {
      const v = Object.fromEntries($$('[data-m]').map((i) => [i.dataset.m, Number(i.value.replace(',', '.')) || null]).filter(([, x]) => x));
      if (!Object.keys(v).length) { toast('Scrivi almeno una misura'); break; }
      const today = '2026-12-10'; const ex = MIS.find((x) => x.d === today); if (ex) Object.assign(ex, v); else MIS.push({ d: today, ...v });
      saveMis(); closeSheet(); renderPercorso(); toast('Misure salvate'); break;
    }
    case 'addPhoto': $('#ph-file')?.click(); break;
    case 'photo': { const p = PHOTOS[Number(d.k)]; openSheet({ title: `Foto del ${dLabel(p.d)}`, body: `<img class="pbig" src="${p.src}" alt=""><button type="button" class="btn danger block tap" data-r="20" data-act="phDel" data-k="${d.k}">${ic('trash', 18, 2)}Elimina la foto</button>` }); break; }
    case 'phDel': PHOTOS.splice(Number(d.k), 1); save('livness-foto-percorso', PHOTOS); closeSheet(); renderPercorso(); toast('Foto eliminata'); break;
    case 'howPts': openRules(); break;
    case 'streak': openStreak(); break;
    case 'ptWeek': { const bars = $$('#mreel .pts-week .pb'); if (!bars.length) break; bars.forEach((b) => b.classList.remove('lit', 'sel'));
      bars.forEach((b, k) => setTimeout(() => { b.classList.add('lit'); if (!reduce) $('i', b).animate([{ transform: 'scaleY(.2)' }, { transform: 'scaleY(1.08)', offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: SPRING }); navigator.vibrate?.(4); }, 90 + k * 110));
      clearTimeout(window.ptWeekT); window.ptWeekT = setTimeout(() => bars.forEach((b) => b.classList.remove('lit')), 90 + bars.length * 110 + 2600); break; }
    case 'ptEditGo': ptEdit = true; ptRedraw(); toast('Tieni premuta una sezione e spostala'); break;
    case 'ptDone': ptEdit = false; ptRedraw(); toast('Widget salvati'); break;
    case 'ptAdd': { const off = PTW.filter((w) => !w.on); openSheet({ title: 'Aggiungi un widget', body: off.length ? off.map((w) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="ptShow" data-w="${w.k}"><span class="grow"><b>${PTDEF[w.k].t}</b></span>${ic('plus', 20, 2.2)}</button>`).join('') : '<p class="sub" style="margin:0 2px">Ci sono già tutti.</p>' }); break; }
    case 'ptShow': PTW.find((w) => w.k === d.w).on = true; savePTW(); closeSheet(); ptRedraw(); toast(`${PTDEF[d.w].t}: aggiunto`); break;
    case 'ptGo': { const w = PTW.find((x) => x.k === d.k); if (!w.on) { w.on = true; savePTW(); ptRedraw(); } const blk = $(`#pt-${d.k}`); if (blk.classList.contains('closed')) { toggleBlock($('.block-h', blk)); PTO[d.k] = true; } setTimeout(() => blk.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 120); break; }
    case 'sharePts': { const I = lvInfo(PTS.total); const text = `Sono al livello ${I.lv} su LIVnESS (${I.name}, tappa ${I.tappa})`; (navigator.share ? navigator.share({ text }) : navigator.clipboard.writeText(text).then(() => toast('Copiato'))).catch(() => {}); break; }
    default:
  }
});
// le foto diventano piccole prima di essere salvate (il telefono ha poco spazio per l'app)
function shrink(file) {
  return new Promise((ok) => { const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = () => { URL.revokeObjectURL(url); ok(null); }; img.src = url; });
}
document.addEventListener('change', async (e) => {
  const t = e.target; const f = t.files?.[0]; if (!f || !['me-file', 'ph-file', 'gal-file'].includes(t.id)) return;
  const src = await shrink(f); if (!src) { toast('Questa foto non si apre'); return; }
  if (t.id === 'me-file') { ME.photo = src; saveMe(); renderProfilo(); toast('Foto aggiornata'); }
  else if (t.id === 'gal-file') { if (ME.gallery.length >= 9) { toast('Al massimo 9 foto'); return; } ME.gallery.push({ src }); saveMe(); renderProfilo(); toast(`Foto nel profilo · ${ME.gallery.length} di 9`); }
  else { PHOTOS.unshift({ d: '2026-12-10', src }); save('livness-foto-percorso', PHOTOS); renderPercorso(); toast('Foto aggiunta al percorso'); }
});
addEventListener('hashchange', () => showPart(location.hash.slice(1)));
document.addEventListener('submit', (e) => { if (e.target.id === 'cv-form') { e.preventDefault(); sendMsg(); } });

// cambiato l'aspetto: la riga delle impostazioni dice subito quello nuovo
document.addEventListener('click', (e) => { if (!e.target.closest('[data-act="theme"]')) return; setTimeout(() => { const t = $('#mreel [data-act="theme0"] small'); if (t) t.textContent = { auto: 'Come il telefono', chiaro: 'Chiaro', scuro: 'Scuro' }[themePref()] || 'Come il telefono'; }, 0); });
function goMain() { closeOverlays(); closeChatV(); closeSettingsV(); setTimeout(() => { showPart('profilo'); history.replaceState(history.state, '', location.pathname + location.search); toTop(); }, 90); }

// =============================================================================
// Avvio
// =============================================================================
$$('[data-ic]').forEach((el) => el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic, 22)));
$('#b-back').innerHTML = ic('back', 22, 2);
initTopBar();
const toChat = (/^#chat=(.+)/.exec(location.hash) || [])[1];
showPart(toChat ? 'chat' : location.hash.slice(1), false);
if (toChat) openChat(decodeURIComponent(toChat), false);
sqScan();
const placeSegs = () => liquid($('#dnav .seg-ind'), $('#dnav button.on'), false);
placeSegs();
addEventListener('resize', () => obiPlace()); addEventListener('resize', placeSegs);
document.fonts?.ready.then(() => { placeSegs(); sqScan(); });
