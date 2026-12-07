'use strict';
// =============================================================================
// LIVnESS STUDIO. Nel prototipo i dati vivono nel telefono (localStorage, «livness-studio-4», la stessa
// chiave che legge ds.js per mostrare il tuo profilo pubblico ai clienti). Con Supabase diventano
// pro_accounts (account e abbonamento), pro_profiles, links, visits, messages, pro_notes, body_logs…
// Le richieste dei clienti arrivano dall'app («livness-richieste-pro»), i messaggi vanno e vengono.
// =============================================================================
const KEY = STUDIO_KEY;
const C = (n) => `var(--sc-${n})`;
const WD = PRO_WD;
const SLOT = { colazione: ['Colazione', 'cup', 'var(--m-colazione)'], pranzo: ['Pranzo', 'bowl', 'var(--m-pranzo)'], spuntino: ['Spuntino', 'apple', 'var(--m-spuntino)'], cena: ['Cena', 'plate', 'var(--m-cena)'] };
const DISHES = {
  colazione: ['Yogurt greco, frutta e miele', 'Pane integrale, ricotta e marmellata', "Porridge d'avena con frutta", 'Latte, fette biscottate e frutta'],
  pranzo: ['Pasta al pomodoro e basilico', 'Riso con zucchine e gamberi', 'Pasta e fagioli', 'Insalata di farro, pomodorini e mozzarella'],
  spuntino: ['Frutta di stagione e mandorle', 'Yogurt bianco e noci', 'Pane e pomodoro', 'Crackers integrali e parmigiano'],
  cena: ['Pesce al forno, patate e insalata', 'Pollo alla griglia, verdure e pane', 'Frittata di verdure e pane', 'Zuppa di legumi e crostini'],
};
const SCHEDE = ['Total body A', 'Total body B', 'Gambe complete', 'Push', 'Pull', 'Corsa: fondo e allunghi', 'Yoga e mobilità'];
const MEAS = [['petto', 'Petto'], ['braccio', 'Braccio'], ['vita', 'Vita'], ['fianchi', 'Fianchi'], ['coscia', 'Coscia']];
const TIPI = ['Nutrizionista', 'Personal trainer', 'Nutrizionista e trainer'];
const SPEC = ['Dimagrimento', 'Massa muscolare', 'Sport', 'Intolleranze', 'Benessere', 'Corsa', 'Forza', 'Gravidanza'];
// GLI ABBONAMENTI dello Studio. Esplora è gratis: entri, vedi e provi tutto lo Studio, ma senza clienti veri (la chiave
// interna resta 'base'). Per seguire qualcuno serve Pro (29,99 €) o Studio (49,99 €), a mese o ad anno (l'anno costa
// 10 mesi), con 14 giorni gratis. Nel prototipo non si paga davvero: al lancio Stripe (carta, Apple Pay, Google Pay).
const PIANI = [
  { k: 'base', t: 'Esplora', m: 0, y: 0, max: 0, i: 'eye', ey: 'Per provare', s: 'Provi tutto, senza impegno', f: ['Tutto lo Studio da provare', 'Agenda, chat, diete e schede', 'Il tuo profilo, pronto per partire'], no: 'Nessun cliente vero' },
  { k: 'pro', t: 'Pro', m: 29.99, y: 299.9, max: 30, i: 'bolt', ey: 'Per lavorare', s: 'Per chi lavora da solo', f: ['Fino a 30 clienti', "Il tuo profilo nella ricerca dell'app", 'Questionari, diete e schede da mandare', 'Promemoria delle visite ai clienti'] },
  { k: 'studio', t: 'Studio', m: 49.99, y: 499.9, max: Infinity, i: 'trophy', ey: 'Premium', s: 'Per gli studi e per chi vuole tutto', f: ['Clienti senza limiti', 'Tutto quello che c\'è in Pro', 'Diete e schede strutturate dal computer', 'Fino a 3 colleghi nello stesso studio'] },
];
// le risposte d'esempio di Paolo (nel prototipo): tre parti su cinque già compilate
const QA_DEMO = () => ({ a: { peso_stabile: 'In salita', obiettivo: ['Stare meglio in generale', 'Definirmi'], disturbi: ['Reflusso'], dolori: ['Schiena'], allergie: ['Nessuna'], farmaci: 'No', giorni_no: 3, regime: 'Onnivoro', amati: ['Pasta', 'Riso', 'Uova'], mai: ['Funghi'], pesare: 2 }, done: { chi: true, salute: true, cibo: true } });
const piano = () => PIANI.find((p) => p.k === S.acc.piano) || PIANI[0];
const dk = (n) => ymd(addD(new Date(), n));

// lo studio d'esempio: Giulia Rossi, nutrizionista (la stessa che segue Nik nell'app)
const DEMO = () => ({
  acc: { email: 'giulia@studiorossi.it', since: dk(-64), piano: 'pro', ciclo: 'mese', rinnovo: dk(12), prova: null, demo: true },
  pro: { nome: 'Giulia', piva: '05821350484', cognome: 'Rossi', tipo: 'Nutrizionista', tag: 'giulia.rossi', code: 'LV-4821-GR', photo: '', gallery: [],
    albo: 'Biologa nutrizionista · Ordine dei Biologi', alboOk: true,
    bio: 'Mi occupo di alimentazione per chi vuole stare meglio senza rinunce: piani semplici, spesa compresa, e un controllo ogni mese.', spec: ['Dimagrimento', 'Sport', 'Intolleranze'],
    dove: ['Studio', 'Online'], citta: 'Firenze', giorni: [1, 2, 3, 4, 5], dal: '09:00', al: '18:00', durata: 30, prima: 60, ntf: { req: true, msg: true, vis: true },
    pk: [{ t: 'Prima visita', s: "Un'ora: storia, abitudini, obiettivi", p: 70 }, { t: 'Percorso di 3 mesi', s: 'Dieta su misura, spesa, un controllo al mese, chat', p: 240 }, { t: 'Controllo', s: "Mezz'ora, con le misure", p: 40 }] },
  clients: [
    { id: 'c1', n: 'Nik', tag: 'nik', age: 30, goal: 'Definirsi', since: 'ottobre', c: 3, st: 'seguito', pkg: 'Percorso di 3 mesi', adh: [100, 75, 100, 100, 50, 100, 75], wk: [3, 3], w: [78.2, 77.9, 77.6, 77.8, 77.1, 76.9, 76.6, 76.4], cm: { petto: 104.5, braccio: 34, vita: 89, fianchi: 99, coscia: 57 }, unread: 1, why: '', meals: [['colazione', 'Porridge con latte', 'ok'], ['pranzo', 'Insalata di pasta con ceci', ''], ['spuntino', 'Yogurt greco e una banana', ''], ['cena', 'Seitan alla piastra, patate e pane', '']], sess: [['Martedì 8', 'Scheda A', '58 min', 'up'], ['Domenica 6', 'Ripetute in pista', '41 min', 'equal'], ['Venerdì 4', 'Scheda B', '61 min', 'up']], notes: [{ t: 'Il pranzo del martedì gli pesa: alleggerito, stesse proteine.', d: '28 novembre' }] },
    { id: 'c2', n: 'Martina Bianchi', tag: 'martina.eats', age: 27, goal: 'Stare meglio', since: 'settembre', c: 2, st: 'seguito', pkg: 'Percorso di 3 mesi', adh: [50, 25, 50, 75, 25, 50, 50], wk: [1, 3], w: [64.1, 64.3, 64, 64.4, 64.2, 64.5, 64.3, 64.4], cm: {}, unread: 0, why: 'Segna pochi pasti da una settimana', meals: [['colazione', 'Yogurt greco, frutta e miele', 'no'], ['pranzo', 'Pasta e fagioli', ''], ['cena', 'Frittata di verdure e pane', '']], sess: [['Lunedì 7', 'Yoga e mobilità', '25 min', 'equal']], notes: [] },
    { id: 'c3', n: 'Luca Conti', tag: 'luca.trail', age: 35, goal: 'Mettere massa', since: 'agosto', c: 5, st: 'seguito', pkg: 'Percorso di 3 mesi', adh: [100, 100, 75, 100, 100, 100, 100], wk: [4, 4], w: [71, 71.3, 71.6, 71.8, 72.1, 72.4, 72.6, 72.9], cm: { petto: 98, braccio: 32, vita: 80, fianchi: 94, coscia: 56 }, unread: 2, why: '', meals: [['colazione', "Porridge d'avena con frutta", 'ok'], ['pranzo', 'Riso con zucchine e gamberi', 'ok'], ['spuntino', 'Pane e pomodoro', ''], ['cena', 'Pollo alla griglia, verdure e pane', '']], sess: [['Mercoledì 9', 'Push', '64 min', 'up'], ['Lunedì 7', 'Pull', '59 min', 'up']], notes: [{ t: 'Vuole arrivare a 75 kg entro marzo.', d: '20 novembre' }] },
    { id: 'c4', n: 'Sara Lupi', tag: 'sara.lupi', age: 41, goal: 'Perdere peso', since: 'luglio', c: 6, st: 'seguito', pkg: 'Controllo', adh: [75, 100, 75, 75, 100, 75, 100], wk: [2, 3], w: [82.4, 81.9, 81.5, 81.6, 80.8, 80.4, 80.1, 79.7], cm: {}, unread: 0, why: 'Il percorso scade fra 6 giorni', meals: [['colazione', 'Latte, fette biscottate e frutta', 'ok'], ['pranzo', 'Insalata di farro, pomodorini e mozzarella', ''], ['cena', 'Pesce al forno, patate e insalata', '']], sess: [['Martedì 8', 'Corsa: fondo e allunghi', '48 min', 'up']], notes: [] },
    { id: 'c5', n: 'Andrea Galli', tag: 'andrea.runs', age: 33, goal: 'Mantenersi in forma', since: '', c: 1, st: 'richiesta', pkg: 'Prima visita', ask: 'Ciao, corro tre volte a settimana e vorrei una dieta che mi aiuti a recuperare meglio. Preferisco il martedì sera.', adh: [], wk: [0, 0], w: [], cm: {}, unread: 0, meals: [], sess: [], notes: [] },
    { id: 'c6', n: 'Elena Riva', tag: 'elena.pullup', age: 29, goal: 'Definirsi', since: '', c: 4, st: 'richiesta', pkg: 'Percorso di 3 mesi', ask: "Mi alleno in palestra e vorrei sistemare l'alimentazione. Disponibile la mattina.", adh: [], wk: [0, 0], w: [], cm: {}, unread: 0, meals: [], sess: [], notes: [] },
    { id: 'c7', n: 'Paolo Marini', tag: 'paolo.shake', age: 45, goal: 'Perdere peso', since: '', c: 2, st: 'attesa', pkg: 'Prima visita', quest: { sent: dk(-1), parts: ['chi', 'salute', 'cibo', 'giornata', 'allenamento'] }, qa: QA_DEMO(), adh: [], wk: [0, 0], w: [92.4], cm: {}, unread: 0, meals: [], sess: [], notes: [] },
    { id: 'c8', n: 'Chiara Fontana', tag: 'chiara.swim', age: 38, goal: 'Stare meglio', since: 'marzo', c: 3, st: 'archiviato', adh: [], wk: [0, 0], w: [60.2, 59.8], cm: {}, unread: 0, meals: [], sess: [], notes: [] },
  ],
  visits: [
    { id: 'v0', d: dk(0), h: '09:30', cl: 'c4', ty: 'Controllo', wh: 'Online', done: true },
    { id: 'v1', d: dk(0), h: '11:30', cl: 'c1', ty: 'Controllo', wh: 'Studio' },
    { id: 'v2', d: dk(0), h: '15:00', cl: 'c7', ty: 'Prima visita', wh: 'Online' },
    { id: 'v3', d: dk(0), h: '18:00', own: 'Aggiornare le diete del mese', ty: 'Impegno', wh: '' },
    { id: 'v4', d: dk(1), h: '09:30', cl: 'c3', ty: 'Misure', wh: 'Studio' },
    { id: 'v5', d: dk(2), h: '10:00', cl: 'c4', ty: 'Controllo', wh: 'Online' },
    { id: 'v6', d: dk(4), h: '17:30', cl: 'c2', ty: 'Controllo', wh: 'Studio' },
    { id: 'v7', d: dk(9), h: '10:30', cl: 'c1', ty: 'Misure', wh: 'Studio' },
  ],
  msgs: {
    c1: [{ me: false, t: "Il pranzo del martedì mi pesa un po'", at: 'Ieri' }, { me: true, t: "Te l'ho cambiato: più leggero, stesse proteine", at: 'Ieri' }, { me: false, t: 'Perfetto, grazie! Ci vediamo alle 11:30', at: '08:12' }],
    c3: [{ me: false, t: 'Oggi ho fatto la Push: +2,5 kg alla panca', at: '07:40' }, { me: false, t: 'Posso aggiungere uno spuntino la sera?', at: '07:41' }],
    c4: [{ me: true, t: 'Brava Sara, -0,4 questa settimana', at: 'Ieri' }],
  },
  bills: [{ d: dk(-18), t: 'Pro · un mese', p: 19 }, { d: dk(-48), t: 'Pro · un mese', p: 19 }],
  hw: null, pw: null, seen: [],
});
let S = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  if (!s || !s.acc) { s = DEMO(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
  const d = DEMO(); s.pro = { ...d.pro, ...s.pro, ntf: { ...d.pro.ntf, ...(s.pro?.ntf || {}) } };
  ['clients', 'visits', 'bills', 'seen'].forEach((k) => { s[k] ||= []; }); s.msgs ||= {};
  if (s.acc.demo || s.demoOn) s.clients.forEach((c) => { const o = d.clients.find((y) => y.id === c.id && y.n === c.n); if (o?.qa && !c.qa) { c.qa = o.qa; c.quest = o.quest; } });
  return s;
})();
const saveS = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast("Non c'è più spazio nel telefono: togli qualche foto"); } };
const cl = (id) => S.clients.find((x) => x.id === id);
const avg = (a) => (a.length ? Math.round(a.reduce((n, v) => n + v, 0) / a.length) : 0);
const fmt = (n) => String(n).replace('.', ',');
const first = (x) => x.n.split(' ')[0];
const proName = () => `${S.pro.nome} ${S.pro.cognome}`.trim();
const hh = (h) => h.padStart(5, '0');
const ht = (h) => h.replace(/^0/, '');
const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
const dLongK = (k) => `${WD_L[wdOf(dOf(k))]} ${dOf(k).getDate()} ${CAL_MESI[dOf(k).getMonth()]}`;
const dMon = (k) => `${dOf(k).getDate()} ${CAL_MESI[dOf(k).getMonth()]}`;
const dRel = (k) => { const diff = Math.round((dOf(k) - dOf(calToday())) / 864e5); return diff === 0 ? 'oggi' : diff === 1 ? 'domani' : dLongK(k).toLowerCase(); };
const vts = (k) => S.visits.filter((v) => v.d === k).sort((a, b) => hh(a.h).localeCompare(hh(b.h)));
const vAt = (v) => new Date(`${v.d}T${hh(v.h)}:00`);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const unreadN = () => S.clients.reduce((n, x) => n + (x.unread || 0), 0);
const seguiti = () => S.clients.filter((x) => x.st === 'seguito');
const richieste = () => S.clients.filter((x) => x.st === 'richiesta');
const userTag = () => ACCOUNT?.tag || 'nik';
const ui = { dm: {}, am: {}, obu: null, part: 'home', cf: 'seguito', q: '', adk: null, vsel: null, cur: null, page: null, chat: null, open: {}, wEdit: null, ciclo: null };
const AG = { view: 'giorni', sel: null, month: null };
const BRAND = '<header class="top"><span class="st-brand"><svg viewBox="0 0 451 502" aria-hidden="true"><use href="#lg" width="451" height="502"/></svg>Studio</span></header>';
const row = (i, t, s, act, extra = '') => `<button type="button" class="prow tap tap-soft" data-act="${act}" ${extra}><span class="pico">${ic(i, 19, 2)}</span><span class="grow"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${ic('chevR', 16, 2.2)}</button>`;
// una sezione apribile e chiudibile, come i widget dell'app: icona (con l'anello, se c'è un progresso), titolo, riassunto
const blk = (id, icon, title, sub, inner, open = false, w = '', ring = null) => { const o = ui.open[id] ?? open;
  return `<section class="block ${o ? '' : 'closed'}" data-r="32" id="${id}" ${w ? `data-w="${w}"` : ''}><button type="button" class="block-h" data-fold="${id}" aria-expanded="${o}"><span class="sec-ic ${ring == null ? 'solo' : ''}" ${ring == null ? '' : `data-ring="${ring}"`}>${ring == null ? `<span class="in">${ic(icon, 22)}</span>` : ringHTML(icon)}</span><span class="grow"><h2 class="title">${title}</h2><p class="sub">${sub}</p></span><span class="chev">${ic('chevD', 22)}</span></button><div class="block-b"><div class="block-in">${inner}</div></div></section>`; };
const rings = (root) => $$('[data-ring]', root).forEach((r) => setRing(r, Number(r.dataset.ring)));
const avOf = (x, size) => (x.photo ? `<img class="pav" style="width:${size}px;height:${size}px" src="${x.photo}" alt="">` : avHTML(x.n, C(x.c), size));

// ---- le richieste dall'app: chi ti ha chiesto di seguirlo (Profilo · «Trova un professionista») ------------
function importReqs() {
  let n = 0;
  proReqs().filter((r) => r.tag === S.pro.tag && !S.seen.includes(r.id)).forEach((r) => {
    S.seen.push(r.id); n += 1;
    const old = S.clients.find((x) => x.tag === r.from?.tag);
    if (old && old.st !== 'archiviato') { old.unread = (old.unread || 0) + 1; (S.msgs[old.id] ||= []).push({ me: false, t: `Ti ho chiesto ${r.pkg ? `«${r.pkg}»` : 'un percorso'}.${r.msg ? ` ${r.msg}` : ''}`, at: new Date().toTimeString().slice(0, 5) }); return; }
    if (old) { old.st = 'richiesta'; old.ask = r.msg; old.pkg = r.pkg; return; }
    S.clients.push({ id: `u${r.id}`, n: r.from?.n || 'Un cliente', tag: r.from?.tag || '', age: ACCOUNT?.age || '–', goal: 'Da definire', since: '', c: 3, st: 'richiesta', pkg: r.pkg, ask: r.msg || `Ha scelto «${r.pkg}» dal tuo profilo.`, adh: [], wk: [0, 0], w: [], cm: {}, unread: 0, meals: [], sess: [], notes: [], fromApp: true });
  });
  if (n) saveS();
  return n;
}
// un messaggio tuo al cliente; se il cliente è chi usa l'app in questo telefono, gli arriva davvero nella sua chat
function say(id, t, att = null) {
  const at = new Date().toTimeString().slice(0, 5); (S.msgs[id] ||= []).push({ me: true, t, at, ...(att ? { att } : {}) }); saveS();
  const x = cl(id); if (!x || x.tag !== userTag()) return;
  let ch = {}; try { ch = JSON.parse(localStorage.getItem('livness-chat') || 'null') || {}; } catch {}
  const n = proName(); ch[n] ||= { role: S.pro.tipo, c: 'var(--m-pranzo)', msgs: [], unread: 0 }; ch[n].msgs.push({ me: false, t, at, ...(att ? { att } : {}) }); ch[n].unread = (ch[n].unread || 0) + 1;
  try { localStorage.setItem('livness-chat', JSON.stringify(ch)); } catch {}
}
// il profilo pubblico di un cliente (lo stesso che vedono gli altri nell'app): dalla chat, dalla scheda
function openClientPub(x) {
  const p = PEOPLE.find((q) => q.tag === x.tag); let me = null;
  if (x.tag === userTag()) { try { me = JSON.parse(localStorage.getItem('livness-profilo') || 'null'); } catch {} }
  openPerson(x.n, null, { n: x.n, tag: x.tag, c: C(x.c), since: p?.since || (me ? CAL_MESI[9] : ''), posts: p?.posts || [], photo: me?.photo || x.photo, gallery: me?.gallery?.length ? me.gallery : null,
    acts: `<div class="pp-b"><button type="button" class="btn green tap" data-r="20" data-act="ppCl" data-id="${x.id}">${ic('user', 18, 2)}La scheda</button><button type="button" class="btn tonal tap" data-r="20" data-act="ppChat" data-id="${x.id}">${ic('chat', 18, 2)}Scrivi</button></div>` });
}

