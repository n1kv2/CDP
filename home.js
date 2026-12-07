'use strict';
// =============================================================================
// Dati: la giornata d'esempio di Nik (giovedì 10 dicembre, ore 13:00), la stessa
// della Home attuale. Per provare un'altra ora: home.html?ora=20
// =============================================================================
const q = new URLSearchParams(location.search);
const S = {
  name: (() => { try { return JSON.parse(localStorage.getItem('livness-account') || '{}').nome || 'Nik'; } catch { return 'Nik'; } })(),
  now: q.get('ora') ? Math.round(Number(q.get('ora')) * 60) : new Date().getHours() * 60 + new Date().getMinutes(),
  meals: [
    { slot: 'colazione', kind: 'colazione', label: 'Colazione', time: '7:15', dish: 'Bowl di yogurt greco', min: null, status: 'eaten' },
    { slot: 'pranzo', kind: 'pranzo', label: 'Pranzo', time: '12:00', dish: 'Insalata di pasta con ceci, finocchio e arancia', min: 15, status: null },
    { slot: 'spuntino', kind: 'spuntino', img: 0, label: 'Spuntino', time: '16:00', dish: 'Herboxa in acqua', min: null, status: null },
    { slot: 'cena', kind: 'cena', label: 'Cena', time: '19:00', dish: 'Hamburger di legumi con patate o pane', min: null, status: null },
  ],
  sel: null,
  // l'acqua è la stessa della Dieta (resta salvata sul telefono)
  water: (() => { try { return JSON.parse(localStorage.getItem('livness-acqua') || 'null') ?? 4; } catch { return 4; } })(), waterGoal: 8,
  // i task del giorno; quelli con «subs» si aprono toccando il riquadro
  tasks: [
    { key: 'spuntino', title: 'Spuntino', meal: 'spuntino' },
    { key: 'creatina', title: 'Creatina 3–5 g', note: 'Con un pasto', done: true },
    { key: 'domani', title: 'Prepara le cose per domani', plan: true, subs: [
      { t: 'Moka pronta, fette biscottate sul tavolo, vestiti da palestra preparati', s: 'Prima della palestra di domani', done: false },
      { t: 'Cuoci 170 g di pasta (peso a crudo) per il pranzo di domani', s: 'Pranzo di domani', done: false },
      { t: 'Pesa 90 g di Herboxa nello shaker asciutto', s: 'Spuntino di domani', done: false },
    ] },
  ],
  // i widget della Home, nell'ordine in cui compaiono; on = visibile
  // (la giornata e il pasto sono fissi in cima: non sono widget)
  widgets: (() => { const def = [{ key: 'task', on: true }, { key: 'registro', on: true }, { key: 'community', on: true }]; try { const w = JSON.parse(localStorage.getItem('livness-home-widget') || 'null'); return w && w.length === 3 ? w : def; } catch { return def; } })(),
  // gli allenamenti di oggi: li decide il calendario (vedi buildWorkouts)
  workouts: [],
};
// Chi ha appena iniziato: la giornata è vuota. I pasti arrivano dalla dieta che crea (MIA_DIETA),
// gli allenamenti li aggiunge lui dal + (dalle sue schede), i task li scrive lui.
if (NUOVO) {
  S.meals = (MIA_DIETA?.slots || []).map((x) => ({ slot: x.slot, kind: baseSlot(x.slot), label: { colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena' }[baseSlot(x.slot)], time: x.time, dish: x.name, min: null, status: null }));
  S.tasks = [];
  if (!localStorage.getItem('livness-acqua')) S.water = 0;
}
// pasti e allenamento di oggi: lo stato (mangiato / saltato) resta salvato e lo leggono
// anche la Dieta, l'Allenamento e il Profilo (i grafici)
const DAYLOG = 'livness-giornata';
const dayStore = () => { try { return JSON.parse(localStorage.getItem(DAYLOG) || '{}'); } catch { return {}; } };
(() => { const d = dayStore(); S.meals.forEach((m) => { if (d.meals && m.slot in d.meals) m.status = d.meals[m.slot]; }); })();
function saveDay() {
  try { localStorage.setItem(DAYLOG, JSON.stringify({ day: calToday(), meals: Object.fromEntries(S.meals.filter((m) => !m.extra).map((m) => [m.slot, m.status])), wks: Object.fromEntries(S.workouts.map((w) => [w.slot, w.status || null])), wk: S.workouts[0]?.status || null, wkSkip: S.workouts.filter((w) => w.status === 'skipped').length })); } catch {}
}
// le schede (le stesse dell'Allenamento): per aggiungere un allenamento alla giornata dal +
// le schede (le stesse dell'Allenamento): quelle salvate; chi ha appena iniziato non ne ha
const SPORT_IC_H = { palestra: 'dumbbell', casa: 'home', corsa: 'run', nuoto: 'swim', bici: 'bike', calcio: 'ball', escursione: 'mountain' };
function loadSchede() {
  let mine = null; try { mine = JSON.parse(localStorage.getItem('livness-schede') || 'null'); } catch {}
  const list = mine?.length ? mine : NUOVO ? [] : calSchede();
  return list.filter((x) => !x.archived).map((x) => { const n = (x.items || []).filter((y) => !y.warm).length; const gym = ['palestra', 'casa'].includes(x.sport);
    return { id: x.id, name: x.name, ic: x.ic || SPORT_IC_H[x.sport] || 'pulse', c: `var(--sc-${((x.c || 1) - 1) % 12 + 1})`, meta: [n ? `${n} ${gym ? (n === 1 ? 'esercizio' : 'esercizi') : (n === 1 ? 'blocco' : 'blocchi')}` : x.note || '', `circa ${gym ? Math.max(30, n * 7) : 60} min`].filter(Boolean).join(' · ') }; });
}
let SCHEDE = loadSchede();
// gli allenamenti di oggi: quello del calendario (slot «wk», con l'ora sua) e quelli aggiunti dal + (DAYO.wx),
// tutti in ordine d'ora. Cambiare l'allenamento qui lo cambia anche nel calendario, e viceversa.
function buildWorkouts() {
  SCHEDE = loadSchede();
  const k = calToday(); const p = planDay(k); const st = dayStore(); const sts = st.day === k ? st.wks || {} : {};
  const mk = (id, time, slot, extra) => { const x = SCHEDE.find((o) => o.id === id); return x ? { ...x, slot, time: time || '18:30', status: sts[slot] ?? null, extra } : null; };
  S.workouts = [mk(p.tr, p.at, 'wk', false), ...(dayO(k).wx || []).map((w) => mk(w.id, w.at, w.slot, true))].filter(Boolean)
    .sort((a, b) => toMin(a.time) - toMin(b.time));
  if (DAYX.mode) S.workouts.forEach((w) => { if (!DAYX.kept.includes(w.slot) && w.status === 'skipped') w.byDay = DAYX.mode; });
}
const wkOf = (slot) => S.workouts.find((w) => w.slot === slot);
const curWk = () => wkOf(S.sel);
const isWkSel = () => Boolean(curWk());
const isWk = (m) => S.workouts.includes(m);
const WIDGETS = {
  task: { el: '#tasks', label: 'Task di oggi', sub: 'Acqua, promemoria e i tuoi task' },
  registro: { el: '#reg', label: 'Registro giornaliero', sub: 'Sonno, motivazione, come ti senti' },
  community: { el: '#comm', label: 'Community', sub: 'Cerca persone, chi segui, suggerimenti' },
};
const SLEEP = ['Meno di 6', '6–7', '7–8', 'Più di 8'];
const EXTRA = [
  { key: 'extra_am', label: 'Spuntino prima di pranzo', short: 'Spuntino', time: '10:30' },
  { key: 'extra_pm', label: 'Spuntino dopo pranzo', short: 'Spuntino', time: '14:30' },
  { key: 'extra_precena', label: 'Spuntino prima di cena', short: 'Spuntino', time: '17:30' },
  { key: 'extra_sera', label: 'Dopo cena', short: 'Dopo cena', time: '21:30' },
];
const NOW_EXTRA = 'extra_pm';
// i piatti: uno per colazione, pranzo e cena; quattro diversi per gli spuntini, che
// vanno a turno (il quinto riprende il primo), così due spuntini vicini si distinguono
const SNACK_IMGS = ['spuntino_01_intreccio', 'spuntino_02_nastro', 'spuntino_03_avvolgente', 'spuntino_04_petali'];
// le foto dei pasti: le stesse della Dieta («livness-media», chiave meal:pasto). L'ultima va al posto del piatto
const mediaAll = () => { try { return JSON.parse(localStorage.getItem('livness-media') || '{}'); } catch { return {}; } };
const mealPhoto = (m) => (m && !isWk(m) ? (mediaAll()[`meal:${m.slot}`] || []).filter((x) => x.t === 'img').at(-1)?.src || null : null);
function shrinkPhoto(file) {
  return new Promise((ok) => { const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8)); };
    img.onerror = () => ok(null); img.src = url; });
}
const plateSrc = (m) => mealPhoto(m) || `immagini/piatti/${m.kind === 'spuntino' ? SNACK_IMGS[(m.img || 0) % SNACK_IMGS.length] : m.kind}.png`;
const PHOTO_POINTS = '0,5';
// il saluto cambia ogni volta che apri l'app (mai lo stesso due volte di fila);
// alcuni dipendono dall'ora. Niente forme al maschile o al femminile.
const GREETINGS = (h) => [
  'Ciao, {n}', 'Eccoti, {n}', 'Ehi, {n}', 'Rieccoci, {n}', 'Che bello rivederti, {n}',
  ...(h < 12 ? ['Buongiorno, {n}', 'Pronti per oggi, {n}?'] : h < 18 ? ['Buon pomeriggio, {n}', 'Come va la giornata, {n}?'] : ['Buonasera, {n}', 'Ultimo sforzo, {n}']),
];
let uid = 0;

// =============================================================================
// I pasti di oggi: una fila che scorre, con tutti i pasti in ordine d'ora
// (anche dieci spuntini). Tocca un pasto per vederlo sotto. Si aggiungono
// solo dal «+» del riquadro colorato (un solo posto per farlo).
// =============================================================================
const meal = (slot) => S.meals.find((m) => m.slot === slot);
const nextMeal = () => S.meals.find((m) => !m.status);
const shownMeal = () => meal(S.sel) || nextMeal() || S.meals[S.meals.length - 1];
// il colore viene dal tipo di pasto, lo stesso del suo piatto (non dall'ora)
const fmtTime = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const mealColor = (m) => `var(--m-${m.kind})`;

// la fila: i pasti e l'allenamento di oggi, in ordine d'ora
const dayItems = () => [...S.meals, ...S.workouts].sort((a, b) => toMin(a.time) - toMin(b.time));
function renderDay() {
  const row = $('#day-row'); const items = dayItems();
  if (!items.length) {
    row.innerHTML = `<div class="day-empty" aria-hidden="true"><span class="de-line"></span>${[['colazione', 'cup', 0], ['pranzo', 'bowl', 36], ['spuntino', 'apple', 68], ['cena', 'plate', 100]].map(([k, i, x]) => `<span class="de-slot" style="--x:${x}%;--c:var(--m-${k})"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="25"/></svg><span>${ic(i, 19, 1.9)}</span></span>`).join('')}</div>`;
    return;
  }
  row.innerHTML = items.map((m, i) => (isWk(m)
    ? `<button type="button" class="dm wk tap" data-meal="${m.slot}" style="--mc:${m.c}">
      <span class="dm-bg" data-r="24" aria-hidden="true"></span>
      ${i < items.length - 1 ? '<span class="dm-seg" aria-hidden="true"></span>' : ''}
      <span class="dm-plate wk-ic">${ic(m.ic, 26, 1.9)}<span class="dm-st" aria-hidden="true"></span></span>
      <span class="dm-t">${m.time}</span>
      <span class="dm-l">Allenamento</span>
    </button>`
    : `<button type="button" class="dm tap" data-meal="${m.slot}" style="--mc:${mealColor(m)}">
      <span class="dm-bg" data-r="24" aria-hidden="true"></span>
      ${i < items.length - 1 ? '<span class="dm-seg" aria-hidden="true"></span>' : ''}
      <span class="dm-plate"><img src="${plateSrc(m)}" alt="" width="58" height="58" draggable="false"><span class="dm-st" aria-hidden="true"></span></span>
      <span class="dm-t">${m.time}</span>
      <span class="dm-l">${esc(m.label)}</span>
    </button>`)).join('');
  sqScan(row);
  syncDay(false);
}
// aggiorna la fila sul posto: stato di ogni pasto, il filo, il punto di adesso,
// quello scelto (portato in vista)
function syncDay(animate = true) {
  if (!dayItems().length) return;
  const nx = nextMeal(); const sh = shownMeal(); const items = dayItems(); const selWk = isWkSel();
  $$('.dm').forEach((b, i) => {
    const it = items[i]; if (!it) return;
    const on = isWk(it) ? S.sel === it.slot : !selWk && it.slot === sh.slot;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    if (isWk(it)) {
      const skipped = it.status === 'skipped'; const fatto = it.status === 'done'; b.classList.toggle('skipped', skipped); b.classList.toggle('eaten', fatto);
      $('.dm-st', b).innerHTML = skipped ? ic('x', 11, 2.6) : fatto ? ic('check', 13, 2.8) : '';
      b.setAttribute('aria-label', `Allenamento alle ${it.time}: ${it.name}${skipped ? ', saltato' : ''}. Tieni premuto per le altre azioni`);
    } else {
      const eaten = it.status === 'eaten'; const skipped = it.status === 'skipped';
      b.classList.toggle('eaten', eaten); b.classList.toggle('skipped', skipped); b.classList.toggle('next', Boolean(nx && nx.slot === it.slot));
      $('.dm-st', b).innerHTML = eaten ? ic('check', 13, 2.8) : skipped ? ic('x', 11, 2.6) : '';
      const state = eaten ? 'mangiato' : skipped ? 'saltato' : nx?.slot === it.slot ? 'prossimo' : 'più tardi';
      b.setAttribute('aria-label', `${it.label} alle ${it.time}, ${state}. Tieni premuto per le altre azioni`);
    }
    // il filo verso quello dopo è pieno se questo è già fatto
    const seg = $('.dm-seg', b); const after = items[i + 1];
    if (seg && after) {
      seg.classList.toggle('done', Boolean(it.status));
      const t0 = toMin(it.time); const t1 = toMin(after.time);
      const now = S.now >= t0 && S.now < t1 ? (S.now - t0) / Math.max(1, t1 - t0) : null;
      seg.innerHTML = now == null ? '' : `<span class="dm-now" style="--p:${now.toFixed(3)}"></span>`;
    }
  });
  const row = $('#day-row'); const sel = $(`.dm[data-meal="${selWk ? S.sel : sh.slot}"]`, row);
  if (sel) row.scrollTo({ left: sel.offsetLeft - (row.clientWidth - sel.offsetWidth) / 2, behavior: animate && !reduce ? 'smooth' : 'auto' });
}
// un pasto in più (uno spuntino, anche a un orario preciso): entra al suo posto in
// ordine d'ora, con il prossimo piatto blu, e diventa quello scelto
function addMeal(x) {
  // se l'ora è già passata l'hai già mangiato: entra come «mangiato»
  const past = toMin(x.time) <= S.now;
  const img = S.meals.filter((o) => o.kind === 'spuntino').reduce((n, o) => Math.max(n, (o.img || 0) + 1), 0);
  const m = { slot: `x${++uid}`, kind: 'spuntino', img, label: x.short, time: x.time, dish: 'Aggiungi cosa hai mangiato', min: null, status: past ? 'eaten' : null, extra: true };
  const i = S.meals.findIndex((o) => toMin(o.time) > toMin(m.time));
  const dir = (i < 0 ? S.meals.length : i) > S.meals.indexOf(shownMeal()) ? 1 : -1;
  const wasEmpty = !dayItems().length;
  S.meals.splice(i < 0 ? S.meals.length : i, 0, m);
  if (wasEmpty) { S.sel = m.slot; renderDay(); renderMeal(0); syncDay(false); toast(`${x.label} aggiunto alle ${x.time}`); return; }
  S.sel = m.slot; renderDay(); renderMeal(dir);
  // la fila è appena stata ridisegnata: la porto sul pasto nuovo con calma
  const row = $('#day-row'); const el = $(`.dm[data-meal="${m.slot}"]`);
  if (el) {
    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    if (!reduce) $('.dm-plate', el).animate([{ opacity: 0, transform: 'scale(.6) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: SPRING });
  }
  toast(`${x.label} aggiunto alle ${x.time}`);
}
// togli un pasto aggiunto da te (quelli del piano non si eliminano: si segnano «saltati»)
function removeMeal(m) {
  if (!m?.extra) return;
  const el = $(`.dm[data-meal="${m.slot}"]`);
  const wasShown = shownMeal().slot === m.slot;
  const done = () => {
    S.meals.splice(S.meals.indexOf(m), 1);
    if (S.sel === m.slot) S.sel = null;
    renderDay(); if (wasShown) renderMeal(-1);
    toast(`${m.label} delle ${m.time} eliminato`);
  };
  if (el && !reduce) el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.7)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = done;
  else done();
}

// =============================================================================
// Due pagine, come un reel: scorri in su per passare da «Oggi» a «Da fare».
// La pagina si aggancia da sola (scroll-snap); i puntini a destra dicono dove sei,
// l'invito in fondo alla pagina 1 dice cosa c'è sotto. Home toccata di nuovo = torna su.
// =============================================================================
function renderGreet() {
  const list = GREETINGS(Math.floor(S.now / 60)).map((g) => g.replace('{n}', S.name));
  let last = null; try { last = localStorage.getItem('livness-saluto'); } catch {}
  // tornando alla Home dalla barra non è una nuova apertura: resta il saluto di prima
  if (last && document.documentElement.classList.contains('via-tab')) { $('#greet').textContent = last; return; }
  const pool = list.filter((g) => g !== last);
  const g = pool[Math.floor(Math.random() * pool.length)];
  try { localStorage.setItem('livness-saluto', g); } catch {}
  $('#greet').textContent = g;
}
// l'invito in fondo alla pagina 1 dice quante cose restano da fare
function syncHint() {
  const todo = counted().filter((x) => !x.done).length;

}
function initHint() {
  document.addEventListener('click', () => setTimeout(syncHint, 50));
  syncHint();
}


// =============================================================================
// Il pasto
// =============================================================================
function mealInner() {
  const m = shownMeal(); const nx = nextMeal(); const eaten = m.status === 'eaten'; const skipped = m.status === 'skipped';
  const state = eaten ? 'Mangiato' : skipped ? 'Saltato' : nx && nx.slot === m.slot ? 'Prossimo' : 'Più tardi';
  return `<div class="meal-in">
    <div class="meal-top"><span class="eyebrow">${state} · ${m.label} · ${m.time}</span>
      ${porOf(m) !== 1 ? `<span class="chip-time por-tag" aria-label="${esc(porLabel(porOf(m)))}">${ic('plate', 14, 2)}${POR_S[porOf(m)] || ''}</span>` : m.min ? `<span class="chip-time num">${ic('clock', 14, 2)}${m.min} min</span>` : ''}</div>
    <h3 class="meal-name ${m.extra && !m.dishSet ? 'empty' : ''}">${esc(m.dish)}</h3>${dayNote(m)}
    <div class="meal-acts">
      <button type="button" class="btn ink tap ${eaten ? 'done' : ''}" data-r="20" data-act="eat" aria-pressed="${eaten}" aria-description="Tieni premuto per segnarlo come saltato">${eaten ? ic('check', 20, 2.2) : ''}Mangiato</button>
      ${mealPhoto(m) ? `<button type="button" class="ib on-c tap has-ph" data-r="20" data-stroke data-act="mealPh" aria-label="La foto del piatto: guardala, rifalla o eliminala" style="background-image:url(${mealPhoto(m)})"></button>`
        : `<label class="ib on-c tap" data-r="20" data-stroke aria-label="Foto del piatto, più ${PHOTO_POINTS} LP">${ic('camera', 22)}<input type="file" accept="image/*" capture="environment" data-photo></label>`}
      <button type="button" class="ib on-c tap" data-r="20" data-act="more" aria-label="Altre azioni: saltato, cambia, quantità, salta tutto il giorno">${ic('more', 22)}</button>
    </div>
  </div>`;
}
// la card dell'allenamento di oggi: quando, cosa, e Inizia
const workoutInner = () => { const w = curWk(); const sk = w.status === 'skipped'; const min = /circa (\d+ min)/.exec(w.meta)?.[1]; return `<div class="meal-in">
    <div class="meal-top"><span class="eyebrow">${sk ? 'Saltato · ' : w.status === 'done' ? 'Fatto · ' : ''}Allenamento · ${w.time}</span>${min ? `<span class="chip-time num">${ic('clock', 14, 2)}${min}</span>` : ''}</div>
    <h3 class="meal-name">${esc(w.name)}</h3>${dayNote(w)}
    <div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="wkStart">${ic('play', 18)}Inizia</button>
      <button type="button" class="ib on-c tap" data-r="20" data-act="wkOpen" aria-label="Apri la scheda">${ic('list', 22)}</button>
      <button type="button" class="ib on-c tap" data-r="20" data-act="more" aria-label="Altre azioni: saltato, cambia, salta tutto il giorno">${ic('more', 22)}</button></div></div>`; };
function renderMeal(dir = 0) {
  if (!dayItems().length) {
    const card = $('#meal'); card.style.setProperty('--mc', 'var(--s1)'); card.classList.add('empty');
    card.innerHTML = `<div class="meal-in"><span class="eyebrow">Oggi</span>
      <h3 class="meal-name" style="margin-bottom:18px">La tua giornata è tutta da costruire.</h3>
      <div class="meal-acts"><button type="button" class="btn green tap" data-r="20" data-act="goDieta">${ic('leaf', 18, 2)}Crea la tua dieta</button>
        <button type="button" class="ib on-c tap" data-r="20" data-act="topAdd" aria-label="Aggiungi un pasto o un allenamento">${ic('plus', 22, 2)}</button></div></div>`;
    sqScan(card); return;
  }
  $('#meal').classList.remove('empty');
  const card = $('#meal'); const m = shownMeal(); const wk = isWkSel();
  card.style.setProperty('--mc', wk ? curWk().c : mealColor(m));
  card.classList.toggle('skipped', wk ? curWk().status === 'skipped' : m.status === 'skipped');
  const h0 = card.offsetHeight;
  card.innerHTML = wk ? workoutInner() : mealInner(); sqScan(card);
  const h1 = card.offsetHeight;
  if (!h0) return;
  morphHeight(card, h0, h1);
  if (!reduce) {
    card.firstElementChild.animate([{ opacity: 0, transform: `translateX(${dir * 44}px)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });  }
}
function selectMeal(slot, dir) {
  const cur = shownMeal(); const items = dayItems(); const curKey = isWkSel() ? S.sel : cur.slot;
  if (slot === curKey) return;
  if (dir == null) dir = items.findIndex((m) => m.slot === slot) > items.findIndex((m) => m.slot === curKey) ? 1 : -1;
  S.sel = slot;
  renderMeal(dir);
  syncDay();
}
function setStatus(m, status, msg) {
  m.status = status; saveDay();
  syncTile('spuntino'); renderMeal(0); syncDay();
  if (status && !reduce) $('#meal').animate([{ transform: 'scale(1.025, .975)' }, { transform: 'scale(1)' }], { duration: 700, easing: SPRING });
  if (msg) toast(msg);
  // fatto (o saltato): dopo un attimo si passa al pasto dopo
  if (status && !isWk(m) && nextMeal()) setTimeout(() => { if (shownMeal().slot === m.slot) { const nx = nextMeal(); if (nx) { S.sel = m.slot; selectMeal(nx.slot, 1); S.sel = null; } } }, 900);
}
const toggleEat = () => { const m = shownMeal(); const on = m.status !== 'eaten'; setStatus(m, on ? 'eaten' : null, on ? `${m.label} segnato · buon appetito` : ''); if (on && m.kind === 'cena' && !REG.pmS) setTimeout(() => openRegPop('pm'), 1300); };

// tenendo premuto (come il 3D touch) esce un piccolo menu:
// su «Mangiato» → «Saltato»; su un pasto della fila → «Saltato» se è del piano,
// «Elimina» se l'hai aggiunto tu
let hold = null; let swallowClick = false; let peekMeal = null;
const HOLDABLE = '[data-act="eat"], [data-act="wkStart"], .dm';
document.addEventListener('pointerdown', (e) => {
  swallowClick = false;
  const b = e.target.closest(HOLDABLE); if (!b || e.button) return;
  b.classList.add('holding');
  hold = { b, x: e.clientX, y: e.clientY, t: setTimeout(() => {
    swallowClick = true; b.classList.remove('holding'); navigator.vibrate?.(12); hold = null;
    const m = b.matches('.dm') ? (wkOf(b.dataset.meal) || meal(b.dataset.meal)) : (curWk() || shownMeal());
    openPeek(b, m);
  }, 480) };
});
const dropHold = () => { if (hold) { clearTimeout(hold.t); hold.b.classList.remove('holding'); hold = null; } };
document.addEventListener('pointermove', (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) dropHold(); });
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, dropHold));
$('#day-row').addEventListener('scroll', dropHold, { passive: true });
document.addEventListener('contextmenu', (e) => { if (e.target.closest(HOLDABLE)) e.preventDefault(); });
// il tocco che chiude la pressione lunga non deve anche scegliere il pasto o segnarlo
document.addEventListener('click', (e) => { if (swallowClick && e.target.closest(HOLDABLE)) { swallowClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
function openPeek(btn, m) {
  const pk = $('#peek'); peekMeal = m; const wk = isWk(m); const off = DAYX.mode === 'saltata';
  const row = (act, i, t, sub, cls = '') => `<button type="button" role="menuitem" ${cls ? `class="${cls}"` : ''} data-act="${act}">${ic(i, 20)}<span><b>${t}</b><small>${sub}</small></span></button>`;
  const items = [];
  if (wk && m.status !== 'skipped') items.push(m.status === 'done' ? row('unskip', 'undo', 'Non ancora fatto', 'Torna da fare') : row('wkDone', 'check', 'Già fatto', 'Segna tempo e cosa hai fatto'));
  if (m.status === 'skipped') items.push(row('unskip', 'undo', 'Non saltato', 'Torna da fare'));
  else if ((!m.extra || wk) && m.status !== 'done') items.push(row('skip', 'skip', 'Saltato', wk ? 'Non l\'ho fatto' : 'Non l\'ho mangiato'));
  if (m.status !== 'eaten' && m.status !== 'done' && (wk || !m.extra)) items.push(row('chg', 'swap', 'Cambia', wk ? 'Un\'altra delle tue schede' : 'Un altro piatto, solo oggi'));
  if (wk && m.status !== 'done') items.push(row('wkTime', 'clock', 'Cambia orario', `Ora alle ${m.time}`));
  if (!wk && !m.extra) items.push(row('qty', 'pencil', 'Modifica quantità', porOf(m) !== 1 ? porLabel(porOf(m)) : 'Porzione normale'));
  items.push(row('dayOff', off ? 'undo' : 'calendar', off ? 'Ripristina il giorno' : 'Salta tutto il giorno', off ? 'Torna tutto come prima' : 'Oggi non conta: tutto saltato'));
  if (m.extra) items.push(row('delMeal', 'trash', 'Elimina', `${wk ? m.name : m.label} delle ${m.time}`, 'danger'));
  pk.classList.remove('drop'); pk.style.right = '';
  pk.innerHTML = items.join('');
  const r = btn.getBoundingClientRect(); const ph = pk.offsetHeight || items.length * 64;
  pk.style.left = `${Math.max(12, Math.min(r.left, innerWidth - 252))}px`;
  // sotto il tasto (non copre il piatto); se non c'è spazio, sopra
  pk.style.top = `${r.bottom + ph + 20 < innerHeight ? r.bottom + 10 : Math.max(12, r.top - ph - 10)}px`;
  (btn.matches('.dm') ? $('#day') : $('#meal')).classList.add('lift');
  $('#peek-scrim').classList.add('on'); pk.classList.add('on');
  requestAnimationFrame(() => sqScan(pk));
}
function closePeek() { $('#peek').classList.remove('on'); $('#peek-scrim').classList.remove('on'); $('#meal').classList.remove('lift'); $('#day').classList.remove('lift'); }

// la card si trascina col dito: a sinistra il pasto dopo, a destra quello prima
(function swipe() {
  let st = null; const card = $('#meal');
  card.addEventListener('pointerdown', (e) => { if (e.button || !S.meals.length || isWkSel()) return; st = { x: e.clientX, y: e.clientY, moved: false }; });
  card.addEventListener('pointermove', (e) => {
    if (!st) return;
    const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) { st.moved = true; card.setPointerCapture(e.pointerId); }
    if (!st.moved) return;
    const i = S.meals.indexOf(shownMeal()); const edge = (dx > 0 && i === 0) || (dx < 0 && i === S.meals.length - 1);
    card.firstElementChild.style.transform = `translateX(${dx * (edge ? 0.18 : 0.42)}px)`;
    card.firstElementChild.style.opacity = String(1 - Math.min(0.5, Math.abs(dx) / 500));
  });
  const end = (e) => {
    if (!st) return; const s = st; st = null; if (!s.moved) return;
    const inner = card.firstElementChild; const dx = e.clientX - s.x;
    const to = S.meals[S.meals.indexOf(shownMeal()) + (dx < 0 ? 1 : -1)];
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 300);
    if (Math.abs(dx) > 56 && to) { selectMeal(to.slot, dx < 0 ? 1 : -1); return; }
    const from = inner.style.transform; inner.style.transform = ''; inner.style.opacity = '';
    if (!reduce) inner.animate([{ transform: from }, { transform: 'none' }], { duration: 650, easing: SPRING });
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
})();

// la pagina del pasto è nella Dieta: ci si va come dalla barra in basso (l'indicatore scivola)
function openMealPage(m) {
  try { sessionStorage.setItem('livness-nb', 'home'); } catch {}
  location.href = `dieta.html${location.search}${m.extra ? '' : `#pasto=${m.slot}`}`;
}

// =============================================================================
// Task di oggi
// =============================================================================
const fmtL = (g) => String((g * 250) / 1000).replace('.', ',');
const task = (key) => S.tasks.find((t) => t.key === key);
function taskDone(t) {
  if (t.meal) return meal(t.meal).status === 'eaten';
  if (t.subs?.length) return t.subs.every((s) => s.done);
  return Boolean(t.done);
}
const counted = () => [{ done: S.water >= S.waterGoal }, ...S.tasks.filter((t) => !t.mine).map((t) => ({ done: taskDone(t) }))];
const checkSvg = (s = 16) => ic('check', s, 2.6);

const subId = () => `s${++uid}`;
S.tasks.forEach((t) => t.subs?.forEach((s) => { s.id = subId(); }));
function subText(t) {
  if (t.meal) return `${meal(t.meal).dish} · ${meal(t.meal).time}`;
  if (t.subs?.length) return `${t.subs.filter((s) => s.done).length} di ${t.subs.length} ${t.plan ? 'pronte' : 'fatti'}`;
  return t.mine ? '' : (t.note || '');
}
// un sottotask (uguale nel riquadro e nel design system)
const subHTML = (t, s) => `<div class="sub-i ${s.done ? 'done' : ''}" data-sid="${s.id}">
    <button type="button" class="sub-tg" data-act="sub" data-key="${t.key}" data-sid="${s.id}" aria-pressed="${s.done}"><span class="check sm ${s.done ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(s.t)}</b>${s.s ? `<small>${esc(s.s)}</small>` : ''}</span></button>
    ${t.mine ? `<button type="button" class="sub-x rm-x tap" data-act="subDel" data-key="${t.key}" data-sid="${s.id}" aria-label="Togli il sottotask">${ic('x', 15, 2)}</button>` : ''}
  </div>`;
// il campo per aggiungere un sottotask: input + tasto verde (uguale ovunque)
const subAddHTML = (key, extra = '') => `<div class="sub-add" data-key="${key}"><input class="input" maxlength="80" placeholder="Aggiungi un sottotask" autocomplete="off" enterkeyhint="done" aria-label="Nuovo sottotask" ${extra}><button type="button" class="ib tap" data-r="14" data-act="subAdd" data-key="${key}" aria-label="Aggiungi il sottotask">${ic('plus', 20, 2.2)}</button></div>`;
function tileHTML(t) {
  const done = taskDone(t);
  const exp = Boolean(t.subs);
  const sub = esc(subText(t));
  // pagina operativa: i sottotask sono sempre in vista, niente da aprire
  return `<div class="tile ${done ? 'done' : ''} ${exp ? 'open' : ''}" data-r="18" data-task="${t.key}">
    <div class="trow">
      <span class="row-t"><b>${esc(t.title)}</b>${sub ? `<small>${sub}</small>` : ''}</span>
      ${t.mine ? '' : `<span class="pt ${done ? 'on' : ''}">+1</span>`}
      <button type="button" class="check tap ${done ? 'on' : ''}" data-act="check" data-key="${t.key}" aria-pressed="${done}" aria-label="${esc(t.title)}">${checkSvg()}</button>
    </div>
    ${exp ? `<div class="subs" data-act="noop"><div class="subs-in">
      ${t.subs.map((s) => subHTML(t, s)).join('')}
      ${t.mine ? `${subAddHTML(t.key)}
        <button type="button" class="btn danger block tap" data-r="20" data-act="delTask" data-key="${t.key}">Elimina il task</button>` : ''}
    </div></div>` : ''}
  </div>`;
}
function renderTasks() {
  $('#task-list').innerHTML = `
    <div class="tile water" data-r="18">
      ${glassSVG()}
      <div class="water-c">
        <span class="lbl">Acqua <span class="pt" id="w-pt">+1</span></span>
        <span class="water-v num"><span id="w-v">${fmtL(S.water)}</span><small> di ${fmtL(S.waterGoal)} L</small></span>
        <span class="hint num" id="w-hint"></span>
      </div>
      <div class="water-btns">
        <button type="button" class="ib plus tap" data-r="16" data-act="water" data-d="1" aria-label="Aggiungi un bicchiere (250 ml)">${ic('plus', 22, 2.2)}</button>
        <button type="button" class="ib tap" data-r="16" data-act="water" data-d="-1" id="w-minus" aria-label="Togli un bicchiere">${ic('minus', 22, 2.2)}</button>
      </div>
    </div>
    <div style="display:contents" id="tlist">${S.tasks.map(tileHTML).join('')}</div>
    <button type="button" class="btn tonal block tap add" data-r="20" data-act="addTask">${ic('plus', 20, 2)}Aggiungi un task</button>`;
  sqScan($('#task-list'));
  W8.target = Math.min(1, S.water / S.waterGoal); W8.level = reduce ? W8.target : 0; W8.slosh = 1.2;
  syncTasks();
}
// aggiorna un riquadro SUL POSTO (niente ridisegno): la spunta si disegna e «scatta» come nel design system,
// e il campo del sottotask non perde il cursore
function syncTile(key) {
  const t = task(key); const tile = $(`.tile[data-task="${key}"]`);
  if (!t || !tile) { syncTasks(); return; }
  const done = taskDone(t);
  tile.classList.toggle('done', done);
  const c = $('.trow .check', tile);
  if (done && !c.classList.contains('on')) popCheck(c);
  c.classList.toggle('on', done); c.setAttribute('aria-pressed', String(done));
  $('.trow .pt', tile)?.classList.toggle('on', done);
  const small = $('.row-t small', tile); if (small) small.textContent = subText(t);
  (t.subs || []).forEach((s) => {
    const row = $(`.sub-i[data-sid="${s.id}"]`, tile); if (!row) return;
    const sc = $('.check', row);
    if (s.done && !sc.classList.contains('on')) popCheck(sc);
    row.classList.toggle('done', s.done); sc.classList.toggle('on', s.done); $('.sub-tg', row).setAttribute('aria-pressed', String(s.done));
  });
  syncTasks();
}
// aggiunge un sottotask dal campo del riquadro: la riga entra, il campo si svuota e resta pronto
function addSub(key) {
  const t = task(key); const tile = $(`.tile[data-task="${key}"]`); const input = $('.sub-add input', tile);
  const v = input.value.trim(); if (!v) { input.focus(); return; }
  const s = { id: subId(), t: v, done: false }; t.subs.push(s);
  const box = $('.subs', tile); const h0 = box.offsetHeight;
  $('.sub-add', tile).insertAdjacentHTML('beforebegin', subHTML(t, s));
  morphHeight(box, h0, box.offsetHeight);
  const row = $(`.sub-i[data-sid="${s.id}"]`, tile);
  if (!reduce) row.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  input.value = ''; input.focus({ preventScroll: true });
  syncTile(key);
}
function delSub(key, sid) {
  const t = task(key); const tile = $(`.tile[data-task="${key}"]`); const row = $(`.sub-i[data-sid="${sid}"]`, tile);
  t.subs = t.subs.filter((s) => s.id !== sid);
  const done = () => { row.remove(); syncTile(key); };
  if (reduce) { done(); return; }
  row.animate([{ opacity: 1, height: `${row.offsetHeight}px` }, { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 320, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = done;
}
function syncTasks() {
  const st = counted(); const done = st.filter((x) => x.done).length;
  $('#t-done').textContent = done; $('#t-tot').textContent = st.length;
  setRing($('#t-ring'), done / st.length);
  $('#w-v').textContent = fmtL(S.water);
  $('#w-hint').textContent = `${S.water} ${S.water === 1 ? 'bicchiere' : 'bicchieri'} su ${S.waterGoal}`;
  $('#w-minus').disabled = S.water <= 0;
  $('#w-pt').classList.toggle('on', S.water >= S.waterGoal);
  W8.target = Math.min(1, S.water / S.waterGoal);
}
function toggleTile(tile) {
  const t = task(tile.dataset.task); t.open = !t.open;
  const box = $('.subs', tile);
  const h0 = box.offsetHeight; tile.classList.toggle('open', t.open); tile.setAttribute('aria-expanded', String(t.open));
  const h1 = box.offsetHeight;
  morphHeight(box, h0, h1);
  if (t.open && !reduce) $$('.sub-i, .sub-add, .btn.danger', box).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  if (t.open && t.mine && !t.subs.length) setTimeout(() => $('.sub-add input', tile)?.focus({ preventScroll: true }), 350);
}

// =============================================================================
// IL REGISTRO GIORNALIERO — un pop-up davanti a tutto: al mattino (la prima volta che apri l'app nel
// giorno) e alla sera (quando segni la cena). «Più tardi» lo rimanda: solo allora compare come sezione
// in basso nella Home, finché non lo completi. Resta salvato («livness-registro»).
// =============================================================================
const REG_KEY = 'livness-registro';
const REGQ = {
  am: { t: 'Il registro del mattino', h: (n) => `Buongiorno, ${n}`, s: 'Tre tocchi e la giornata si regola su di te.', i: 'sun', when: 'Del mattino',
    q: [['sleep', 'Quanto hai dormito', SLEEP, null, 'ore'], ['motivation', 'Motivazione', [1, 2, 3, 4, 5], ['Poca', 'Tanta']], ['mood', 'Come ti senti', [1, 2, 3, 4, 5], ['Male', 'Benissimo']]] },
  pm: { t: 'Il registro della sera', h: (n) => `Com'è andata, ${n}?`, s: 'Un minuto per chiudere la giornata.', i: 'star', when: 'Della sera',
    q: [['day', 'La giornata', [1, 2, 3, 4, 5], ['Male', 'Benissimo']], ['energy', 'Energia', [1, 2, 3, 4, 5], ['Poca', 'Tanta']], ['plan', 'Il piano', ['Seguito', 'Quasi', 'Saltato'], null]] },
};
let REG = (() => { let r = null; try { r = JSON.parse(localStorage.getItem(REG_KEY) || 'null'); } catch {} return r && r.day === calToday() ? r : { day: calToday(), am: {}, pm: {}, amS: null, pmS: null }; })();
const saveReg = () => { try { localStorage.setItem(REG_KEY, JSON.stringify(REG)); } catch {} };
const regDone = (k) => REGQ[k].q.filter(([n]) => REG[k][n] != null).length;
// quale registro va nella sezione in basso: quello rimandato e non ancora completo
const regPending = () => (['pm', 'am'].find((k) => REG[`${k}S`] === 'later'));
const regQHTML = (k, pre) => REGQ[k].q.map(([n, l, opts, ends, unit]) => `<div class="rq"><div class="rq-l"><b>${l}</b>${unit ? `<small>${unit}</small>` : ''}</div>
  <div class="seg-w full">${segHTML(`${pre}${n}`, opts, REG[k][n])}${ends ? `<div class="seg-ends"><span>${ends[0]}</span><span>${ends[1]}</span></div>` : ''}</div></div>`).join('');
// le seg di un registro: quello scelto, il pallino che scivola, la spunta
function regSync(root, k, pre, animate = true) {
  REGQ[k].q.forEach(([n]) => { const seg = $(`.seg[data-seg="${pre}${n}"]`, root); if (!seg) return; const v = REG[k][n];
    const btns = $$('button', seg); const on = btns.find((b) => b.dataset.v === String(v)); const ind = $('.seg-ind', seg);
    btns.forEach((b) => { b.classList.toggle('on', b === on); b.setAttribute('aria-pressed', String(b === on)); });
    if (on) { const was = ind.classList.contains('on'); ind.classList.add('on'); liquid(ind, on, animate && was); } else ind.classList.remove('on');
    const ok = $(`[data-ok="${pre}${n}"]`, root); if (ok) { if (animate && v != null && !ok.classList.contains('on')) popCheck(ok); ok.classList.toggle('on', v != null); } });
}
// il pop-up
function openRegPop(k) {
  const R = REGQ[k]; closeRegPop(true);
  document.body.insertAdjacentHTML('beforeend', `<div class="rpop" id="rpop" role="dialog" aria-modal="true" aria-label="${R.t}" data-k="${k}"><div class="rpop-card" data-r="32">
    <div class="rpop-top"><span class="rpop-ic">${ic(R.i, 22, 2)}</span><span class="eyebrow">${R.t}</span></div>
    <h2 class="rpop-h">${esc(R.h(S.name))}</h2><p class="sub rpop-s">${R.s}</p>
    <div class="rpop-q">${regQHTML(k, 'rp-')}</div>
    <button type="button" class="btn green block tap" data-r="20" data-act="rpDone" ${regDone(k) === 3 ? '' : 'disabled'}>Fatto</button>
    <button type="button" data-r="20" class="btn ghost center tap rpop-later" data-act="rpLater">Più tardi</button></div></div>`);
  const pop = $('#rpop'); sqScan(pop); document.documentElement.classList.add('rpop-on');
  requestAnimationFrame(() => { regSync(pop, k, 'rp-', false); pop.classList.add('on'); });
  if (!reduce) [...$('.rpop-card', pop).children].forEach((c, n) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 160 + n * 55, easing: SPRING, fill: 'backwards' }));
}
function closeRegPop(now = false) {
  const pop = $('#rpop'); if (!pop) return; document.documentElement.classList.remove('rpop-on');
  if (now || reduce) { pop.remove(); return; } pop.classList.remove('on'); setTimeout(() => pop.remove(), 420);
}
// la sezione in basso (solo se rimandato)
function renderReg() {
  const k = regPending(); const reg = $('#reg'); if (!reg) return;
  const w = S.widgets.find((x) => x.key === 'registro');
  reg.hidden = !k || (w && !w.on); if (!k) return;
  $('#r-when').textContent = REGQ[k].when;
  $('#reg-list').innerHTML = REGQ[k].q.map(([n, l, opts, ends, unit]) => `<div class="tile reg" data-r="18"><div class="reg-l">${l}${unit ? ` <small>(${unit})</small>` : ''}</div>
    <div class="seg-w full">${segHTML(`rs-${n}`, opts, REG[k][n])}${ends ? `<div class="seg-ends"><span>${ends[0]}</span><span>${ends[1]}</span></div>` : ''}</div></div>`).join('');
  sqScan(reg); syncReg(false);
}
function syncReg(animate = true) {
  const k = regPending(); const reg = $('#reg'); if (!k || !reg || reg.hidden) return 3;
  regSync(reg, k, 'rs-', animate);
  const done = regDone(k); $('#r-done').textContent = done; setRing($('#r-ring'), done / 3);
  return done;
}
function closeReg() {
  const el = $('#reg'); if (!el || el.dataset.closing) return; el.dataset.closing = '1'; const h = el.offsetHeight;
  el.animate([{ height: `${h}px`, opacity: 1, transform: 'scale(1)' }, { height: '0px', opacity: 0, transform: 'scale(.96)' }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { el.hidden = true; delete el.dataset.closing; el.getAnimations().forEach((a) => a.cancel()); renderReg(); };
}
// una scelta nel registro (pop-up «rp-…» o sezione «rs-…»)
function regPick(name, v0) {
  const pre = name.slice(0, 3); const n = name.slice(3); const inPop = pre === 'rp-';
  const k = inPop ? $('#rpop').dataset.k : regPending(); if (!k) return;
  const isNum = typeof REGQ[k].q.find(([x]) => x === n)[2][0] === 'number'; const v = isNum ? Number(v0) : v0;
  REG[k][n] = REG[k][n] === v ? null : v; saveReg();
  if (inPop) { regSync($('#rpop'), k, 'rp-'); $('#rpop [data-act="rpDone"]').disabled = regDone(k) < 3; return; }
  if (syncReg() === 3) setTimeout(() => { if (regDone(k) < 3) return; REG[`${k}S`] = 'done'; saveReg(); toast(`${REGQ[k].t.replace('Il r', 'R')} completato`); closeReg(); }, 700);
}
// =============================================================================
// Finestre dal basso
// =============================================================================
// «Modifica widget»: le sezioni tremano appena, si spostano col dito, il «−» le toglie,
// in alto + per rimetterle e la spunta per finire (anche in fondo alla pagina)
let wEdit = false;
const saveW = () => { try { localStorage.setItem('livness-home-widget', JSON.stringify(S.widgets)); } catch {} };
function applyWidgets(first = false) {
  const box = $('#hw');
  S.widgets.forEach((w) => { const el = $(WIDGETS[w.key].el); if (!el) return; box.appendChild(el); el.hidden = !w.on || w.key === 'task' || (w.key === 'registro' && !regPending());
    if (first && !w.open) { el.classList.add('closed'); $('.block-h', el)?.setAttribute('aria-expanded', 'false'); $('.block-b', el).style.height = ''; } });
}
// tenendo premuta l'intestazione di un widget: tenerlo sempre aperto, o tornare chiuso di default
holdMenu('#hw > .block > .block-h', (h) => { if (wEdit) return null; const k = h.closest('[data-w]').dataset.w; const w = S.widgets.find((x) => x.key === k);
  return [w.open ? { i: 'chevD', t: 'Chiudi di default', s: 'Si apre quando lo tocchi', act: 'hPin', data: { w: k } } : { i: 'checks', t: 'Tieni sempre aperto', s: 'Anche le prossime volte', act: 'hPin', data: { w: k } }]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hPin"]'); if (!el) return; const w = S.widgets.find((x) => x.key === el.dataset.w); w.open = !w.open; saveW();
  const blk = $(WIDGETS[w.key].el); const fold = $('.block-h', blk); const isOpen = !blk.classList.contains('closed');
  if (w.open !== isOpen) toggleBlock(fold);
  toast(w.open ? `${WIDGETS[w.key].label}: sempre aperto` : `${WIDGETS[w.key].label}: chiuso di default`);
});
function setWEdit(on) {
  wEdit = on; wEditOn($('#hw'), on);
  $('#edit-w').outerHTML = on ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="wDone" id="edit-w">${ic('check', 18, 2.4)}Fine</button>`
    : `<button type="button" class="btn ghost edit-w tap" data-act="editW" id="edit-w"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`;
  sqScan($('#p-fai')); onPageChange(on ? 2 : page, true);
  toast(on ? 'Tieni premuta una sezione e spostala' : 'Widget salvati');
}
function sheetWAdd() {
  const off = S.widgets.filter((w) => w.key !== 'task' && (!w.on || !$(WIDGETS[w.key].el)));
  openSheet({ title: 'Aggiungi un widget', body: off.length ? off.map((w) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="wShow" data-w="${w.key}"><span class="grow"><b>${WIDGETS[w.key].label}</b><small>${WIDGETS[w.key].sub}</small></span>${ic('plus', 20, 2.2)}</button>`).join('') : '<p class="sub" style="margin:0 2px">Ci sono già tutti.</p>' });
}
// le azioni in alto: la prima pagina (+ per un pasto o un allenamento, calendario), la seconda (un task, i widget), la modifica (+, fine)
function onPageChange(n, force = false) {
  if (wEdit && n === 2) { setTopActions([{ ic: 'plus', label: 'Aggiungi un widget', act: 'wAdd' }, { ic: 'check', label: 'Fine', act: 'wDone' }], true); return; }
  if (wEdit && n === 1) { wEdit = false; wEditOn($('#hw'), false); setWEditBtn(); }
  setTopActions(n === 2 ? [{ ic: 'checks', label: 'I task di oggi', act: 'tasksOpen' }, { ic: 'plus', label: 'Aggiungi un task', act: 'addTask' }]
    : [{ ic: 'plus', label: 'Aggiungi un pasto o un allenamento', act: 'topAdd' }, { ic: 'calendar', label: 'Calendario', act: 'topCal', id: 'b-cal' }], !force || true);
}
const setWEditBtn = () => { $('#edit-w').outerHTML = `<button type="button" class="btn ghost edit-w tap" data-act="editW" id="edit-w"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`; };

// =============================================================================
// Il widget Community: cerca le persone, chi segui (tocchi e vedi il profilo), qualche
// suggerimento con «Segui», e «Gestisci» per smettere di seguire qualcuno
// =============================================================================
const hcRow = (p) => `<div class="hc-row"><button type="button" class="hc-p tap" data-act="person" data-n="${esc(p.n)}">${avHTML(p.n, p.c, 40)}<span class="grow"><b>${esc(p.n)}</b><small>${esc(p.posts[0]?.[0] || '')}</small></span></button><button type="button" data-r="20" class="btn sm ${isFollowing(p.n) ? 'tonal' : 'green'} tap" data-act="hcFollow" data-n="${esc(p.n)}">${isFollowing(p.n) ? 'Segui già' : 'Segui'}</button></div>`;
function renderComm() {
  const fol = following().map(person).filter(Boolean); const sug = PEOPLE.filter((p) => !isFollowing(p.n)).slice(0, 5);
  $('#c-sub').textContent = fol.length ? `Segui ${fol.length} ${fol.length === 1 ? 'persona' : 'persone'}` : 'Trova chi ti ispira';
  $('#comm-in').innerHTML = `<label class="search pk-search">${ic('search', 18, 2)}<input class="input" type="search" id="hc-q" placeholder="Cerca una persona" autocomplete="off" aria-label="Cerca una persona"></label>
    <div id="hc-res"></div>
    ${fol.length ? `<p class="hc-t">Aggiornamenti</p><div class="hc-ring"><button type="button" class="tap hc-plus" data-act="hcManage"><span class="ring-av plus">${ic('users', 22, 2)}</span><small>Chi segui</small></button>${fol.map((p, k) => `<button type="button" class="tap" data-act="story" data-k="${k}" aria-label="Gli aggiornamenti di ${esc(p.n)}"><span class="ring-av ${allSeen(p.n) ? 'seen' : ''}">${avHTML(p.n, p.c, 58)}</span><small>${esc(p.n.split(/[ ,]/)[0])}</small></button>`).join('')}</div>` : ''}
    ${sug.length ? `<p class="hc-t">Da scoprire</p><div class="hc-cards">${sug.map((p) => `<div class="hc-card sug" data-r="24" style="--hc:${p.c}"><button type="button" class="hc-open tap" data-act="person" data-n="${esc(p.n)}">${avHTML(p.n, '#fff', 54)}<b>${esc(p.n)}</b><small>${esc(p.posts[0]?.[0] || '')}</small></button><button type="button" data-r="20" class="btn sm hc-fol tap" data-act="hcFollow" data-n="${esc(p.n)}">${ic('plus', 15, 2.4)}Segui</button></div>`).join('')}</div>` : ''}`;
  sqScan($('#comm'));
}
function hcSearch(q) {
  const v = q.trim().toLowerCase(); const box = $('#hc-res');
  box.innerHTML = v ? `<div class="tile hc" data-r="18">${PEOPLE.filter((p) => p.n.toLowerCase().includes(v)).map((p) => hcRow(p)).join('') || '<p class="sub" style="margin:0">Nessuno con questo nome.</p>'}</div>` : '';
  sqScan(box);
}

// gli avvisi della Home (il foglio è in ds.js)
function notifRows() {
  const nx = nextMeal(); const todo = counted().filter((x) => !x.done).length;
  return [nx && DAYX.mode !== 'saltata' && { id: `pasto:${nx.label}`, cat: 'Pasti', v: new Date().toDateString(), i: 'plate', t: `Prossimo pasto: ${nx.label}`, s: `${nx.dish} · alle ${nx.time}`, go: 'dieta.html' }, todo && { id: 'task:oggi', cat: 'Task', v: new Date().toDateString(), i: 'list', t: `${todo} ${todo === 1 ? 'cosa' : 'cose'} da fare oggi`, s: 'I tuoi task', go: '' }];
}
// il + in alto: cosa aggiungi alla giornata
function sheetAdd() {
  openSheet({ title: 'Aggiungi alla giornata',
    body: `<button type="button" class="opt tap tap-soft" data-r="20" data-act="addFood"><span class="ico">${ic('plate', 20)}</span><span class="grow"><b>Cibo</b><small>Uno spuntino o qualcosa in più</small></span>${ic('chevR', 18, 2)}</button>
      <button type="button" class="opt tap tap-soft" data-r="20" data-act="addWk"><span class="ico">${ic('pulse', 20)}</span><span class="grow"><b>Allenamento</b><small>Una delle tue schede, all'ora che vuoi</small></span>${ic('chevR', 18, 2)}</button>` });
}
function sheetAddWk() {
  if (!SCHEDE.length) { openSheet({ title: 'Non hai ancora schede', sub: 'Il tuo allenamento lo costruisci tu', body: `<button type="button" class="btn green block tap" data-r="20" data-act="goAllena">${ic('plus', 18, 2.4)}Crea la tua prima scheda</button>` }); return; }
  const hh = fmtTime(Math.min(23 * 60 + 30, Math.ceil(S.now / 30) * 30)).padStart(5, '0');
  openSheet({ title: 'Che allenamento?', sub: "Entra nella giornata, all'ora che scegli",
    body: `${SCHEDE.map((x, i) => `<button type="button" class="opt tap tap-soft ${i ? '' : 'on'}" data-r="20" data-act="wkPick" data-id="${x.id}" aria-pressed="${!i}"><span class="ico" style="color:${x.c}">${ic(x.ic, 20)}</span><span class="grow"><b>${esc(x.name)}</b><small>${esc(x.meta)}</small></span><span class="radio"></span></button>`).join('')}
      <label class="opt" data-r="20"><span class="t">${ic('clock', 18, 2)}</span><span class="grow"><b>Ora</b></span><input type="time" class="time-in" id="wk-time" value="${hh}" step="300" aria-label="Ora dell'allenamento"></label>
      <button type="button" class="btn green block tap" data-r="20" data-act="wkAdd">Aggiungi</button>` });
}
function addWorkout(id, time) {
  const x = SCHEDE.find((o) => o.id === id); if (!x) return;
  const k = calToday(); const wasEmpty = !dayItems().length;
  // il primo del giorno diventa quello del calendario; gli altri si aggiungono
  if (!planDay(k).tr) setDayO(k, { tr: id, at: time });
  else setDayO(k, { wx: [...(dayO(k).wx || []), { id, at: time, slot: `wx${Date.now().toString(36)}` }] });
  buildWorkouts(); const w = S.workouts.find((o) => o.id === id && o.time === time) || S.workouts.at(-1);
  if (wasEmpty) { S.sel = w.slot; renderDay(); renderMeal(0); syncDay(false); toast(`${x.name} aggiunto alle ${time}`); return; }
  renderDay(); selectMeal(w.slot); toast(`${x.name} aggiunto alle ${time}`);
}
// GIÀ FATTO: come «Sì, l'ho già fatto» dell'Allenamento — il tempo, i numeri dello sport, cosa hai fatto.
// Entra nello storico (l'Allenamento lo prende da «livness-fatti-home») e l'allenamento si segna fatto.
const DONE_F = { corsa: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']], bici: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']], escursione: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']], nuoto: [['vasche', 'Vasche', ''], ['metri', 'Metri', 'm']], calcio: [['gol', 'Gol', '']] };
const fullSk = (id) => { try { return (JSON.parse(localStorage.getItem('livness-schede') || '[]') || []).find((x) => x.id === id) || null; } catch { return null; } };
let WD = null;
function sheetWkDone(w) {
  const sk = fullSk(w.id); WD ||= { slot: w.slot, all: true, got: new Set(), f: {} };
  const gym = !sk || ['palestra', 'casa'].includes(sk.sport); const items = sk?.items || [];
  const fl = [['min', 'Tempo', 'min'], ...(DONE_F[sk?.sport] || [])];
  openSheet({ title: esc(w.name), sub: `Già fatto · ${esc(w.meta)}`,
    body: `${pbox('I numeri', `<div class="fields ${fl.length === 3 ? 'three' : fl.length === 1 ? 'one' : ''}">${fl.map(([k, l, u]) => `<label class="fld" data-r="18"><span>${l}${u ? ` (${u})` : ''}</span><input data-fld="${k}" inputmode="decimal" value="${WD.f[k] ?? ''}" placeholder="–" autocomplete="off"></label>`).join('')}</div>`)}
      ${items.length ? pbox(gym ? 'Gli esercizi' : 'Il circuito', `<div class="circ-all" data-r="18"><span class="grow"><b>Completato tutto</b></span>${switchHTML(WD.all, 'data-act="wdAll" aria-label="Tutto completato"')}</div>
        ${WD.all ? '' : `<div class="circ">${items.map((x) => { const on = WD.got.has(x.id); return `<div class="sub-i ${on ? 'done' : ''}"><button type="button" class="sub-tg" data-act="wdGot" data-id="${x.id}" aria-pressed="${on}"><span class="check sm ${on ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(x.name)}</b></span></button></div>`; }).join('')}</div>`}`) : ''}
      <button type="button" class="btn green block tap" data-r="20" data-act="wdSave">${ic('check', 18, 2.4)}Salva l'allenamento</button>` });
}
const wdRead = () => { $$('#sheet [data-fld]').forEach((i) => { const v = Number(String(i.value).replace(',', '.')) || null; if (v != null) WD.f[i.dataset.fld] = v; else delete WD.f[i.dataset.fld]; }); };
function wdRedraw() { const sh = $('#sheet'); const y = sh.scrollTop; wdRead(); const w = S.workouts.find((x) => x.slot === WD.slot); sheetWkDone(w); $$('.sheet-b > *', sh).forEach((x) => { x.style.animation = 'none'; }); sh.scrollTop = y; sqScan(sh); }
function wdSave() {
  wdRead(); const w = S.workouts.find((x) => x.slot === WD.slot); if (!w) return; const f = WD.f;
  if (!f.min) { toast('Scrivi almeno quanto è durato'); $('#sheet [data-fld="min"]')?.focus(); return; }
  const sk = fullSk(w.id); const n = sk?.items?.length || 0; const done = WD.all || WD.got.size === n;
  const h = { id: `h${Date.now().toString(36)}`, d: 'Oggi', sk: w.id, name: w.name, sport: sk?.sport || 'palestra', c: sk?.c || 1, min: f.min, dist: f.dist, dplus: f.dplus, metri: f.metri || (f.vasche ? f.vasche * 25 : null), vasche: f.vasche, gol: f.gol, done, blocks: done ? n : WD.got.size, slot: w.slot };
  try { const L = JSON.parse(localStorage.getItem('livness-fatti-home') || '[]'); L.unshift(h); localStorage.setItem('livness-fatti-home', JSON.stringify(L)); } catch {}
  WD = null; closeSheet(); S.sel = w.slot; setStatus(w, 'done', `${w.name}: salvato nello storico`);
}
// CAMBIA ORARIO: solo oggi (anche nel calendario); orari pronti o il tuo
const WK_T = ['7:00', '8:00', '12:30', '17:30', '18:30', '19:30', '20:30'];
let WT = null;
function sheetWkTime(w) {
  WT = { slot: w.slot, at: w.time }; const custom = !WK_T.includes(w.time);
  openSheet({ title: 'Cambia orario', sub: `${esc(w.name)} · solo oggi`,
    body: `${pbox('A che ora', `<div class="chips wt-chips">${WK_T.map((t) => `<button type="button" class="chip tap ${w.time === t ? 'on' : ''}" data-act="wtAt" data-v="${t}" aria-pressed="${w.time === t}">${t}</button>`).join('')}</div>
      <label class="wt-own ${custom ? 'on' : ''}" data-r="18" data-stroke><span>${ic('clock', 17, 2)}Un'altra ora</span><input type="time" id="wt-at" value="${w.time.padStart(5, '0')}" step="300" aria-label="Un'altra ora"></label>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="wtSave">${ic('check', 18, 2.4)}Salva</button>` });
}
function wkTimeSave() {
  const w = S.workouts.find((x) => x.slot === WT.slot); if (!w) return; const k = calToday(); const at = WT.at;
  if (w.slot === 'wk') setDayO(k, { tr: w.id, at }); else setDayO(k, { wx: (dayO(k).wx || []).map((x) => (x.slot === w.slot ? { ...x, at } : x)) });
  const st = w.status; buildWorkouts(); const w2 = S.workouts.find((x) => x.slot === WT.slot); if (w2) w2.status = st;
  closeSheet(); S.sel = WT.slot; renderDay(); renderMeal(0); syncDay(false); toast(`${w.name}: ora alle ${at}`);
}
document.addEventListener('input', (e) => { if (e.target.id !== 'wt-at' || !WT) return; const v = e.target.value.replace(/^0(\d)/, '$1'); if (!v) return; WT.at = v; $$('[data-act="wtAt"]').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); $('.wt-own')?.classList.toggle('on', !WK_T.includes(v)); });
// togli un allenamento aggiunto (quello del calendario si cambia o si segna saltato)
function removeWorkout(w) {
  const k = calToday(); setDayO(k, { wx: (dayO(k).wx || []).filter((x) => x.slot !== w.slot) });
  if (S.sel === w.slot) S.sel = null; buildWorkouts(); renderDay(); renderMeal(-1); toast(`${w.name} delle ${w.time} eliminato`);
}
// cambia l'allenamento: quello del calendario cambia anche lì (solo per oggi)
function changeWorkout(w, id) {
  const k = calToday();
  if (w.slot === 'wk') setDayO(k, { tr: id, at: w.time });
  else setDayO(k, { wx: (dayO(k).wx || []).map((x) => (x.slot === w.slot ? { ...x, id } : x)) });
  buildWorkouts();
}

// SALTA TUTTO IL GIORNO: oggi non conta, tutto saltato. Si ricorda com'era ogni pasto e allenamento,
// per tornare indietro («Ripristina il giorno»). Lo legge anche la Dieta.
const DAYX_KEY = 'livness-giornata-modo';
const DAYX = (() => { try { const x = { mode: null, prev: {}, kept: [], ...JSON.parse(localStorage.getItem(DAYX_KEY) || '{}') }; if (x.day && x.day !== calToday()) return { mode: null, prev: {}, kept: [] }; if (x.mode && x.mode !== 'saltata') x.mode = null; return x; } catch { return { mode: null, prev: {}, kept: [] }; } })();
const saveDayX = () => { try { localStorage.setItem(DAYX_KEY, JSON.stringify({ ...DAYX, day: calToday() })); } catch {} };
function setDayMode(kind) {
  const items = [...S.meals, ...S.workouts];
  items.forEach((m) => { if (m.byDay || DAYX.kept.includes(m.slot)) { if (m.byDay) m.status = DAYX.prev[m.slot] ?? null; delete m.byDay; } });
  DAYX.prev = {}; DAYX.kept = []; DAYX.mode = kind || null;
  if (kind) items.forEach((m) => { DAYX.prev[m.slot] = m.status; m.status = 'skipped'; m.byDay = kind; });
  document.documentElement.classList.toggle('day-off', Boolean(kind));
  saveDayX(); saveDay(); renderDay(); renderMeal(0); syncDay(false);
}
const dayNote = (m) => (m.byDay ? `<div class="dnote">${ic('calendar', 16, 2.2)}<span class="grow"><b>Giorno saltato</b> · oggi non conta</span><button type="button" class="tap" data-act="dayOff">Annulla</button></div>` : '');
// MODIFICA QUANTITÀ: la porzione di quel pasto, solo oggi (resta salvata)
const POR_KEY = 'livness-porzioni';
const POR = [[0.5, 'Metà porzione'], [1, 'Porzione normale'], [1.25, 'Un po\' di più'], [2, 'Doppia']];
const porAll = () => { try { const x = JSON.parse(localStorage.getItem(POR_KEY) || '{}'); return x.day === calToday() ? x : { day: calToday() }; } catch { return { day: calToday() }; } };
const POR_S = { 0.5: '½', 0.75: '¾', 1.25: '+¼', 1.5: '×1,5', 2: '×2' };
const porOf = (m) => (m && !isWk(m) ? porAll()[m.slot] || 1 : 1);
const porLabel = (f) => POR.find(([v]) => v === f)?.[1] || `×${String(f).replace('.', ',')}`;
function sheetQty(m) {
  const cur = porOf(m);
  openSheet({ title: 'Modifica quantità', sub: `${esc(m.label)} · ${esc(m.dish)}`,
    body: `${POR.map(([v, l]) => `<button type="button" class="opt tap tap-soft ${cur === v ? 'on' : ''}" data-r="20" data-act="qtyPick" data-v="${v}" aria-pressed="${cur === v}"><span class="grow"><b>${l}</b>${v !== 1 ? `<small>Tutti gli ingredienti ×${String(v).replace('.', ',')}</small>` : '<small>Come nel piano</small>'}</span><span class="radio"></span></button>`).join('')}` });
}
// la pressione lunga: «Cambia» il piatto (altri piatti dello stesso pasto) o l'allenamento (le tue schede)
const ALT = {
  colazione: ['Porridge con latte', 'Bowl di yogurt greco', 'Colazione salata', 'Pane tostato, ricotta e miele'],
  pranzo: ['Pasta mista con lenticchie e zucca', 'Riso con tofu saltato e verza', 'Pasta con ragù di soia', 'Insalata di pasta con ceci, finocchio e arancia', 'Panino integrale con tonno, pomodoro e rucola'],
  spuntino: ['Yogurt greco e una banana', 'Frutta e una manciata di mandorle', 'Pane e pomodoro', 'Crackers integrali e parmigiano'],
  cena: ['Hamburger di legumi con patate o pane', 'Seitan alla piastra, patate e pane', 'Salmone, riso basmati e zucchine', 'Uova strapazzate, verdure al vapore e pane'],
};
function sheetChange(m) {
  if (isWk(m)) {
    const list = SCHEDE.filter((x) => x.id !== m.id);
    openSheet({ title: 'Cambia allenamento', sub: `Alle ${m.time}, al posto di «${esc(m.name)}»`,
      body: list.length ? list.map((x) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="chgWk" data-id="${x.id}"><span class="ico" style="color:${x.c}">${ic(x.ic, 20)}</span><span class="grow"><b>${esc(x.name)}</b><small>${esc(x.meta)}</small></span>${ic('chevR', 16, 2.2)}</button>`).join('') : '<p class="sub" style="margin:0 4px">Non hai altre schede. Le crei nell\'Allenamento.</p>' });
    return;
  }
  const list = (ALT[m.kind] || []).filter((n) => n !== m.dish);
  openSheet({ title: `Cambia ${m.label.toLowerCase()}`, sub: `Solo oggi, al posto di «${esc(m.dish)}»`,
    body: list.map((n) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="chgDish" data-n="${esc(n)}"><span class="grow"><b>${esc(n)}</b></span>${ic('chevR', 16, 2.2)}</button>`).join('') });
}
function sheetWhich() {
  openSheet({ title: 'Che pasto è?', sub: 'Poi aggiungi foto e alimenti',
    body: `${EXTRA.map((x) => `<button type="button" class="opt tap tap-soft ${x.key === NOW_EXTRA ? 'on' : ''}" data-r="20" data-act="whichOpt" data-k="${x.key}" aria-pressed="${x.key === NOW_EXTRA}"><span class="t num">${x.time}</span><span class="grow"><b>${x.label}</b><small>${x.key === NOW_EXTRA ? 'Adesso' : toMin(x.time) < S.now ? "Se l'hai mangiato prima" : 'Più tardi'}</small></span><span class="radio"></span></button>`).join('')}
      <label class="opt tap tap-soft" data-r="20" data-act="whichOpt" data-k="custom" aria-pressed="false"><span class="t">${ic('clock', 18, 2)}</span><span class="grow"><b>A un orario preciso</b><small>Scegli tu l'ora</small></span><input type="time" class="time-in" id="which-time" value="${String(Math.floor(S.now / 60)).padStart(2, '0')}:${String(S.now % 60).padStart(2, '0')}" step="300" aria-label="Ora del pasto"></label>
      <button type="button" class="btn green block tap" data-r="20" data-act="addExtra">Aggiungi</button>` });
}
// nuovo task: il nome e, se servono, i sottotask (Invio su un sottotask ne aggiunge un altro)
// I TASK DI OGGI non sono più una sezione della Home: si aprono dall'icona in alto (pagina 2), in una finestra.
// Dentro c'è la stessa lista (acqua, task, «Aggiungi un task»), spostata lì finché la finestra resta aperta.
function openTasks() {
  const st = S.tasks; const done = st.filter((t) => t.done).length;
  openSheet({ title: 'Task di oggi', sub: `${done} di ${st.length} fatti`, body: '<div class="tasks-s" id="tasks-host"></div>',
    onOpen: (sh) => { const l = $('#task-list'); if (l && !sh.contains(l)) { $('#tasks-host', sh).replaceWith(l); l.classList.add('tasks-s'); sqScan(sh); } } });
}
const closeSheet0 = closeSheet;
// eslint-disable-next-line no-global-assign
closeSheet = function closeSheetTasks(...a) { const l = $('#sheet #task-list'); if (l) { l.classList.remove('tasks-s'); $('#tasks .block-b').appendChild(l); } return closeSheet0(...a); };
function sheetTask() {
  openSheet({ title: 'Nuovo task', sub: 'Una cosa da ricordarti oggi',
    body: `<form id="task-form" style="display:flex;flex-direction:column;gap:8px">
      <input class="input" name="text" required maxlength="80" placeholder="Es. pulire casa, fare la spesa" autocomplete="off" aria-label="Il task">
      <span class="form-l">Sottotask, se servono</span>
      <div id="sf-list" class="subs-in" style="padding-top:0"></div>
      ${subAddHTML('new', 'id="sf-in"')}
      <button type="submit" class="btn green block tap" data-r="20">Aggiungi a oggi</button></form>`,
    onOpen: (sh) => setTimeout(() => $('input', sh).focus({ preventScroll: true }), 350) });
}
// nella finestra: il sottotask scritto diventa una riga sopra il campo, che si svuota e resta pronto
function sfAdd() {
  const input = $('#sf-in'); const v = input.value.trim(); if (!v) { input.focus(); return; }
  $('#sf-list').insertAdjacentHTML('beforeend', `<div class="sub-i"><span class="check sm" aria-hidden="true">${checkSvg(13)}</span><span class="tx" style="flex:1"><b>${esc(v)}</b></span><input type="hidden" name="sub" value="${esc(v)}"><button type="button" class="sub-x rm-x tap" data-act="sfDel" aria-label="Togli il sottotask">${ic('x', 15, 2)}</button></div>`);
  const row = $('#sf-list').lastElementChild;
  if (!reduce) row.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  input.value = ''; input.focus();
}


// =============================================================================
// Tocchi
// =============================================================================
document.addEventListener('click', (e) => {
  const mb = e.target.closest('[data-meal]');
  if (mb && mb.tagName === 'BUTTON') {
    const w = wkOf(mb.dataset.meal);
    if (w) { if (S.sel === w.slot) { location.href = `allenamento.html${location.search}#scheda=${w.id}`; } else selectMeal(w.slot); return; }
    if (!isWkSel() && mb.dataset.meal === shownMeal().slot) openMealPage(shownMeal()); else selectMeal(mb.dataset.meal); return;
  }
  if (e.target.closest('#meal') && dayItems().length && !e.target.closest('button, label, input')) { if (isWkSel()) { location.href = `allenamento.html${location.search}#scheda=${curWk().id}`; } else openMealPage(shownMeal()); return; }
  const fold = e.target.closest('[data-fold]');
  if (fold) { toggleBlock(fold); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const d = el.dataset;
  switch (d.act) {
    case 'noop': break;
    case 'page': goPage(Number(d.p)); break;
    case 'eat': toggleEat(); break;
    case 'skip': { closePeek(); const m = peekMeal || shownMeal(); setStatus(m, 'skipped', `${isWk(m) ? 'Allenamento' : m.label} segnato come saltato`); break; }
    case 'unskip': { closePeek(); const m = peekMeal || shownMeal(); if (m.status === 'done') { try { const L = JSON.parse(localStorage.getItem('livness-fatti-home') || '[]').filter((h) => h.slot !== m.slot); localStorage.setItem('livness-fatti-home', JSON.stringify(L)); } catch {} } setStatus(m, null, ''); break; }
    case 'delMeal': { closePeek(); const m = peekMeal; setTimeout(() => (isWk(m) ? removeWorkout(m) : removeMeal(m)), 180); break; }
    case 'topAdd': sheetAdd(); break;
    case 'goDieta': location.href = `dieta.html${location.search}`; break;
    case 'goAllena': location.href = `allenamento.html${location.search}#nuova`; break;
    case 'addFood': closeSheet(); setTimeout(sheetWhich, 260); break;
    case 'addWk': closeSheet(); setTimeout(sheetAddWk, 260); break;
    case 'wkPick': $$('[data-act="wkPick"]').forEach((o) => { const on = o === el; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); }); break;
    case 'wkAdd': { const id = $('[data-act="wkPick"].on')?.dataset.id || 'A'; const v = ($('#wk-time').value || fmtTime(S.now)).replace(/^0(\d)/, '$1'); closeSheet(); setTimeout(() => addWorkout(id, v), 250); break; }
    case 'more': { if ($('#peek').classList.contains('on')) { closePeek(); break; } const m = curWk() || shownMeal(); if (m) openPeek(el, m); break; }
    case 'wkDone': { closePeek(); const w = peekMeal; WD = null; setTimeout(() => sheetWkDone(w), 200); break; }
    case 'wdAll': WD.all = !WD.all; wdRedraw(); break;
    case 'wdGot': WD.got.has(d.id) ? WD.got.delete(d.id) : WD.got.add(d.id); wdRedraw(); break;
    case 'wdSave': wdSave(); break;
    case 'wkTime': { closePeek(); const w = peekMeal; setTimeout(() => sheetWkTime(w), 200); break; }
    case 'wtAt': WT.at = d.v; $$('[data-act="wtAt"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); { const inp = $('#wt-at'); if (inp) inp.value = d.v.padStart(5, '0'); $('.wt-own')?.classList.remove('on'); } break;
    case 'wtSave': wkTimeSave(); break;
    case 'qty': { closePeek(); const it = peekMeal; setTimeout(() => sheetQty(it), 200); break; }
    case 'mealPh': sheetMealPhoto(); break;
    case 'mealPhDel': delMealPhoto(); break;
    case 'qtyPick': { const m = peekMeal || shownMeal(); const v = Number(d.v); const all = porAll(); if (v === 1) delete all[m.slot]; else all[m.slot] = v; try { localStorage.setItem(POR_KEY, JSON.stringify(all)); } catch {} closeSheet(); S.sel = m.slot; renderMeal(0); syncDay(false); toast(`${m.label}: ${porLabel(v).toLowerCase()}`); break; }
    case 'dayOff': { closePeek(); const on = DAYX.mode !== 'saltata'; setDayMode(on ? 'saltata' : null); toast(on ? 'Giorno saltato: oggi non conta' : 'Giorno ripristinato'); break; }
    case 'chg': { closePeek(); const it = peekMeal; setTimeout(() => sheetChange(it), 200); break; }
    case 'chgDish': { const it = curWk() ? null : shownMeal(); const m2 = peekMeal && !isWk(peekMeal) ? peekMeal : it; m2.dish = d.n; closeSheet(); S.sel = m2.slot; renderMeal(0); syncDay(); toast(`${m2.label}: ${d.n}`); break; }
    case 'chgWk': { const w = peekMeal && isWk(peekMeal) ? peekMeal : curWk(); const sc = SCHEDE.find((y) => y.id === d.id); const slot = w.slot; changeWorkout(w, sc.id); closeSheet(); S.sel = slot; renderDay(); renderMeal(0); syncDay(false); toast(`Allenamento: ${sc.name}`); break; }
    case 'water': {
      const before = S.water;
      S.water = Math.max(0, Math.min(S.waterGoal + 4, S.water + Number(d.d)));
      if (S.water !== before) { W8.slosh = Math.min(1.6, W8.slosh + 1); if (S.water > before) bubbles(); try { localStorage.setItem('livness-acqua', JSON.stringify(S.water)); } catch {} }
      syncTasks(); break;
    }
    case 'expand': toggleTile(el); break;
    case 'check': {
      const t = task(d.key);
      if (t.meal) { const m = meal(t.meal); m.status = m.status === 'eaten' ? null : 'eaten'; renderMeal(0); syncDay(); }
      else if (t.subs?.length) { const all = !t.subs.every((s) => s.done); t.subs.forEach((s) => { s.done = all; }); }
      else t.done = !t.done;
      syncTile(t.key); break;
    }
    case 'sub': { const s = task(d.key).subs.find((x) => x.id === d.sid); s.done = !s.done; syncTile(d.key); break; }
    case 'subDel': delSub(d.key, d.sid); break;
    case 'subAdd': if (d.key === 'new') sfAdd(); else addSub(d.key); break;
    case 'delTask': {
      const tile = el.closest('.tile'); const key = d.key;
      tile.animate([{ opacity: 1, height: `${tile.offsetHeight}px` }, { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 400, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { S.tasks = S.tasks.filter((t) => t.key !== key); tile.remove(); syncTasks(); toast('Task eliminato'); };
      break;
    }
    case 'addTask': sheetTask(); break;
    case 'tasksOpen': openTasks(); break;
    case 'sfDel': el.closest('.sub-i').remove(); break;
    case 'seg': if (/^r[ps]-/.test(d.name)) regPick(d.name, d.v); break;
    case 'rpDone': { const k = $('#rpop').dataset.k; REG[`${k}S`] = 'done'; saveReg(); closeRegPop(); renderReg(); toast(k === 'am' ? 'Registro del mattino fatto · buona giornata' : 'Registro della sera fatto · buona notte'); break; }
    case 'rpLater': { const k = $('#rpop').dataset.k; REG[`${k}S`] = 'later'; saveReg(); closeRegPop(); renderReg(); toast('Lo ritrovi in basso, nella Home'); break; }
    case 'close': closeSheet(); break;
    case 'addExtra': {
      const k = $('[data-act="whichOpt"].on')?.dataset.k || NOW_EXTRA;
      let x = EXTRA.find((o) => o.key === k);
      if (k === 'custom') {
        // a un orario preciso: dopo la cena del piano è «Dopo cena», prima è uno spuntino
        const v = $('#which-time').value || fmtTime(S.now); const t = toMin(v.replace(/^0(\d)/, '$1'));
        const cena = meal('cena'); const short = cena && t > toMin(cena.time) ? 'Dopo cena' : 'Spuntino';
        x = { label: short, short, time: fmtTime(t) };
      }
      closeSheet(); setTimeout(() => addMeal(x), 250);
      break;
    }
    case 'whichOpt': $$('[data-act="whichOpt"]').forEach((o) => { const on = o === el; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); }); break;
    case 'editW': if (page !== 2) goPage(2); setWEdit(true); break;
    case 'wDone': setWEdit(false); break;
    case 'wAdd': sheetWAdd(); break;
    case 'wShow': { const w = S.widgets.find((x) => x.key === d.w); w.on = true; if (d.w === 'registro' && !regPending()) toast('Il registro compare qui solo quando lo rimandi'); saveW(); const sec = $(WIDGETS[d.w].el); const was = sec?.hidden; applyWidgets(); closeSheet(); wEditOn($('#hw'), true); if (sec && was && !sec.hidden) { sec.hidden = true; setTimeout(() => wReveal(sec), 280); } break; }
    case 'wHide': { const w = S.widgets.find((x) => x.key === d.w); w.on = false; saveW(); wRemove(el.parentElement.closest('[data-w]')); toast(`${WIDGETS[d.w].label}: tolto · lo rimetti col +`); break; }
    case 'story': openStories(following().filter((n) => person(n)), Number(d.k)); break;
    case 'hcFollow': { const on = !isFollowing(d.n); setFollow(d.n, on); toast(on ? `Segui ${d.n}` : `Non segui più ${d.n}`); break; }
    case 'hcManage': openSheet({ title: 'Chi segui', body: following().map(person).filter(Boolean).map((p) => `<div class="opt" data-r="20">${avHTML(p.n, p.c, 36)}<span class="grow"><b>${esc(p.n)}</b></span><button type="button" data-r="20" class="btn sm danger tap" data-act="hcUnf" data-n="${esc(p.n)}">Non seguire</button></div>`).join('') || '<p class="sub">Non segui nessuno.</p>' }); break;
    case 'hcUnf': setFollow(d.n, false); el.closest('.opt').remove(); toast(`Non segui più ${d.n}`); break;
    case 'wkStart': location.href = `allenamento.html${location.search}#go=${curWk().id}`; break;
    case 'wkOpen': location.href = `allenamento.html${location.search}#scheda=${curWk().id}`; break;
    default:
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePeek();
  // i riquadri che si aprono rispondono anche a Invio e Spazio
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.tile[data-act="expand"]')) { e.preventDefault(); toggleTile(e.target); }
  // Invio nel campo di un sottotask lo aggiunge (non salva il task)
  if (e.key === 'Enter' && e.target.matches?.('.sub-add input')) {
    e.preventDefault();
    const k = e.target.closest('.sub-add').dataset.key;
    if (k === 'new') sfAdd(); else addSub(k);
  }
});
$('#peek-scrim').addEventListener('click', closePeek);
initTopBar();
setTopActions([{ ic: 'plus', label: 'Aggiungi un pasto o un allenamento', act: 'topAdd' }, { ic: 'calendar', label: 'Calendario', act: 'topCal', id: 'b-cal' }], false);
$('#b-back').addEventListener('click', () => toast('Indietro: nelle altre pagine'));
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'task-form') {
    if ($('#sf-in').value.trim()) sfAdd(); // scritto ma non ancora aggiunto: lo prendiamo lo stesso
    const f = new FormData(e.target); const t = String(f.get('text') || '').trim(); if (!t) return;
    const subs = f.getAll('sub').map((x) => String(x).trim()).filter(Boolean).map((x) => ({ id: subId(), t: x, done: false }));
    const key = `m${++uid}`;
    S.tasks.push({ key, title: t, mine: true, subs, done: false });
    $('#tlist').insertAdjacentHTML('beforeend', tileHTML(task(key)));
    const tile = $(`.tile[data-task="${key}"]`); sqScan(tile.parentElement); syncTasks();
    closeSheet(); toast(subs.length ? `Task aggiunto con ${subs.length} sottotask` : 'Task aggiunto');
    if (!reduce) tile.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    return;
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'hc-q') hcSearch(e.target.value); });
document.addEventListener('stories', () => renderComm());
document.addEventListener('follow', () => { const q = $('#hc-q')?.value || ''; renderComm(); if (q) { $('#hc-q').value = q; hcSearch(q); } });
document.addEventListener('change', async (e) => {
  if (!e.target.matches('[data-photo]') || !e.target.files?.[0]) return;
  const m = shownMeal(); const src = await shrinkPhoto(e.target.files[0]); if (!src) { toast('Questa foto non si apre'); return; }
  const redo = e.target.hasAttribute('data-redo');
  const all = mediaAll(); const arr = (all[`meal:${m.slot}`] ||= []);
  // rifatta: prende il posto dell'ultima foto (quella che si vede sulla card)
  if (redo) { const li = arr.map((x) => x.t).lastIndexOf('img'); if (li >= 0) arr.splice(li, 1); }
  arr.push({ t: 'img', src, d: calToday(), slot: m.slot }); try { localStorage.setItem('livness-media', JSON.stringify(all)); } catch { toast('Il telefono è pieno: foto non salvata'); return; }
  if (redo) { closeSheet(); renderMeal(0); renderDay(); toast('Foto rifatta'); return; }
  if (m.status !== 'eaten') toggleEat(); else { renderMeal(0); renderDay(); }
  toast(`Foto salvata · la ritrovi nella Dieta, nel pasto · +${PHOTO_POINTS} LP`);
});
// la foto del pasto già fatta: la guardi grande, la rifai o la elimini
function sheetMealPhoto() {
  const m = shownMeal(); const src = mealPhoto(m); if (!src) return;
  openSheet({ title: 'La foto del piatto', sub: `${esc(m.label)} · ${esc(m.dish)}`,
    body: `<img class="mph-big" data-r="24" src="${src}" alt="">
      <label class="btn green block tap" data-r="20">${ic('camera', 18, 2)}Rifai la foto<input type="file" accept="image/*" capture="environment" data-photo data-redo hidden></label>
      <button type="button" class="btn danger block tap" data-r="20" data-act="mealPhDel">Elimina la foto</button>` });
}
function delMealPhoto() {
  const m = shownMeal(); const all = mediaAll(); const arr = all[`meal:${m.slot}`] || []; const li = arr.map((x) => x.t).lastIndexOf('img'); if (li < 0) return;
  arr.splice(li, 1); if (!arr.length) delete all[`meal:${m.slot}`]; try { localStorage.setItem('livness-media', JSON.stringify(all)); } catch {}
  closeSheet(); renderMeal(0); renderDay(); toast(mealPhoto(m) ? 'Eliminata: torna la foto di prima' : 'Foto eliminata');
}

function goMain() { closeOverlays(); if (typeof closePeek === 'function') closePeek(); goPage(1); }

// =============================================================================
// Avvio
// =============================================================================
$$('[data-ic]').forEach((el) => el.insertAdjacentHTML('afterbegin', el.classList.contains('chev') ? ic(el.dataset.ic, 18, 2) : el.classList.contains('ic') ? ic(el.dataset.ic, 18, 1.9) : ic(el.dataset.ic, 22)));
$('#b-back').innerHTML = ic('back', 22, 2);
if (q.get('indietro')) $('#b-back').classList.add('on'); // in Home non c'è: si vede solo con ?indietro=1
$('#t-ring').innerHTML = ringHTML('checks');
$('.bar-in').insertAdjacentHTML('afterbegin', `<span class="bar-brand" aria-hidden="true">${$('.top .brand').innerHTML}</span>`);
$('#r-ring').innerHTML = ringHTML('pencil');
// la data di oggi (la stessa del calendario) e gli allenamenti del giorno
{ const t = new Date(); $('#date').textContent = `${WD_L[wdOf(t)]} ${t.getDate()} ${CAL_MESI[t.getMonth()]}`; }
buildWorkouts();
S.meals.forEach((m) => { if (DAYX.mode && !DAYX.kept.includes(m.slot) && m.status === 'skipped') m.byDay = DAYX.mode; });
// cambiato qualcosa nel calendario (anche da un'altra pagina): la giornata si aggiorna
const replan = () => { const sel = S.sel; buildWorkouts(); if (sel && !S.workouts.some((w) => w.slot === sel) && !meal(sel)) S.sel = null; renderDay(); renderMeal(0); syncDay(false); };
document.addEventListener('plan', replan);
addEventListener('storage', (e) => { if (['livness-giorni', 'livness-settimana-tipo', 'livness-schede'].includes(e.key)) { DAYO = calLoad(CAL_DAY, {}); CALW = calLoad(CAL_WK, CALW); replan(); } });
document.documentElement.classList.toggle('day-off', Boolean(DAYX.mode));
renderGreet();
renderDay();
renderMeal();
renderTasks();
renderReg();
applyWidgets(true);
renderComm();
wDrag($('#hw'), (order) => { S.widgets = order.map((k) => S.widgets.find((w) => w.key === k)).concat(S.widgets.filter((w) => !order.includes(w.key))); saveW(); });
sqScan();
initReel();
initHint();
syncDay(false);
let rw = 0;
addEventListener('resize', () => { cancelAnimationFrame(rw); rw = requestAnimationFrame(() => { syncDay(false); syncReg(false); }); });
document.fonts?.ready.then(() => { syncDay(false); syncReg(false); sqScan(); });
if (!REG.amS && !NUOVO) setTimeout(() => openRegPop('am'), 700);