// =============================================================================
// HOME — due pagine come la Home dell'app.
// 1 · il saluto, la fila delle visite di oggi (come la fila dei pasti) e la card della visita scelta,
//     colorata come il cliente: «Apri la scheda», scrivi, altro (fatta, sposta, elimina).
// 2 · i widget: Primi passi (studio nuovo), Richieste, Da guardare, La settimana, I numeri del mese.
//     Chiusi all'apertura, si riordinano e si tolgono con «Modifica widget».
// =============================================================================
const HW = {
  agenda: { t: 'La settimana', i: 'calendar' },
  start: { t: 'Primi passi', i: 'sparkle' },
  richieste: { t: 'Richieste', i: 'users' },
  mese: { t: 'I numeri del mese', i: 'pulse' },
  guardare: { t: 'Da guardare', i: 'eye' },
};
function hwList() {
  let w = S.hw;
  // una volta sola: la settimana va in cima e «Da guardare» si spegne (lo rimetti da «Modifica widget»)
  if (Array.isArray(w) && !S.hwV2) { const a = w.find((y) => y.k === 'agenda'); w = [...(a ? [a] : []), ...w.filter((y) => y.k !== 'agenda')]; const g = w.find((y) => y.k === 'guardare'); if (g) g.on = false; S.hwV2 = true; }
  if (!Array.isArray(w)) { w = [{ k: 'agenda', on: true }, { k: 'start', on: true }, { k: 'richieste', on: true, open: true }, { k: 'mese', on: true }, { k: 'guardare', on: false }]; S.hwV2 = true; }
  Object.keys(HW).forEach((k) => { if (!w.some((x) => x.k === k)) w.push({ k, on: true }); }); S.hw = w.filter((x) => HW[x.k]); return S.hw;
}
// i primi passi: compaiono finché lo studio non è pronto (foto, presentazione, pacchetti, orari, il codice)
const STEPS = () => [
  ['photo', 'Metti la tua foto', 'I clienti si fidano di più di un volto', Boolean(S.pro.photo || S.acc.demo), 'stPhoto'],
  ['bio', 'Scrivi due righe su di te', 'Cosa fai e come lavori', Boolean(S.pro.bio), 'ePro'],
  ['pk', 'Aggiungi i tuoi pacchetti', 'Cosa offri e a che prezzo', Boolean(S.pro.pk?.length), 'pkNew'],
  ['ore', 'Scegli giorni e orari', 'Le visite si fissano lì dentro', Boolean(S.pro.orariOk || S.acc.demo), 'eOrari'],
  ['albo', 'Aggiungi il tuo titolo', "Senza, non compari nella ricerca dell'app", Boolean(S.pro.albo || S.acc.demo), 'ePro'],
  ['code', 'Manda il codice ai clienti', 'Lo scrivono nella loro app: siete collegati', Boolean(S.pro.codeSent || S.clients.length), 'code'],
];
function visitRow(v) {
  const x = v.cl && cl(v.cl);
  return `<button type="button" class="vis tap tap-soft ${v.done ? 'done' : ''}" data-r="16" data-act="visOpen" data-id="${v.id}" style="--c:${x ? C(x.c) : 'var(--tx3)'}"><span class="t"><b>${ht(v.h)}</b><small>${v.ty === 'Prima visita' ? `${S.pro.prima} min` : v.ty === 'Impegno' ? '' : `${S.pro.durata} min`}</small></span><span class="ln"></span><span class="grow"><b>${esc(x ? x.n : v.own)}</b><small>${v.ty}${v.wh ? ` · ${v.wh}` : ''}</small></span>${v.done ? `<span class="ok">${ic('check', 13, 2.6)}</span>` : ic('chevR', 16, 2.2)}</button>`;
}
function hwBody(k) {
  if (k === 'start') {
    const st = STEPS(); const left = st.filter((s) => !s[3]).length; if (!left) return null;
    return blk('hw-start', 'checks', HW.start.t, `${st.length - left} di ${st.length} fatti`, `${st.map(([, t, s, ok, act]) => `<button type="button" class="fs tap tap-soft ${ok ? 'done' : ''}" data-r="16" data-act="${act}"><span class="grow"><b>${t}</b><small>${s}</small></span><span class="check ${ok ? 'on' : ''}">${ic('check', 16, 2.6)}</span></button>`).join('')}`, true, 'start', (st.length - left) / st.length);
  }
  if (k === 'richieste') {
    const r = richieste();
    return blk('hw-richieste', 'users', HW.richieste.t, r.length ? `${plural(r.length, 'richiesta nuova', 'richieste nuove')}` : 'Nessuna richiesta nuova', r.length ? r.map((x) => `<div class="rq" data-r="16">
        <button type="button" class="rq-h tap" data-act="openCl" data-id="${x.id}">${avOf(x, 44)}<span class="grow"><b>${esc(x.n)}</b><small>${esc(x.pkg || x.goal)}${x.age && x.age !== '–' ? ` · ${x.age} anni` : ''}</small></span>${ic('chevR', 16, 2.2)}</button>
        ${x.ask ? `<q>${esc(x.ask)}</q>` : ''}
        <div class="two"><button type="button" class="btn tonal tap" data-r="16" data-act="refuseAsk" data-id="${x.id}">Rifiuta</button><button type="button" class="btn green tap" data-r="16" data-act="take" data-id="${x.id}">Accetta</button></div></div>`).join('')
      : `<p class="vempty">Chi ti trova nell'app, o scrive il tuo codice, ti manda una richiesta: la vedi qui.</p><button type="button" class="btn tonal block tap" data-r="16" data-act="code">${ic('copy', 18, 2)}Il tuo codice</button>`, true, 'richieste');
  }
  if (k === 'guardare') {
    const list = seguiti().filter((x) => x.why);
    return blk('hw-guardare', 'eye', HW.guardare.t, list.length ? plural(list.length, 'cliente', 'clienti') : 'Tutti in carreggiata', list.length ? `<div class="plist">${list.map((x) => `<button type="button" class="prow tap tap-soft" data-act="openCl" data-id="${x.id}" data-hc="${x.id}">${avOf(x, 44)}<span class="grow"><b>${esc(x.n)}</b><small>${esc(x.why)}</small></span>${ic('chevR', 16, 2.2)}</button>`).join('')}</div>`
      : '<p class="vempty">Quando un cliente segna pochi pasti, salta gli allenamenti o il suo percorso sta per finire, compare qui.</p>', false, 'guardare');
  }
  if (k === 'agenda') {
    const kk = ui.adk || calToday(); const list = vts(kk); const n7 = Array.from({ length: 7 }, (_, i) => vts(dk(i)).length).reduce((a, b) => a + b, 0);
    return blk('hw-agenda', 'calendar', HW.agenda.t, `${plural(n7, 'impegno', 'impegni')} nei prossimi 7 giorni`,
      `<div class="days">${Array.from({ length: 7 }, (_, i) => { const d = dk(i); return `<button type="button" class="tap ${kk === d ? 'on' : ''}" data-r="16" data-act="ad" data-k="${d}" aria-pressed="${kk === d}" aria-label="${dLongK(d)}">${WD[dOf(d).getDay()]}<b>${dOf(d).getDate()}</b>${vts(d).length ? '<i></i>' : ''}</button>`; }).join('')}</div>
      ${list.length ? `<div class="vlist">${list.map(visitRow).join('')}</div>` : `<p class="vempty">Niente in agenda ${kk === calToday() ? 'oggi' : 'quel giorno'}.</p>`}
      <button type="button" class="btn tonal block tap" data-r="16" data-act="newVisit" data-k="${kk}">${ic('plus', 18, 2.4)}Fissa una visita</button>`, false, 'agenda');
  }
  if (k === 'mese') {
    const m = calToday().slice(0, 7); const vm = S.visits.filter((v) => v.cl && v.d.startsWith(m)); const done = vm.filter((v) => v.done || vAt(v) < new Date()).length;
    const seg = seguiti(); const ad = seg.length ? avg(seg.map((x) => avg(x.adh))) : 0; const P = piano();
    const ring = (f, big, sm, lab, col, act = '') => { const C2 = 2 * Math.PI * 26; const tag = act ? 'button type="button"' : 'div';
      return `<${tag} class="mn-r ${act ? 'tap go' : ''}" ${act ? `data-act="${act}" aria-label="${lab}: cosa vuol dire"` : ''}><span class="mn-rg"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="t"/><circle cx="32" cy="32" r="26" class="p" style="stroke:${col};stroke-dasharray:${C2};stroke-dashoffset:${C2 * (1 - Math.max(0.02, Math.min(1, f)))}"/></svg><b class="num">${big}${sm ? `<em>${sm}</em>` : ''}</b></span><small>${lab}${act ? ` ${ic('chevR', 11, 2.6)}` : ''}</small></${act ? 'button' : 'div'}>`; };
    // il programma seguito dai clienti, giorno per giorno (la media degli ultimi 7 giorni)
    const days = Array.from({ length: 7 }, (_, i) => { const vs = seg.map((x) => x.adh[i]).filter((v) => v != null); return vs.length ? avg(vs) : 0; });
    const W = 300; const H = 70; const sx = (i) => 6 + (i * (W - 12)) / 6; const lo0 = Math.max(0, Math.floor((Math.min(...days) - 15) / 10) * 10); const sy = (v) => 6 + (H - 12) * (1 - (v - lo0) / Math.max(10, 100 - lo0));
    const pts = days.map((v, i) => `${sx(i)},${sy(v)}`).join(' ');
    const line = seg.length ? `<svg class="mn-ln" viewBox="0 0 ${W} ${H + 18}" aria-hidden="true"><line x1="0" x2="${W}" y1="${sy(75)}" y2="${sy(75)}" class="g"/><polygon class="a" points="${sx(0)},${H} ${pts} ${sx(6)},${H}"/><polyline class="l" points="${pts}"/>${days.map((v, i) => `<circle cx="${sx(i)}" cy="${sy(v)}" r="${i === 6 ? 4 : 2.5}"/>${i === 6 ? `<text x="${sx(i) - 8}" y="${sy(v) - 9}" class="vl">${v}%</text>` : ''}<text x="${sx(i)}" y="${H + 15}" class="xl">${WD[addD(new Date(), i - 6).getDay()].charAt(0)}</text>`).join('')}</svg>` : '';
    // visite: in studio o online; ore passate con i clienti
    const onl = vm.filter((v) => v.wh === 'Online').length; const hrs = Math.round(vm.reduce((n, v) => n + vLen(v), 0) / 6) / 10;
    const nuovi = S.clients.filter((x) => x.st === 'seguito' && x.since === CAL_MESI[new Date().getMonth()]).length;
    const tile = (lab, v, u = '') => `<div class="mn-t"><b class="num">${v}${u ? `<em>${u}</em>` : ''}</b><small>${lab}</small></div>`;
    return blk('hw-mese', 'pulse', HW.mese.t, `${plural(seg.length, 'cliente seguito', 'clienti seguiti')} · ${plural(done, 'visita fatta', 'visite fatte')}`,
      `<div class="mn-rs">${ring(P.max === Infinity ? Math.min(1, seg.length / 20) : seg.length / P.max, seg.length, P.max === Infinity ? '' : `/${P.max}`, 'Clienti', 'var(--sc-3)')}${ring(vm.length ? done / vm.length : 0, done, `/${vm.length}`, 'Visite fatte', 'var(--g)')}${ring(ad / 100, seg.length ? ad : '–', seg.length ? '%' : '', 'Programma seguito', 'var(--sc-2)', 'mnProg')}</div>
      ${line ? `<p class="f-h">Il programma seguito, ultimi 7 giorni</p>${line}` : ''}
      <div class="mn-ts">${tile('ore di visite', fmt(hrs), 'h')}${tile('nuovi clienti', nuovi)}${tile('visite online', onl, `/${vm.length}`)}</div>
      ${vm.length ? `<div class="mn-split" aria-label="${vm.length - onl} in studio, ${onl} online"><i style="flex:${vm.length - onl}"></i><i class="o" style="flex:${onl || 0.0001}"></i></div><p class="mn-sk"><span><i></i>In studio ${vm.length - onl}</span><span><i class="o"></i>Online ${onl}</span></p>` : ''}`, false, 'mese');
  }
  return null;
}
const vEnd = (v) => new Date(vAt(v).getTime() + (v.ty === 'Prima visita' ? S.pro.prima : v.ty === 'Impegno' ? 60 : S.pro.durata) * 60e3);
function nextVisit() { const now = new Date(); return S.visits.filter((v) => v.cl && !v.done && vAt(v) > now).sort((a, b) => vAt(a) - vAt(b))[0]; }
// a che punto è una visita: fatta, in corso, passata e da segnare, oppure ancora da fare
const vState = (v) => { const now = new Date(); return v.done ? 'done' : vEnd(v) < now ? 'past' : vAt(v) <= now ? 'now' : 'next'; };
// la giornata di oggi: visite e impegni in ordine d'ora, con gli orari liberi (almeno un'ora) dentro il tuo orario
const toM = (h) => { const [x, y] = hh(h).split(':').map(Number); return x * 60 + y; };
const fromM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const vLen = (v) => (v.ty === 'Prima visita' ? S.pro.prima : v.ty === 'Impegno' ? 60 : S.pro.durata);
const nowMin = () => new Date().getHours() * 60 + new Date().getMinutes();
function dayPlan() {
  const items = vts(calToday()).map((v) => ({ id: v.id, v, t0: toM(v.h), t1: toM(v.h) + vLen(v) }));
  if (S.pro.giorni.includes(new Date().getDay())) {
    let cur = Math.max(toM(S.pro.dal), Math.ceil(nowMin() / 30) * 30); const end = toM(S.pro.al); const free = [];
    [...items, { t0: end, t1: end }].sort((x, y) => x.t0 - y.t0).forEach((it) => { if (it.t0 - cur >= 60 && cur < end) free.push({ id: `f-${fromM(cur)}`, free: true, t0: cur, t1: Math.min(it.t0, end) }); cur = Math.max(cur, it.t1); });
    items.push(...free);
  }
  return items.sort((x, y) => x.t0 - y.t0);
}
function homeCard() {
  const plan = dayPlan(); const today = plan.filter((i) => !i.free).map((i) => i.v);
  const f = plan.find((i) => i.free && i.id === ui.vsel);
  if (f) { const len = f.t1 - f.t0;
    return `<article class="meal nv plain rise" style="--d:4" data-r="32"><div class="meal-in"><div class="meal-top"><span class="eyebrow ey-g">Libero · ${ht(fromM(f.t0))}–${ht(fromM(f.t1))}</span></div>
    <span class="meal-name">${len >= 120 ? `${Math.floor(len / 60)} ore libere` : len >= 90 ? "Un'ora e mezza libera" : "Un'ora libera"}</span><span class="nv-s">C'è posto per ${plural(Math.floor(len / S.pro.durata), 'controllo', 'controlli')} da ${S.pro.durata} minuti</span>
    <div class="meal-acts"><button type="button" class="btn green tap" data-r="20" data-act="newVisit" data-k="${calToday()}" data-h="${fromM(f.t0)}">${ic('plus', 18, 2.4)}Fissa una visita alle ${ht(fromM(f.t0))}</button></div></div></article>`; }
  let v = today.find((y) => y.id === ui.vsel) || null;
  if (!v) v = today.find((y) => !y.done && vEnd(y) > new Date()) || nextVisit() || today.at(-1) || null;
  if (!v) return `<article class="meal nv plain rise" style="--d:4" data-r="32"><div class="meal-in"><div class="meal-top"><span class="eyebrow">Prossima visita</span></div><span class="meal-name">Nessuna visita in programma</span><span class="nv-s">Fissane una: al cliente arriva un messaggio in chat.</span><div class="meal-acts"><button type="button" class="btn green tap" data-r="20" data-act="newVisit">${ic('plus', 18, 2.4)}Fissa una visita</button></div></div></article>`;
  ui.vsel = v.id; const x = v.cl && cl(v.cl);
  const stt = vState(v); const when = v.d === calToday() ? `${{ done: 'Fatta', past: 'Da segnare', now: 'In corso', next: 'Prossima' }[stt]} · ${ht(v.h)}` : `${cap(dRel(v.d))} · ${ht(v.h)}`;
  if (!x) return `<article class="meal nv plain rise" style="--d:4" data-r="32" data-vid="${v.id}"><div class="meal-in"><div class="meal-top"><span class="eyebrow">Impegno · ${when}</span></div><span class="meal-name">${esc(v.own)}</span><span class="nv-s">Solo tuo: i clienti non lo vedono</span>
    <div class="meal-acts"><button type="button" class="btn green tap" data-r="20" data-act="vDone" data-id="${v.id}">${v.done ? `${ic('check', 18, 2.4)}Fatto` : 'Fatto'}</button><button type="button" class="ib on-c tap" data-r="20" data-act="visOpen" data-id="${v.id}" aria-label="Altro">${ic('more', 22)}</button></div></div></article>`;
  return `<article class="meal nv rise" style="--d:4;--mc:${C(x.c)}" data-r="32" data-vid="${v.id}"><div class="meal-in">
    <div class="meal-top"><span class="eyebrow">${v.ty} · ${when}</span><span class="chip-time">${ic(v.wh === 'Online' ? 'video' : 'pin', 14, 2)}${v.wh || 'Studio'}</span></div>
    <span class="meal-name">${esc(x.n)}</span><span class="nv-s">${esc(x.goal)}${x.pkg ? ` · ${esc(x.pkg)}` : ''}</span>
    <div class="meal-acts">${stt === 'past' || stt === 'done' ? `<button type="button" class="btn ink tap ${v.done ? 'done' : ''}" data-r="20" data-act="vDone" data-id="${v.id}">${v.done ? `${ic('check', 20, 2.2)}Fatta` : 'Segna fatta'}</button><button type="button" class="ib on-c tap" data-r="20" data-act="openCl" data-id="${x.id}" aria-label="Apri la scheda di ${esc(x.n)}">${ic('user', 22)}</button>` : `<button type="button" class="btn ink tap" data-r="20" data-act="openCl" data-id="${x.id}">Apri la scheda</button><button type="button" class="ib on-c tap" data-r="20" data-act="chat" data-id="${x.id}" aria-label="Scrivi a ${esc(x.n)}">${ic('chat', 22)}</button>`}<button type="button" class="ib on-c tap" data-r="20" data-act="visOpen" data-id="${v.id}" aria-label="Altro sulla visita">${ic('more', 22)}</button></div></div></article>`;
}
function renderHome() {
  const h = new Date().getHours(); const hi = h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
  homeCard(); const plan = dayPlan(); const nowM = nowMin();
  const vis = plan.filter((i) => !i.free && i.v.cl); const left = vis.filter((i) => !i.v.done && i.t1 > nowM).length; const freeM = plan.filter((i) => i.free).reduce((n, i) => n + i.t1 - i.t0, 0);
  const nextI = plan.find((i) => !i.free && !i.v.done && i.t0 >= nowM);
  const node = (it, i) => { const nx = plan[i + 1]; const seg = nx ? `<span class="dm-seg ${it.t1 <= nowM ? 'done' : ''}" aria-hidden="true">${nowM >= it.t0 && nowM < nx.t0 ? `<span class="dm-now" style="--p:${((nowM - it.t0) / Math.max(1, nx.t0 - it.t0)).toFixed(3)}"></span>` : ''}</span>` : '';
    if (it.free) return `<button type="button" class="dm free tap ${ui.vsel === it.id ? 'on' : ''}" data-act="vSel" data-id="${it.id}" style="--mc:var(--g-soft)" aria-pressed="${ui.vsel === it.id}" aria-label="Libero dalle ${ht(fromM(it.t0))} alle ${ht(fromM(it.t1))}"><span class="dm-bg" data-r="24" aria-hidden="true"></span>${seg}<span class="dm-plate">${ic('plus', 22, 2)}</span><span class="dm-t">${ht(fromM(it.t0))}–${ht(fromM(it.t1))}</span><span class="dm-l">Libero</span></button>`;
    const v = it.v; const x = v.cl && cl(v.cl);
    return `<button type="button" class="dm vv tap ${ui.vsel === v.id ? 'on' : ''} ${v.done ? 'eaten' : ''} ${nextI === it ? 'next' : ''}" data-act="vSel" data-id="${v.id}" style="--mc:${x ? C(x.c) : 'var(--m-colazione)'}" aria-pressed="${ui.vsel === v.id}" aria-label="${esc(x ? x.n : v.own)} alle ${ht(v.h)}${v.done ? ', fatta' : ''}"><span class="dm-bg" data-r="24" aria-hidden="true"></span>${seg}<span class="dm-plate cl-ic">${x ? (x.photo ? `<img src="${x.photo}" alt="">` : esc(x.n.charAt(0))) : ic('pencil', 22, 2)}<span class="dm-st" aria-hidden="true">${v.done ? ic('check', 13, 2.8) : ''}</span></span><span class="dm-t">${ht(v.h)}</span><span class="dm-l">${esc(x ? first(x) : 'Impegno')}</span></button>`; };
  const fr = freeM >= 60 ? `${String(Math.round(freeM / 6) / 10).replace('.', ',')} ${freeM >= 90 ? 'ore libere' : 'ora libera'}` : '';
  const sum = vis.length ? `${plural(vis.length, 'visita', 'visite')}${left ? ` · ancora ${left}` : ' · tutte fatte'}${fr ? ` · ${fr}` : ''}` : fr ? `Nessuna visita · ${fr}` : 'Oggi non ricevi';
  const vrow = `<section class="day dday rise" style="--d:3" aria-label="La tua giornata"><div class="day-h"><b>La tua giornata</b></div>${plan.length ? `<div class="day-row" id="vrow">${plan.map(node).join('')}</div>` : ''}</section>`;
  const hw = hwList().filter((w) => w.on).map((w) => hwBody(w.k)).filter(Boolean).join('');
  $('#v-home').innerHTML = `<section class="page p1" id="p-oggi" aria-label="Oggi">${BRAND}
      <section class="hello"><span class="eyebrow rise" style="--d:1">${dLongK(calToday())}</span><h1 class="display rise" style="--d:2">${hi}, ${esc(S.pro.nome)}</h1></section>
      <div class="breath" aria-hidden="true"></div>
      ${vrow}${homeCard()}
      <button type="button" class="to-p2 rise" style="--d:5" data-act="toP2" aria-label="I widget"><span class="chev-b">${ic('chevD', 22)}</span></button></section>
    <section class="page p2" id="p-w" aria-label="I widget">${BRAND}<div class="wbox" id="hw">${hw}</div>
      ${ui.wEdit === 'home' ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="wDone">Fine</button>` : `<button type="button" class="btn ghost edit-w tap" data-act="wEdit" data-v="home"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`}</section>`;
  sqScan($('#v-home')); rings($('#v-home'));
  // i widget chiusi di default tranne quelli che hai scelto di tenere aperti
  hwList().forEach((w) => { const el = $(`#hw-${w.k}`); if (el && ui.open[`hw-${w.k}`] == null && !w.open && w.k !== 'start') { el.classList.add('closed'); $('.block-h', el).setAttribute('aria-expanded', 'false'); } });
  wDrag($('#hw'), (order) => { S.hw = order.map((k) => S.hw.find((w) => w.k === k)).concat(S.hw.filter((w) => !order.includes(w.k))); saveS(); });
  if (ui.wEdit === 'home') wEditOn($('#hw'), true);
  const row = $('#vrow'); const on = $('#vrow .dm.on'); if (on) requestAnimationFrame(() => row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 }));
}
function selVisit(id) {
  ui.vsel = id; $$('#vrow .dm').forEach((b) => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const old = $('#v-home .nv'); const tmp = document.createElement('div'); tmp.innerHTML = homeCard(); const card = tmp.firstElementChild; card.classList.remove('rise');
  old.replaceWith(card); sqScan(card.parentElement);
  if (!reduce) card.animate([{ opacity: 0.4, transform: 'translateY(10px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: SPRING_SOFT });
}

// =============================================================================
// L'AGENDA INTERA — come il calendario dell'app: la settimana o il mese, sotto le visite del giorno.
// Tenendo premuta una visita o un giorno compare il menu con le stesse azioni.
// =============================================================================
const agDots = (k) => (vts(k).length ? '<i class="cd vi2"></i>' : '');
function agWeek() {
  const d = dOf(AG.sel); const mon = addD(d, -wdOf(d)); const t = calToday(); const sun = addD(mon, 6);
  const days = Array.from({ length: 7 }, (_, i) => ymd(addD(mon, i)));
  const lab = mon.getMonth() === sun.getMonth() ? `${mon.getDate()}–${sun.getDate()} ${CAL_MESI[sun.getMonth()]}` : `${mon.getDate()} ${CAL_MESI[mon.getMonth()].slice(0, 3)} – ${sun.getDate()} ${CAL_MESI[sun.getMonth()].slice(0, 3)}`;
  return `<div class="cal-nav"><button type="button" class="cal-arr tap" data-act="agStep" data-n="-7" aria-label="Settimana prima">${ic('chevR', 20, 2.2)}</button><b>${lab}</b><button type="button" class="cal-arr tap" data-act="agStep" data-n="7" aria-label="Settimana dopo">${ic('chevR', 20, 2.2)}</button></div>
    <div class="cal-week">${days.map((k, i) => `<button type="button" class="cal-d tap ${k === AG.sel ? 'sel' : ''} ${k === t ? 'today' : ''}" data-act="agDay" data-k="${k}" aria-pressed="${k === AG.sel}" aria-label="${dLongK(k)}"><small>${WD_S[i]}</small><b class="num">${dOf(k).getDate()}</b><span class="cdots">${agDots(k)}</span></button>`).join('')}</div>`;
}
function agMonth() {
  const [y, m] = AG.month.split('-').map(Number); const f = new Date(y, m - 1, 1, 12); const n = new Date(y, m, 0).getDate(); const pad = wdOf(f); const t = calToday();
  const cells = [...Array(pad).fill(''), ...Array.from({ length: n }, (_, i) => ymd(new Date(y, m - 1, i + 1, 12)))];
  return `<div class="cal-nav"><button type="button" class="cal-arr tap" data-act="agMonth" data-n="-1" aria-label="Mese prima">${ic('chevR', 20, 2.2)}</button><b>${cap(CAL_MESI[m - 1])} ${y}</b><button type="button" class="cal-arr tap" data-act="agMonth" data-n="1" aria-label="Mese dopo">${ic('chevR', 20, 2.2)}</button></div>
    <div class="cal-month"><div class="cal-wh">${WD_S.map((w) => `<span>${w.charAt(0)}</span>`).join('')}</div><div class="cal-grid">${cells.map((k) => (k ? `<button type="button" class="cal-c tap ${k === AG.sel ? 'sel' : ''} ${k === t ? 'today' : ''} ${k < t ? 'past' : ''}" data-act="agDay" data-k="${k}" aria-pressed="${k === AG.sel}" aria-label="${dLongK(k)}"><b class="num">${dOf(k).getDate()}</b><span class="cdots">${agDots(k)}</span></button>` : '<span></span>')).join('')}</div></div>`;
}
function agDay() {
  const k = AG.sel; const list = vts(k);
  return `<h3 class="title ag-day-t">${cap(dayName(k))}</h3>${list.length ? `<div class="vlist">${list.map(visitRow).join('')}</div>` : '<p class="vempty">Niente in agenda questo giorno.</p>'}
    <button type="button" class="btn tonal block tap" data-r="16" data-act="newVisit" data-k="${k}">${ic('plus', 18, 2.4)}Fissa una visita</button>`;
}
function agPage() {
  return `<div class="mr"><header class="lst-h"><h1 class="display">Agenda</h1></header>
    <div class="seg-w full">${segHTML('agv', ['Settimana', 'Mese'], AG.view === 'mese' ? 'Mese' : 'Settimana')}</div>
    <section class="mr-sec cal-top" data-r="32" id="ag-top">${AG.view === 'mese' ? agMonth() : agWeek()}</section>
    <section class="mr-sec" data-r="32" id="ag-day">${agDay()}</section></div>`;
}
const AGACTS = [{ ic: 'plus', label: 'Nuova visita', act: 'newVisit' }, { ic: 'today', label: 'Vai a oggi', act: 'agToday' }];
function openAgenda(k) { ntfSeen('vis:'); AG.sel = k || calToday(); AG.month = AG.sel.slice(0, 7); showPage(agPage(), AGACTS, 'ag'); segsIn($('#mreel')); }
function agRe() { if (ui.page !== 'ag') return; const el = $('#mreel'); const y = el.scrollTop; keepSegs(el, () => { el.innerHTML = agPage(); }); sqScan(el); segsIn(el); el.scrollTop = y; }
function agSel(k) {
  AG.sel = k; AG.month = k.slice(0, 7);
  $$('#ag-top [data-act="agDay"]').forEach((b) => { const on = b.dataset.k === k; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); });
  const d = $('#ag-day'); d.innerHTML = agDay(); sqScan(d);
  if (!reduce) d.animate([{ opacity: 0.4, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING_SOFT });
}
// le azioni su una visita (la finestra e il menu a pressione lunga)
const visRows = (id) => { const v = S.visits.find((y) => y.id === id); return [{ i: 'check', t: v?.done ? 'Non ancora fatta' : 'Segna come fatta', act: 'vDone', data: { id } }, { i: 'swap', t: 'Sposta la visita', s: 'Un altro giorno o un altro orario', act: 'vMove', data: { id } }, { i: 'clock', t: "Cambia l'orario", s: 'Lo stesso giorno', act: 'vTime', data: { id } }, { i: 'trash', t: 'Elimina la visita', act: 'visDel', data: { id }, danger: true }]; };
holdMenu('.vis', (el) => visRows(el.dataset.id));
holdMenu('#hw > .block > .block-h, #pw > .block > .block-h', (h) => { if (ui.wEdit) return null; const b = h.closest('[data-w]'); if (!b) return null; const home = Boolean(h.closest('#hw')); const list = home ? hwList() : pwList(); const w = list.find((y) => y.k === b.dataset.w); if (!w) return null;
  return [w.open ? { i: 'chevD', t: 'Chiudi di default', s: 'Si apre quando lo tocchi', act: 'hwPin', data: { w: w.k, h: home ? '1' : '' } } : { i: 'checks', t: 'Tieni sempre aperto', s: 'Anche le prossime volte', act: 'hwPin', data: { w: w.k, h: home ? '1' : '' } },
    { i: 'x', t: 'Togli il widget', s: 'Lo rimetti da «Modifica widget»', act: 'hwOff', data: { w: w.k, h: home ? '1' : '' }, danger: true }]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hwPin"], #peek [data-act="hwOff"]'); if (!el) return; const home = el.dataset.h === '1'; const list = home ? hwList() : pwList(); const w = list.find((y) => y.k === el.dataset.w); if (!w) return;
  const name = (home ? HW : PWD)[w.k].t; const blkEl = $(`#${home ? 'hw' : 'pw'}-${w.k}`);
  if (el.dataset.act === 'hwOff') { w.on = false; saveS(); RENDER[ui.part](); toast(`${name}: tolto`); return; }
  w.open = !w.open; saveS(); if (blkEl && w.open === blkEl.classList.contains('closed')) { toggleBlock($('.block-h', blkEl)); ui.open[blkEl.id] = w.open; }
  toast(w.open ? `${name}: sempre aperto` : `${name}: chiuso di default`);
});
holdMenu('#vrow .dm.vv[data-id]', (el) => visRows(el.dataset.id));
holdMenu('[data-hc]', (el) => { const x = cl(el.dataset.hc); if (!x) return null; return [{ i: 'chat', t: 'Scrivi', act: 'chat', data: { id: x.id } }, { i: 'calendar', t: 'Fissa una visita', act: 'visit', data: { id: x.id } }, { i: 'user', t: 'Il suo profilo', act: 'clPub', data: { id: x.id } }, ...(x.st === 'seguito' ? [{ i: 'archive', t: 'Archivia', s: 'Il percorso finisce', act: 'archC', data: { id: x.id }, danger: true }] : [])]; });
holdMenu('.cal-d[data-k], .cal-c[data-k]', (el) => [{ i: 'plus', t: 'Nuova visita', s: cap(dLongK(el.dataset.k)), act: 'newVisit', data: { k: el.dataset.k } }, { i: 'calendar', t: 'Guarda questo giorno', act: 'agDay', data: { k: el.dataset.k } }]);

// NUOVA VISITA: che cosa (prima visita, controllo, misure, impegno), poi CHI si scrive: nome o cognome, e sotto
// compaiono i clienti che corrispondono (nome e cognome interi, il Livtag e la fase, perché di Luca ce ne sono tanti).
// Con «Prima visita» si può scrivere anche una persona nuova: diventa un cliente in attesa della prima visita.
function sheetVisit(clId = null, k = null) {
  const x = clId && cl(clId);
  ui.nv = { cl: x ? x.id : null, nw: '', q: '', ty: x ? (x.st === 'attesa' ? 'Prima visita' : 'Controllo') : 'Prima visita', wh: S.pro.dove[0] || 'Studio', d: k || (ui.page === 'ag' ? AG.sel : ui.adk) || calToday(), h: '10:00', own: '' };
  drawVisit();
}
const ST_LAB = { seguito: 'Seguito', attesa: 'Aspetta la prima visita', richiesta: 'Richiesta', archiviato: 'Archiviato' };
function nvHits(q) {
  const v = q.trim().toLowerCase().replace(/^@/, ''); if (!v) return [];
  const ok = ui.nv.ty === 'Prima visita' ? ['attesa', 'richiesta', 'seguito', 'archiviato'] : ['seguito', 'attesa'];
  return S.clients.filter((x) => ok.includes(x.st) && (x.n.toLowerCase().split(/\s+/).some((w) => w.startsWith(v)) || x.n.toLowerCase().startsWith(v) || (x.tag || '').startsWith(v)))
    .sort((a, b) => ok.indexOf(a.st) - ok.indexOf(b.st) || a.n.localeCompare(b.n)).slice(0, 5);
}
function nvResHTML() {
  const q = ui.nv.q.trim(); if (!q) return '';
  const hits = nvHits(q); const exact = hits.some((x) => x.n.toLowerCase() === q.toLowerCase());
  const rows = hits.map((x) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="nvPick" data-id="${x.id}">${avOf(x, 36)}<span class="grow"><b>${esc(x.n)}</b><small>${x.tag ? `@${esc(x.tag)} · ` : ''}${ST_LAB[x.st]}</small></span></button>`).join('');
  const nuovo = ui.nv.ty === 'Prima visita' && q.length >= 3 && !exact ? `<button type="button" class="opt tap tap-soft" data-r="20" data-act="nvNew"><span class="ico">${ic('plus', 20, 2.2)}</span><span class="grow"><b>Nuovo cliente: ${esc(q)}</b><small>Non è ancora tra i tuoi clienti</small></span></button>` : '';
  return rows + nuovo || `<p class="ptxt">${ui.nv.ty === 'Prima visita' ? 'Scrivi nome e cognome: almeno 3 lettere.' : `Nessun cliente seguito con «${esc(q)}».`}</p>`;
}
function drawVisit() {
  const n = ui.nv; const own = n.ty === 'Impegno'; const x = n.cl && cl(n.cl);
  const chips = (act, list, cur) => `<div class="chips">${list.map((v) => `<button type="button" class="chip tap ${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${cur === v}">${v}</button>`).join('')}</div>`;
  const who = x ? `<div class="opt on" data-r="20">${avOf(x, 36)}<span class="grow"><b>${esc(x.n)}</b><small>${x.tag ? `@${esc(x.tag)} · ` : ''}${ST_LAB[x.st]}</small></span><button type="button" class="rm-x tap" data-act="nvClX" aria-label="Cambia persona">${ic('x', 14, 2.4)}</button></div>`
    : n.nw ? `<div class="opt on" data-r="20"><span class="ico">${ic('user', 20, 2)}</span><span class="grow"><b>${esc(n.nw)}</b><small>Nuovo cliente · gli mandi il tuo codice</small></span><button type="button" class="rm-x tap" data-act="nvClX" aria-label="Cambia persona">${ic('x', 14, 2.4)}</button></div>`
    : `<label class="fp-q" data-r="16">${ic('search', 18, 2)}<input id="nv-q" type="search" value="${esc(n.q)}" placeholder="${n.ty === 'Prima visita' ? 'Nome e cognome' : 'Cerca tra i tuoi clienti'}" autocomplete="off" autocapitalize="words" aria-label="Con chi"></label><div class="opts" id="nv-res">${nvResHTML()}</div>`;
  openSheet({ title: 'Nuova visita', sub: own ? 'Un impegno solo tuo: i clienti non lo vedono' : 'Se il cliente ha l\'app, gli arriva un messaggio in chat',
    body: `${pbox('Che cosa', chips('nvTy', ['Prima visita', 'Controllo', 'Misure', 'Impegno'], n.ty))}
      ${own ? pbox('Titolo', `<input class="input" id="nv-t" value="${esc(n.own)}" maxlength="60" placeholder="Es. Aggiornare le diete" autocomplete="off" aria-label="Titolo">`) : pbox('Con chi', who)}
      ${pbox('Quando', `<div class="fields"><label class="fld" data-r="16"><span>Giorno</span><input type="date" id="nv-d" value="${n.d}"></label><label class="fld" data-r="16"><span>Ora</span><input type="time" id="nv-h" value="${n.h}" step="900"></label></div>`)}
      ${own ? '' : pbox('Dove', chips('nvWh', ['Studio', 'Online'], n.wh))}
      <button type="button" class="btn green block tap" data-r="20" data-act="nvSave">Fissa</button>` });
}
document.addEventListener('input', (e) => { if (e.target.id !== 'nv-q' || !ui.nv) return; ui.nv.q = e.target.value; const r = $('#nv-res'); if (r) { r.innerHTML = nvResHTML(); sqScan(r); } });
function keepNv() { const n = ui.nv; if (!n) return; n.d = $('#nv-d')?.value || n.d; n.h = $('#nv-h')?.value || n.h; if ($('#nv-t')) n.own = $('#nv-t').value; }
function sheetMove(id, focus) {
  const v = S.visits.find((y) => y.id === id); if (!v) return; const x = v.cl && cl(v.cl); ui.mv = { id };
  openSheet({ title: focus === 'time' ? "Cambia l'orario" : 'Sposta la visita', sub: `${esc(x ? x.n : v.own)} · ora ${dRel(v.d)} alle ${ht(v.h)}`,
    body: `${focus === 'time' ? '' : pbox('Giorno', `<div class="chips">${[0, 1, 2, 3, 7].map((n) => { const d = dk(n); return `<button type="button" class="chip tap ${v.d === d ? 'on' : ''}" data-act="mvD" data-v="${d}" aria-pressed="${v.d === d}">${n === 0 ? 'Oggi' : n === 1 ? 'Domani' : n === 7 ? 'Fra una settimana' : WD_L[wdOf(dOf(d))]}</button>`; }).join('')}</div>
        <label class="fld" data-r="16"><span>Un altro giorno</span><input type="date" id="mv-d" value="${v.d}"></label>`)}
      ${pbox('Ora', `<label class="fld" data-r="16"><span>Alle</span><input type="time" id="mv-h" value="${hh(v.h)}" step="900"></label>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="mvSave">${focus === 'time' ? "Cambia l'orario" : 'Sposta'}</button>` });
}
// il primo orario libero dentro il tuo orario (da domani, per la prima visita): niente sopra un'altra visita
function firstFree() {
  for (let i = 1; i <= 21; i += 1) { const k = dk(i); if (!S.pro.giorni.includes(dOf(k).getDay())) continue;
    const busy = vts(k).map((v) => [toM(v.h), toM(v.h) + vLen(v)]);
    for (let m = toM(S.pro.dal); m + S.pro.prima <= toM(S.pro.al); m += 30) if (!busy.some(([a, b]) => m < b && m + S.pro.prima > a)) return { d: k, h: fromM(m) }; }
  return { d: dk(1), h: '10:00' };
}
function afterVisit(msg) { closeSheet(); redrawAll(); toast(msg); }

// =============================================================================
// CLIENTI — per fase (seguiti, richieste, in attesa, archiviati), la ricerca
// =============================================================================
const PH = [['seguito', 'Seguiti'], ['richiesta', 'Richieste'], ['attesa', 'In attesa'], ['archiviato', 'Archiviati']];
function clRow(x) {
  const a = avg(x.adh); const sub = x.st === 'seguito' ? `${x.goal} · ${x.wk[0]} di ${x.wk[1]} allenamenti` : x.st === 'richiesta' ? `Richiesta · ${x.pkg || x.goal}` : x.st === 'attesa' ? (x.quest ? `Questionario: ${questSub(x)}` : 'Aspetta la prima visita') : `Seguito fino a ${x.since || '—'}`;
  return `<button type="button" class="prow tap tap-soft" data-act="openCl" data-id="${x.id}" data-hc="${x.id}">${avOf(x, 44)}<span class="grow"><b>${esc(x.n)}</b><small>${esc(sub)}</small>${x.st === 'seguito' ? `<span class="bar" aria-label="Dieta seguita al ${a}%"><i class="${a < 60 ? 'lo' : ''}" style="width:${a}%"></i></span>` : ''}</span>${x.st === 'seguito' ? (x.unread ? '<i class="udot" aria-label="Messaggi nuovi"></i>' : '<i class="udot ph"></i>') : ''}${ic('chevR', 16, 2.2)}</button>`;
}
function renderClienti() {
  const q = ui.q.trim().toLowerCase().replace(/^@/, ''); const list = S.clients.filter((x) => x.st === ui.cf && (!q || `${x.n} ${x.tag}`.toLowerCase().includes(q)));
  const P = piano(); const ns = seguiti().length;
  $('#v-clienti').innerHTML = `${BRAND}<header class="hd"><h1 class="display">Clienti</h1><p class="sub">${ns} seguiti${P.max === Infinity ? '' : ` su ${P.max} del piano ${P.t}`} · ${plural(richieste().length, 'richiesta', 'richieste')}</p></header>
    <label class="fp-q" data-r="16">${ic('search', 18, 2)}<input id="cl-q" type="search" placeholder="Cerca per nome o @livtag" value="${esc(ui.q)}" autocomplete="off" aria-label="Cerca un cliente"></label>
    <div class="chips scroll">${PH.map(([k, l]) => `<button type="button" class="chip tap ${ui.cf === k ? 'on' : ''}" data-act="cf" data-v="${k}" aria-pressed="${ui.cf === k}">${l}<span class="n">${S.clients.filter((x) => x.st === k).length}</span></button>`).join('')}</div>
    ${list.length ? `<section class="mr-sec" data-r="32"><div class="plist">${list.map(clRow).join('')}</div></section>`
      : `<div class="pempty" data-r="32">${q ? `<b>Nessun risultato</b><p>Nessun cliente con «${esc(ui.q)}».</p>` : ui.cf === 'richiesta' ? '<b>Nessuna richiesta nuova</b><p>Chi ti trova nell\'app ti manda una richiesta: la vedi qui.</p>' : ui.cf === 'seguito' ? `<b>Ancora nessun cliente</b><p>Manda il tuo codice: chi lo scrive nella sua app è collegato a te.</p><button type="button" class="btn green tap" data-r="20" data-act="code">${ic('copy', 18, 2)}Il tuo codice</button>` : '<b>Nessuno qui</b><p>Per ora è vuoto.</p>'}</div>`}`;
}

// =============================================================================
// MESSAGGI — le chat coi clienti (non letti in cima). Toccando la testata della chat si apre il
// profilo pubblico del cliente (e da lì la sua scheda).
// =============================================================================
// in alto il box con l'archivio e il +; scorri una chat per eliminarla, tienila premuta per archiviarla
function renderMessaggi() {
  const arch = S.arch || []; const all = S.clients.filter((x) => x.st !== 'archiviato' && (S.msgs[x.id]?.length || x.unread));
  const list = all.filter((x) => arch.includes(x.id) === Boolean(ui.cha)).sort((a, b) => (Boolean(b.fav) - Boolean(a.fav)) || (b.unread || 0) - (a.unread || 0)); const nArch = all.filter((x) => arch.includes(x.id)).length;
  const n = unreadN();
  $('#v-messaggi').innerHTML = `${BRAND}<header class="hd"><h1 class="display">${ui.cha ? 'Archiviate' : 'Messaggi'}</h1><p class="sub">${ui.cha ? plural(list.length, 'chat archiviata', 'chat archiviate') : n ? `${n} da leggere` : 'Sei in pari con tutti'}</p></header>
    ${list.length ? `<section class="mr-sec" data-r="32"><div class="plist">${list.map((x) => { const m = (S.msgs[x.id] || []).at(-1);
      return chswHTML(x.id, `<button type="button" class="prow chrow tap tap-soft" data-act="chat" data-id="${x.id}">${avOf(x, 44)}<span class="grow"><b>${esc(x.n)}</b><small>${m ? `${m.me ? 'Tu: ' : ''}${esc(m.t)}` : ''}</small></span><span class="ch-r"><small>${m?.at || ''}</small>${x.fav ? `<span class="fav-s">${ic('star', 13, 2.4)}</span>` : ''}${x.unread ? '<i class="udot"></i>' : ''}</span></button>`, { fav: x.fav, arch: arch.includes(x.id) }); }).join('')}</div></section>
      ${!ui.cha && nArch ? `<button type="button" class="btn ghost edit-w tap" data-act="chArch"><span class="ic">${ic('archive', 18, 1.9)}</span>Archiviate · ${nArch}</button>` : ''}`
      : `<div class="pempty" data-r="32"><b>${ui.cha ? 'Nessuna chat archiviata' : 'Ancora nessuna chat'}</b><p>${ui.cha ? 'Tieni premuta una chat per archiviarla: la ritrovi qui.' : 'Tocca + in alto per scrivere a un cliente.'}</p></div>`}`;
}
function chDelS(id) { const x = cl(id); if (!x) return; sw3Done(id, true, () => { delete S.msgs[id]; x.unread = 0; S.arch = (S.arch || []).filter((k) => k !== id); saveS(); renderMessaggi(); syncDot(); toast('Chat eliminata'); }); }
holdMenu('#v-messaggi .chrow', (el) => { const x = cl(el.dataset.id); if (!x) return null; const ar = (S.arch || []).includes(x.id);
  return [{ i: 'archive', t: ar ? 'Riporta tra le chat' : 'Archivia', act: 'chArchOne', data: { id: x.id } }, { i: 'check', t: x.unread ? 'Segna come letta' : 'Segna come da leggere', act: 'chRead', data: { id: x.id } }, { i: 'user', t: 'Apri la scheda', act: 'openCl', data: { id: x.id } }, { i: 'trash', t: 'Elimina la chat', act: 'chDel', data: { k: x.id }, danger: true }]; });
function openChat(id) {
  const x = cl(id); if (!x) return; ui.chat = id; x.unread = 0; saveS();
  const v = $('#chatv'); const ms = S.msgs[id] || [];
  v.innerHTML = `<header class="cv-h" data-r="24" data-act="clPub" data-id="${x.id}" role="button" tabindex="0" aria-label="Il profilo di ${esc(x.n)}">${avOf(x, 44)}<span class="grow"><b>${esc(x.n)}</b><small>@${esc(x.tag)} · ${esc(x.goal)}</small></span><span class="cv-go">${ic('chevR', 18, 2.2)}</span></header>
    <div class="cv-m" id="cv-m">${ms.map((m) => `<div class="bub ${m.me ? 'me' : ''} ${m.att ? 'has-att' : ''}">${bubAtt(m)}<span class="bt">${esc(m.t)}</span><small class="bat num">${m.at}</small></div>`).join('') || `<p class="sub cv-empty">Scrivi il primo messaggio a ${esc(first(x))}.</p>`}</div>
    <form class="cv-in" id="cv-form"><input class="input" id="cv-t" placeholder="Scrivi un messaggio" autocomplete="off" aria-label="Messaggio"><button type="submit" class="ib tap" data-r="16" aria-label="Invia">${ic('send', 20, 2)}</button></form>`;
  if (!v.classList.contains('on')) navPush(closeChatV);
  sqScan(v); v.classList.add('on'); document.documentElement.classList.add('chat-on'); $('#b-back').classList.add('on');
  setTopActions([{ ic: 'calendar', label: 'Fissa una visita', act: 'visitX' }, { ic: 'user', label: 'La sua scheda', act: 'chatCl' }], false);
  const m = $('#cv-m'); m.scrollTop = m.scrollHeight; syncDot();
}
function closeChatV() { const v = $('#chatv'); if (!v.classList.contains('on')) return; v.classList.remove('on'); document.documentElement.classList.remove('chat-on'); if (!ui.page) $('#b-back').classList.remove('on'); ui.chat = null; if (ui.page) topForPage(); else topFor(); redrawAll(); }
// la nuova chat: la ricerca tra i clienti e, senza niente scritto, al massimo 5 suggerimenti (chi ha scritto da poco, poi i seguiti)
function sheetNewChat() {
  const opt = (x) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="chatS" data-id="${x.id}">${avOf(x, 40)}<span class="grow"><b>${esc(x.n)}</b><small>${x.tag ? `@${esc(x.tag)} · ` : ''}${esc(ST_LAB[x.st] || '')}</small></span>${ic('chat', 18, 2)}</button>`;
  const pool = S.clients.filter((x) => x.st === 'seguito' || x.st === 'attesa');
  sheetChatNew((q0) => {
    const q = String(q0 || '').trim().toLowerCase().replace(/^@/, '');
    if (!q) { const sug = [...pool].sort((a, b) => (b.unread || 0) - (a.unread || 0) || (S.msgs[b.id]?.length || 0) - (S.msgs[a.id]?.length || 0)).slice(0, 5);
      return sug.length ? `<p class="pbox-t">Suggeriti</p>${sug.map(opt).join('')}` : '<p class="ptxt">Ancora nessun cliente a cui scrivere.</p>'; }
    const hits = pool.filter((x) => x.n.toLowerCase().split(/\s+/).some((w) => w.startsWith(q)) || (x.tag || '').startsWith(q)).slice(0, 6);
    return hits.length ? hits.map(opt).join('') : `<p class="ptxt">Nessun cliente con «${esc(q0.trim())}».</p>`;
  });
}

// =============================================================================
// PROFILO — come il Profilo dell'app: tu (foto, nome, galleria, presentazione, titolo) e i widget:
// Il tuo studio (dove, quando, durate), Pacchetti e prezzi, Abbonamento. In alto l'occhio (il profilo
// pubblico, uguale a quello che vedono i clienti) e le impostazioni.
// =============================================================================
const PWD = { studio: { t: 'Il tuo studio', i: 'pin' }, pacchetti: { t: 'Pacchetti e prezzi', i: 'receipt' }, abbonamento: { t: 'Abbonamento', i: 'card' } };
function pwList() {
  let w = S.pw; if (!Array.isArray(w)) w = [{ k: 'studio', on: true }, { k: 'pacchetti', on: true }, { k: 'abbonamento', on: true }];
  Object.keys(PWD).forEach((k) => { if (!w.some((x) => x.k === k)) w.push({ k, on: true }); }); S.pw = w.filter((x) => PWD[x.k]); return S.pw;
}
const ORARI = (p) => proWhen(p);
const DOVE = (p) => proWhere(p);
const subDays = (k) => Math.max(0, Math.round((dOf(k) - dOf(calToday())) / 864e5));
function planBox() {
  const P = piano(); const a = S.acc; const n = seguiti().length; const f = P.max === Infinity ? 0.12 : P.max ? Math.min(1, n / P.max) : 0;
  const price = P.m ? `${fmtEur(a.ciclo === 'anno' ? P.y : P.m)} / ${a.ciclo === 'anno' ? 'anno' : 'mese'}` : 'Gratis';
  const when = a.prova ? `Prova gratuita: ancora ${plural(subDays(a.prova), 'giorno', 'giorni')}, poi ${fmtEur(a.ciclo === 'anno' ? P.y : P.m)}` : a.stop ? `Finisce il ${dMon(a.rinnovo)}: poi torni a Esplora` : P.m ? `Si rinnova il ${dMon(a.rinnovo)}` : 'Gratis, senza carta: per avere clienti scegli Pro o Studio';
  return `<div class="plan" data-r="16"><div class="plan-h"><b>${P.t}</b><span>${price}</span></div><small>${when}</small>
    <div class="meter"><i class="${P.max !== Infinity && n >= P.max ? 'full' : ''}" style="transform:scaleX(${f})"></i></div><div class="ml"><span>${plural(n, 'cliente seguito', 'clienti seguiti')}</span><span>${P.max === Infinity ? 'senza limiti' : P.max ? `massimo ${P.max}` : 'nessun cliente con Esplora'}</span></div></div>`;
}
function pwBody(k) {
  const p = S.pro;
  if (k === 'studio') {
    const st = p.dove.includes('Studio'); const on = p.dove.includes('Online'); const a = toM(p.dal); const b = toM(p.al);
    const head = (t) => `<span class="ws-h"><span class="eyebrow">${t}</span>${ic('pencil', 16, 2)}</span>`;
    return blk('pw-studio', 'pin', PWD.studio.t, `${esc(DOVE(p))} · ${esc(ORARI(p))}`, `
      <button type="button" class="ws tap tap-soft" data-r="16" data-act="eDove">${head('Dove ricevi')}<span class="ws-mode"><span class="${st ? 'on' : ''}">${ic('pin', 18, 2)}<b>In studio</b><small>${st ? esc(p.citta || 'Città da scrivere') : 'Non attivo'}</small></span><span class="${on ? 'on' : ''}">${ic('video', 18, 2)}<b>Online</b><small>${on ? 'In videochiamata' : 'Non attivo'}</small></span></span></button>
      <button type="button" class="ws tap tap-soft" data-r="16" data-act="eOrari">${head('Quando ricevi')}<span class="ws-days">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<i class="${p.giorni.includes(d) ? 'on' : ''}">${WD[d].charAt(0)}</i>`).join('')}</span>
        <span class="ws-hours" aria-hidden="true"><i style="left:${((a - 360) / 960) * 100}%;right:${100 - ((b - 360) / 960) * 100}%"></i></span><span class="ws-scale"><span>6</span><b>${ht(p.dal)}–${ht(p.al)}</b><span>22</span></span></button>
      <button type="button" class="ws tap tap-soft" data-r="16" data-act="eDurata">${head('Le visite')}<span class="ws-dur"><span><b class="num">${p.prima}<em>min</em></b><small>Prima visita</small></span><span><b class="num">${p.durata}<em>min</em></b><small>Controllo e misure</small></span></span></button>`, false, 'studio');
  }
  if (k === 'pacchetti') return blk('pw-pacchetti', 'receipt', PWD.pacchetti.t, p.pk.length ? `${plural(p.pk.length, 'pacchetto', 'pacchetti')} · da ${fmtEur(Math.min(...p.pk.map((x) => x.p)))}` : 'Ancora nessun pacchetto',
    `${p.pk.length ? `<div class="pkl">${p.pk.map((x, i) => `<button type="button" class="pk tap tap-soft" data-r="16" data-act="pkEdit" data-i="${i}"><span class="grow"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="pk-p num">${fmtEur(x.p)}</span></button>`).join('')}</div>` : '<p class="vempty">I clienti li vedono nel tuo profilo e scelgono da lì cosa chiederti.</p>'}
      <button type="button" class="btn tonal block tap" data-r="16" data-act="pkNew">${ic('plus', 18, 2.4)}Aggiungi un pacchetto</button>`, false, 'pacchetti');
  if (k === 'abbonamento') { const P = piano(); return blk('pw-abbonamento', 'card', PWD.abbonamento.t, `${P.t}${S.acc.prova ? ' · in prova' : P.m ? ` · ${fmtEur(S.acc.ciclo === 'anno' ? P.y : P.m)} al${S.acc.ciclo === 'anno' ? "l'anno" : ' mese'}` : ' · gratis'}`,
    `${planBox()}<button type="button" class="btn ${P.k === 'base' ? 'green' : 'tonal'} block tap" data-r="16" data-act="piani">${P.k === 'base' ? 'Scegli un piano: 14 giorni gratis' : 'Cambia piano'}</button>
      <div class="plist">${row('card', 'Metodo di pagamento', S.acc.carta ? esc(S.acc.carta) : 'Da aggiungere', 'payM')}${row('receipt', 'Ricevute', S.bills.length ? plural(S.bills.length, 'pagamento', 'pagamenti') : 'Ancora nessuna', 'bills')}</div>`, false, 'abbonamento'); }
  return null;
}
function renderProfilo() {
  const p = S.pro;
  $('#v-profilo').innerHTML = `${BRAND}
    <section class="me-all" data-r="32">
      <div class="me">
        <label class="me-ph tap" aria-label="Cambia la foto">${p.photo ? `<img src="${p.photo}" alt="">` : `<span>${esc(p.nome.charAt(0))}</span>`}<i>${ic('camera', 14, 2.2)}</i><input type="file" accept="image/*" id="me-file" hidden></label>
        <span class="grow"><b class="me-n">${esc(proName())}</b><small>${esc(p.tipo)}</small><small class="me-tag">@${esc(p.tag)}</small></span>
        <button type="button" class="ib tap" data-r="16" data-act="ePro" aria-label="Modifica il tuo profilo">${ic('pencil', 18, 2)}</button></div>
      <div class="me-part"><div class="pgrid g3">${p.gallery.map((g, i) => `<button type="button" class="pph sq tap" data-r="16" data-act="gal" data-k="${i}" style="background-image:url(${g.src})" aria-label="Foto ${i + 1}"></button>`).join('')}
        ${p.gallery.length < 9 ? `<label class="pph sq add tap" data-r="16" aria-label="Aggiungi una foto">${ic('plus', 22, 2.2)}<input type="file" accept="image/*" id="gal-file" hidden></label>` : ''}</div></div>
      <div class="me-part"><div class="me-ph-h"><b>Su di te</b></div><div class="pf-bio"><p>${esc(p.bio || 'Due righe su di te: cosa fai e come lavori. Le leggono i clienti prima di sceglierti.')}</p>${p.spec.length ? `<div class="pf-tags">${p.spec.map((s) => `<span class="tagc">${esc(s)}</span>`).join('')}</div>` : ''}
        ${p.albo ? `<p class="pf-albo ${p.alboOk ? '' : 'wait'}">${ic(p.alboOk ? 'shield' : 'clock', 16, 2)}${esc(p.albo)} · ${p.alboOk ? 'verificato' : 'in verifica'}</p>` : `<button type="button" class="pf-albo wait tap" data-act="ePro">${ic('shield', 16, 2)}Aggiungi il tuo titolo: senza, non compari nella ricerca</button>`}</div></div>
    </section>
    <div class="wbox" id="pw">${pwList().filter((w) => w.on).map((w) => pwBody(w.k)).join('')}</div>
    ${ui.wEdit === 'profilo' ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="wDone">Fine</button>` : `<button type="button" class="btn ghost edit-w tap" data-act="wEdit" data-v="profilo"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`}`;
  sqScan($('#v-profilo'));
  wDrag($('#pw'), (order) => { S.pw = order.map((k) => S.pw.find((w) => w.k === k)).concat(S.pw.filter((w) => !order.includes(w.k))); saveS(); });
  if (ui.wEdit === 'profilo') wEditOn($('#pw'), true);
}
// il profilo pubblico: la stessa pagina che vedono i clienti nell'app (ds.js · proPageHTML)
// l'anteprima: l'occhio resta acceso (lo ritocchi per uscire), l'omino apre la modifica del profilo; il nome si
// cambia toccandolo, le foto si spostano tenendole premute (ds.js · PPSELF)
function openPub() {
  saveS(); const p = proFind(S.pro.tag); if (!p) return;
  PPSELF = { acts: [{ ic: 'eye', label: "Esci dall'anteprima", act: 'pubClose', on: true }, { ic: 'user', label: 'Modifica il profilo', act: 'ePro' }],
    onName: (v) => { const w = v.split(' '); S.pro.nome = w.shift(); S.pro.cognome = w.join(' '); saveS(); RENDER[ui.part](); toast('Nome cambiato'); },
    onOrder: (order) => { S.pro.gallery = order.map((i) => S.pro.gallery[i]); saveS(); RENDER[ui.part](); toast('Foto spostate'); },
    restore: () => { if (ui.page) topForPage(); else topFor(); } };
  openPro(p, true);
}
const pubRefresh = () => { if (PPSELF && $('#pp')?.classList.contains('on')) { const y = $('#pp').scrollTop; openPub(); $('#pp').scrollTop = y; } };
function sheetPro() {
  const p = S.pro; const chip = (g, v, on, one = false) => `<button type="button" class="chip tap ${on ? 'on' : ''}" data-act="tg" data-g="${g}" data-v="${esc(v)}" ${one ? 'data-one="1"' : ''} aria-pressed="${on}">${esc(v)}</button>`;
  openSheet({ title: 'Il tuo profilo', sub: 'Come ti vedono i clienti',
    body: `${pbox('Nome', `<div class="fields"><label class="fld" data-r="16"><span>Nome</span><input id="ep-n" value="${esc(p.nome)}" maxlength="24" autocomplete="off"></label><label class="fld" data-r="16"><span>Cognome</span><input id="ep-c" value="${esc(p.cognome)}" maxlength="24" autocomplete="off"></label></div>`)}
      ${pbox('Cosa fai', `<div class="chips">${TIPI.map((t) => chip('tipo', t, p.tipo === t, true)).join('')}</div>`)}
      ${pbox('Presentazione', `<textarea class="input" id="ep-b" maxlength="240" placeholder="Due righe su di te e su come lavori">${esc(p.bio)}</textarea>`)}
      ${pbox('Di cosa ti occupi', `<div class="chips">${[...SPEC, ...p.spec.filter((t) => !SPEC.includes(t))].map((t) => chip('spec', t, p.spec.includes(t))).join('')}</div>`)}
      ${pbox('Il tuo titolo', `<input class="input" id="ep-al" value="${esc(p.albo)}" maxlength="60" placeholder="Es. Biologa nutrizionista · Ordine dei Biologi" autocomplete="off" aria-label="Il tuo titolo">
        <input class="input" id="ep-an" value="${esc(p.alboN || '')}" maxlength="40" placeholder="Numero di iscrizione o del certificato" autocomplete="off" aria-label="Numero di iscrizione">`, p.alboOk ? 'verificato' : p.albo ? 'in verifica' : 'senza, non compari nella ricerca')}
      <button type="button" class="btn green block tap" data-r="20" data-act="eProOk">Salva</button>` });
}
function sheetDove() {
  const p = S.pro;
  openSheet({ title: 'Dove ricevi', sub: 'I clienti scelgono tra quello che attivi',
    body: `${pbox('Modalità', `<div class="chips">${['Studio', 'Online'].map((t) => `<button type="button" class="chip tap ${p.dove.includes(t) ? 'on' : ''}" data-act="tg" data-g="dove" data-v="${t}" aria-pressed="${p.dove.includes(t)}">${t === 'Studio' ? 'In studio' : 'Online'}</button>`).join('')}</div>`)}
      ${pbox('Città dello studio', `<input class="input" id="ed-c" value="${esc(p.citta)}" maxlength="40" placeholder="Dove si trova lo studio" autocomplete="off" aria-label="Città dello studio">`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="eDoveOk">Salva</button>` });
}
function sheetOrari() {
  const p = S.pro;
  openSheet({ title: 'Quando ricevi', sub: 'Le visite si fissano dentro questi orari',
    body: `${pbox('Giorni', `<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" class="chip tap ${p.giorni.includes(d) ? 'on' : ''}" data-act="tg" data-g="giorni" data-v="${d}" aria-pressed="${p.giorni.includes(d)}">${WD[d]}</button>`).join('')}</div>`)}
      ${pbox('Orario', `<div class="fields"><label class="fld" data-r="16"><span>Dalle</span><input type="time" id="eo-d" value="${p.dal}" step="900"></label><label class="fld" data-r="16"><span>Alle</span><input type="time" id="eo-a" value="${p.al}" step="900"></label></div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="eOrariOk">Salva</button>` });
}
function sheetDurata() {
  const p = S.pro; const ch = (g, vals, cur) => `<div class="chips">${vals.map((v) => `<button type="button" class="chip tap ${cur === v ? 'on' : ''}" data-act="tg" data-g="${g}" data-one="1" data-v="${v}" aria-pressed="${cur === v}">${v} min</button>`).join('')}</div>`;
  openSheet({ title: 'Durata delle visite', sub: "Serve all'agenda per lasciare il tempo giusto",
    body: `${pbox('Controllo e misure', ch('durata', [20, 30, 45, 60], p.durata))}${pbox('Prima visita', ch('prima', [45, 60, 90], p.prima))}
      <button type="button" class="btn green block tap" data-r="20" data-act="eDurataOk">Salva</button>` });
}
// un pacchetto: nome, cosa comprende, prezzo (0 = gratis). Si elimina col tasto rosso
function sheetPk(i = null) {
  const x = i == null ? { t: '', s: '', p: '' } : S.pro.pk[i];
  openSheet({ title: i == null ? 'Nuovo pacchetto' : 'Il pacchetto', sub: 'Lo vedono i clienti nel tuo profilo',
    body: `${pbox('Nome', `<input class="input" id="pk-t" value="${esc(x.t)}" maxlength="40" placeholder="Es. Percorso di 3 mesi" autocomplete="off" aria-label="Nome del pacchetto">`)}
      ${pbox('Cosa comprende', `<input class="input" id="pk-s" value="${esc(x.s)}" maxlength="70" placeholder="Es. Dieta, un controllo al mese, chat" autocomplete="off" aria-label="Cosa comprende">`)}
      ${pbox('Prezzo', `<div class="fields one"><label class="fld" data-r="16"><span>Euro · 0 se è gratis</span><input id="pk-p" inputmode="numeric" value="${esc(x.p)}" placeholder="60" autocomplete="off"></label></div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="pkSave" ${i == null ? '' : `data-i="${i}"`}>${i == null ? 'Aggiungi' : 'Salva'}</button>
      ${i == null ? '' : `<button type="button" class="btn danger block tap" data-r="20" data-act="pkDel" data-i="${i}">Elimina il pacchetto</button>`}`,
    onOpen: () => { if (i == null) setTimeout(() => $('#pk-t')?.focus(), 320); } });
}
function sheetCode() {
  openSheet({ title: 'Il tuo codice', sub: 'Chi vuole essere seguito da te lo scrive nella sua app: siete collegati',
    body: `<div class="code" data-r="16">${esc(S.pro.code)}</div><button type="button" class="btn green block tap" data-r="20" data-act="copy" data-v="${esc(S.pro.code)}">${ic('copy', 18, 2)}Copia il codice</button>
      ${navigator.share ? `<button type="button" class="btn tonal block tap" data-r="20" data-act="shareCode">${ic('share', 18, 2)}Mandalo a un cliente</button>` : ''}` });
}

// ---- l'abbonamento: i tre piani, mensile o annuale ---------------------------------------
function pianiPage() {
  const cur = piano(); const y = (ui.ciclo || S.acc.ciclo) === 'anno';
  return `<div class="mr"><header class="lst-h"><h1 class="display">Abbonamento</h1></header>
    <div class="seg-w full">${segHTML('ciclo', ['Al mese', "All'anno · 2 mesi gratis"], y ? "All'anno · 2 mesi gratis" : 'Al mese')}</div>
    ${PIANI.map((P, i) => { const isCur = P.k === cur.k && (P.k === 'base' || (S.acc.ciclo === 'anno') === y); const pr = y ? P.y : P.m;
      const up = i > PIANI.indexOf(cur); const [eu, ce] = pr ? pr.toFixed(2).split('.') : [];
      const cta = isCur ? `<button type="button" class="btn tonal block tap" data-r="16" disabled>${ic('check', 18, 2.4)}Il tuo piano</button>`
        : `<button type="button" class="btn ${P.k === 'base' ? 'tonal' : P.k === 'studio' ? 'gold' : 'green'} block tap" data-r="16" data-act="pianoGo" data-k="${P.k}">${up ? ic('up', 18, 2.4) : ''}${P.k === 'base' ? 'Torna a Esplora' : P.k === cur.k ? `Passa all'${y ? 'anno' : 'mese'}` : cur.k === 'base' ? `Prova ${P.t} gratis 14 giorni` : `Passa a ${P.t}`}</button>`;
      return `<section class="mr-sec pl pl-${P.k} ${P.k === cur.k ? 'cur' : ''}" data-r="32" data-stroke>
        <div class="pl-h"><span class="pl-ic">${ic(P.i, 20, 2)}</span><span class="grow"><span class="pl-ey">${P.ey}${P.k === 'pro' && cur.k === 'base' ? ' · il più scelto' : ''}</span><h2 class="title">${P.t}</h2></span>
          <span class="pl-p">${pr ? `<b>${eu}<i>,${ce} €</i></b><small>${y ? "all'anno" : 'al mese'}</small>` : '<b>Gratis</b><small>per sempre</small>'}</span></div>
        <p class="pl-s">${P.s}</p>
        <ul>${P.f.map((f) => `<li>${ic('check', 16, 2.6)}<span>${f}</span></li>`).join('')}${P.no ? `<li class="no">${ic('x', 16, 2.6)}<span>${P.no}: per seguire qualcuno serve Pro o Studio</span></li>` : ''}</ul>
        ${cta}</section>`; }).join('')}
    <p class="pl-note">Disdici quando vuoi dalle impostazioni: resti sul piano fino alla fine del periodo pagato. Prezzi IVA inclusa.</p>
    ${cur.m && !S.acc.stop ? '<button type="button" class="btn danger block tap" data-r="20" data-act="pianoStop">Disdici l\'abbonamento</button>' : ''}</div>`;
}
const PIACTS = [{ ic: 'receipt', label: 'Ricevute', act: 'bills' }, { ic: 'card', label: 'Metodo di pagamento', act: 'payM' }];
function openPiani() { ui.ciclo = null; showPage(pianiPage(), PIACTS, 'piani'); segsIn($('#mreel')); }
function piRe() { if (ui.page !== 'piani') return; const el = $('#mreel'); const y = el.scrollTop; keepSegs(el, () => { el.innerHTML = pianiPage(); }); sqScan(el); segsIn(el); el.scrollTop = y; }
function sheetPiano(k) {
  const P = PIANI.find((x) => x.k === k); const y = (ui.ciclo || S.acc.ciclo) === 'anno'; const pr = y ? P.y : P.m; const cur = piano();
  const n = seguiti().length;
  const trial = cur.k === 'base' && P.m && !S.acc.provata;
  openSheet({ title: P.k === 'base' ? 'Torni a Esplora?' : trial ? `${P.t}: 14 giorni gratis` : `Passi a ${P.t}`, sub: P.k === 'base' ? 'Gratis, ma senza clienti' : `${fmtEur(pr)} ${y ? "all'anno" : 'al mese'}, IVA inclusa`,
    body: `<p class="ptxt">${P.k === 'base' ? (n ? `Segui ${n === 1 ? 'un cliente' : `${n} clienti`}: con Esplora non puoi seguirne. Alla fine del periodo pagato vanno in pausa, e li ritrovi quando riprendi un piano.` : 'Alla fine del periodo pagato torni a Esplora: vedi tutto lo Studio, ma non puoi seguire clienti.')
      : trial ? `Per 14 giorni hai tutto ${P.t} gratis. Il ${dMon(dk(14))} parte il primo pagamento: te lo ricordiamo tre giorni prima, e puoi disdire quando vuoi.` : `Da oggi hai ${P.t}. Paghi solo la differenza per i giorni che restano.`}</p>
      ${P.k !== 'base' && !S.acc.carta ? `<p class="ptxt">Nel prototipo non si paga: al lancio paghi con carta, Apple Pay o Google Pay.</p>` : ''}
      <button type="button" class="btn ${P.k === 'base' ? 'danger' : 'green'} block tap" data-r="20" data-act="pianoOk" data-k="${k}">${P.k === 'base' ? 'Torna a Esplora' : trial ? 'Inizia la prova' : 'Conferma'}</button>
      <button type="button" data-r="20" class="btn ghost center tap" data-act="close">Annulla</button>` });
}
function setPiano(k) {
  const P = PIANI.find((x) => x.k === k); const y = (ui.ciclo || S.acc.ciclo) === 'anno'; const a = S.acc;
  if (k === 'base') { a.stop = true; saveS(); return `Torni a Esplora il ${dMon(a.rinnovo || dk(0))}`; }
  const trial = piano().k === 'base' && !a.provata;
  a.piano = k; a.ciclo = y ? 'anno' : 'mese'; a.stop = false;
  if (trial) { a.prova = dk(14); a.provata = true; a.rinnovo = dk(14); } else { a.prova = null; a.rinnovo = ymd(addD(new Date(), y ? 365 : 30)); S.bills.unshift({ d: calToday(), t: `${P.t} · ${y ? 'un anno' : 'un mese'}`, p: y ? P.y : P.m }); }
  saveS(); return trial ? `${P.t} attivo: 14 giorni gratis` : `Ora hai ${P.t}`;
}
// il limite del piano: con Esplora nessun cliente, con Pro al massimo 30
function roomFor() { const P = piano(); if (P.max === Infinity || seguiti().length < P.max) return true;
  if (!P.max) { openSheet({ title: 'Per seguire clienti serve un piano', sub: 'Con Esplora provi tutto lo Studio', body: `<p class="ptxt">Per prendere clienti veri scegli Pro (${fmtEur(PIANI[1].m)} al mese) o Studio (${fmtEur(PIANI[2].m)} al mese). I primi 14 giorni sono gratis.</p>
    <button type="button" class="btn green block tap" data-r="20" data-act="piani">Vedi i piani</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Non ora</button>` }); return false; }
  openSheet({ title: `Il piano ${P.t} è pieno`, sub: `Segui già ${P.max} clienti`, body: `<p class="ptxt">Per prenderne altri passa a un piano più grande, oppure archivia chi ha finito il percorso.</p>
    <button type="button" class="btn green block tap" data-r="20" data-act="piani">Vedi i piani</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Non ora</button>` }); return false; }

// ---- le impostazioni: una pagina a parte, come nell'app -------------------------------------
function openSettings() {
  const t = { auto: 'Come il telefono', chiaro: 'Chiaro', scuro: 'Scuro' }[themePref()] || 'Come il telefono';
  showPage(`<div class="mr"><header class="lst-h"><h1 class="display">Impostazioni</h1></header>
    <section class="mr-sec" data-r="32"><div class="plist">
      ${row('sun', 'Aspetto', t, 'theme0')}
      ${row('bell', 'Notifiche', 'Richieste, messaggi, visite', 'notif')}
      ${row('copy', 'Il tuo codice', esc(S.pro.code), 'code')}
      ${row('card', 'Abbonamento', `${piano().t}${S.acc.prova ? ' · in prova' : ''}`, 'piani')}
      ${row('user', 'Account', esc(S.acc.email), 'account')}</div></section>
    <section class="mr-sec" data-r="32"><div class="plist">
      ${row('home', "L'app per i clienti", 'Solo nel prototipo: torna a LIVnESS', 'toApp')}
      <div class="prow"><span class="pico">${ic('bulb', 19, 2)}</span><span class="grow"><b>Dati di prova</b><small>Solo nel prototipo: clienti, visite, chat e storico d'esempio</small></span>${switchHTML(Boolean(S.demoOn || S.acc.demo), 'data-act="demoS" aria-label="Dati di prova"')}</div>
      ${row('undo', 'Ricomincia la prova', "Solo nel prototipo: rimette lo studio d'esempio", 'resetS')}</div></section>
    <button type="button" class="btn danger block tap set-out" data-r="20" data-act="logout">${ic('logout', 18, 2)}Esci dallo Studio</button></div>`,
  [{ ic: 'sun', label: 'Aspetto', act: 'theme0' }, { ic: 'user', label: 'Account', act: 'account' }], 'set');
}
function sheetNotif() {
  const n = S.pro.ntf; const r = (k, t, s) => `<div class="opt row" data-r="20"><span class="grow"><b>${t}</b><small>${s}</small></span>${switchHTML(n[k], `data-act="pnSw" data-k="${k}" aria-label="${t}"`)}</div>`;
  openSheet({ title: 'Notifiche', body: `<div class="opts">${r('req', 'Richieste nuove', 'Quando qualcuno chiede di essere seguito')}${r('msg', 'Messaggi dei clienti', 'Anche quando non hai lo Studio aperto')}${r('vis', 'Promemoria delle visite', "Un'ora prima di ogni visita")}</div>` });
}
function sheetPiva() {
  openSheet({ title: 'Partita IVA', sub: 'Per lavorare con i clienti e per le fatture', body: pbox('', `<input class="input" id="ep-piva" inputmode="numeric" maxlength="16" placeholder="11 cifre" value="${esc(S.pro.piva || '')}" aria-label="Partita IVA"><input class="input" id="ep-sdi" maxlength="60" autocapitalize="off" placeholder="Codice destinatario o PEC · facoltativo" value="${esc(S.pro.sdi || '')}" aria-label="Codice destinatario o PEC">`, '<span id="ep-piva-st"></span>')
    + '<button type="button" class="btn green block tap" data-r="20" data-act="pivaOk">Salva</button>' });
}
function sheetAccount() {
  const r = (i, t, v, act) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="${act}"><span class="ico">${ic(i, 20)}</span><span class="grow"><b>${t}</b><small>${esc(v)}</small></span>${ic('chevR', 16, 2.2)}</button>`;
  openSheet({ title: 'Account', sub: `Dal ${dMon(S.acc.since)} · entri con email e password`,
    body: `<div class="opts">${r('user', 'Nome', proName(), 'ePro')}${r('mail', 'Email', S.acc.email, 'accMail')}${r('lock', 'Password', 'Cambiala quando vuoi', 'accPw')}${r('receipt', 'Partita IVA', S.pro.piva ? `IT${S.pro.piva}` : 'Da aggiungere: senza, non puoi avere clienti', 'accPiva')}</div>
      <button type="button" class="btn danger block tap" data-r="20" data-act="accDel">Elimina l'account</button>` });
}

// =============================================================================
// LA SCHEDA DEL CLIENTE — la card colorata in alto (tocchi nome e foto: il suo profilo pubblico), poi le
// sezioni apribili: in breve, dieta, allenamento, corpo, note. Una richiesta: accetta o rifiuta.
// =============================================================================
function spark(w) {
  if (w.length < 2) return '<p class="vempty">Ancora poche misure.</p>';
  const mn = Math.min(...w); const mx = Math.max(...w); const W = 300; const H = 80; const sx = (i) => 8 + (i * (W - 16)) / (w.length - 1); const sy = (v) => 10 + (H - 20) * (1 - (v - mn) / Math.max(0.1, mx - mn));
  const pts = w.map((v, i) => `${sx(i)},${sy(v)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polygon class="a" points="${sx(0)},${H} ${pts} ${sx(w.length - 1)},${H}"/><polyline class="l" points="${pts}"/><circle cx="${sx(w.length - 1)}" cy="${sy(w.at(-1))}" r="4"/></svg>`;
}
// ---- lo storico del cliente --------------------------------------------------------------------------
// Nel prototipo i giorni passati si ricostruiscono dai dati che abbiamo (aderenza, schede) con un caso fisso
// per cliente e giorno: riaprendo la scheda si vede sempre lo stesso. Se il cliente è chi usa l'app in questo
// telefono si aggiungono le sue foto vere dei pasti e i suoi allenamenti veri. Con Supabase: meal_logs, sessions.
const hsh = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
const MESE_L = (k) => `${cap(CAL_MESI[Number(k.slice(5, 7)) - 1])} ${k.slice(0, 4)}`;
const PH_SLOT = { colazione: 'colazione', pranzo: 'pranzo', spuntino: 'spuntini', cena: 'cena' };
// il primo giorno seguito: il primo del mese in cui ha iniziato (al massimo sei mesi indietro)
function clStart(x) {
  const m = CAL_MESI.indexOf(x.since); const t = new Date(); if (m < 0) return dk(-13);
  const y = m > t.getMonth() ? t.getFullYear() - 1 : t.getFullYear(); const k = ymd(new Date(y, m, 1, 12));
  return k < dk(-183) ? dk(-183) : k;
}
const appMedia = () => { try { return JSON.parse(localStorage.getItem('livness-media') || '{}'); } catch { return {}; } };
// la dieta di un giorno: i pasti, com'è andata, le foto
function dietDay(x, k) {
  const today = k === calToday(); const slots = x.meals.length ? x.meals.map((m) => m[0]) : ['colazione', 'pranzo', 'cena'];
  const ago = Math.round((dOf(calToday()) - dOf(k)) / 864e5); const pct0 = ago < 7 && x.adh[6 - ago] != null ? x.adh[6 - ago] : Math.round(55 + hsh(`${x.id}${k}a`) * 45);
  const nOk = Math.round((pct0 / 100) * slots.length); const real = x.tag === userTag() ? appMedia() : null;
  const meals = slots.map((sl, i) => {
    if (today) { const m = x.meals[i] || [sl, DISHES[sl][0], '']; const ph = real ? (real[`meal:${sl}`] || []).filter((y) => y.t === 'img' && y.d === k).map((y) => y.src) : [];
      return { s: sl, n: m[1], st: m[2], ph, i }; }
    const order = slots.map((_, j) => j).sort((p1, p2) => hsh(`${x.id}${k}${p1}`) - hsh(`${x.id}${k}${p2}`)); const ok = order.indexOf(i) < nOk;
    const own = real ? (real[`meal:${sl}`] || []).filter((y) => y.t === 'img' && y.d === k).map((y) => y.src) : [];
    const ph = own.length ? own : ok && hsh(`${x.id}${k}${sl}p`) < 0.5 ? [`immagini/categorie/${PH_SLOT[sl]}.jpg`] : [];
    return { s: sl, n: DISHES[sl][Math.floor(hsh(`${x.id}${k}${sl}`) * DISHES[sl].length)], st: ok ? 'ok' : 'no', ph };
  });
  const done = meals.filter((m) => m.st === 'ok').length;
  return { k, meals, pct: today ? (meals.some((m) => m.st) ? Math.round((done / meals.length) * 100) : null) : Math.round((done / meals.length) * 100) };
}
// gli allenamenti: le schede del cliente nei suoi giorni, quanto ha fatto, le foto e i video
const EXS = { 'Total body A': ['Leg press', 'Panca piana', 'Trazioni', 'Stacco rumeno', 'Alzate laterali', 'Plank'], 'Total body B': ['Squat bulgaro', 'Panca inclinata', 'Rematore', 'Leg curl', 'Flessioni', 'Dead bug'],
  'Gambe complete': ['Squat', 'Affondi', 'Leg extension', 'Leg curl', 'Polpacci', 'Hip thrust'], Push: ['Panca piana', 'Military press', 'Croci ai cavi', 'Alzate laterali', 'French press', 'Dip'],
  Pull: ['Trazioni', 'Rematore', 'Pulley basso', 'Face pull', 'Curl', 'Hammer curl'], 'Corsa: fondo e allunghi': ['Riscaldamento', 'Corsa lenta 6 km', 'Allunghi 6 × 80 m', 'Defaticamento'], 'Yoga e mobilità': ['Saluto al sole', 'Anche', 'Spalle', 'Colonna', 'Respirazione'] };
function clSessions(x) {
  if (x.st !== 'seguito' && x.st !== 'archiviato') return [];
  const mine = [SCHEDE[Math.floor(hsh(`${x.id}s1`) * SCHEDE.length)], SCHEDE[Math.floor(hsh(`${x.id}s2`) * SCHEDE.length)]];
  if (x.sess[0]?.[1]) mine.unshift(x.sess[0][1]);
  const per = Math.max(1, x.wk[1] || 3); const out = []; const start = dOf(clStart(x));
  for (let d = new Date(); d >= start; d = addD(d, -1)) {
    const k = ymd(d); const wd = d.getDay(); if (hsh(`${x.id}w${wd}`) > per / 7 + 0.05) continue;
    const ago = Math.round((dOf(calToday()) - dOf(k)) / 864e5); if (ago === 0 && new Date().getHours() < 12) continue;
    const name = mine[out.length % mine.length]; const ex = EXS[name] || EXS['Total body A']; const r = hsh(`${x.id}${k}e`);
    const done = r < 0.12 ? 0 : r < 0.3 ? ex.length - 2 : r < 0.5 ? ex.length - 1 : ex.length; if (!done) continue;
    const media = hsh(`${x.id}${k}m`) < 0.3 ? [{ src: `immagini/foto allenamento/${['allenamenti', 'esecuzioni', 'per-te', 'percorsi'][Math.floor(hsh(`${x.id}${k}q`) * 4)]}.png`, video: hsh(`${x.id}${k}v`) < 0.4, ex: ex[Math.floor(hsh(`${x.id}${k}x`) * done)] }] : [];
    out.push({ id: `${x.id}-${k}`, k, name, min: Math.round(35 + hsh(`${x.id}${k}t`) * 40), ex: ex.map((n, i) => ({ n, ok: i < done })), media, feel: 1 + Math.floor(hsh(`${x.id}${k}f`) * 5) });
  }
  return out;
}
const pctCol = (p) => (p == null ? 'var(--s2)' : p >= 75 ? 'var(--g)' : p >= 50 ? 'color-mix(in srgb, var(--g) 50%, var(--c-pomeriggio))' : 'var(--c-pomeriggio)');
// IL QUESTIONARIO DEL CLIENTE: è uno solo (QPARTS, ds.js) e lo compila nella sua app. Se il cliente è chi usa l'app
// in questo telefono le risposte sono le sue vere; i clienti d'esempio hanno le loro (x.qa). Con Supabase: questionnaires.
const qOf = (x) => (x.tag === userTag() ? qLoad() : x.qa || null);
const qAsked = (x) => (x.quest?.parts?.length ? QPARTS.filter((pp) => x.quest.parts.includes(pp.id)) : QPARTS);
function questHTML(x) {
  const qq = qOf(x); const asked = qAsked(x); const done = qq ? asked.filter((pp) => qq.done[pp.id]) : [];
  const parts = done.map((pp) => `<div class="qa-p" data-r="16"><b>${esc(pp.title)}</b>${pp.questions.map((q0) => { const v = qVal(q0, qq.a[q0.id], qq.a); return v ? `<p><small>${esc(q0.label)}</small>${esc(v)}</p>` : ''; }).join('')}</div>`).join('');
  const left = asked.length - done.length;
  return `${parts || '<p class="vempty">Non ha ancora compilato niente: le risposte compaiono qui appena le manda.</p>'}
    ${left && x.quest ? `<button type="button" class="btn tonal block tap" data-r="16" data-act="questRem" data-id="${x.id}">${ic('bell', 18, 2)}Ricordaglielo · ${plural(left, 'parte', 'parti')} da fare</button>` : ''}`;
}
const questSub = (x) => { const qq = qOf(x); const asked = qAsked(x); const n = qq ? asked.filter((pp) => qq.done[pp.id]).length : 0; return `${n} di ${asked.length} parti compilate`; };
const nextVisitOf = (x) => S.visits.filter((v) => v.cl === x.id && !v.done && vAt(v) > new Date()).sort((a, z) => vAt(a) - vAt(z))[0];
// IN BREVE: quattro riquadri da guardare in un colpo d'occhio
function brevHTML(x) {
  const a = avg(x.adh); const C2 = 2 * Math.PI * 30; const wk = x.wk; const lastW = x.w.at(-1); const dw = x.w.length > 1 ? Math.round((lastW - x.w[0]) * 10) / 10 : 0;
  const good = x.obi && x.obi.k !== 'costanza' ? (x.obi.target - x.obi.start) * dw > 0 : x.goal === 'Mettere massa' ? dw > 0 : dw < 0; const nv = nextVisitOf(x);
  return `<div class="bv">
    <div class="bv-c bv-ring" data-r="22"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" class="t"/><circle cx="36" cy="36" r="30" class="p" style="stroke-dasharray:${C2};stroke-dashoffset:${C2 * (1 - a / 100)};stroke:${pctCol(a)}"/></svg><b class="num">${a}<em>%</em></b>
      <span class="bv-l"><small>Programma</small></span><span class="bv-s" style="order:3;margin-top:auto">ultimi 7 giorni</span><span class="bv-dots">${x.adh.map((v) => `<i style="background:${pctCol(v)}"></i>`).join('')}</span></div>
    <div class="bv-c" data-r="22"><small>Allenamenti</small><b class="num">${wk[0]}<em>di ${wk[1]}</em></b><span class="bv-pills">${Array.from({ length: Math.max(wk[1], wk[0]) }, (_, i) => `<i class="${i < wk[0] ? 'on' : ''}"></i>`).join('')}</span><span class="bv-s">questa settimana</span></div>
    <div class="bv-c" data-r="22"><small>Peso</small><b class="num">${lastW ? fmt(lastW) : '–'}<em>kg</em></b>${dw ? `<span class="bv-d ${good ? 'up' : 'dn'}">${ic(dw < 0 ? 'down' : 'up', 13, 2.6)}${dw > 0 ? '+' : '−'}${fmt(Math.abs(dw))} kg</span>` : '<span class="bv-s">ancora poche misure</span>'}<span class="bv-s">in ${plural(x.w.length, 'settimana', 'settimane')}</span></div>
    <button type="button" class="bv-c bv-v tap" data-r="22" data-act="visit" data-id="${x.id}"><small>Prossima visita</small>${nv ? `<b class="bv-when">${cap(dRel(nv.d))}</b><span class="bv-s">${ht(nv.h)} · ${esc(nv.ty)}</span>` : `<b class="bv-when">Da fissare</b><span class="bv-s bv-go">${ic('plus', 13, 2.6)}Fissala ora</span>`}</button>
  </div>`;
}
// LA DIETA: il calendario dei mesi seguiti (ogni giorno colorato da quanto ha seguito), sotto il giorno scelto
function dietHTML(x) {
  const st = ui.dm[x.id] ||= { m: calToday().slice(0, 7), k: calToday() }; const s0 = clStart(x); const first = s0.slice(0, 7); const last = calToday().slice(0, 7);
  const [y, m] = st.m.split('-').map(Number); const n = new Date(y, m, 0).getDate(); const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const cells = Array.from({ length: n }, (_, i) => { const k = `${st.m}-${String(i + 1).padStart(2, '0')}`; if (k < s0 || k > calToday()) return `<span class="dc off">${i + 1}</span>`;
    const dd = dietDay(x, k); const ph = dd.meals.some((q) => q.ph.length);
    return `<button type="button" class="dc tap ${k === st.k ? 'on' : ''} ${k === calToday() ? 'tod' : ''}" data-act="dmDay" data-id="${x.id}" data-k="${k}" style="--c:${pctCol(dd.pct)}" aria-label="${dLongK(k)}${dd.pct != null ? `, ${dd.pct}%` : ''}"><b class="num">${i + 1}</b>${ph ? '<i></i>' : ''}</button>`; }).join('');
  const day = dietDay(x, st.k); const isToday = st.k === calToday();
  const files = (S.files?.[x.id] || []).filter((f) => f.kind === 'dieta');
  return `<div class="dm-nav"><button type="button" class="ib tap" data-r="14" data-act="dmMonth" data-id="${x.id}" data-n="-1" ${st.m <= first ? 'disabled' : ''} aria-label="Il mese prima">${ic('back', 16, 2.2)}</button><b>${MESE_L(st.m)}</b><button type="button" class="ib tap" data-r="14" data-act="dmMonth" data-id="${x.id}" data-n="1" ${st.m >= last ? 'disabled' : ''} aria-label="Il mese dopo">${ic('chevR', 16, 2.2)}</button></div>
    <div class="dcal"><span class="wd">L</span><span class="wd">M</span><span class="wd">M</span><span class="wd">G</span><span class="wd">V</span><span class="wd">S</span><span class="wd">D</span>${'<span></span>'.repeat(lead)}${cells}</div>
    <p class="dcal-k"><span><i style="background:var(--g)"></i>Seguito</span><span><i style="background:var(--c-pomeriggio)"></i>Poco</span><span><i class="ph"></i>Con foto</span></p>
    <div class="dday-h"><b>${cap(dLongK(st.k))}</b>${day.pct != null ? `<span class="pct" style="--c:${pctCol(day.pct)}">${day.pct}%</span>` : ''}</div>
    ${day.meals.map((q) => `<div class="mrow" style="--c:${SLOT[q.s][2]}"><span class="dot">${ic(SLOT[q.s][1], 18, 2)}</span><span class="grow"><small>${SLOT[q.s][0]}</small><b>${esc(q.n)}</b><span class="st ${q.st}">${q.st === 'ok' ? 'Mangiato' : q.st === 'no' ? 'Saltato' : 'Più tardi'}</span></span>
      ${q.ph.map((src) => `<button type="button" class="mph tap" data-r="12" data-act="phView" data-id="${x.id}" data-src="${esc(src)}" data-t="${esc(`${SLOT[q.s][0]} · ${dLongK(st.k)}`)}" style="background-image:url('${esc(src)}')" aria-label="La foto"></button>`).join('')}
      ${isToday ? `<button type="button" class="ib tap" data-r="16" data-act="mealEdit" data-i="${q.i}" data-id="${x.id}" aria-label="Cambia il piatto">${ic('pencil', 16, 2)}</button>` : ''}</div>`).join('')}
    ${files.length ? `<p class="f-h">Diete mandate</p><div class="files">${files.map(fileRow).join('')}</div>` : ''}
    <label class="btn tonal block tap" data-r="16">${ic('send', 18, 2)}Manda la dieta (un file)<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,image/*" data-send="dieta" data-id="${x.id}" hidden></label>`;
}
const fileRow = (f) => `<div class="file" data-r="14"><span class="fi">${ic(f.lib ? 'dumbbell' : 'receipt', 18, 2)}</span><span class="grow"><b>${esc(f.n)}</b><small>${dMon(f.d)} · ${f.lib ? 'dalle tue schede' : `${f.kb} kB`}</small></span>${f.url ? `<a class="ib tap" data-r="12" href="${f.url}" download="${esc(f.n)}" aria-label="Scarica">${ic('chevD', 16, 2.2)}</a>` : ''}</div>`;
// L'ALLENAMENTO: quanto ha fatto, tutte le sedute (per mese), ognuna con gli esercizi e le foto/video
const sesPct = (q) => Math.round((q.ex.filter((e) => e.ok).length / q.ex.length) * 100);
// una seduta in una riga: il giorno, la scheda, quanto ha fatto, la foto (se c'è)
const sesRow = (x, q) => `<button type="button" class="se tap tap-soft" data-r="18" data-act="sesOpen" data-id="${x.id}" data-k="${q.k}"><span class="se-d"><small>${WD[dOf(q.k).getDay()]}</small><b class="num">${dOf(q.k).getDate()}</b></span>
  <span class="grow"><b>${esc(q.name)}</b><small>${q.min} min · ${q.ex.filter((e) => e.ok).length} di ${q.ex.length} esercizi</small><span class="se-bar"><i style="transform:scaleX(${sesPct(q) / 100})"></i></span></span>
  ${q.media.length ? `<span class="se-m" style="background-image:url('${esc(q.media[0].src)}')">${q.media[0].video ? ic('play', 12, 2.6) : ''}</span>` : ''}${ic('chevR', 16, 2.2)}</button>`;
function allHTML(x) {
  const all = clSessions(x); const st = ui.am[x.id] ||= { all: false, m: calToday().slice(0, 7), k: null };
  const files = (S.files?.[x.id] || []).filter((f) => f.kind === 'scheda');
  const send = `<div class="two"><label class="btn tonal tap" data-r="16">${ic('send', 18, 2)}Un file<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,image/*" data-send="scheda" data-id="${x.id}" hidden></label><button type="button" class="btn tonal tap" data-r="16" data-act="schedaSend" data-id="${x.id}">${ic('dumbbell', 18, 2)}Una scheda</button></div>`;
  const tail = `${files.length ? `<p class="f-h">Schede mandate</p><div class="files">${files.map(fileRow).join('')}</div>` : ''}${send}`;
  if (!all.length) return `<p class="vempty">Ancora nessun allenamento.</p>${tail}`;
  const mo = all.filter((q) => q.k.startsWith(calToday().slice(0, 7)));
  const stats = `<div class="al-st"><div><b class="num">${mo.length}</b><small>sedute</small></div><div><b class="num">${mo.length ? Math.round(mo.reduce((n, q) => n + sesPct(q), 0) / mo.length) : 0}<em>%</em></b><small>completate</small></div><div><b class="num">${mo.reduce((n, q) => n + q.min, 0)}<em>min</em></b><small>in tutto</small></div><div><b class="num">${all.reduce((n, q) => n + q.media.length, 0)}</b><small>foto e video</small></div></div>`;
  if (!st.all) {
    const withM = all.filter((q) => q.media.length).slice(0, 3);
    return `${stats}<p class="f-h">Le ultime con foto e video</p>${withM.length ? `<div class="ses">${withM.map((q) => sesRow(x, q)).join('')}</div>` : '<p class="vempty">Ancora nessuna foto o video.</p>'}
      <button type="button" class="btn ghost-t block tap" data-r="16" data-act="amAll" data-id="${x.id}">${ic('calendar', 18, 2)}Vedi tutti gli allenamenti</button>${tail}`;
  }
  // il calendario: ogni giorno con una seduta è colorato da quanto ha fatto; il pallino = foto o video
  const s0 = clStart(x); const [y, m] = st.m.split('-').map(Number); const n = new Date(y, m, 0).getDate(); const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const byK = Object.fromEntries(all.map((q) => [q.k, q])); if (!st.k || !st.k.startsWith(st.m)) st.k = all.find((q) => q.k.startsWith(st.m))?.k || null;
  const cells = Array.from({ length: n }, (_, i) => { const k = `${st.m}-${String(i + 1).padStart(2, '0')}`; const q = byK[k];
    if (!q) return `<span class="dc ${k < s0 || k > calToday() ? 'off' : 'none'}">${i + 1}</span>`;
    return `<button type="button" class="dc tap ${k === st.k ? 'on' : ''} ${k === calToday() ? 'tod' : ''}" data-act="amDay" data-id="${x.id}" data-k="${k}" style="--c:${pctCol(sesPct(q))}" aria-label="${dLongK(k)}: ${esc(q.name)}"><b class="num">${i + 1}</b>${q.media.length ? '<i></i>' : ''}</button>`; }).join('');
  const q = st.k && byK[st.k];
  return `${stats}<div class="dm-nav"><button type="button" class="ib tap" data-r="14" data-act="amMonth" data-id="${x.id}" data-n="-1" ${st.m <= s0.slice(0, 7) ? 'disabled' : ''} aria-label="Il mese prima">${ic('back', 16, 2.2)}</button><b>${MESE_L(st.m)}</b><button type="button" class="ib tap" data-r="14" data-act="amMonth" data-id="${x.id}" data-n="1" ${st.m >= calToday().slice(0, 7) ? 'disabled' : ''} aria-label="Il mese dopo">${ic('chevR', 16, 2.2)}</button></div>
    <div class="dcal"><span class="wd">L</span><span class="wd">M</span><span class="wd">M</span><span class="wd">G</span><span class="wd">V</span><span class="wd">S</span><span class="wd">D</span>${'<span></span>'.repeat(lead)}${cells}</div>
    <p class="dcal-k"><span><i style="background:var(--g)"></i>Fatto tutto</span><span><i style="background:var(--c-pomeriggio)"></i>A metà</span><span><i class="ph"></i>Foto o video</span></p>
    ${q ? `<div class="dday-h"><b>${cap(dLongK(q.k))}</b><span class="pct" style="--c:${pctCol(sesPct(q))}">${sesPct(q)}%</span></div><div class="ses">${sesRow(x, q)}</div>` : '<p class="vempty">Nessun allenamento in questo mese.</p>'}
    <button type="button" class="btn ghost-t block tap" data-r="16" data-act="amAll" data-id="${x.id}">${ic('back', 18, 2.2)}Indietro</button>${tail}`;
}
function sheetSes(x, k) {
  const q = clSessions(x).find((y) => y.k === k); if (!q) return; const ok = q.ex.filter((e) => e.ok).length;
  openSheet({ title: esc(q.name), sub: `${cap(dLongK(k))} · ${q.min} minuti`,
    body: `<div class="st-st"><div class="stat" data-r="16"><small>Esercizi</small><b class="num">${ok}<em>di ${q.ex.length}</em></b></div><div class="stat" data-r="16"><small>Com'è andata</small><b class="num">${q.feel}<em>di 5</em></b></div></div>
      ${pbox('Cosa ha fatto', `<div class="exl">${q.ex.map((e) => `<div class="exr ${e.ok ? 'ok' : ''}"><span class="check sm ${e.ok ? 'on' : ''}">${ic(e.ok ? 'check' : 'x', 12, 2.8)}</span><span>${esc(e.n)}</span></div>`).join('')}</div>`)}
      ${pbox('Foto e video', q.media.length ? `<div class="mgr">${q.media.map((m) => `<button type="button" class="mgi tap" data-r="16" data-act="phView" data-id="${x.id}" data-v="${m.video ? '1' : ''}" data-src="${esc(m.src)}" data-t="${esc(`${m.ex} · ${dLongK(k)}`)}" style="background-image:url('${esc(m.src)}')">${m.video ? `<i>${ic('play', 12, 2.6)}Video</i>` : ''}<small>${esc(m.ex)}</small></button>`).join('')}</div>` : '<p class="vempty">Nessuna foto in questa seduta.</p>')}` });
}
// IL CORPO: il peso grande, quanto è cambiato, il grafico con le date e (se c'è) la linea dell'obiettivo; le circonferenze
function corpoHTML(x) {
  const w = x.w; const has = MEAS.some(([k]) => x.cm?.[k] != null); const ob = x.obi && ['peso', 'massa'].includes(x.obi.k) ? x.obi.target : null;
  if (!w.length) return `<p class="vempty">Ancora nessuna misura: le scrivi tu, durante la visita.</p><button type="button" class="btn green block tap" data-r="16" data-act="misura" data-id="${x.id}">${ic('plus', 18, 2.4)}Aggiungi le misure</button>`;
  const dw = Math.round((w.at(-1) - w[0]) * 10) / 10; const vals = [...w, ...(ob ? [ob] : [])]; const mn = Math.floor(Math.min(...vals) - 0.5); const mx = Math.ceil(Math.max(...vals) + 0.5);
  const W = 320; const H = 150; const L = 34; const B = 22; const sx = (i) => L + (i * (W - L - 10)) / Math.max(1, w.length - 1); const sy = (v) => 10 + (H - B - 10) * (1 - (v - mn) / Math.max(0.1, mx - mn));
  const pts = w.map((v, i) => `${sx(i)},${sy(v)}`).join(' '); const wkAgo = (i) => { const d = addD(new Date(), -(w.length - 1 - i) * 7); return `${d.getDate()}/${d.getMonth() + 1}`; };
  const grid = [mn, (mn + mx) / 2, mx].map((v) => `<line x1="${L}" x2="${W - 4}" y1="${sy(v)}" y2="${sy(v)}" class="g"/><text x="${L - 6}" y="${sy(v) + 4}" class="yl">${fmt(Math.round(v * 10) / 10)}</text>`).join('');
  return `<div class="bd-top"><div><small>Oggi</small><b class="num">${fmt(w.at(-1))}<em>kg</em></b></div><div><small>Dall'inizio</small><b class="num ${dw < 0 ? 'dn' : dw > 0 ? 'up' : ''}">${dw > 0 ? '+' : dw < 0 ? '−' : ''}${fmt(Math.abs(dw))}<em>kg</em></b></div><div class="bd-0"><small>Inizio</small><b class="num">${fmt(w[0])}<em>kg</em></b></div></div>
    ${w.length > 1 ? `<svg class="bd-ch" viewBox="0 0 ${W} ${H}" aria-label="Il peso nelle ultime ${w.length} settimane">${grid}${ob ? `<line x1="${L}" x2="${W - 4}" y1="${sy(ob)}" y2="${sy(ob)}" class="ob"/><text x="${W - 6}" y="${sy(ob) - 5}" class="obl">obiettivo ${fmt(ob)} kg</text>` : ''}
      <polygon class="a" points="${sx(0)},${H - B} ${pts} ${sx(w.length - 1)},${H - B}"/><polyline class="l" points="${pts}"/>${w.map((v, i) => `<circle cx="${sx(i)}" cy="${sy(v)}" r="${i === w.length - 1 ? 4.5 : 3}" class="${i === w.length - 1 ? 'last' : ''}"/>`).join('')}
      <text x="${sx(0)}" y="${H - 5}" class="xl" text-anchor="start">${wkAgo(0)}</text><text x="${sx(w.length - 1)}" y="${H - 5}" class="xl" text-anchor="end">oggi</text></svg>` : ''}
    <p class="f-h">Circonferenze</p>${has ? `<div class="cm-g">${MEAS.map(([k, l]) => `<div class="cm" data-r="16"><small>${l}</small><b class="num">${x.cm[k] != null ? fmt(x.cm[k]) : '–'}<em>cm</em></b></div>`).join('')}</div>` : '<p class="vempty">Ancora nessuna: le scrivi tu, durante la visita.</p>'}
    <button type="button" class="btn tonal block tap" data-r="16" data-act="misura" data-id="${x.id}">${ic('plus', 18, 2.4)}Aggiungi le misure</button>`;
}
function clBody(x) {
  if (x.st === 'richiesta') return blk('cb-rich', 'chat', 'La richiesta', `${esc(x.pkg || x.goal)}${x.age && x.age !== '–' ? ` · ${x.age} anni` : ''}`, `<div class="req">${x.ask ? `<p><q>${esc(x.ask)}</q></p>` : ''}${x.pkg ? `<p>Ha scelto <b style="color:var(--tx)">${esc(x.pkg)}</b>${(() => { const k = S.pro.pk.find((y) => y.t === x.pkg); return k ? ` · ${fmtEur(k.p)}` : ''; })()}.</p>` : ''}
      <div class="two"><button type="button" class="btn danger tap" data-r="16" data-act="refuseAsk" data-id="${x.id}">Rifiuta</button><button type="button" class="btn green tap" data-r="16" data-act="take" data-id="${x.id}">Accetta</button></div></div>`, true) + notesBlk(x);
  if (x.st === 'attesa') { const pv = S.visits.filter((v) => v.cl === x.id && !v.done && (vAt(v) > new Date() || v.d === calToday())).sort((a, z) => vAt(a) - vAt(z))[0];
    return `${blk('cb-att', 'clock', 'La prima visita', pv ? `${cap(dRel(pv.d))} alle ${ht(pv.h)} · ${vState(pv) === 'past' ? 'da segnare' : pv.wh || 'Studio'}` : 'Ancora da fissare', `<div class="req">
      ${pv ? `<button type="button" class="vis tap tap-soft" data-r="16" data-act="visOpen" data-id="${pv.id}" style="--c:${C(x.c)}"><span class="t"><b>${ht(pv.h)}</b><small>${S.pro.prima} min</small></span><span class="ln"></span><span class="grow"><b>${cap(dRel(pv.d))}</b><small>${pv.ty} · ${pv.wh || 'Studio'}</small></span>${ic('chevR', 16, 2.2)}</button>`
        : `<p>Fissala tu: gli arriva un messaggio in chat con giorno e ora.</p><button type="button" class="btn green block tap" data-r="16" data-act="visit" data-id="${x.id}">${ic('calendar', 18, 2)}Fissa la prima visita</button>`}
      ${x.quest ? '' : `<p>Prima della visita mandagli il questionario: lo compila nella sua app e arrivi preparato.</p><button type="button" class="btn ${pv ? 'green' : 'tonal'} block tap" data-r="16" data-act="quest" data-id="${x.id}">${ic('send', 18, 2)}Manda il questionario</button>`}
      <button type="button" class="btn tonal block tap" data-r="16" data-act="activate" data-id="${x.id}">Attiva il percorso</button></div>`, true)}
      ${x.quest ? blk('cb-quest', 'list', 'Il suo questionario', `${questSub(x)} · chiesto ${dRel(x.quest.sent)}`, questHTML(x), true) : ''}${notesBlk(x)}`; }
  const dw = x.w.length > 1 ? x.w.at(-1) - x.w[0] : 0;
  const ob = x.obi; const lastW = x.w.at(-1); const obF = ob && ['peso', 'massa'].includes(ob.k) && lastW ? Math.max(0, Math.min(1, (lastW - ob.start) / ((ob.target - ob.start) || 1))) : null;
  const obBlk = blk('cb-obi', 'target', "L'obiettivo", ob ? `${ob.t}${obF != null ? ` · ${Math.round(obF * 100)}% della strada` : ''}` : 'Ancora da impostare',
    ob ? `<div class="obp" data-r="16"><b>${esc(ob.t)}</b><small>${obF != null ? `Da ${fmt(ob.start)} kg · oggi ${fmt(lastW)} kg · ` : ''}entro il ${dMon(ob.by)}</small>${obF != null ? `<span class="meter"><i style="transform:scaleX(${obF})"></i></span>` : ''}${ob.nota ? `<p>${esc(ob.nota)}</p>` : ''}</div>
      <button type="button" class="btn tonal block tap" data-r="16" data-act="obiCl" data-id="${x.id}">${ic('pencil', 18, 2)}Cambia l'obiettivo</button>`
      : `<p class="vempty">Fissalo con ${esc(first(x))}: lo vede in cima al suo Percorso, con la strada e il ritmo.</p><button type="button" class="btn green block tap" data-r="16" data-act="obiCl" data-id="${x.id}">Imposta l'obiettivo</button>`);
  const qq = qOf(x); const qBlk = (qq && QPARTS.some((pp) => qq.done[pp.id])) || x.quest ? blk('cb-quest', 'list', 'Il suo questionario', questSub(x), questHTML(x)) : '';
  const nS = clSessions(x).filter((q) => q.k.startsWith(calToday().slice(0, 7))).length;
  return `${blk('cb-brev', 'pulse', 'In breve', `Programma ${avg(x.adh)}% · allenamenti ${x.wk[0]} di ${x.wk[1]}`, brevHTML(x))}${obBlk}${qBlk}
    ${blk('cb-dieta', 'leaf', 'Dieta', `Programma seguito al ${avg(x.adh)}% · dal ${dMon(clStart(x))}`, `<div id="dm-${x.id}">${dietHTML(x)}</div>`)}
    ${blk('cb-all', 'dumbbell', 'Allenamento', `${plural(nS, 'seduta', 'sedute')} questo mese`, `<div id="am-${x.id}">${allHTML(x)}</div>`)}
    ${blk('cb-corpo', 'scale', 'Corpo', x.w.length ? `${fmt(x.w.at(-1))} kg${dw ? ` · ${dw > 0 ? '+' : '−'}${fmt(Math.abs(Math.round(dw * 10) / 10))} kg dall'inizio` : ''}` : 'Ancora nessuna misura', corpoHTML(x))}
    ${notesBlk(x)}`;
}
// le note private: per ogni cliente, anche prima della prima visita
const notesBlk = (x) => blk('cb-note', 'pencil', 'Note private', x.notes.length ? plural(x.notes.length, 'nota', 'note') : 'Le vedi solo tu', `<div class="nt-f"><textarea class="input" id="nt-t" maxlength="400" placeholder="Scrivi una nota su ${esc(first(x))}"></textarea>
      <button type="button" class="btn green block tap nt-go" data-r="16" data-act="noteAdd" data-id="${x.id}" hidden>${ic('check', 18, 2.4)}Salva la nota</button></div>
      ${x.notes.length ? `<div class="notes">${x.notes.map((n, i) => `<div class="note" data-r="16"><span>${esc(n.t)}<small>${esc(n.d)}</small></span><button type="button" class="rm-x tap" data-act="noteDel" data-i="${i}" data-id="${x.id}" aria-label="Elimina la nota">${ic('x', 14, 2.4)}</button></div>`).join('')}</div>` : ''}`);
function dmRe(x) { const b = $(`#dm-${x.id}`); if (!b) return; b.innerHTML = dietHTML(x); sqScan(b); }
function amRe(x) { const b = $(`#am-${x.id}`); if (!b) return; b.innerHTML = allHTML(x); sqScan(b); }
function clPage(x) {
  const st = { seguito: `Ti segue da ${x.since}`, richiesta: 'Richiesta nuova', attesa: 'In attesa della prima visita', archiviato: 'Archiviato' }[x.st];
  return `<div class="mr"><article class="meal ch" data-r="32" style="--mc:${C(x.c)}"><div class="meal-in">
      <button type="button" class="ch-who tap" data-act="clPub" data-id="${x.id}" aria-label="Il profilo di ${esc(x.n)}">${x.photo ? `<img class="pav" style="width:76px;height:76px;margin:4px auto 0" src="${x.photo}" alt="">` : avHTML(x.n, 'rgba(255,255,255,.45)', 76)}<h2>${esc(x.n)}</h2><span class="tag">@${esc(x.tag)}</span></button>
      <div class="mr-chips">${x.age && x.age !== '–' ? `<span class="chip-time">${x.age} anni</span>` : ''}<span class="chip-time">${esc(x.goal)}</span>${x.st === 'seguito' ? '' : `<span class="chip-time">${st}</span>`}</div>
      ${x.st === 'seguito' || x.st === 'attesa' ? `<div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="chat" data-id="${x.id}">${ic('chat', 18, 2)}Scrivi</button><button type="button" class="ib on-c tap" data-r="20" data-act="visit" data-id="${x.id}" aria-label="Fissa una visita">${ic('calendar', 22)}</button><button type="button" class="ib on-c tap" data-r="20" data-act="clPub" data-id="${x.id}" aria-label="Il suo profilo">${ic('user', 22)}</button></div>` : ''}
    </div></article>${clBody(x)}${x.st === 'seguito' && x.since ? `<p class="cl-since">Ti segue da ${esc(x.since)}${x.pkg ? ` · ${esc(x.pkg)}` : ''}</p>` : ''}</div>`;
}
// L'OBIETTIVO DEL CLIENTE: che cosa, il traguardo, entro quando, una nota. Al cliente arriva in chat e, se usa l'app
// in questo telefono, compare in cima al suo Percorso con «con Giulia»
const OBT = [['peso', 'Peso forma', 'kg'], ['massa', 'Più massa', 'kg'], ['vita', 'Girovita', 'cm'], ['costanza', 'Costanza', 'settimane'], ['altro', 'Altro', '']];
// le unità del traguardo libero (o scritta a mano)
const OBU = ['kg', 'cm', 'settimane', 'volte a settimana', 'km', 'minuti', '%'];
function sheetObiCl(id, k0 = null) {
  const x = cl(id); if (!x) return; const o = x.obi || {}; const k = k0 || o.k || 'peso'; ui.obk = k; const lastW = x.w.at(-1);
  const free = k === 'altro'; ui.obu = k0 && ui.obu != null ? ui.obu : (o.k === k && o.u) || (free ? 'settimane' : '');
  const keep = (sel) => $(sel)?.value;
  const what = keep('#oc-w') ?? (o.k === 'altro' ? o.what : ''); const tv = keep('#oc-t') ?? (o.k === k && o.target ? fmt(o.target) : ''); const by = keep('#oc-by') || o.by || dk(84); const nota = keep('#oc-n') ?? (o.nota || '');
  openSheet({ title: `L'obiettivo di ${esc(first(x))}`, sub: lastW ? `Oggi pesa ${fmt(lastW)} kg` : 'Ancora nessun peso',
    body: `${pbox('Che cosa', `<div class="chips">${OBT.map(([kk, l]) => `<button type="button" class="chip tap ${kk === k ? 'on' : ''}" data-act="obiK" data-k="${kk}" data-id="${x.id}" aria-pressed="${kk === k}">${l}</button>`).join('')}</div>
      ${free ? `<input class="input" id="oc-w" maxlength="60" value="${esc(what || '')}" placeholder="Es. Correre senza fermarsi, dormire 7 ore, 10 trazioni" autocomplete="off">` : ''}`)}
      ${pbox('Il traguardo', `<div class="fields"><label class="fld" data-r="16"><span>${free ? 'Quanto' : cap(OBT.find((q) => q[0] === k)[2])}</span><input id="oc-t" inputmode="decimal" value="${esc(tv)}" placeholder="${free ? '8' : k === 'costanza' ? '8' : lastW ? fmt(Math.round(k === 'massa' ? lastW + 3 : lastW - 4)) : '–'}" autocomplete="off"></label><label class="fld" data-r="16"><span>Entro</span><input id="oc-by" type="date" value="${by}"></label></div>
      ${free ? `<p class="f-h">Che cosa si conta</p><div class="chips sm">${OBU.map((u) => `<button type="button" class="chip tap ${ui.obu === u ? 'on' : ''}" data-act="obiU" data-u="${esc(u)}" data-id="${x.id}" aria-pressed="${ui.obu === u}">${u}</button>`).join('')}<button type="button" class="chip tap ${ui.obu && !OBU.includes(ui.obu) ? 'on' : ''}" data-act="obiU" data-u="" data-id="${x.id}">Scrivila tu</button></div>
        ${ui.obu === '' || (ui.obu && !OBU.includes(ui.obu)) ? `<input class="input" id="oc-u" maxlength="24" value="${esc(OBU.includes(ui.obu) ? '' : ui.obu || '')}" placeholder="Es. trazioni, ore di sonno, passi" autocomplete="off">` : ''}` : ''}`)}
      ${pbox('Una nota per lui', '<textarea class="input" id="oc-n" rows="2" maxlength="200" placeholder="Es. Prima la costanza, poi i chili">' + esc(nota) + '</textarea>', 'facoltativa')}
      <button type="button" class="btn green block tap" data-r="20" data-act="obiClSave" data-id="${x.id}">${x.obi ? 'Salva' : "Imposta l'obiettivo"}</button>
      ${x.obi ? `<button type="button" class="btn danger block tap" data-r="20" data-act="obiClDel" data-id="${x.id}">Togli l'obiettivo</button>` : ''}` });
}
function obiToApp(x) {
  if (!x || x.tag !== userTag()) return; let me = null; try { me = JSON.parse(localStorage.getItem('livness-profilo') || 'null'); } catch {} if (!me) return;
  const o = x.obi; me.obi = o ? { k: o.k, target: o.target, start: o.start, d0: o.d0, by: o.by, pro: proName(), nota: o.nota || '', ...(o.k === 'altro' ? { what: o.what, u: o.u } : {}) } : null; if (o && (o.k === 'peso' || o.k === 'massa')) me.goal = o.target;
  try { localStorage.setItem('livness-profilo', JSON.stringify(me)); } catch {}
}
function sheetQuest(id) {
  const x = cl(id); if (!x) return;
  openSheet({ title: 'Manda il questionario', sub: `${esc(first(x))} lo compila nella sua app prima della prima visita`,
    body: `${pbox('Cosa gli chiedi', `<div class="qlist">${QPARTS.map((pp) => { const done = qOf(x)?.done?.[pp.id];
      return done ? `<div class="opt row" data-r="20"><span class="grow"><b>${esc(pp.title)}</b><small>Già compilata: la trovi nella sua scheda</small></span><span class="check sm on" aria-hidden="true">${ic('check', 13, 2.6)}</span></div>`
        : `<button type="button" class="opt tap tap-soft on" data-r="20" data-act="qTg" data-k="${pp.id}" aria-pressed="true"><span class="grow"><b>${esc(pp.title)}</b><small>${esc(pp.sub)} · ${pp.minutes} min</small></span><span class="check sm on" aria-hidden="true">${ic('check', 13, 2.6)}</span></button>`; }).join('')}</div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="qSend" data-id="${x.id}">${ic('send', 18, 2)}Manda il questionario</button>
      <button type="button" data-r="20" class="btn ghost center tap" data-act="close">Più tardi</button>` });
}
// una pagina sopra le parti (la scheda di un cliente, le impostazioni, l'agenda, i piani)
function topForPage() { setTopActions(({ cl: [{ ic: 'chat', label: 'Scrivi', act: 'chatX' }, { ic: 'more', label: 'Altro', act: 'clMore' }], set: [{ ic: 'sun', label: 'Aspetto', act: 'theme0' }, { ic: 'user', label: 'Account', act: 'account' }], ag: AGACTS, piani: PIACTS })[ui.page] || [], false); }
function showPage(html, acts, kind) {
  const el = $('#mreel'); el.innerHTML = html; sqScan(el);
  if (!el.classList.contains('on')) {
    navPush(closePage); el.scrollTop = 0;
    if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 60, easing: SPRING_SOFT, fill: 'backwards' }));
  }
  ui.page = kind; el.classList.add('on'); document.documentElement.style.overflow = 'hidden'; document.documentElement.classList.add('det-on'); $('#b-back').classList.add('on');
  setTopActions(acts, false);
}
function closePage() {
  const el = $('#mreel'); if (!el.classList.contains('on')) return false;
  el.classList.remove('on'); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('det-on'); if (!$('#chatv').classList.contains('on')) $('#b-back').classList.remove('on');
  ui.cur = null; ui.page = null; topFor(); RENDER[ui.part](); syncDot(); return true;
}
function openCl(id) { const x = cl(id); if (!x) return; ntfSeen(`req:${id}`); ui.cur = id; Object.keys(ui.open).forEach((k) => { if (k.startsWith('cb-')) delete ui.open[k]; }); if (ui.am[id]) ui.am[id].all = false; showPage(clPage(x), [{ ic: 'chat', label: 'Scrivi', act: 'chatX' }, { ic: 'more', label: 'Altro', act: 'clMore' }], 'cl'); }
function reCl() { if (ui.page !== 'cl') return; const el = $('#mreel'); const y = el.scrollTop; const x = cl(ui.cur); if (!x) return; el.innerHTML = clPage(x); sqScan(el); el.scrollTop = y; }
function dropPage() { if (!$('#mreel').classList.contains('on')) return; closePage(); navDrop((f) => f === closePage); }
function leaveOverlays() { closePerson(); if (ui.chat) { closeChatV(); navDrop((f) => f === closeChatV); } dropPage(); }

// =============================================================================
// le parti, i tasti in alto, gli avvisi
// =============================================================================
const PARTS = ['home', 'clienti', 'messaggi', 'profilo'];
const RENDER = { home: renderHome, clienti: renderClienti, messaggi: renderMessaggi, profilo: renderProfilo };
const TOP = {
  home: () => (ui.wEdit === 'home' ? [{ ic: 'plus', label: 'Aggiungi un widget', act: 'wAdd' }, { ic: 'check', label: 'Fine', act: 'wDone' }] : [{ ic: 'plus', label: 'Nuova visita o nuovo cliente', act: 'newMenu' }, { ic: 'calendar', label: "L'agenda", act: 'openAg' }]),
  clienti: () => [{ ic: 'plus', label: 'Nuovo cliente', act: 'newCl' }, { ic: 'calendar', label: "L'agenda", act: 'openAg' }],
  messaggi: () => [{ ic: 'archive', label: ui.cha ? 'Torna ai messaggi' : 'Le chat archiviate', act: 'chArch', on: Boolean(ui.cha) }, { ic: 'plus', label: 'Nuova chat', act: 'newChat' }],
  profilo: () => (ui.wEdit === 'profilo' ? [{ ic: 'plus', label: 'Aggiungi un widget', act: 'wAdd' }, { ic: 'check', label: 'Fine', act: 'wDone' }] : [{ ic: 'eye', label: 'Il tuo profilo pubblico', act: 'pub' }, { ic: 'gear', label: 'Impostazioni', act: 'settings' }]),
};
const topFor = () => setTopActions(TOP[ui.part](), false);
const syncDot = () => { const d = $('#msg-dot'); if (d) d.hidden = !unreadN() || ui.part === 'messaggi'; ntfBadge(); };
function redrawAll() {
  RENDER[ui.part]();
  if (ui.page === 'cl') reCl(); else if (ui.page === 'ag') agRe(); else if (ui.page === 'piani') piRe();
  pubRefresh();
  syncDot();
}
let reelOn = false;
function showPart(v, anim = true) {
  if (!reelOn) { reelOn = true; let raf = 0; addEventListener('scroll', () => { if (ui.part !== 'home') return; cancelAnimationFrame(raf); raf = requestAnimationFrame(syncPage); }, { passive: true }); }
  if (!PARTS.includes(v)) v = 'home'; const from = ui.part; ui.part = v; if (from !== v) ui.wEdit = null;
  PARTS.forEach((k) => { $(`#v-${k}`).hidden = k !== v; }); RENDER[v](); segsIn($(`#v-${v}`)); topFor(); syncDot();
  document.documentElement.classList.toggle('reel-on', v === 'home'); if (v !== 'home') document.documentElement.classList.remove('reel-free'); else requestAnimationFrame(syncPage);
  nbSet(PARTS.indexOf(v), anim && from !== v);
  if (anim && from !== v) { scrollTo({ top: 0 }); if (!reduce) [...$(`#v-${v}`).children].slice(0, 6).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: i * 40, easing: SPRING_SOFT, fill: 'backwards' })); }
  history.replaceState(null, '', v === 'home' ? location.pathname + location.search : `${location.search}#${v}`);
}
function notifRows() {
  const req = richieste(); const un = S.clients.filter((x) => x.unread); const t = vts(calToday()).filter((v) => v.cl && !v.done && vAt(v) > new Date());
  return [...req.map((x) => ({ id: `req:${x.id}`, cat: 'Richieste', i: 'users', t: `Richiesta da ${x.n}`, s: x.pkg || 'Vuole essere seguito da te', go: `fn:cl:${x.id}` })), ...un.map((x) => ({ id: `chat:${x.id}`, cat: 'Messaggi', i: 'chat', t: `${x.unread > 1 ? `${x.unread} messaggi` : 'Un messaggio'} da ${x.n}`, s: (S.msgs[x.id] || []).filter((m) => !m.me).at(-1)?.t?.slice(0, 60) || 'Tocca per leggerlo', go: `fn:chat:${x.id}` })),
    ...t.map((v) => ({ id: `vis:${calToday()}:${v.h}:${v.cl}`, cat: 'Agenda', i: v.wh === 'Online' ? 'video' : 'pin', t: `Alle ${ht(v.h)}: ${cl(v.cl).n}`, s: `${v.ty} · ${v.wh}`, go: 'fn:ag:' }))];
}
// toccando un avviso dello Studio (ds.js lo segna come visto, poi chiama questa): apri la cosa giusta
function ntfOpen(g) { const [k, id] = g.split(':'); leaveOverlays();
  if (k === 'chat') openChat(id); else if (k === 'cl') openCl(id); else if (k === 'ag') openAgenda(); }
// i contorni arrotondati si ricalcolano per ogni cosa che compare nella pagina (chat, sezioni, finestre)
(() => { const q = new Set(); let on = false;
  new MutationObserver((ms) => { ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) q.add(n.parentElement || document); })); if (on) return; on = true;
    queueMicrotask(() => { on = false; q.forEach((p) => { if (p.isConnected) sqScan(p); }); q.clear(); }); }).observe(document.body, { childList: true, subtree: true }); })();
// «Modifica widget» nella Home e nel Profilo
function setWEdit(v) { ui.wEdit = v; RENDER[ui.part](); topFor(); toast(v ? 'Tieni premuta una sezione e spostala' : 'Widget salvati'); }
function sheetWAdd() {
  const home = ui.part === 'home'; const list = home ? hwList() : pwList(); const D = home ? HW : PWD; const off = list.filter((w) => !w.on);
  openSheet({ title: 'Aggiungi un widget', body: off.length ? `<div class="opts">${off.map((w) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="wShow" data-w="${w.k}"><span class="ico">${ic(D[w.k].i, 20)}</span><span class="grow"><b>${D[w.k].t}</b></span>${ic('plus', 20, 2.2)}</button>`).join('')}</div>` : '<p class="ptxt">Ci sono già tutti.</p>' });
}
// ridimensiona una foto prima di salvarla (il telefono ha poco spazio per il prototipo)
function readImg(file, max, cb) {
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.82)); }; im.src = r.result; };
  r.readAsDataURL(file);
}
// mandare un file al cliente (la dieta, una scheda): resta nella sua scheda e gli arriva in chat
document.addEventListener('change', (e) => {
  const t = e.target; if (!t.matches?.('[data-send]') || !t.files?.[0]) return; const x = cl(t.dataset.id); const f = t.files[0]; if (!x) return;
  const kind = t.dataset.send; S.files ||= {}; (S.files[x.id] ||= []).unshift({ kind, n: f.name, kb: Math.max(1, Math.round(f.size / 1024)), d: calToday(), url: URL.createObjectURL(f) });
  say(x.id, `Ti ho mandato ${kind === 'dieta' ? 'la dieta' : 'una scheda'}: «${f.name}». La trovi qui in chat, aprila quando vuoi.`);
  const keep = S.files[x.id].map((q) => q.url); S.files[x.id].forEach((q) => { delete q.url; }); saveS(); S.files[x.id].forEach((q, i) => { q.url = keep[i]; });
  t.value = ''; if (kind === 'dieta') dmRe(x); else amRe(x); toast(`${kind === 'dieta' ? 'Dieta' : 'Scheda'} mandata a ${first(x)}: la vede in chat`);
});
// le note private: «Salva la nota» compare solo quando c'è qualcosa di scritto
document.addEventListener('input', (e) => { const b = e.target.id === 'nt-t' ? $('.nt-go') : e.target.id === 'ph-c' ? $('.ph-go') : null; if (b) b.hidden = !e.target.value.trim(); });
document.addEventListener('change', (e) => {
  const f = e.target.files?.[0]; if (!f) return;
  if (e.target.id === 'me-file' || e.target.id === 'st-file') readImg(f, 360, (src) => { S.pro.photo = src; saveS(); redrawAll(); toast('Foto cambiata'); });
  if (e.target.id === 'gal-file') readImg(f, 700, (src) => { if (S.pro.gallery.length < 9) S.pro.gallery.push({ src }); saveS(); redrawAll(); toast('Foto aggiunta'); });
});

// =============================================================================
// Tocchi
// =============================================================================
const sheetOn = () => $('#sheet').classList.contains('on');
const later = (fn) => { if (sheetOn()) { closeSheet(); setTimeout(fn, 280); } else fn(); };
const confirmSheet = (title, sub, label, act, id = '', keep = 'Annulla') => openSheet({ title, sub, body: `<button type="button" class="btn danger block tap" data-r="20" data-act="${act}" ${id ? `data-id="${id}"` : ''}>${label}</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">${keep}</button>` });
function linkApp(x, on) {
  // se il cliente è chi usa l'app in questo telefono: nell'app ti trova tra «Chi ti segue», e la richiesta sparisce
  if (!x || x.tag !== userTag()) return;
  let mine = myPros().filter((n) => n !== proName()); if (on) mine.push(proName()); try { localStorage.setItem('livness-miei-pro', JSON.stringify(mine)); } catch {}
  try { localStorage.setItem(PRO_REQ_KEY, JSON.stringify(proReqs().filter((r) => r.tag !== S.pro.tag))); } catch {}
}
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.nb-t[data-st]'); if (tab) { leaveOverlays(); showPart(tab.dataset.st); return; }
  const fold = e.target.closest('[data-fold]'); if (fold) { toggleBlock(fold); ui.open[fold.dataset.fold] = !$(`#${fold.dataset.fold}`).classList.contains('closed'); return; }
  const el = e.target.closest('[data-act]'); if (!el) return; const d = el.dataset;
  const x = (d.id && cl(d.id)) || (ui.cur ? cl(ui.cur) : ui.chat ? cl(ui.chat) : null);
  switch (d.act) {
    case 'close': closeSheet(); break;
    case 'back': navBack(() => { if ($('#chatv').classList.contains('on')) closeChatV(); else closePage(); }); break;
    case 'cf': ui.cf = d.v; renderClienti(); break;
    case 'mnProg': { const seg = seguiti().slice().sort((a1, a2) => avg(a2.adh) - avg(a1.adh)); const ad = seg.length ? avg(seg.map((y) => avg(y.adh))) : 0;
      const row = (y, i) => `<button type="button" class="mn-p tap tap-soft" data-r="18" data-act="openCl" data-id="${y.id}">${i === 0 ? `<span class="mn-cup">${ic('trophy', 18, 2)}</span>` : avOf(y, 40)}<span class="grow"><b>${esc(y.n)}</b><span class="mn-pb"><i style="transform:scaleX(${avg(y.adh) / 100});background:${pctCol(avg(y.adh))}"></i></span></span><b class="num mn-pv">${avg(y.adh)}%</b></button>`;
      const hi = seg.filter((y) => avg(y.adh) >= 75); const lo = seg.filter((y) => avg(y.adh) < 75);
      openSheet({ title: 'Il programma seguito', sub: `In media ${ad}% negli ultimi 7 giorni`,
        body: `<p class="ptxt">È quanto i tuoi clienti seguono il piano che hai dato: i pasti segnati come mangiati sul totale dei pasti del piano, giorno per giorno. Sopra il 75% va bene; sotto conviene sentirli.</p>
          ${seg[0] ? `<div class="mn-best" data-r="20"><span class="mn-cup">${ic('trophy', 20, 2)}</span><span class="grow"><small>Il più costante del mese</small><b>${esc(seg[0].n)} · ${avg(seg[0].adh)}%</b></span></div>` : ''}
          ${hi.length ? pbox('Lo seguono bene', `<div class="mn-pl">${hi.map(row).join('')}</div>`, `${hi.length}`) : ''}
          ${lo.length ? pbox('Da sentire', `<div class="mn-pl">${lo.map((y) => row(y, 1)).join('')}</div>`, `${lo.length}`) : ''}` }); break; }
    case 'ad': ui.adk = d.k; { const blkEl = $('#hw-agenda'); const tmp = document.createElement('div'); tmp.innerHTML = hwBody('agenda'); const nb = tmp.firstElementChild; blkEl.replaceWith(nb); sqScan(nb); } break;
    case 'toP2': $('#p-w').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); break;
    case 'vSel': selVisit(d.id); break;
    case 'vDone': { const v = S.visits.find((y) => y.id === d.id); if (!v) break; v.done = !v.done; saveS(); if (sheetOn()) closeSheet(); if (v.done) navigator.vibrate?.(8); redrawAll(); toast(v.done ? `${v.cl ? 'Visita' : 'Impegno'} fatto` : 'Da fare'); break; }
    case 'openAg': later(() => { if (ui.page && ui.page !== 'ag') dropPage(); openAgenda(); }); break;
    case 'agToday': agSel(calToday()); agRe(); break;
    case 'agDay': if (ui.page !== 'ag') { later(() => openAgenda(d.k)); break; } agSel(d.k); break;
    case 'agStep': AG.sel = ymd(addD(dOf(AG.sel), Number(d.n))); AG.month = AG.sel.slice(0, 7); agRe(); break;
    case 'agMonth': { const [y, m] = AG.month.split('-').map(Number); AG.month = ymd(new Date(y, m - 1 + Number(d.n), 1, 12)).slice(0, 7); agRe(); break; }
    case 'seg': { const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); liquid($('.seg-ind', segEl), el);
      if (d.name === 'agv') { AG.view = d.v === 'Mese' ? 'mese' : 'giorni'; const t = $('#ag-top'); t.innerHTML = AG.view === 'mese' ? agMonth() : agWeek(); sqScan(t); }
      if (d.name === 'ciclo') { ui.ciclo = d.v === 'Al mese' ? 'mese' : 'anno'; setTimeout(piRe, 220); }
      break; }
    // i clienti
    case 'openCl': later(() => { closePerson(); if (ui.chat) { closeChatV(); navDrop((f) => f === closeChatV); } if (ui.page && ui.page !== 'cl') dropPage(); openCl(d.id); }); break;
    case 'clPub': if (x) later(() => openClientPub(x)); break;
    case 'ppCl': { const id = d.id; closePerson(); if (ui.chat) { closeChatV(); navDrop((f) => f === closeChatV); } setTimeout(() => { if (ui.page !== 'cl' || ui.cur !== id) { if (ui.page) dropPage(); openCl(id); } }, 260); break; }
    case 'ppChat': { const id = d.id; closePerson(); setTimeout(() => { if (ui.chat !== id) openChat(id); }, 260); break; }
    case 'chat': case 'chatX': { const id = d.id || x?.id; later(() => openChat(id)); break; }
    case 'chatS': closeSheet(); setTimeout(() => openChat(d.id), 280); break;
    case 'chatCl': { const id = ui.chat; navBack(closeChatV); setTimeout(() => { if (ui.page !== 'cl') openCl(id); }, 300); break; }
    case 'newChat': sheetNewChat(); break;
    case 'chDel': chDelS(d.k); break;
    case 'chFav': { const x = cl(d.k); if (!x) break; x.fav = !x.fav; saveS(); sw3Done(d.k, false, renderMessaggi); toast(x.fav ? 'Tra le preferite: sta in cima' : 'Tolta dalle preferite'); break; }
    case 'chArchSw': { S.arch ||= []; const on = S.arch.includes(d.k); S.arch = on ? S.arch.filter((k) => k !== d.k) : [...S.arch, d.k]; saveS(); sw3Done(d.k, true, () => { renderMessaggi(); topFor(); }); toast(on ? 'Chat riportata tra le altre' : 'Chat archiviata'); break; }
    case 'chArch': ui.cha = !ui.cha; renderMessaggi(); topFor(); scrollTo({ top: 0 }); break;
    case 'chArchOne': { S.arch ||= []; const on = S.arch.includes(d.id); S.arch = on ? S.arch.filter((k) => k !== d.id) : [...S.arch, d.id]; saveS(); renderMessaggi(); topFor(); toast(on ? 'Chat riportata tra le altre' : 'Chat archiviata'); break; }
    case 'chRead': { const x = cl(d.id); x.unread = x.unread ? 0 : 1; saveS(); renderMessaggi(); syncDot(); break; }
    case 'take': { const c = cl(d.id); if (!c) break; if (!roomFor()) break; c.st = 'attesa';
      say(c.id, `Ciao ${first(c)}, ti seguo volentieri! Ti scrivo a breve giorno e ora della prima visita.`); linkApp(c, true); saveS(); redrawAll(); toast(`${c.n}: richiesta accettata · ora fissa la prima visita`);
      const f = firstFree(); later(() => { sheetVisit(c.id, f.d); ui.nv.h = f.h; drawVisit(); }); break; }
    case 'refuseAsk': { const c = cl(d.id); if (c) confirmSheet(`Rifiuti ${esc(first(c))}?`, 'Gli arriva un messaggio gentile: puoi suggerirgli un collega', 'Rifiuta la richiesta', 'refuse', c.id); break; }
    case 'refuse': { const c = cl(d.id); if (!c) break; linkApp(c, false); S.clients = S.clients.filter((y) => y !== c); S.visits = S.visits.filter((v) => v.cl !== c.id); delete S.msgs[c.id]; saveS(); closeSheet(); if (ui.page === 'cl') navBack(closePage); else redrawAll(); toast(`Richiesta di ${c.n} rifiutata`); break; }
    case 'quest': { const c = cl(d.id); if (c?.tag === userTag() && qComplete()) { c.quest = { sent: calToday(), parts: QPARTS.map((pp) => pp.id) }; saveS(); reCl(); toast(`${first(c)} l'ha già compilato: lo trovi nella sua scheda`); break; } sheetQuest(d.id); break; }
    case 'obiCl': later(() => sheetObiCl(d.id)); break;
    case 'obiK': { if (d.k !== ui.obk) { ui.obu = null; if ($('#oc-t')) $('#oc-t').value = ''; } sheetObiCl(d.id, d.k); break; }
    case 'obiU': ui.obu = d.u; sheetObiCl(d.id, ui.obk); if (!d.u) setTimeout(() => $('#oc-u')?.focus(), 80); break;
    case 'obiClSave': { const c = cl(d.id); const k = ui.obk || 'peso'; const t = Number(String($('#oc-t').value).replace(',', '.')); const by = $('#oc-by').value || dk(84);
      const what = ($('#oc-w')?.value || '').trim(); const u = k === 'altro' ? (($('#oc-u')?.value || '').trim() || ui.obu || '') : '';
      if (k === 'altro' && !what) { toast('Scrivi che cosa'); $('#oc-w')?.focus(); break; }
      if (!(t > 0)) { toast('Scrivi il traguardo'); $('#oc-t')?.focus(); break; }
      if (k === 'altro' && !u) { toast('Scegli che cosa si conta'); break; }
      const lab = { peso: `Arrivare a ${fmt(t)} kg`, massa: `Arrivare a ${fmt(t)} kg`, vita: `Girovita a ${fmt(t)} cm`, costanza: `${t} settimane di fila`, altro: `${cap(what)}: ${fmt(t)} ${u}` }[k];
      c.obi = { k, target: t, start: k === 'costanza' || k === 'altro' ? 0 : (k === 'vita' ? c.cm?.vita : c.w.at(-1)) || t, d0: calToday(), by, nota: $('#oc-n').value.trim(), t: lab, ...(k === 'altro' ? { what, u } : {}) };
      say(c.id, `Ti ho impostato l'obiettivo: ${lab.toLowerCase()} entro il ${dMon(by)}.${c.obi.nota ? ` ${c.obi.nota}` : ''} Lo trovi in cima al tuo Percorso.`); obiToApp(c); saveS(); closeSheet(); reCl(); toast(`Obiettivo di ${first(c)} salvato`); break; }
    case 'obiClDel': { const c = cl(d.id); c.obi = null; obiToApp(c); saveS(); closeSheet(); reCl(); toast('Obiettivo tolto'); break; }
    case 'qTg': { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); $('.check', el)?.classList.toggle('on', on); break; }
    case 'qSend': { const parts = $$('#sheet .qlist [data-act="qTg"].on').map((b) => b.dataset.k); if (!parts.length) { toast('Scegli almeno una parte'); break; } const min = QPARTS.filter((pp) => parts.includes(pp.id)).reduce((n, pp) => n + pp.minutes, 0);
      x.quest = { sent: calToday(), parts }; say(x.id, `Ti ho mandato il questionario (${plural(parts.length, 'parte', 'parti')}, circa ${min} minuti): lo trovi nella tua app, compilalo prima della visita.`); saveS(); closeSheet(); redrawAll(); toast(`Questionario mandato a ${first(x)}`); break; }
    case 'questRem': { const qq = qOf(x); const left = qAsked(x).filter((pp) => !qq?.done?.[pp.id]); say(x.id, `Ti ricordo il questionario: mancano ${left.map((pp) => `«${pp.title}»`).join(', ')}. Ci metti pochi minuti e alla visita arriviamo preparati.`); saveS(); toast(`Promemoria mandato a ${first(x)}`); break; }
    case 'activate': { const c = cl(d.id); if (!roomFor()) break; c.st = 'seguito'; c.since = CAL_MESI[new Date().getMonth()]; c.adh = [100, 100, 100]; c.wk = [0, 3]; c.meals = [['colazione', DISHES.colazione[0], ''], ['pranzo', DISHES.pranzo[0], ''], ['cena', DISHES.cena[0], '']]; linkApp(c, true); saveS(); redrawAll(); toast(`Percorso di ${c.n} attivo`); break; }
    case 'archC': case 'archX': { const c = cl(d.id) || x; c.st = 'archiviato'; linkApp(c, false); saveS(); redrawAll(); toast(`${c.n}: archiviato`); break; }
    case 'riprX': if (!roomFor()) break; x.st = 'seguito'; linkApp(x, true); saveS(); redrawAll(); toast(`${x.n}: lo segui di nuovo`); break;
    case 'clMore': openTopMenu(el, [{ i: 'user', t: 'Il suo profilo', act: 'clPub' }, { i: 'chat', t: 'Scrivi', act: 'chatX' }, { i: 'calendar', t: 'Fissa una visita', act: 'visitX' }, ...(x.st === 'seguito' ? [{ i: 'archive', t: 'Archivia', s: 'Il percorso finisce', act: 'archX', danger: true }] : x.st === 'archiviato' ? [{ i: 'undo', t: 'Riprendi', s: 'Lo segui di nuovo', act: 'riprX' }] : [])]); break;
    // le visite
    case 'visit': case 'visitX': { const id = d.id || x?.id; later(() => sheetVisit(id)); break; }
    case 'newVisit': { const k = d.k || null; const h = d.h || null; later(() => { sheetVisit(null, k); if (h) { ui.nv.h = h; drawVisit(); } }); break; }
    case 'visOpen': { const v = S.visits.find((y) => y.id === d.id); if (!v) break; const c = v.cl && cl(v.cl);
      const orow = (act, i, t, s, id) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="${act}" data-id="${id}"><span class="ico">${ic(i, 20)}</span><span class="grow"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${ic('chevR', 16, 2.2)}</button>`;
      later(() => openSheet({ title: esc(c ? c.n : v.own), sub: `${v.ty} · ${cap(dRel(v.d))} alle ${ht(v.h)}${v.wh ? ` · ${v.wh}` : ''}`, body: `<div class="opts">${c ? `${orow('openCl', 'user', 'Apri la scheda', '', c.id)}${orow('chat', 'chat', 'Scrivi', '', c.id)}` : ''}${orow('vMove', 'swap', 'Sposta la visita', 'Un altro giorno o un altro orario', v.id)}${orow('vTime', 'clock', "Cambia l'orario", 'Lo stesso giorno', v.id)}</div>
        <button type="button" class="btn ${v.done ? 'tonal' : 'green'} block tap" data-r="20" data-act="vDone" data-id="${v.id}">${v.done ? 'Non ancora fatta' : 'Segna come fatta'}</button>
        <button type="button" class="btn danger block tap" data-r="20" data-act="visDel" data-id="${v.id}">Elimina ${v.cl ? 'la visita' : "l'impegno"}</button>` })); break; }
    case 'vMove': later(() => sheetMove(d.id, 'day')); break;
    case 'vTime': later(() => sheetMove(d.id, 'time')); break;
    case 'mvD': $$('#sheet [data-act="mvD"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); $('#mv-d').value = d.v; break;
    case 'mvSave': { const v = S.visits.find((y) => y.id === ui.mv.id); const nd = $('#mv-d')?.value || v.d; const nh = $('#mv-h').value; if (!nd || !nh) { toast('Scegli giorno e ora'); break; } const moved = nd !== v.d || hh(v.h) !== nh; v.d = nd; v.h = nh; if (v.cl && moved) say(v.cl, `Ho spostato la visita: ${dRel(v.d)} alle ${ht(v.h)}.`); saveS(); afterVisit(`Spostata: ${dRel(v.d)} alle ${ht(v.h)}`); break; }
    case 'visDel': { const v = S.visits.find((y) => y.id === d.id); S.visits = S.visits.filter((y) => y.id !== d.id); if (v?.cl && !v.done) say(v.cl, `Ho annullato la visita di ${dRel(v.d)}: ci sentiamo in chat per un'altra data.`); if (ui.vsel === d.id) ui.vsel = null; saveS(); afterVisit(v?.cl ? 'Visita eliminata' : 'Impegno eliminato'); break; }
    case 'tg': { const g = d.g; const on = el.classList.contains('on');
      if (d.one) $$(`#sheet [data-g="${g}"]`).forEach((b) => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', String(b === el)); });
      else { el.classList.toggle('on', !on); el.setAttribute('aria-pressed', String(!on)); } break; }
    case 'nvPick': keepNv(); ui.nv.cl = d.id; ui.nv.nw = ''; { const c = cl(d.id); if (c.st === 'attesa') ui.nv.ty = 'Prima visita'; else if (ui.nv.ty === 'Prima visita' && c.st === 'seguito') ui.nv.ty = 'Controllo'; } drawVisit(); break;
    case 'nvNew': keepNv(); ui.nv.nw = ui.nv.q.trim().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, (m) => m.toUpperCase()); ui.nv.cl = null; drawVisit(); break;
    case 'nvClX': keepNv(); ui.nv.cl = null; ui.nv.nw = ''; drawVisit(); setTimeout(() => $('#nv-q')?.focus(), 200); break;
    case 'nvTy': keepNv(); ui.nv.ty = d.v; if (d.v !== 'Prima visita' && ui.nv.nw) ui.nv.nw = ''; drawVisit(); break;
    case 'nvWh': keepNv(); ui.nv.wh = d.v; drawVisit(); break;
    case 'nvSave': { keepNv(); const nv = ui.nv; const own = nv.ty === 'Impegno';
      if (own && !nv.own.trim()) { toast('Scrivi il titolo'); break; }
      if (!own && !nv.cl && !nv.nw) { toast(nv.ty === 'Prima visita' ? 'Scrivi con chi, o scegli un cliente' : 'Scegli il cliente'); $('#nv-q')?.focus(); break; }
      if (!nv.d || !nv.h) { toast('Scegli giorno e ora'); break; }
      if (!own && nv.nw) { const id = `c${Date.now()}`; S.clients.push({ id, n: nv.nw, tag: '', age: '–', goal: 'Da definire', since: '', c: 1 + (S.clients.length % 6), st: 'attesa', adh: [], wk: [0, 0], w: [], cm: {}, unread: 0, meals: [], sess: [], notes: [] }); nv.cl = id; }
      const v = own ? { id: `v${Date.now()}`, d: nv.d, h: nv.h, own: nv.own.trim(), ty: 'Impegno', wh: '' } : { id: `v${Date.now()}`, d: nv.d, h: nv.h, cl: nv.cl, ty: nv.ty, wh: nv.wh }; S.visits.push(v);
      if (!own && cl(nv.cl).tag) say(nv.cl, `Ti ho fissato una visita (${nv.ty.toLowerCase()}, ${nv.wh === 'Online' ? 'online' : 'in studio'}): ${dRel(nv.d)} alle ${ht(nv.h)}.`);
      saveS(); ui.adk = nv.d; if (nv.d === calToday()) ui.vsel = v.id; if (ui.page === 'ag') AG.sel = nv.d;
      afterVisit(nv.nw ? `Fissato con ${nv.nw}: mandagli il tuo codice per collegarvi` : `Fissato: ${dRel(nv.d)} alle ${ht(nv.h)}`); break; }
    // la dieta, le schede, le misure, le note
    case 'mealEdit': { const i = Number(d.i); const [s] = x.meals[i]; openSheet({ title: `Cambia ${SLOT[s][0].toLowerCase()}`, sub: `Per ${esc(first(x))}: lo vede subito nella sua dieta`, body: `<div class="opts">${DISHES[s].map((n) => `<button type="button" class="opt tap tap-soft ${x.meals[i][1] === n ? 'on' : ''}" data-r="20" data-act="mealPick" data-i="${i}" data-id="${x.id}" data-n="${esc(n)}"><span class="grow"><b>${esc(n)}</b></span><span class="radio"></span></button>`).join('')}</div>` }); break; }
    case 'mealPick': { const i = Number(d.i); x.meals[i][1] = d.n; say(x.id, `Ti ho cambiato ${SLOT[x.meals[i][0]][0].toLowerCase()}: ${d.n}.`); saveS(); closeSheet(); reCl(); toast('Piatto cambiato: gli è arrivato in chat'); break; }
    case 'schedaSend': openSheet({ title: 'Manda una scheda', sub: `A ${esc(x.n)}`, body: `<div class="opts">${SCHEDE.map((n) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="schedaPick" data-id="${x.id}" data-n="${esc(n)}"><span class="ico">${ic('dumbbell', 20)}</span><span class="grow"><b>${esc(n)}</b></span>${ic('send', 18, 2)}</button>`).join('')}</div>` }); break;
    case 'schedaPick': say(x.id, `Ti ho mandato una scheda nuova: ${d.n}.`); S.files ||= {}; (S.files[x.id] ||= []).unshift({ kind: 'scheda', n: d.n, d: calToday(), lib: true }); saveS(); closeSheet(); amRe(x); toast(`${d.n}: mandata a ${first(x)}`); break;
    case 'misura': openSheet({ title: 'Le misure di oggi', sub: `${esc(x.n)} · scrivi solo quelle che hai preso`,
      body: `${pbox('Peso', `<div class="fields one"><label class="fld" data-r="16"><span>Chili</span><input data-m="peso" inputmode="decimal" placeholder="${x.w.length ? fmt(x.w.at(-1)) : '–'}" autocomplete="off"></label></div>`)}
        ${pbox('Circonferenze', `<div class="fields">${MEAS.map(([k, l]) => `<label class="fld" data-r="16"><span>${l} (cm)</span><input data-m="${k}" inputmode="decimal" placeholder="${x.cm?.[k] != null ? fmt(x.cm[k]) : '–'}" autocomplete="off"></label>`).join('')}</div>`)}
        <button type="button" class="btn green block tap" data-r="20" data-act="misuraOk" data-id="${x.id}">Salva</button>` }); break;
    case 'misuraOk': { const v = {}; $$('#sheet [data-m]').forEach((i) => { const n = Number(String(i.value).replace(',', '.')); if (i.value.trim() && n > 0) v[i.dataset.m] = n; });
      if (!Object.keys(v).length) { toast('Scrivi almeno una misura'); break; }
      if (v.peso && (v.peso < 30 || v.peso > 250)) { toast('Scrivi un peso valido'); break; }
      if (v.peso) x.w.push(v.peso); x.cm = x.cm || {}; MEAS.forEach(([k]) => { if (v[k]) x.cm[k] = v[k]; }); saveS(); closeSheet(); reCl(); toast('Misure salvate'); break; }
    case 'noteAdd': { const t = $('#nt-t').value.trim(); if (!t) { $('#nt-t').focus(); break; } x.notes.unshift({ t, d: `${new Date().getDate()} ${CAL_MESI[new Date().getMonth()]}` }); saveS(); reCl(); toast('Nota salvata'); break; }
    case 'dmDay': ui.dm[x.id].k = d.k; dmRe(x); break;
    case 'dmMonth': { const st = ui.dm[x.id]; const [y, m] = st.m.split('-').map(Number); st.m = ymd(new Date(y, m - 1 + Number(d.n), 1, 12)).slice(0, 7); const last = `${st.m}-${String(new Date(y, m + Number(d.n), 0).getDate()).padStart(2, '0')}`; st.k = st.m === calToday().slice(0, 7) ? calToday() : last < clStart(x) ? clStart(x) : last; dmRe(x); break; }
    case 'amAll': { ui.am[x.id].all = !ui.am[x.id].all; amRe(x); const r = $('#mreel'); const top = $('#cb-all')?.getBoundingClientRect().top; if (r && top != null) r.scrollTo({ top: r.scrollTop + top - 76, behavior: reduce ? 'auto' : 'smooth' }); break; }
    case 'amDay': ui.am[x.id].k = d.k; amRe(x); break;
    case 'amMonth': { const st = ui.am[x.id]; const [y, m] = st.m.split('-').map(Number); st.m = ymd(new Date(y, m - 1 + Number(d.n), 1, 12)).slice(0, 7); st.k = null; amRe(x); break; }
    case 'sesOpen': sheetSes(x, d.k); break;
    case 'phView': ui.att = { src: d.src, video: d.v === '1', cap: d.t || '' }; openSheet({ title: esc(d.t || 'La foto'), sub: x ? `Commentala: arriva a ${esc(first(x))} in chat, con ${d.v === '1' ? 'il video' : 'la foto'}` : '',
      body: `<div class="ph-wrap" data-r="20"><img class="ph-big" src="${esc(d.src)}" alt="">${d.v === '1' ? `<i class="ph-v">${ic('play', 13, 2.6)}Video</i>` : ''}</div>
        ${x ? `<textarea class="input" id="ph-c" rows="2" maxlength="400" placeholder="Scrivi un commento per ${esc(first(x))}…"></textarea>
        <button type="button" class="btn green block tap ph-go" data-r="20" data-act="phSend" data-id="${x.id}" hidden>${ic('send', 18, 2)}Manda a ${esc(first(x))}</button>` : ''}` }); break;
    case 'phSend': { const t = ($('#ph-c')?.value || '').trim(); if (!t || !ui.att) break; say(x.id, t, { src: ui.att.src, video: ui.att.video, cap: ui.att.cap }); closeSheet(); toast(`Mandato a ${first(x)}: lo vede in chat con ${ui.att.video ? 'il video' : 'la foto'}`); ui.att = null; break; }
    case 'noteDel': x.notes.splice(Number(d.i), 1); saveS(); reCl(); toast('Nota eliminata'); break;
    // nuovo
    case 'newMenu': openTopMenu(el, [{ i: 'calendar', t: 'Nuova visita', s: "Nell'agenda", act: 'newVisit' }, { i: 'users', t: 'Nuovo cliente', s: 'Gli mandi il tuo codice', act: 'newCl' }]); break;
    case 'newCl': later(sheetCode); break;
    case 'copy': S.pro.codeSent = true; saveS(); navigator.clipboard?.writeText(d.v).then(() => toast('Codice copiato'), () => toast(d.v)); if (sheetOn()) closeSheet(); redrawAll(); break;
    case 'shareCode': S.pro.codeSent = true; saveS(); navigator.share?.({ text: `Seguimi su LIVnESS: nell'app scrivi il codice ${S.pro.code}` }).catch(() => {}); closeSheet(); redrawAll(); break;
    // il profilo
    case 'pub': openPub(); break;
    case 'pubClose': navBack(closePerson); break;
    case 'stPhoto': { $('#st-file')?.remove(); document.body.insertAdjacentHTML('beforeend', '<input type="file" accept="image/*" id="st-file" hidden>'); $('#st-file').click(); break; }
    case 'ePro': later(sheetPro); break;
    case 'eProOk': { const n = $('#ep-n').value.trim(); const c = $('#ep-c').value.trim(); if (!n) { toast('Scrivi il tuo nome'); break; }
      const al = $('#ep-al').value.trim(); const an = $('#ep-an').value.trim(); if (al && an.length < 3) { toast('Scrivi il numero di iscrizione: serve per verificarlo'); $('#ep-an').focus(); break; }
      const nuovo = al !== (S.pro.albo || '') || an !== (S.pro.alboN || '');
      Object.assign(S.pro, { nome: n, cognome: c, tipo: $('#sheet [data-g="tipo"].on')?.dataset.v || S.pro.tipo, bio: $('#ep-b').value.trim(), spec: $$('#sheet [data-g="spec"].on').map((b) => b.dataset.v), albo: al, alboN: an, ...(nuovo ? { alboOk: false } : {}) });
      saveS(); closeSheet(); redrawAll(); toast(nuovo && al ? 'Salvato: il titolo lo verifichiamo entro 48 ore' : 'Profilo salvato'); break; }
    case 'gal': { const g = S.pro.gallery[Number(d.k)]; if (!g) break; openSheet({ title: 'La tua foto', body: `<div class="gal-big" style="background-image:url(${g.src})"></div><button type="button" class="btn danger block tap" data-r="20" data-act="galDel" data-k="${d.k}">Elimina la foto</button>` }); break; }
    case 'galDel': S.pro.gallery.splice(Number(d.k), 1); saveS(); closeSheet(); redrawAll(); toast('Foto eliminata'); break;
    case 'eDove': sheetDove(); break;
    case 'eDoveOk': { const dv = $$('#sheet [data-g="dove"].on').map((b) => b.dataset.v); if (!dv.length) { toast('Scegli almeno una modalità'); break; } if (dv.includes('Studio') && !$('#ed-c').value.trim()) { toast('Scrivi la città dello studio'); break; } S.pro.dove = dv; S.pro.citta = $('#ed-c').value.trim(); saveS(); closeSheet(); redrawAll(); toast('Salvato'); break; }
    case 'eOrari': later(sheetOrari); break;
    case 'eOrariOk': { const g = $$('#sheet [data-g="giorni"].on').map((b) => Number(b.dataset.v)); const a = $('#eo-d').value; const b = $('#eo-a').value; if (!g.length) { toast('Scegli almeno un giorno'); break; } if (!a || !b || a >= b) { toast("L'orario di fine deve essere dopo l'inizio"); break; } Object.assign(S.pro, { giorni: g, dal: a, al: b, orariOk: true }); saveS(); closeSheet(); redrawAll(); toast('Orari salvati'); break; }
    case 'eDurata': sheetDurata(); break;
    case 'eDurataOk': { const a = $('#sheet [data-g="durata"].on'); const b = $('#sheet [data-g="prima"].on'); if (a) S.pro.durata = Number(a.dataset.v); if (b) S.pro.prima = Number(b.dataset.v); saveS(); closeSheet(); redrawAll(); toast('Durate salvate'); break; }
    case 'pkNew': later(() => sheetPk()); break;
    case 'pkEdit': sheetPk(Number(d.i)); break;
    case 'pkSave': { const t = $('#pk-t').value.trim(); const s = $('#pk-s').value.trim(); const p = Math.round(Number(String($('#pk-p').value).replace(',', '.'))); if (!t) { toast('Dai un nome al pacchetto'); break; } if (!Number.isFinite(p) || p < 0 || p > 5000) { toast('Scrivi un prezzo valido'); break; }
      const k = { t, s, p }; if (d.i != null) S.pro.pk[Number(d.i)] = k; else S.pro.pk.push(k); saveS(); closeSheet(); redrawAll(); toast(d.i != null ? 'Pacchetto salvato' : 'Pacchetto aggiunto'); break; }
    case 'pkDel': S.pro.pk.splice(Number(d.i), 1); saveS(); closeSheet(); redrawAll(); toast('Pacchetto eliminato'); break;
    // l'abbonamento
    case 'piani': later(() => { if (ui.page === 'piani') return; if (ui.page) dropPage(); openPiani(); }); break;
    case 'pianoGo': sheetPiano(d.k); break;
    case 'pianoStop': sheetPiano('base'); break;
    case 'pianoOk': { const m = setPiano(d.k); closeSheet(); piRe(); redrawAll(); toast(m); break; }
    case 'payM': openSheet({ title: 'Metodo di pagamento', sub: 'Carta, Apple Pay o Google Pay', body: `<p class="ptxt">Nel prototipo non si paga niente. Al lancio l'abbonamento si paga con Stripe: la carta la scrivi solo nella loro pagina sicura, mai nello Studio.</p><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Ho capito</button>` }); break;
    case 'bills': openSheet({ title: 'Ricevute', sub: S.bills.length ? 'Ogni pagamento dell\'abbonamento' : '', body: S.bills.length ? `<div class="opts">${S.bills.map((b) => `<div class="opt row" data-r="20"><span class="ico">${ic('receipt', 20)}</span><span class="grow"><b>${esc(b.t)}</b><small>${dMon(b.d)} · pagata</small></span><span class="pk-p num" style="font-size:18px">${fmtEur(b.p)}</span></div>`).join('')}</div>` : '<p class="ptxt">Ancora nessun pagamento: con Base non paghi niente.</p>' }); break;
    // le impostazioni
    case 'settings': openSettings(); break;
    case 'notif': sheetNotif(); break;
    case 'code': later(sheetCode); break;
    case 'pnSw': { const k = d.k; S.pro.ntf[k] = !S.pro.ntf[k]; el.classList.toggle('on', S.pro.ntf[k]); el.setAttribute('aria-checked', String(S.pro.ntf[k])); saveS(); break; }
    case 'account': sheetAccount(); break;
    case 'accPiva': sheetPiva(); break;
    case 'pivaOk': { const v = pivaClean($('#ep-piva').value); const why = pivaWhy(v); const st = $('#ep-piva-st');
      if (why) { st.textContent = `${why}.`; st.style.color = 'var(--red)'; $('#ep-piva').classList.add('bad'); break; }
      S.pro.piva = v; S.pro.sdi = $('#ep-sdi').value.trim(); saveS(); closeSheet(); toast('Partita IVA salvata'); break; }
    case 'accMail': later(() => openSheet({ title: "Cambia l'email", sub: 'Ti mandiamo un codice alla nuova', body: `${pbox('Nuova email', `<input class="input" id="am-e" type="email" inputmode="email" autocapitalize="off" value="${esc(S.acc.email)}" autocomplete="email" aria-label="Nuova email">`)}<button type="button" class="btn green block tap" data-r="20" data-act="accMailOk">Salva</button>` })); break;
    case 'accMailOk': { const v = $('#am-e').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { toast("Scrivi un'email valida"); break; } S.acc.email = v; saveS(); closeSheet(); redrawAll(); toast('Email cambiata'); break; }
    case 'accPw': later(() => openSheet({ title: 'Cambia la password', body: `${pbox('Password attuale', '<input class="input" id="ap-o" type="password" autocomplete="current-password" aria-label="Password attuale">')}${pbox('Nuova password', '<input class="input" id="ap-n" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri" aria-label="Nuova password">')}<button type="button" class="btn green block tap" data-r="20" data-act="accPwOk">Cambia</button>` })); break;
    case 'accPwOk': if (($('#ap-n').value || '').length < 8) { toast('Almeno 8 caratteri'); break; } closeSheet(); toast('Password cambiata'); break;
    case 'accDel': later(() => confirmSheet("Elimini l'account?", 'Clienti, agenda e messaggi spariscono per sempre. L\'abbonamento si ferma subito.', 'Elimina per sempre', 'accDelGo')); break;
    case 'accDelGo': try { localStorage.removeItem(KEY); } catch {} location.replace('accesso.html'); break;
    case 'logout': confirmSheet('Vuoi uscire?', 'Il tuo studio resta salvato: rientri con email e password.', 'Esci', 'logoutGo', '', 'Resto'); break;
    case 'logoutGo': S.acc.out = true; saveS(); location.replace('accesso.html?passo=entra'); break;
    case 'theme0': sheetTheme(); break;
    case 'toApp': location.href = 'home.html'; break;
    // i dati di prova: accesi, il tuo studio resta tuo (nome, profilo, abbonamento) ma si riempie di clienti, visite e
    // chat d'esempio; spenti, tornano i tuoi dati veri esattamente com'erano
    case 'demoS': {
      const on = !(S.demoOn || S.acc.demo); const KS = ['clients', 'visits', 'msgs', 'bills', 'files', 'arch', 'seen'];
      if (on) { const real = {}; KS.forEach((k) => { real[k] = S[k]; }); try { localStorage.setItem(`${KEY}-veri`, JSON.stringify(real)); } catch {} const d = DEMO(); KS.forEach((k) => { S[k] = d[k]; }); S.demoOn = true; }
      else { let real = null; try { real = JSON.parse(localStorage.getItem(`${KEY}-veri`) || 'null'); } catch {} KS.forEach((k) => { S[k] = real?.[k] ?? (k === 'msgs' ? {} : k === 'files' ? {} : []); }); S.demoOn = false; S.acc.demo = false; try { localStorage.removeItem(`${KEY}-veri`); } catch {} }
      saveS(); ui.adk = null; ui.vsel = null; el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); redrawAll(); toast(on ? 'Dati di prova accesi' : 'Dati di prova spenti: tornano i tuoi'); break; }
    case 'resetS': S = DEMO(); saveS(); ui.adk = null; ui.vsel = null; leaveOverlays(); showPart('home', false); toast("Studio d'esempio rimesso"); break;
    // i widget
    case 'wEdit': setWEdit(d.v); break;
    case 'wDone': setWEdit(null); break;
    case 'wAdd': sheetWAdd(); break;
    case 'wShow': { const list = ui.part === 'home' ? hwList() : pwList(); list.find((w) => w.k === d.w).on = true; saveS(); closeSheet(); RENDER[ui.part](); toast('Widget aggiunto'); break; }
    case 'wHide': { const list = ui.part === 'home' ? hwList() : pwList(); const w = list.find((y) => y.k === d.w); if (!w) break; w.on = false; saveS(); wRemove(el.parentElement.closest('[data-w]')); toast('Tolto · lo rimetti col +'); break; }
    default:
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'cl-q') { ui.q = e.target.value; const c = e.target.selectionStart; renderClienti(); const i = $('#cl-q'); i.focus(); i.setSelectionRange(c, c); } });
document.addEventListener('submit', (e) => { if (e.target.id !== 'cv-form') return; e.preventDefault(); const i = $('#cv-t'); const t = i.value.trim(); if (!t || !ui.chat) return; say(ui.chat, t); i.value = ''; $('.cv-empty')?.remove(); $('#cv-m').insertAdjacentHTML('beforeend', `<div class="bub me"><span class="bt">${esc(t)}</span><small class="bat num">${S.msgs[ui.chat].at(-1).at}</small></div>`); const b = $('#cv-m').lastElementChild; if (!reduce) b.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SPRING_SOFT }); $('#cv-m').scrollTop = $('#cv-m').scrollHeight; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); if (e.key === 'Enter' && e.target.matches?.('.cv-h[data-act]')) e.target.click(); });
// tornando allo Studio (da un'altra scheda del browser): le richieste nuove arrivate dall'app
addEventListener('focus', () => { if (importReqs()) { redrawAll(); toast('Hai una richiesta nuova'); } });

// =============================================================================
// Avvio
// =============================================================================
$$('[data-ic]').forEach((el) => el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic, 22)));
$('#b-back').innerHTML = ic('back', 22, 2);
// la prova gratuita finita: il piano resta, parte il primo pagamento (nel prototipo è solo una ricevuta)
if (S.acc.prova && S.acc.prova <= calToday()) { const P = piano(); S.acc.prova = null; S.acc.rinnovo = ymd(addD(new Date(), S.acc.ciclo === 'anno' ? 365 : 30)); S.bills.unshift({ d: calToday(), t: `${P.t} · ${S.acc.ciclo === 'anno' ? 'un anno' : 'un mese'}`, p: S.acc.ciclo === 'anno' ? P.y : P.m }); saveS(); }
if (S.acc.stop && S.acc.rinnovo && S.acc.rinnovo <= calToday()) { S.acc.piano = 'base'; S.acc.stop = false; saveS(); }
const fresh = importReqs();
initTopBar();
showPart(location.hash.slice(1), false);
sqScan();
document.fonts?.ready.then(() => sqScan());
if (fresh) setTimeout(() => toast(fresh === 1 ? 'Hai una richiesta nuova' : `Hai ${fresh} richieste nuove`), 700);
if (/[?&]benvenuto/.test(location.search)) setTimeout(() => toast(`Il tuo studio è pronto, ${S.pro.nome}`), 600);
