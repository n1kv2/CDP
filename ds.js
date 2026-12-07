'use strict';
// «?demo» su un account nuovo: l'app d'esempio salva in uno spazio suo («demo:»), così i dati veri restano vuoti
(() => { try {
  const a = JSON.parse(localStorage.getItem('livness-account') || 'null'); if (!a?.nuovo || !/[?&]demo/.test(location.search)) return;
  const own = (k) => typeof k === 'string' && k.startsWith('livness-') && !['livness-account', 'livness-tema', 'livness-studio-4'].includes(k);
  const P = Storage.prototype; const g = P.getItem; const st = P.setItem; const rm = P.removeItem;
  P.getItem = function (k) { return g.call(this, this === localStorage && own(k) ? `demo:${k}` : k); };
  P.setItem = function (k, v) { return st.call(this, this === localStorage && own(k) ? `demo:${k}` : k, v); };
  P.removeItem = function (k) { return rm.call(this, this === localStorage && own(k) ? `demo:${k}` : k); };
} catch {} })();
// =============================================================================
// LIVnESS · design system: le funzioni comuni.
// Usate dalla Home e dal foglio del design system (e da ogni schermata futura).
// Va caricato PRIMA dello script della pagina, in fondo al <body>.
// =============================================================================

// ---- icone (tratto 1,75, angoli e punte arrotondati) -------------------------------
const P = {
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  bolt: '<path d="M13 2 4 14h8l-1 8 9-12h-8l1-8z"/>',
  calendar: '<rect x="3.5" y="4.5" width="17" height="16" rx="4"/><path d="M8 2.5v4M16 2.5v4M3.5 10h17"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  camera: '<path d="M14.5 4h-5L7.5 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2.5z"/><circle cx="12" cy="13" r="3.2"/>',
  check: '<path d="M5 12.5 10 17l9-10"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
  pulse: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
  plate: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  checks: '<path d="M3 12.5 7 16.5 15 7.5"/><path d="m13 15.5 1 1 7-9"/>',
  pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
  skip: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>',
  grip: '<path d="M5 8h14M5 12h14M5 16h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  star: '<path d="m12 3.8 2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z" stroke-linejoin="round"/>',
  bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5"/>',
  cup: '<path d="M5 8h11v5a5.5 5.5 0 0 1-11 0z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M4 21h13"/>',
  box: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="m4 8.5 8 4.5 8-4.5M12 13v7"/>',
  pill: '<rect x="3.5" y="9" width="17" height="6.5" rx="3.25" transform="rotate(-35 12 12.25)"/><path d="m9.2 8.3 5.6 8"/>',
  apple: '<path d="M12 7.5c-1.6-1.3-3.6-1.5-5.1-.5C4.8 8.4 4.4 11.6 5.6 14.9 6.7 18 8.6 20.5 10.4 20.5c.7 0 1.1-.4 1.6-.4s.9.4 1.6.4c1.8 0 3.7-2.5 4.8-5.6 1.2-3.3.8-6.5-1.3-7.9-1.5-1-3.5-.8-5.1.5z"/><path d="M12 7.5c0-2 .8-3.5 2.5-4.3"/>',
  share: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M8 11.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2H16"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  flag: '<path d="M5 21V4.5M5 4.5h10.5l-1.8 3.8 1.8 3.7H5"/>',
  more: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
  cart: '<path d="M3 4h2.2l2.3 11h10.6l2-8H6.4"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/>',
  today: '<rect x="3.5" y="4.5" width="17" height="16" rx="4"/><path d="M8 2.5v4M16 2.5v4M3.5 10h17"/><circle cx="12" cy="15.2" r="1.7" fill="currentColor" stroke="none"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 10a5 5 0 0 1 7 0"/><path d="m12 10.5 1.2-1.6"/>',
  swap: '<path d="M7 4 4 7l3 3"/><path d="M4 7h12a4 4 0 0 1 4 4"/><path d="m17 20 3-3-3-3"/><path d="M20 17H8a4 4 0 0 1-4-4"/>',
  flame: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4-3-6-4-9.5-1.5 2-2 3.5-2.2 5C11 8.5 9.5 7 9 5.5 7 8 5.5 11 5.5 14.5A6.5 6.5 0 0 0 12 21z"/>',
  drop: '<path d="M12 3.5c3.5 4.2 6 7.4 6 10.5a6 6 0 0 1-12 0c0-3.1 2.5-6.3 6-10.5z"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.5 7.5 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.4z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5-7.5-4z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  equal: '<path d="M6 9.5h12M6 14.5h12"/>',
  // allenamento
  dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  run: '<circle cx="14.5" cy="4.6" r="1.9"/><path d="M5 11.5 8.5 8l4.5.6 2.5 3.4 3.5.8"/><path d="m13 8.6-1.8 5.4 3.3 2.6V21"/><path d="M11.2 14 8.8 18H5"/>',
  swim: '<path d="M2.5 16c2 0 2.5-1.5 4.75-1.5S10 16 12 16s2.5-1.5 4.75-1.5S19.5 16 21.5 16"/><path d="M2.5 20c2 0 2.5-1.5 4.75-1.5S10 20 12 20s2.5-1.5 4.75-1.5S19.5 20 21.5 20"/><circle cx="16.5" cy="7" r="2"/><path d="m5.5 12.5 4.5-4.5 3.5 2.5 2 2"/>',
  bike: '<circle cx="5.8" cy="16.2" r="3.6"/><circle cx="18.2" cy="16.2" r="3.6"/><path d="M5.8 16.2 9.5 9h5.5l3.2 7.2M9.5 9l3 7.2H5.8M13.8 6h2.2"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="m12 7.6 3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/><path d="M12 3.5v4.1M15.6 10.2l4-1.3M14.2 14.4l2.5 3.5M9.8 14.4l-2.5 3.5M8.4 10.2l-4-1.3"/>',
  mountain: '<path d="M2.5 19.5 9.5 7l4.2 7.2 2.3-3.2 5.5 8.5z"/><path d="m7.6 10.4 1.9 1.6 1.7-1.3"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.5h5"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  video: '<rect x="2.5" y="6" width="13.5" height="12" rx="3"/><path d="m16 10.5 5.5-3v9l-5.5-3"/>',
  history: '<path d="M3.8 12.5a8.3 8.3 0 1 0 2.5-6.4L3.5 8.8"/><path d="M3.5 4.2v4.6h4.6M12 7.8V12l3 1.8"/>',
  archive: '<rect x="3.5" y="4" width="17" height="5" rx="1.6"/><path d="M5 9v9.4A1.6 1.6 0 0 0 6.6 20h10.8a1.6 1.6 0 0 0 1.6-1.6V9M10 13h4"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3.2 4.3M16 6h3a3 3 0 0 1-3.2 4.3M12 13.5V17M8.5 20.5h7M10 17h4v3.5h-4z"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="3"/><path d="M15.5 8.5V6.5a2.5 2.5 0 0 0-2.5-2.5H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="3.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.4"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3.5"/><path d="m4 7.5 8 5.5 8-5.5"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
  sparkle: '<path d="M12 3c.6 4.4 1.9 6.9 6 8-4.1 1.1-5.4 3.6-6 8-.6-4.4-1.9-6.9-6-8 4.1-1.1 5.4-3.6 6-8z"/>',
};
const ic = (n, s = 22, w = 1.75) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = getComputedStyle(document.documentElement);
// LA VERSIONE: la pagina, ds.js e ds.css devono venire dalla stessa pubblicazione. Se il browser ha tenuto in
// memoria una pagina vecchia (o le arriva un file nuovo con una pagina vecchia), la pagina si ricarica da sola,
// una volta sola, chiedendo la versione nuova. Il numero lo cambia chi pubblica, insieme ai ?v= dei file.
const BUILD = '2612071302';
(() => {
  const pg = document.documentElement.dataset.build; const cs = css.getPropertyValue('--build').trim();
  if (!pg || (pg === BUILD && cs === BUILD)) return;
  const k = `livness-ricarica-${BUILD}`; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { return; }
  const u = new URL(location.href); u.searchParams.set('b', BUILD); location.replace(u.toString());
})();
const SPRING = css.getPropertyValue('--spring').trim() || 'ease-out';
// il tempo delle pillole che scorrono: lo stesso della barra in basso (--sel-t in ds.css)
const SEL_T = (parseFloat(css.getPropertyValue('--sel-t')) || 0.64) * 1000;
const SPRING_SOFT = css.getPropertyValue('--spring-soft').trim() || 'ease-out';
// L'account. Chi ha appena iniziato (nuovo) trova l'app vuota: la dieta e gli allenamenti li
// costruisce da sé, con i suggerimenti dell'app (oppure glieli prepara un professionista).
// ?demo apre l'app d'esempio di Nik, piena.
const ACCOUNT = (() => { try { return JSON.parse(localStorage.getItem('livness-account') || 'null'); } catch { return null; } })();
// i pasti in più dello stesso tipo (spuntino2, spuntino3…): il tipo è lo stesso, senza il numero
const baseSlot = (s) => String(s || '').replace(/\d+$/, '');
const NUOVO = Boolean(ACCOUNT?.nuovo) && !/[?&]demo/.test(location.search);
// la dieta creata dall'utente: { slots: [{ slot, time, dish, name, kcal, prot }], kcal, prot, acqua, creata }
const MIA_DIETA = NUOVO ? (() => { try { return JSON.parse(localStorage.getItem('livness-dieta-mia') || 'null'); } catch { return null; } })() : null;
// il suggerimento di partenza (Mifflin-St Jeor × quanto ti muovi, poi la direzione scelta).
// È solo un punto di partenza: l'utente lo cambia, e con un nutrizionista lo decidono insieme.
function suggerimento(a = ACCOUNT || {}) {
  const age = a.age || 30; const kg = a.peso || 70; const cm = a.alt || 170;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (a.sesso === 'M' ? 5 : a.sesso === 'F' ? -161 : -78);
  const f = { poco: 1.3, unpo: 1.45, abb: 1.6, tanto: 1.75 }[a.rit] || 1.45;
  const adj = { perdere: 0.85, definire: 0.9, massa: 1.1 }[a.obi] || 1;
  return { kcal: Math.round((bmr * f * adj) / 50) * 50, prot: Math.round((kg * ({ massa: 2, definire: 2, perdere: 1.8 }[a.obi] || 1.6)) / 5) * 5, acqua: Math.max(1.5, Math.round(kg * 0.035 * 10) / 10) };
}
const toMin = (t) => { const m = /^(\d+):(\d+)/.exec(t); return m ? +m[1] * 60 + +m[2] : 0; };
// carattere dei titoli in prova: ?titoli=bricolage | quicksand | tenor
const DS_TITOLI = new URLSearchParams(location.search).get('titoli');
if (DS_TITOLI) document.documentElement.dataset.titoli = DS_TITOLI;

// =============================================================================
// Tema: «auto» (segue il sistema), «chiaro» o «scuro». Si ricorda la scelta.
// Per provarlo al volo: ?tema=chiaro | scuro. Ogni pagina ha anche, nel <head>,
// la riga che lo applica prima di disegnare (così non lampeggia).
// =============================================================================
const THEME_KEY = 'livness-tema';
function themePref() {
  const u = new URLSearchParams(location.search).get('tema'); if (u) return u;
  try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch { return 'auto'; }
}
function syncThemeColor() { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); }
function setTheme(p, save = true) {
  const r = document.documentElement;
  if (p === 'chiaro') r.dataset.theme = 'light'; else if (p === 'scuro') r.dataset.theme = 'dark'; else delete r.dataset.theme;
  if (save) { try { localStorage.setItem(THEME_KEY, p); } catch { /* niente memoria: va bene lo stesso */ }
    const u = new URL(location.href); if (u.searchParams.has('tema')) { u.searchParams.delete('tema'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } }
  syncThemeColor();
}
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', syncThemeColor);
// tornando su una pagina già aperta (indietro, o un'altra scheda): il tema è quello scelto adesso
addEventListener('pageshow', () => setTheme(themePref(), false));
addEventListener('storage', (e) => { if (e.key === THEME_KEY) setTheme(themePref(), false); });
syncThemeColor();

// =============================================================================
// Colori del giorno: ogni pasto prende il colore della sua ora
// =============================================================================
const DAY = [[300, '--c-alba'], [420, '--c-mattino'], [720, '--c-mezzogiorno'], [960, '--c-pomeriggio'], [1140, '--c-sera'], [1320, '--c-notte'], [1440, '--c-notte']].map(([t, v]) => [t, css.getPropertyValue(v).trim()]);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function colorAt(t) {
  t = Math.max(DAY[0][0], Math.min(DAY[DAY.length - 1][0], t));
  for (let i = 0; i < DAY.length - 1; i++) {
    const [t0, c0] = DAY[i]; const [t1, c1] = DAY[i + 1];
    if (t >= t0 && t <= t1) { const k = (t - t0) / Math.max(1, t1 - t0); const a = hex(c0); const b = hex(c1); return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`; }
  }
  return DAY[0][1];
}

// =============================================================================
// Angoli ad arrotondamento continuo (corner smoothing 100%, come in Figma).
// Ogni elemento con data-r="<raggio>" riceve un clip-path che segue la sua misura.
// =============================================================================
function squircle(w, h, R, s = 1) {
  const budget = Math.min(w, h) / 2; R = Math.min(R, budget);
  const rad = (d) => (d * Math.PI) / 180;
  let p = (1 + s) * R;
  const arcMeasure = 90 * (1 - s);
  const arc = Math.sin(rad(arcMeasure / 2)) * R * Math.SQRT2;
  const p34 = R * Math.tan(rad((90 - arcMeasure) / 4));
  const beta = 45 * s;
  const c = p34 * Math.cos(rad(beta)); const d = c * Math.tan(rad(beta));
  let b = (p - arc - c - d) / 3; let a = 2 * b;
  if (p > budget) { const max = budget - d - arc - c; b = Math.min(b, max - max / 6); a = max - b; p = budget; }
  const f = (n) => +n.toFixed(2);
  const [A, AB, ABC, D, C, BC, ARC, r] = [a, a + b, a + b + c, d, c, b + c, arc, R].map(f);
  return `M ${f(w - p)} 0 c ${A} 0 ${AB} 0 ${ABC} ${D} a ${r} ${r} 0 0 1 ${ARC} ${ARC} c ${D} ${C} ${D} ${BC} ${D} ${ABC}`
    + ` L ${f(w)} ${f(h - p)} c 0 ${A} 0 ${AB} ${-D} ${ABC} a ${r} ${r} 0 0 1 ${-ARC} ${ARC} c ${-C} ${D} ${-BC} ${D} ${-ABC} ${D}`
    + ` L ${f(p)} ${f(h)} c ${-A} 0 ${-AB} 0 ${-ABC} ${-D} a ${r} ${r} 0 0 1 ${-ARC} ${-ARC} c ${-D} ${-C} ${-D} ${-BC} ${-D} ${-ABC}`
    + ` L 0 ${f(p)} c 0 ${-A} 0 ${-AB} ${D} ${-ABC} a ${r} ${r} 0 0 1 ${ARC} ${-ARC} c ${C} ${-D} ${BC} ${-D} ${ABC} ${-D} Z`;
}
const sqRO = new ResizeObserver((ents) => ents.forEach((e) => shape(e.target)));
// IL FILO sugli angoli smussati: un box-shadow segue l'arrotondamento normale, non quello
// continuo, e negli angoli non combacia. Gli elementi con data-stroke (e il vetro) ricevono un
// SVG con lo stesso tracciato del loro clip: metà del tratto cade fuori ed è tagliata, l'altra
// metà è un filo interno che segue la smussatura esatta. Colore e spessore dal CSS:
// --sq-stroke e --sq-sw (si cambiano negli stati: :focus-within, .on, .bad…).
const STROKED = '[data-stroke], .glassbox, .sres';
const SVGNS = 'http://www.w3.org/2000/svg';
function shape(el) {
  const w = el.offsetWidth; const h = el.offsetHeight; if (!w || !h) return;
  // l'angolo: --r dal CSS (la regola dei 16), se no data-r
  const d = squircle(w, h, parseFloat(getComputedStyle(el).getPropertyValue('--r')) || Number(el.dataset.r) || 20); el.style.clipPath = `path('${d}')`;
  if (!el.matches(STROKED) || el.tagName === 'INPUT') return;
  let s = el._st;
  if (!s) { s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('class', 'sq-st'); s.setAttribute('aria-hidden', 'true'); s.appendChild(document.createElementNS(SVGNS, 'path')); el._st = s;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; }
  if (s.parentNode !== el) el.appendChild(s);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.firstChild.setAttribute('d', d);
}
// chi riscrive l'interno di un elemento col filo (innerHTML) lo perde: lo rimetto
new MutationObserver((ms) => ms.forEach((m) => { const el = m.target; if (el._st && el._st.parentNode !== el) el.appendChild(el._st); })).observe(document.documentElement, { childList: true, subtree: true });
// ogni cosa che compare dopo (finestre, pagine, liste ridisegnate) prende subito l'angolo continuo
(() => { if (typeof MutationObserver === 'undefined') return; const q = new Set(); let on = false;
  new MutationObserver((ms) => { ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) q.add(n.parentElement || document); })); if (on) return; on = true;
    requestAnimationFrame(() => { on = false; q.forEach((p) => { if (p.isConnected) sqScan(p); }); q.clear(); }); }).observe(document.documentElement, { childList: true, subtree: true }); })();
function sqScan(root = document) { $$('[data-r]', root).forEach((el) => { if (!el._sq) { el._sq = true; sqRO.observe(el); } shape(el); }); }

// =============================================================================
// Movimento
// =============================================================================
// indicatore «liquido»: si allunga verso la meta, si stringe, si assesta con una molla
// la posizione esatta (anche i mezzi pixel) di una voce dentro il suo contenitore: così il CSS e lo script coincidono
const exactBox = (t) => { const par = t.offsetParent; if (!par) return { x: t.offsetLeft, w: t.offsetWidth }; const r = t.getBoundingClientRect(); const pr = par.getBoundingClientRect(); return { x: r.left - pr.left - par.clientLeft, w: r.width }; };
function liquid(ind, target, animate = true) {
  // un selettore senza scelta ha l'indicatore spento: alla prima scelta compare già sul tasto toccato
  if (ind.classList.contains('seg-ind') && !ind.classList.contains('on')) { ind.classList.add('on'); animate = false; }
  const { x, w } = exactBox(target);
  // già diretto lì (per esempio Safari che si ridimensiona mentre scorre la barra degli indirizzi): non lo fermo
  if (!animate && ind.getAnimations().length && Math.abs(parseFloat(ind.style.width) - w) < 0.5 && Math.abs(new DOMMatrixReadOnly(ind.style.transform || undefined).m41 - x) < 0.5) return;
  const cs = getComputedStyle(ind);
  const cur = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
  const L0 = cur.m41; const W0 = parseFloat(cs.width) || 0;
  ind.getAnimations().forEach((a) => a.cancel());
  ind.style.width = `${w}px`; ind.style.transform = `translateX(${x}px)`;
  if (!animate || reduce || !W0 || Math.abs(L0 - x) < 1) return;
  const R0 = L0 + W0; const R1 = x + w; const right = x > L0;
  const l = right ? L0 + (x - L0) * 0.22 : L0 + (x - L0) * 0.86;
  const r = right ? R0 + (R1 - R0) * 0.86 : R0 + (R1 - R0) * 0.22;
  ind.animate([
    { transform: `translateX(${L0}px) scaleY(1)`, width: `${W0}px`, easing: 'cubic-bezier(.3,0,.25,1)' },
    { transform: `translateX(${l}px) scaleY(.84)`, width: `${r - l}px`, offset: 0.34, easing: SPRING },
    { transform: `translateX(${x}px) scaleY(1)`, width: `${w}px` },
  ], { duration: SEL_T });
}
// altezza che cambia con una molla morbida (aprire, chiudere, cambiare contenuto)
function morphHeight(el, from, to, done) {
  if (reduce || Math.abs(from - to) < 1) { done?.(); return; }
  el.style.overflow = 'hidden';
  el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 640, easing: SPRING_SOFT }).onfinish = () => { el.style.overflow = ''; done?.(); };
}
// icona di sezione con il progresso disegnato come anello
const ringHTML = (n) => `<svg class="ring" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle class="ring-t" cx="24" cy="24" r="22"/><circle class="ring-p" cx="24" cy="24" r="22" pathLength="100"/></svg><span class="in">${ic(n, 19, 2)}</span>`;
const setRing = (el, f) => { $('.ring-p', el).style.strokeDashoffset = String(100 - Math.max(0, Math.min(1, f)) * 100); };
const popCheck = (c) => { if (!c || reduce) return; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); };
// controllo a segmenti (mai largo quanto tutta la riga)
const segHTML = (name, opts, val) => `<div class="seg" role="group" data-seg="${name}"><span class="seg-ind" aria-hidden="true"></span>${opts.map((o) => `<button type="button" class="tap" data-act="seg" data-name="${name}" data-v="${esc(o)}" aria-pressed="${String(o) === String(val)}">${esc(o)}</button>`).join('')}</div>`;
// interruttore
const switchHTML = (on, attrs = '') => `<button type="button" class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}" ${attrs}></button>`;

// =============================================================================
// Acqua: un contenitore a capsula, con l'onda che si muove e sciaborda quando bevi.
// Le tacche segnano i bicchieri. Un solo bicchiere per pagina (#w-front).
// =============================================================================
const W8 = { level: 0, vel: 0, target: 0, slosh: 0, phase: 0, last: 0, ticks: 8 };
function glassSVG(ticks = 8) {
  W8.ticks = ticks;
  const marks = Array.from({ length: ticks - 1 }, (_, i) => { const y = 104 - ((i + 1) * 100) / ticks; return `<line class="tick" x1="${i % 2 ? 46 : 42}" x2="50" y1="${y}" y2="${y}"/>`; }).join('');
  return `<svg class="glass" viewBox="0 0 60 108" aria-hidden="true">
    <defs><clipPath id="gclip"><rect x="4" y="4" width="52" height="100" rx="18"/></clipPath>
      <linearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6e0ff"/><stop offset="1" stop-color="#3a8ee0"/></linearGradient></defs>
    <rect class="vessel" x="1" y="1" width="58" height="106" rx="21"/>
    <g clip-path="url(#gclip)"><path class="back" id="w-back"/><path id="w-front" fill="url(#wgrad)"/><g id="bubbles"></g></g>
    ${marks}</svg>`;
}
function wavePath(level, amp, phase, k) {
  const top = 104 - level * 100; let d = `M0 ${top}`;
  for (let x = 0; x <= 60; x += 3) d += ` L${x} ${(top + Math.sin(x * k + phase) * amp).toFixed(2)}`;
  return `${d} L60 108 L0 108 Z`;
}
function waterLoop(now) {
  const dt = Math.min(0.05, (now - (W8.last || now)) / 1000); W8.last = now;
  const a = -90 * (W8.level - W8.target) - 11 * W8.vel; W8.vel += a * dt; W8.level += W8.vel * dt;
  W8.slosh *= Math.exp(-2.2 * dt); W8.phase += dt * (2.2 + W8.slosh * 0.6);
  const amp = 1.3 + W8.slosh * 3.6;
  const f = $('#w-front'); const b = $('#w-back');
  if (f) { f.setAttribute('d', wavePath(W8.level, amp, W8.phase, 0.2)); b.setAttribute('d', wavePath(W8.level + 0.014, amp * 0.8, -W8.phase * 1.3 + 2, 0.15)); }
  requestAnimationFrame(waterLoop);
}
requestAnimationFrame(waterLoop);
function bubbles() {
  if (reduce) return;
  const g = $('#bubbles'); if (!g) return;
  const top = 104 - Math.min(1, W8.target) * 100;
  for (let i = 0; i < 6; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', 14 + Math.random() * 30); c.setAttribute('cy', 102); c.setAttribute('r', 1 + Math.random() * 1.6); c.setAttribute('class', 'bub');
    g.appendChild(c);
    c.animate([{ transform: 'translateY(0)', opacity: 0.9 }, { transform: `translateY(${top - 102}px)`, opacity: 0 }], { duration: 700 + Math.random() * 600, delay: i * 70, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'backwards' }).onfinish = () => c.remove();
  }
}
// cambia il livello (0–1) facendo sciabordare l'acqua; up = fa salire le bollicine
function glassTo(level, up = false) { W8.target = Math.max(0, Math.min(1, level)); W8.slosh = Math.min(1.6, W8.slosh + 1); if (up) bubbles(); }

// =============================================================================
// Finestre dal basso: si chiudono con la X, toccando fuori o trascinandole giù
// =============================================================================
let lastFocus = null;
const behind = () => $$('body > *').filter((el) => !el.matches('.sheet, .scrim, .toast, script, .peek, .peek-scrim'));
// back: l'azione (data-act) del tasto «indietro» in alto a sinistra, per i fogli aperti da un altro foglio
function openSheet({ title, sub = '', body, onOpen, back = '' }) {
  const sh = $('#sheet');
  // lo stesso foglio ridisegnato (una scelta cambiata): niente entrata di nuovo, stesso punto, e i
  // selettori a segmenti restano quelli di prima, così l'indicatore finisce il suo molleggio
  const tNow = $('#sheet-t', sh);
  if (sh.classList.contains('on') && tNow && tNow.innerHTML === title) {
    const y = sh.scrollTop; const h0 = sh.offsetHeight;
    sh.getAnimations().forEach((x) => x.cancel());
    keepSegs(sh, () => {
      $('.sheet-b', sh).innerHTML = body; $$('.sheet-b > *', sh).forEach((x) => { x.style.animation = 'none'; });
      const g = $('.sheet-h .grow', sh); const old = $('.sub', g);
      if (old) old.outerHTML = sub ? `<p class="sub">${sub}</p>` : ''; else if (sub) g.insertAdjacentHTML('beforeend', `<p class="sub">${sub}</p>`);
    });
    sh.scrollTop = y; requestAnimationFrame(() => sqScan(sh)); segsIn(sh); onOpen?.(sh);
    // la tendina cambia altezza con una molla morbida (mai di scatto)
    const h1 = sh.offsetHeight;
    if (!reduce && Math.abs(h1 - h0) > 2) { sh.style.overflow = 'hidden'; sh.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 620, easing: SPRING_SOFT }).onfinish = () => { sh.style.overflow = ''; }; }
    return;
  }
  lastFocus = document.activeElement;
  sh.innerHTML = `<div class="grab" aria-hidden="true"></div>
    <button type="button" class="ib tap sheet-x" data-act="close" aria-label="Chiudi">${ic('x', 18, 2)}</button>
    <header class="sheet-h">${back ? `<button type="button" class="ib tap sheet-bk" data-act="${back}" aria-label="Indietro">${ic('back', 18, 2.2)}</button>` : ''}<span class="grow"><h2 class="title" id="sheet-t">${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</span></header>
    <div class="sheet-b">${body}</div>`;
  $$('.sheet-b > *', sh).forEach((el, i) => el.style.setProperty('--d', i));
  sh.style.transform = ''; sh.classList.add('on'); $('#scrim').classList.add('on'); document.documentElement.classList.add('sheet-on'); segsIn(sh);
  behind().forEach((el) => { el.inert = true; });
  requestAnimationFrame(() => sqScan(sh)); onOpen?.(sh); sheetFill(true);
}
// sotto la tendina c'è sempre lo stesso colore (con la tastiera aperta la tendina si accorcia e la pagina non deve affacciarsi)
let sheetFillRaf = 0;
function sheetFill(on) {
  const sh = $('#sheet'); if (!sh) return; let f = $('#sheet-fill');
  if (!f) { f = document.createElement('div'); f.id = 'sheet-fill'; f.setAttribute('aria-hidden', 'true'); sh.before(f); }
  cancelAnimationFrame(sheetFillRaf); f.classList.toggle('on', on); if (!on) return;
  const tick = () => { const r = sh.getBoundingClientRect(); f.style.cssText = `left:${r.left}px;width:${r.width}px;top:${Math.round(r.bottom - 40)}px`; sheetFillRaf = requestAnimationFrame(tick); };
  tick();
}
function closeSheet() {
  const sh = $('#sheet'); if (!sh || !sh.classList.contains('on')) return;
  setTimeout(() => { if (!sh.classList.contains('on')) sheetFill(false); }, 600);
  sh.classList.remove('on'); sh.style.transform = ''; $('#scrim').classList.remove('on'); document.documentElement.classList.remove('sheet-on');
  behind().forEach((el) => { el.inert = false; });
  lastFocus?.focus?.({ preventScroll: true });
}
(function dragSheet() {
  const sh = $('#sheet'); if (!sh) return; let st = null;
  const begin = (y, t) => { if (t.closest('input, textarea, select, .handle, .chips.scroll, .seg, [data-nodrag]')) return; st = { y0: y, t: performance.now(), drag: false, d: 0 }; };
  const move = (y, e) => {
    if (!st) return; const dy = y - st.y0;
    if (!st.drag) {
      if (dy > 6 && sh.scrollTop <= 0) { st.drag = true; st.y0 = y; st.t = performance.now(); } // in cima e verso il basso: si trascina la tendina
      else if (Math.abs(dy) > 6) { st = null; return; } // altrimenti è uno scorrimento del contenuto
      else return;
    }
    if (e.cancelable) e.preventDefault();
    st.d = Math.max(0, y - st.y0); sh.style.transition = 'none'; sh.style.transform = `translate(-50%, ${st.d}px)`;
  };
  const end = () => {
    if (!st) return; const s = st; st = null; if (!s.drag) return;
    const v = s.d / Math.max(1, performance.now() - s.t); sh.style.transition = '';
    if (s.d > 110 || v > 0.6) closeSheet(); else sh.style.transform = 'translate(-50%, 0)';
    // il dito che ha trascinato non deve anche toccare l'opzione su cui era
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 350);
  };
  sh.addEventListener('touchstart', (e) => begin(e.touches[0].clientY, e.target), { passive: true });
  sh.addEventListener('touchmove', (e) => move(e.touches[0].clientY, e), { passive: false });
  sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
  // con la tendina aperta, il dito che si muove dentro (o sullo sfondo scuro) non fa scorrere la pagina sotto:
  // se la tendina non ha niente da scorrere il gesto si ferma lì (restano liberi i fili che scorrono di lato)
  let tx0 = 0; let ty0 = 0;
  sh.addEventListener('touchstart', (e) => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchmove', (e) => {
    if (!e.cancelable) return; const dx = Math.abs(e.touches[0].clientX - tx0); const dy = Math.abs(e.touches[0].clientY - ty0);
    if (dx > dy && e.target.closest('.chips.scroll, .bk-days, .days, [data-nodrag], .sw3, .pq-slots')) return;
    const box = e.target.closest('textarea, .scroll-y'); if (box && box.scrollHeight > box.clientHeight) return;
    if (sh.scrollHeight <= sh.clientHeight + 1) e.preventDefault();
  }, { passive: false });
  $('#scrim')?.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  // col mouse (computer)
  sh.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') begin(e.clientY, e.target); });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && st) move(e.clientY, e); });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
  $('#scrim')?.addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
})();

// =============================================================================
// Selettori a segmenti che sopravvivono al ridisegno: se una parte della pagina (o del foglio)
// viene ridisegnata subito dopo una scelta, il selettore vecchio resta al suo posto e il suo
// indicatore finisce il molleggio invece di ripartire da fermo (niente scatti).
// =============================================================================
function keepSegs(root, render) {
  const old = new Map($$('.seg[data-seg]', root).map((x) => [x.dataset.seg, x]));
  render();
  $$('.seg[data-seg]', root).forEach((x) => {
    const o = old.get(x.dataset.seg); if (!o || o === x) return;
    const vNew = $$('button', x).find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.v;
    const vOld = $$('button', o).find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.v;
    const same = $$('button', x).map((b) => b.dataset.v).join('|') === $$('button', o).map((b) => b.dataset.v).join('|');
    if (same && vNew === vOld) x.replaceWith(o);
  });
}
const segBusy = (seg) => Boolean($('.seg-ind', seg)?.getAnimations().length);
// i selettori dentro una tendina: l'indicatore sotto la scelta fin da subito (senza movimento)
function segsIn(root) { $$('.seg[data-seg]', root).forEach((seg) => { if (segBusy(seg)) return; const on = $$('button', seg).find((b) => b.getAttribute('aria-pressed') === 'true'); const ind = $('.seg-ind', seg); if (!on || !ind) return; on.classList.add('on'); ind.classList.add('on'); liquid(ind, on, false); }); }

// =============================================================================
// Scelte in fila (chip e categorie): quella toccata fa un piccolo molleggio e la fila la porta
// al centro, partendo da dove era (anche se la pagina ridisegna la fila)
// =============================================================================
document.addEventListener('click', (e) => {
  const c = e.target.closest('.chip[data-act], .cat[data-act]'); if (!c) return;
  const row = c.closest('.chips, .cats'); const sl = row ? row.scrollLeft : 0;
  // il chip si ritrova per quello che rappresenta (data-v o data-n): se la pagina lo ridisegna, molleggia lui e non il primo della fila
  const key = `[data-act="${c.dataset.act}"]${c.dataset.v != null ? `[data-v="${CSS.escape(c.dataset.v)}"]` : ''}${c.dataset.n != null ? `[data-n="${CSS.escape(c.dataset.n)}"]` : ''}`;
  requestAnimationFrame(() => {
    const n = document.contains(c) ? c : $(`.chips ${key}, .cats ${key}`); if (!n) return;
    const r = n.closest('.chips, .cats');
    if (r && r.scrollWidth > r.clientWidth + 2) {
      if (r !== row) r.scrollLeft = sl;
      const nb = n.getBoundingClientRect(); const rb = r.getBoundingClientRect();
      r.scrollTo({ left: r.scrollLeft + (nb.left - rb.left) - (r.clientWidth - nb.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (!reduce) n.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.05)', offset: 0.42 }, { transform: 'none' }], { duration: 640, easing: SPRING });
  });
});

// =============================================================================
// Pressione lunga (come il 3D touch): su una scheda, un piatto tuo, l'allenamento in corso…
// esce il menu accanto all'elemento. holdMenu(selettore, el => righe); le righe sono
// { i, t, s, act, danger, data: { chiave: valore } } e i tocchi li gestisce la pagina.
// =============================================================================
function peekAt(el, rows) {
  const pk = $('#peek'); if (!pk) return; pk.classList.remove('drop'); pk.style.right = '';
  pk.innerHTML = rows.map((r) => `<button type="button" role="menuitem" data-act="${r.act}" ${r.danger ? 'class="danger"' : ''} ${Object.entries(r.data || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${ic(r.i, 20)}<span><b>${esc(r.t)}</b>${r.s ? `<small>${esc(r.s)}</small>` : ''}</span></button>`).join('');
  const b = el.getBoundingClientRect(); const h = rows.length * 64 + 12;
  pk.style.left = `${Math.max(12, Math.min(b.left + 12, innerWidth - 252))}px`;
  pk.style.top = `${b.top + 60 + h < innerHeight - 20 ? Math.max(12, b.top + 60) : Math.max(12, b.bottom - h - 20)}px`;
  $('#peek-scrim').classList.add('on'); pk.classList.add('on'); requestAnimationFrame(() => sqScan(pk));
}
function closePeekAt() { const pk = $('#peek'); if (!pk || pk.classList.contains('drop')) return; pk.classList.remove('on'); $('#peek-scrim')?.classList.remove('on'); }
document.addEventListener('click', (e) => { if (e.target.closest('#peek:not(.drop) [data-act]') || e.target.closest('#peek-scrim')) setTimeout(closePeekAt, 0); });
setTimeout(() => {
  holdMenu('#sheet .ntf-row', (el) => [{ i: 'trash', t: 'Elimina', s: 'Solo questo avviso', act: 'hNtfDel', data: { k: el.dataset.nk } }, { i: 'trash', t: 'Elimina tutti', s: 'Tutti quelli nell\'elenco', act: 'hNtfAll', danger: true }]);
}, 0);
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hNtfDel"], #peek [data-act="hNtfAll"]'); if (!el) return;
  if (el.dataset.act === 'hNtfAll') { ntfDrop($$('#sheet .ntf-row').map((r) => r.dataset.nk)); ntfRedraw(); toast('Avvisi eliminati'); return; }
  const row = $(`#sheet .ntf-row[data-nk="${CSS.escape(el.dataset.k)}"]`); ntfDrop([el.dataset.k]);
  const done = () => ntfRedraw();
  if (row && !reduce) row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-40px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = done; else done();
  toast('Avviso eliminato');
});
function holdMenu(sel, rowsOf) {
  let h = null; let swallow = false;
  document.addEventListener('pointerdown', (e) => {
    swallow = false; const el = e.target.closest(sel); if (!el || e.button) return;
    const rows = rowsOf(el); if (!rows?.length) return;
    el.classList.add('holding');
    h = { el, x: e.clientX, y: e.clientY, t: setTimeout(() => { swallow = true; el.classList.remove('holding'); navigator.vibrate?.(12); h = null; peekAt(el, rows); }, 480) };
  });
  const drop = () => { if (h) { clearTimeout(h.t); h.el.classList.remove('holding'); h = null; } };
  document.addEventListener('pointermove', (e) => { if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) drop(); });
  ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, drop));
  addEventListener('scroll', drop, { passive: true, capture: true });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest(sel)) e.preventDefault(); });
  document.addEventListener('click', (e) => { if (swallow && e.target.closest(sel)) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
}

// =============================================================================
// Le migliori della settimana: tre card a ventaglio (la prima al centro, davanti) e la scritta.
// cards = [{ c: colore, inner: html }] in ordine di classifica; il tocco lo gestisce la pagina (act).
// =============================================================================
const fanHTML = (cards, act, title = 'Scopri le migliori della settimana') => `<button type="button" class="fan-sec tap tap-soft" data-r="28" data-act="${act}">
    <span class="fan" aria-hidden="true">${[cards[1], cards[0], cards[2]].map((x, k) => (x ? `<span class="fc f${k}" data-r="14" style="--c:${x.c}">${x.inner}<i>${k === 1 ? 1 : k === 0 ? 2 : 3}</i></span>` : '')).join('')}</span>
    <span class="grow"><small>${ic('trophy', 13, 2.2)}Classifica</small><b>${title}</b></span>${ic('chevR', 18, 2)}</button>`;

// durante un allenamento in corso l'icona «Allenamento» della barra in basso si anima (in ogni pagina)
function syncLiveTab() {
  let on = false; try { on = JSON.parse(localStorage.getItem('livness-seduta-all') || 'null')?.stage === 'live'; } catch {}
  $('.nb-t[data-tab="allenamento"]')?.classList.toggle('live', on);
}
addEventListener('storage', (e) => { if (e.key === 'livness-seduta-all') syncLiveTab(); });
addEventListener('pageshow', syncLiveTab);
setTimeout(syncLiveTab, 0);

// un gruppo di scelte (o di campi) nel suo riquadro: il titolo dentro, poi il contenuto
const pbox = (title, inner, note = '') => `<section class="pbox"><p class="pbox-t">${title}${note ? ` <small>· ${note}</small>` : ''}</p>${inner}</section>`;

// ---- avviso breve ---------------------------------------------------------------------
let tTimer = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove('on'), 2400); }

// =============================================================================
// Liste da riordinare: si trascinano dalla maniglia a tre righe (mai frecce su/giù)
// onDrop(nuovoOrdine) riceve gli elementi nell'ordine nuovo.
// =============================================================================
function dragList(list, onDrop) {
  list.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.handle'); if (!h) return;
    const row = h.closest('[data-row]'); if (!row) return;
    e.preventDefault();
    const rows = [...list.children]; const from = rows.indexOf(row);
    const step = row.offsetHeight + parseFloat(getComputedStyle(list).rowGap || 8);
    const y0 = e.clientY; let to = from;
    row.classList.add('dragging'); row.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const dy = ev.clientY - y0;
      row.style.transform = `translateY(${dy}px) scale(1.03)`;
      to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / step)));
      rows.forEach((r, i) => {
        if (r === row) return;
        const sh = from < to && i > from && i <= to ? -step : from > to && i < from && i >= to ? step : 0;
        r.style.transform = sh ? `translateY(${sh}px)` : '';
      });
    };
    const up = () => {
      row.removeEventListener('pointermove', move); row.removeEventListener('pointerup', up); row.removeEventListener('pointercancel', up);
      const before = row.getBoundingClientRect().top;
      rows.forEach((r) => { r.style.transition = 'none'; r.style.transform = ''; });
      row.classList.remove('dragging');
      const order = rows.filter((r) => r !== row); order.splice(to, 0, row);
      order.forEach((r) => list.appendChild(r));
      const after = row.getBoundingClientRect().top;
      void list.offsetWidth;
      rows.forEach((r) => { r.style.transition = ''; });
      if (!reduce) row.animate([{ transform: `translateY(${before - after}px) scale(1.03)` }, { transform: 'none' }], { duration: 450, easing: SPRING });
      onDrop?.(order);
    };
    row.addEventListener('pointermove', move); row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
  });
}

// =============================================================================
// Aprire e chiudere una sezione (pagine «Da fare» della Home e «Il tuo piano» della Dieta).
// Apertura (la parte che deve dare soddisfazione): la sezione si allarga con una
// molla, i riquadri dentro entrano uno dopo l'altro scendendo e mettendosi a fuoco,
// l'icona fa un piccolo scatto, la card «respira» e il telefono dà un tocco leggero.
// Chiusura: rapida e pulita, i riquadri salgono e svaniscono, poi la sezione si stringe.
// =============================================================================
function toggleBlock(fold) {
  const blk = $(`#${fold.dataset.fold}`); const body = $('.block-b', blk);
  // se una sezione viene toccata mentre si sta ancora muovendo, si riparte da dove si trova
  body.getAnimations().forEach((a) => a.cancel());
  [...$('.block-in', blk).children].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  const h0 = body.offsetHeight; const open = blk.classList.contains('closed');
  blk.classList.toggle('closed', !open); fold.setAttribute('aria-expanded', String(open));
  body.style.height = ''; const h1 = open ? body.offsetHeight : 0;
  if (!open) body.style.height = '0px';
  if (reduce) { if (open) body.style.height = ''; return; }
  body.style.overflow = 'hidden';
  if (open) {
    navigator.vibrate?.(8);
    const kids = [...$('.block-in', blk).children];
    body.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 760, easing: SPRING })
      .onfinish = () => { body.style.height = ''; body.style.overflow = ''; };
    kids.forEach((el, i) => el.animate([
      { opacity: 0, transform: 'translateY(-18px) scale(.94)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 720, delay: 70 + i * 60, easing: SPRING, fill: 'backwards' }));
    $('.sec-ic', blk).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16) rotate(-8deg)', offset: 0.35 }, { transform: 'none' }], { duration: 700, easing: SPRING });
    blk.animate([{ transform: 'scale(.985)' }, { transform: 'none' }], { duration: 700, easing: SPRING });
  } else {
    const kids = [...$('.block-in', blk).children].reverse();
    kids.forEach((el, i) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px) scale(.97)' }],
      { duration: 200, delay: Math.min(i, 4) * 25, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }));
    body.animate([{ height: `${h0}px` }, { height: '0px' }], { duration: 460, delay: 90, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'backwards' })
      .onfinish = () => { body.style.overflow = ''; kids.forEach((el) => el.getAnimations().forEach((a) => a.cancel())); };
  }
}


// =============================================================================
// Pagine a reel (Home e Dieta): la pagina scorre in verticale e si aggancia da sola.
// Le pagine sono i figli .page di .reel; i puntini #pager dicono dove sei.
// =============================================================================
let page = 1;
function goPage(n) {
  const p = $$('.reel > .page')[n - 1]; if (!p) return;
  scrollTo({ top: n === 1 ? 0 : p.offsetTop, behavior: reduce ? 'auto' : 'smooth' });
}
function syncPage() {
  let n = 1; const pages = $$('.reel > .page');
  document.documentElement.classList.toggle('p2-near', scrollY > 24);
  pages.forEach((p, i) => { if (i && scrollY > p.offsetTop - innerHeight * 0.5) n = i + 1; });
  // arrivato dentro una pagina più alta dello schermo: niente aggancio finché non torni sopra il suo inizio
  const cur = pages[n - 1];
  document.documentElement.classList.toggle('reel-free', Boolean(cur && cur.offsetHeight > innerHeight + 4 && scrollY >= cur.offsetTop - 2));
  if (n === page) return; page = n;
  $$('#pager button').forEach((b) => { const on = Number(b.dataset.p) === n; b.classList.toggle('on', on); b.toggleAttribute('aria-current', on); });
  document.documentElement.classList.toggle('on-p2', n > 1);
  if (n > 1) ntfSeen('task:'); // hai aperto «Da fare»: l'avviso delle cose da fare sparisce
  if (typeof onPageChange === 'function') onPageChange(n);
}
function initReel() {
  document.documentElement.classList.add('reel-on');
  let raf = 0;
  addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(syncPage); }, { passive: true });
  syncPage();
}

// =============================================================================
// LA BARRA IN BASSO (riscritta da zero il 5 dicembre 2026). È tutta nell'HTML di ogni pagina: icone, voce
// accesa e la pillola verde, che il CSS mette al suo posto con --i. Qui ci sono solo i tocchi:
// · una voce di un'altra pagina: ci si va subito; è la pagina nuova (dalla sua testa, prima di disegnare)
//   a far scivolare la pillola dalla voce di prima, con un'animazione solo CSS;
// · la voce della pagina in cui sei: chiude quello che sta sopra e torna all'inizio.
// =============================================================================
const TAB_PAGES = { home: 'home.html', dieta: 'dieta.html', allenamento: 'allenamento.html', profilo: 'profilo.html' };
let nbGoing = false;
// arrivando da un'altra voce: la pillola parte appena la pagina ha finito di prepararsi, così il movimento è
// sempre libero e uguale; con «riduci movimento» va subito al suo posto
document.addEventListener('DOMContentLoaded', () => {
  const r = document.documentElement; if (!r.dataset.nbFrom) return;
  if (reduce) { delete r.dataset.nbFrom; return; }
  r.classList.add('nb-go'); // parte subito: la pagina è pronta, nessuna attesa in più
});
addEventListener('pageshow', () => { nbGoing = false; });
// la voce della barra della pagina in cui sei: si chiude tutto quello che sta sopra (finestre, menu,
// profili, calendario) e si torna alla parte principale, in cima
function closeOverlays() {
  try { if ($('#sheet')?.classList.contains('on')) closeSheet(); } catch {}
  try { $('#peek')?.classList.remove('on'); $('#peek-scrim')?.classList.remove('on'); if (typeof closeTopMenu === 'function') closeTopMenu(); } catch {}
  try { if ($('#pp')?.classList.contains('on')) closePerson(); if ($('#calv')?.classList.contains('on')) closeCalV(); } catch {}
}
const toTop = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
document.addEventListener('click', (e) => {
  const t = e.target.closest('#nb a.nb-t'); if (!t) return; e.preventDefault();
  const here = document.body.dataset.tab; const to = t.dataset.tab;
  if (to === here) { if (typeof goMain === 'function') goMain(); else toTop(); return; }
  if (nbGoing || !TAB_PAGES[to]) return; nbGoing = true;
  try { sessionStorage.setItem('livness-nb', here); } catch {}
  location.href = TAB_PAGES[to] + location.search;
});
// lo Studio è una pagina sola: cambia voce senza cambiare pagina, e la pillola scivola dalla voce di prima
function nbSet(i, animate = true) {
  const nb = $('#nb'); if (!nb || i < 0) return; const from = Number(nb.style.getPropertyValue('--i')) || 0;
  nb.style.setProperty('--i', i);
  $$('.nb-t', nb).forEach((t, k) => { t.classList.toggle('on', k === i); if (k === i) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  const p = $('.nb-pill', nb); p.classList.remove('go'); if (!animate || from === i || reduce) return;
  p.style.setProperty('--nb-from', from); void p.offsetWidth; p.classList.add('go');
}

// Aspetto: automatico (come il telefono), chiaro o scuro
const THEMES = [{ v: 'auto', t: 'Automatico', s: 'Come il telefono' }, { v: 'chiaro', t: 'Chiaro', s: '' }, { v: 'scuro', t: 'Scuro', s: '' }];
function sheetTheme() {
  const cur = themePref();
  openSheet({ title: 'Aspetto',
    body: THEMES.map((x) => `<button type="button" class="opt tap tap-soft ${x.v === cur ? 'on' : ''}" data-r="20" data-act="theme" data-v="${x.v}" aria-pressed="${x.v === cur}"><span class="grow"><b>${x.t}</b>${x.s ? `<small>${x.s}</small>` : ''}</span><span class="radio"></span></button>`).join('') });
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="theme"]'); if (!el) return;
  setTheme(el.dataset.v);
  $$('[data-act="theme"]').forEach((o) => { const on = o === el; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); });
});

// =============================================================================
// Tasti rapidi in alto (uguali in ogni pagina principale): avvisi e calendario.
// Gli avvisi li scrive ogni pagina con notifRows(); visti una volta, il numerino non torna.
// =============================================================================
// =============================================================================
// LE MEDAGLIE (in tutta l'app): quando una sale di lega compare la promozione, in qualunque pagina
// tu sia — non solo nei Punti. Le leghe già viste restano salvate («livness-leghe-viste»).
// =============================================================================
const medK = (n) => String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// LE MEDAGLIE — ognuna ha quattro leghe: Bronzo, Argento, Oro, Diamante. Superato un traguardo
// la medaglia sale di lega (e cambia materiale); il prossimo traguardo è sempre in vista.
const LEAGUES = [['bronzo', 'Bronzo'], ['argento', 'Argento'], ['oro', 'Oro'], ['diamante', 'Diamante']];
const MEDALS = [
  { k: 'costanza', ic: 'flame', t: 'Costanza', u: 'giorni di fila', s: 'Task fatti ogni giorno, senza saltarne uno', at: [7, 21, 60, 180], v: 23 },
  { k: 'acqua', ic: 'drop', t: 'Idratazione', u: 'giorni', s: 'Giorni con tutti i bicchieri d\'acqua', at: [7, 30, 90, 200], v: 34 },
  { k: 'allena', ic: 'dumbbell', t: 'Allenamenti', u: 'allenamenti', s: 'Allenamenti portati a termine', at: [5, 20, 60, 150], v: 64 },
  { k: 'foto', ic: 'camera', t: 'Occhio al piatto', u: 'foto', s: 'Foto dei tuoi pasti', at: [10, 50, 150, 400], v: 32 },
  { k: 'registro', ic: 'pencil', t: 'Diario', u: 'registri', s: 'Registri del mattino compilati', at: [7, 30, 90, 250], v: 260 },
  { k: 'community', ic: 'star', t: 'Ispirazione', u: 'preferiti', s: 'Preferiti ricevuti nelle community', at: [5, 25, 100, 300], v: 3 },
];
if (NUOVO) MEDALS.forEach((x) => { x.v = 0; });
(() => { const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
  const fotos = Object.values(ld('livness-media', {})).flat().filter((m) => m?.t === 'img').length;
  const fatti = ld('livness-storico-all', []).filter((h) => h.d === 'Oggi' || /^h[a-z0-9]{6,}$/.test(h.id || '')).length;
  const fx = MEDALS.find((x) => x.k === 'foto'); fx.v += fotos; const ax = MEDALS.find((x) => x.k === 'allena'); ax.v += fatti; })();
const leagueOf = (x) => x.at.reduce((n, a, i) => (x.v >= a ? i : n), -1);
// la moneta in 3D: una faccia di metallo, uno spessore fatto di dischi, un riflesso che passa
function coinHTML(x, size = 88, lv = leagueOf(x)) {
  const cls = lv < 0 ? 'lock' : LEAGUES[lv][0];
  return `<span class="coin ${cls}" style="--sz:${size}px" aria-hidden="true"><span class="coin-in">${Array.from({ length: 8 }, (_, k) => `<i class="rim" style="--z:${k + 1}"></i>`).join('')}<span class="face"><span class="ring"></span>${ic(x.ic, Math.round(size * 0.36), 2.1)}<span class="shine"></span></span></span><span class="coin-sh"></span></span>`;
}
// la promozione: la moneta della lega di prima gira, e quando torna è del metallo nuovo
function promo(x) {
  const l = leagueOf(x); const box = document.createElement('div'); box.className = 'promo';
  box.innerHTML = `<div class="promo-in"><span class="eyebrow">Nuova lega</span><div class="promo-c" id="promo-c">${coinHTML(x, 170, Math.max(0, l - 1))}</div>
    <h2 class="display">${LEAGUES[l][1]}!</h2><p class="sub">${esc(x.t)}: ${medK(x.v)} ${x.u}. ${x.at[l + 1] ? `Prossima lega a ${medK(x.at[l + 1])}.` : 'Più in alto di così non si va.'}</p>
    <button type="button" class="btn green block tap" data-r="20" data-act="promoOk">Colleziona</button></div>`;
  document.body.appendChild(box); sqScan(box); requestAnimationFrame(() => box.classList.add('on'));
  const c = $('#promo-c'); const inn = $('.coin-in', c);
  if (reduce) { c.innerHTML = coinHTML(x, 170); return; }
  inn.style.animation = 'none';
  inn.animate([{ transform: 'rotateY(0) scale(.6)' }, { transform: 'rotateY(540deg) scale(1.05)' }], { duration: 1300, delay: 350, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => {
    c.innerHTML = coinHTML(x, 170); const n2 = $('.coin-in', c); n2.style.animation = 'none';
    n2.animate([{ transform: 'rotateY(180deg) scale(1.05)' }, { transform: 'rotateY(360deg) scale(1)' }], { duration: 900, easing: SPRING }).onfinish = () => { n2.style.animation = ''; };
    navigator.vibrate?.([12, 50, 20]);
    $$('.promo .burst i').forEach((b) => b.remove());
    const burst = document.createElement('span'); burst.className = 'burst'; burst.innerHTML = Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * (360 / 14)}deg"></i>`).join(''); c.appendChild(burst);
  };
}
document.addEventListener('click', (e) => { if (!e.target.closest('[data-act="promoOk"]')) return; const p = $('.promo'); p?.classList.remove('on'); setTimeout(() => p?.remove(), 400); });
function checkMedals() {
  if (!TAB_PAGES[document.body.dataset.tab] || $('.promo')) return;
  let seen = null; try { seen = JSON.parse(localStorage.getItem('livness-leghe-viste') || 'null'); } catch {}
  const up = seen ? MEDALS.find((x) => leagueOf(x) > (seen[x.k] ?? -1)) : (NUOVO ? null : MEDALS.find((x) => x.k === 'acqua'));
  try { localStorage.setItem('livness-leghe-viste', JSON.stringify(Object.fromEntries(MEDALS.map((x) => [x.k, leagueOf(x)])))); } catch {}
  if (up && leagueOf(up) >= 0) setTimeout(() => promo(up), 900);
}
// all'apertura di ogni pagina, ma dopo il registro del mattino (se c'è, la promozione aspetta che si chiuda)
addEventListener('load', () => setTimeout(function wait() { if ($('#rpop')) { setTimeout(wait, 800); return; } checkMedals(); }, 1600));
// GLI AVVISI — un registro, come il centro notifiche dell'iPhone. Ogni pagina dice cosa c'è adesso (notifRows() della
// pagina + ntfBase() comuni); ogni avviso ha un id stabile (la chat, la richiesta, la visita…) e una categoria.
// Una sezione sola, divisa per categoria. Un avviso sparisce appena guardi la cosa che lo riguarda: lo tocchi, apri la
// pagina o la scheda dove sta (where, se no go: es. la lista della spesa), oppure si risolve da solo (hai letto la chat,
// hai risposto alla richiesta, la visita è passata). Se cambia (arriva un altro messaggio nella stessa chat) torna.
// Quelli già guardati il registro li ricorda 7 giorni, così non ricompaiono. Tenendo premuto un avviso lo elimini.
const NTF_DEL = 'livness-avvisi-tolti';
const NTF_LOG = `livness-avvisi-${document.body.dataset.tab === 'studio' ? 'studio' : 'app'}`;
const NTF_CATS = { Messaggi: 'chat', Richieste: 'users', Agenda: 'calendar', Allenamento: 'dumbbell', Pasti: 'plate', Spesa: 'cart', Task: 'list', Questionario: 'list' };
const ntfGone = () => { try { return new Set(JSON.parse(localStorage.getItem(NTF_DEL) || '[]')); } catch { return new Set(); } };
const ntfKey = (r) => `${r.id}|${r.t}|${r.s}`;
const ntfCat = (r) => r.cat || (r.i === 'chat' ? 'Messaggi' : r.i === 'users' ? 'Richieste' : ['video', 'pin', 'pill', 'calendar'].includes(r.i) ? 'Agenda' : r.i === 'cart' || /spesa/.test(r.go || '') ? 'Spesa' : r.i === 'plate' ? 'Pasti' : r.i === 'list' ? 'Task' : 'Allenamento');
const ntfLoad = () => { try { return JSON.parse(localStorage.getItem(NTF_LOG) || '{}') || {}; } catch { return {}; } };
const ntfSave = (log) => { try { localStorage.setItem(NTF_LOG, JSON.stringify(log)); } catch {} };
const ntfLive = () => [...(typeof notifRows === 'function' ? notifRows() : []), ...ntfBase()].filter(Boolean)
  .map((r) => { const cat = ntfCat(r); return { ...r, cat, id: r.id || `${cat}|${String(r.t).replace(/\d+/g, '#')}` }; });
// (v: la «versione» dell'avviso, se la pagina la dà: torna tra le nuove solo se cambia quella, non se cambia un numero)
// rimette in pari il registro con quello che c'è adesso; restituisce il registro
function ntfSync() {
  const log = ntfLoad(); const now = Date.now(); const gone = ntfGone(); const ids = new Set();
  ntfLive().forEach((r) => { if (gone.has(ntfKey(r))) return; ids.add(r.id); const o = log[r.id]; const same = o && (r.v !== undefined ? o.v === r.v : o.t === r.t && o.s === r.s);
    log[r.id] = { id: r.id, cat: r.cat, i: r.i, t: r.t, s: r.s, v: r.v, go: r.go || '', where: r.where || '', at: same ? o.at : now, seen: same ? o.seen || 0 : 0 }; });
  Object.values(log).forEach((o) => { if (!ids.has(o.id) && !o.seen) o.seen = now; });
  Object.values(log).filter((o) => o.seen).sort((a, b) => b.seen - a.seen).forEach((o, i) => { if (i >= 40 || now - o.seen > 7 * 864e5) delete log[o.id]; });
  ntfSave(log); return log;
}
const ntfNew = (log = ntfSync()) => Object.values(log).filter((o) => !o.seen);
// «l'hai guardato»: segna come visti gli avvisi che rispondono a pre (un prefisso dell'id, o una funzione)
function ntfSeen(pre) {
  const log = ntfLoad(); let ch = 0;
  Object.values(log).forEach((o) => { if (!o.seen && (typeof pre === 'function' ? pre(o) : o.id.startsWith(pre))) { o.seen = Date.now(); ch = 1; } });
  if (ch) { ntfSave(log); ntfBadge(); }
}
// sei nella pagina (e nella scheda, se l'avviso ne indica una) che l'avviso riguarda?
const ntfHere = (o) => { const w = o.where || o.go; if (!w || /^(fn|cal):/.test(w)) return false; const [f, h] = w.split('#'); return location.pathname.endsWith(f) && (!h || location.hash.startsWith(`#${h}`)); };
let NTF_T = 0; const ntfAuto = () => { clearTimeout(NTF_T); NTF_T = setTimeout(() => { ntfSync(); ntfSeen(ntfHere); ntfBadge(); }, 400); };
// il numerino: quelli ancora da guardare (lo chiama anche la pagina quando qualcosa cambia, es. lo Studio dopo una chat letta)
function ntfBadge() {
  const c = $('#ntf-n'); if (!c) return; const n = ntfNew().length;
  c.textContent = n; c.classList.toggle('off', !n); $('#b-ntf')?.setAttribute('aria-label', n ? `Avvisi, ${n} ${n === 1 ? 'nuovo' : 'nuovi'}` : 'Avvisi');
}
function ntfBase() {
  if (!TAB_PAGES[document.body.dataset.tab]) return [];
  const out = []; const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
  const now = new Date(); const nowM = now.getHours() * 60 + now.getMinutes(); const t2m = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  // i messaggi non letti (chi ti segue e la community)
  const ch = ld('livness-chat', null) || (NUOVO ? {} : { 'Giulia Rossi': { role: 'Nutrizionista', unread: 1, msgs: [{ t: 'Ho visto le foto della cena: ottimo.' }] } });
  Object.entries(ch).filter(([, c]) => c.unread).forEach(([n, c]) => out.push({ id: `chat:${n}`, cat: 'Messaggi', i: 'chat', t: `${c.unread > 1 ? `${c.unread} messaggi` : 'Un messaggio'} da ${n}`, s: c.msgs?.filter((m) => !m.me).at(-1)?.t?.slice(0, 60) || c.role || 'Tocca per leggerlo', go: `profilo.html#chat=${encodeURIComponent(n)}` }));
  // l'allenamento di oggi (se non è già passato, fatto o saltato); se oggi riposi, quello di domani
  const k = calToday(); const day = ld('livness-giornata', {}); const sts = day.day === k ? day.wks || {} : {};
  const sch = calSchede(); const p = planDay(k);
  const wks = [p.tr && { id: p.tr, at: p.at, slot: 'wk' }, ...(dayO(k).wx || []).map((w) => ({ id: w.id, at: w.at, slot: w.slot }))].filter(Boolean)
    .filter((w) => !sts[w.slot] && t2m(w.at) > nowM - 60).sort((a, b) => t2m(a.at) - t2m(b.at));
  const w0 = wks.find((w) => sch.some((x) => x.id === w.id));
  if (w0) { const x = sch.find((o) => o.id === w0.id); out.push({ id: `wk:${k}:${x.id}`, cat: 'Allenamento', where: 'allenamento.html', i: x.ic || SPORT_IC[x.sport] || 'dumbbell', t: `Oggi alle ${w0.at || '18:30'}: ${x.name}`, s: 'Il tuo allenamento', go: `allenamento.html#scheda=${x.id}` }); }
  else if (!p.tr) { const k1 = ymd(addD(now, 1)); const p1 = planDay(k1); const x = p1.tr && sch.find((o) => o.id === p1.tr); if (x) out.push({ id: `wk:${k1}:${x.id}`, cat: 'Allenamento', where: 'allenamento.html', i: x.ic || SPORT_IC[x.sport] || 'dumbbell', t: `Domani alle ${p1.at || '18:30'}: ${x.name}`, s: 'Il tuo allenamento', go: `allenamento.html#scheda=${x.id}` }); }
  // gli impegni e le visite di oggi (ancora da venire) e di domani
  const k1 = ymd(addD(now, 1));
  CALE.filter((e) => !e.hide && ((e.d === k && t2m(e.t) >= nowM) || e.d === k1)).sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t))
    .forEach((e) => out.push({ id: `cal:${e.d}:${e.t}:${e.title}`, cat: 'Agenda', i: e.k === 'visita' ? 'pill' : 'pin', t: e.title, s: `${e.d === k ? 'Oggi' : 'Domani'} alle ${e.t}`, go: `cal:${e.d}` }));
  // la spesa: cosa manca e cosa sta per finire
  const sp = ld('livness-spesa', null);
  if (sp?.miss?.length) out.push({ id: 'spesa:manca', cat: 'Spesa', i: 'cart', t: `${sp.miss.length === 1 ? 'Manca' : `Mancano ${sp.miss.length} cose:`} ${sp.miss.slice(0, 2).join(', ')}${sp.miss.length > 2 ? '…' : ''}`, s: 'Nella lista della spesa', go: 'dieta.html#spesa' });
  if (sp?.low?.length) out.push({ id: 'spesa:finisce', cat: 'Spesa', i: 'clock', t: `${sp.low.length === 1 ? 'Sta per finire' : `${sp.low.length} stanno per finire:`} ${sp.low.slice(0, 2).join(', ')}${sp.low.length > 2 ? '…' : ''}`, s: 'Ricompralo con la spesa', go: 'dieta.html#spesa' });
  return out;
}
function ntfDrop(ids) {
  const log = ntfLoad(); const g = ntfGone();
  ids.forEach((id) => { const o = log[id]; if (o) g.add(ntfKey(o)); delete log[id]; });
  try { localStorage.setItem(NTF_DEL, JSON.stringify([...g].slice(-300))); } catch {} ntfSave(log); ntfBadge();
}
const ntfAgo = (t) => { const m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'adesso'; if (m < 60) return `${m} min`; const h = Math.round(m / 60); if (h < 24) return `${h} h`; const d = Math.round(h / 24); return d === 1 ? 'ieri' : `${d} g`; };
const NTF_OPEN = new Set();
function ntfListHTML() {
  const list = ntfNew().sort((a, b) => b.at - a.at);
  if (!list.length) return emptyHTML({ t: 'Sei in pari', p: 'Quando arriva qualcosa (un messaggio, una richiesta, una visita) lo trovi qui. Sparisce appena lo guardi.' });
  const groups = []; list.forEach((o) => { let g = groups.find((x) => x.cat === o.cat); if (!g) groups.push(g = { cat: o.cat, rows: [] }); g.rows.push(o); });
  const row = (o, k) => `<button type="button" class="opt tap tap-soft ntf-row" data-r="20" data-act="ntfGo" data-go="${esc(o.go)}" data-nk="${esc(o.id)}" style="--k:${k}"><span class="ico">${ic(o.i, 20)}</span><span class="grow"><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span><span class="ntf-t">${ntfAgo(o.at)}</span></button>`;
  return groups.map((g) => { const open = NTF_OPEN.has(g.cat) || g.rows.length === 1; const more = g.rows.length - 1;
    return `<section class="ntf-g ${open ? 'open' : ''}" data-cat="${esc(g.cat)}"><header class="ntf-gh"><span class="ntf-gi">${ic(NTF_CATS[g.cat] || 'bell', 15, 2)}</span><b>${esc(g.cat)}</b>${g.rows.length > 1 ? `<button type="button" class="ntf-tg tap" data-act="ntfStack" aria-expanded="${open}">${open ? 'Riduci' : `Tutti · ${g.rows.length}`}</button>` : ''}</header>
      <div class="ntf-st">${g.rows.map(row).join('')}${!open && more ? `<button type="button" class="ntf-lay tap" data-act="ntfStack" aria-label="Mostra tutti i ${g.rows.length} avvisi: ${esc(g.cat)}"><i></i>${more > 1 ? '<i></i>' : ''}</button>` : ''}</div></section>`; }).join('');
}
function sheetNotifiche() {
  NTF_OPEN.clear(); ntfSeen(ntfHere);
  openSheet({ title: 'Avvisi', sub: 'Spariscono appena guardi ciò che riguardano', body: `<div class="ntf-l" id="ntf-l">${ntfListHTML()}</div>` });
}
// ridisegna solo l'elenco, con un'entrata morbida (il selettore resta dov'è e fa il suo molleggio)
function ntfRedraw() {
  const l = $('#ntf-l'); if (!l) return; l.innerHTML = ntfListHTML(); sqScan(l);
  if (!reduce) $$('.ntf-g', l).forEach((g, k) => g.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 45, easing: SPRING_SOFT, fill: 'backwards' }));
}
document.addEventListener('click', (e) => {
  const st = e.target.closest('#sheet [data-act="ntfStack"]');
  if (st) { e.stopPropagation(); const g = st.closest('.ntf-g'); const cat = g.dataset.cat; const open = !NTF_OPEN.has(cat); if (open) NTF_OPEN.add(cat); else NTF_OPEN.delete(cat);
    const tmp = document.createElement('div'); tmp.innerHTML = ntfListHTML(); const ng = $$('.ntf-g', tmp).find((x) => x.dataset.cat === cat); if (!ng) return; g.replaceWith(ng); sqScan(ng);
    if (!reduce && open) $$('.ntf-row', ng).forEach((r, k) => { if (k) r.animate([{ opacity: 0, transform: `translateY(${-28 * k}px) scale(${1 - 0.04 * Math.min(k, 3)})` }, { opacity: 1, transform: 'none' }], { duration: 560, delay: k * 35, easing: SPRING, fill: 'backwards' }); });
    return; }
}, true);
// Azioni rapide contestuali: la campanella resta sempre (prima); le altre cambiano con la
// pagina o con la parte in cui sei. list = [{ ic, label, act, id?, dot?, text? }]; i tocchi li gestisce la pagina
// (tranne il calendario, che è uguale ovunque: topCal).
// REGOLA: il box ha sempre la stessa misura, tre posti (campanella + due). Un'azione con la scritta
// (es. «Salva» con la spunta) occupa due posti: così non serve inventare un'icona in più.
function setTopActions(list, animate = true) {
  const box = $('#acts-ctx'); if (!box) return;
  const key = list.map((a) => a.act + (a.on ? '1' : '')).join('|'); if (box.dataset.key === key) return; box.dataset.key = key;
  box.innerHTML = list.map((a) => `<button type="button" class="tap ${a.on ? 'on' : ''} ${a.text ? 'wide' : ''}" ${a.text ? 'data-r="14"' : ''} data-act="${a.act}" ${a.id ? `id="${a.id}"` : ''} aria-label="${esc(a.label)}"${a.on != null ? ` aria-pressed="${Boolean(a.on)}"` : ''}>${ic(a.ic, a.text ? 18 : 22, a.text ? 2.6 : 1.75)}${a.text ? `<span>${esc(a.text)}</span>` : ''}</button>`).join('');
  sqScan(box);
  if (animate && !reduce) $$('button', box).forEach((b, i) => b.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: SPRING, fill: 'backwards' }));
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="topCal"]'); if (!el) return;
  openCal();
});
// i tre puntini: un menu che scende dal box in alto (lo stesso menu della pressione lunga),
// allineato a destra sotto il tasto. rows = [{ i, t, s, act, off }]; il tocco lo gestisce la pagina.
function openTopMenu(btn, rows) {
  const pk = $('#peek'); if (!pk || !btn) return;
  pk.innerHTML = rows.map((r) => `<button type="button" role="menuitem" data-act="${r.act}" ${r.danger ? 'class="danger"' : ''} ${r.off ? 'disabled' : ''}>${ic(r.i, 20)}<span><b>${esc(r.t)}</b>${r.s ? `<small>${esc(r.s)}</small>` : ''}</span></button>`).join('');
  const box = btn.closest('.acts') || btn; const r = box.getBoundingClientRect();
  pk.classList.add('drop'); pk.style.left = ''; pk.style.right = `${innerWidth - r.right}px`; pk.style.top = `${r.bottom + 8}px`;
  $('#peek-scrim').classList.add('on'); pk.classList.add('on'); btn.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => sqScan(pk));
}
function closeTopMenu() {
  const pk = $('#peek'); if (!pk || !pk.classList.contains('drop')) return;
  pk.classList.remove('on'); $('#peek-scrim').classList.remove('on');
  setTimeout(() => { if (!pk.classList.contains('on')) { pk.classList.remove('drop'); pk.style.right = ''; } }, 300);
  $$('#acts-ctx button[aria-expanded]').forEach((b) => { b.classList.remove('on'); b.removeAttribute('aria-expanded'); });
}
// una voce del menu, o il tocco fuori: il menu si chiude (la voce la esegue la pagina)
document.addEventListener('click', (e) => { if (e.target.closest('#peek.drop [data-act]') || e.target.closest('#peek-scrim')) setTimeout(closeTopMenu, 0); });
// toccando un avviso: sparisce, e vai dove serve (una pagina, una chat, il giorno nel calendario, o una cosa
// della pagina: «fn:…» lo apre la pagina stessa con ntfOpen, es. lo Studio apre la chat o la scheda del cliente)
document.addEventListener('click', (e) => {
  const el = e.target.closest('#sheet [data-act="ntfGo"]'); if (!el) return; e.stopPropagation();
  const log = ntfLoad(); const o = log[el.dataset.nk]; if (o && !o.seen) { o.seen = Date.now(); ntfSave(log); } ntfBadge();
  const go = el.dataset.go; if (!go) { closeSheet(); return; }
  if (go.startsWith('fn:')) { closeSheet(); setTimeout(() => { if (typeof ntfOpen === 'function') ntfOpen(go.slice(3)); ntfBadge(); }, 260); return; }
  if (go.startsWith('cal:')) { closeSheet(); setTimeout(() => openCal(go.slice(4)), 250); return; }
  const [f, h] = go.split('#'); const here = location.pathname.endsWith(f);
  if (here && !h) { closeSheet(); return; }
  if (here && h) { history.replaceState(null, '', `${f}${location.search}#${h}`); location.reload(); return; }
  location.href = `${f}${location.search}${h ? `#${h}` : ''}`;
}, true);
// il numerino quando la pagina è pronta, e ogni volta che ci torni
addEventListener('load', ntfBadge);
addEventListener('pageshow', (e) => { if (e.persisted) ntfBadge(); });
function initTopBar() { $('#b-ntf')?.addEventListener('click', sheetNotifiche); ntfAuto(); }
// guardare una pagina o una sua scheda: gli avvisi che la riguardano spariscono (anche dopo un tocco o un cambio di scheda)
document.addEventListener('click', ntfAuto, true); addEventListener('hashchange', ntfAuto);
// TORNA SU — in ogni schermata: scendendo molto (più di uno schermo e mezzo) compare a lato, sopra la barra, un tasto di
// vetro che riporta in cima con la molla. Vale per la pagina e per quelle che le stanno sopra (la scheda, le
// impostazioni, il profilo pubblico…). Non nelle chat (in cima ci sono i messaggi vecchi), nei fogli e nelle file
// che scorrono di lato. Toccando o tornando su da soli, sparisce.
(() => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'totop glassbox tap'; b.setAttribute('aria-label', 'Torna su'); b.innerHTML = ic('up', 22, 2.2);
  document.body.appendChild(b); let cur = document; let raf = 0;
  const yOf = (t) => (t === document ? scrollY : t.scrollTop);
  const fits = (t) => t === document || (t instanceof Element && !t.closest('#sheet, .cv-m, .peek, .totop') && t.scrollHeight > t.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(t).overflowY));
  const shown = (t) => t === document || (t.isConnected && t.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false);
  const sync = () => { raf = 0; if (!shown(cur)) cur = document;
    const on = yOf(cur) > innerHeight * 1.1 && !$('#sheet')?.classList.contains('on') && !document.documentElement.classList.contains('chat-on') && !$('.promo, .cdown.on');
    b.classList.toggle('on', on); };
  const later = () => { if (!raf) raf = requestAnimationFrame(sync); };
  document.addEventListener('scroll', (e) => { const t = e.target; if (!fits(t)) return; cur = t; later(); }, { capture: true, passive: true });
  // aprendo o chiudendo una pagina sopra l'altra il tasto si rifà i conti
  document.addEventListener('click', () => setTimeout(later, 450), true);
  b.addEventListener('click', () => { (cur === document ? window : cur).scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); b.classList.remove('on'); navigator.vibrate?.(6); });
})();


// =============================================================================
// LE PERSONE — chi pubblica nelle community. Il profilo pubblico di ognuno: foto, nome, le sue
// foto (al massimo 9) e quello che ha pubblicato. Due tasti: Segui e Scrivi. Niente numeri di
// follower. Chi segui finisce in cima ai «Per te» delle community.
// =============================================================================
// (senza i dati di prova la community è vuota: arriveranno le persone vere)
const PEOPLE = NUOVO ? [] : [
  { n: 'Sara L.', tag: 'sara.lupi', since: '3 febbraio', c: 'var(--sc-2)', posts: [['Sentiero degli Dei', 'Allenamento', 'allenamento.html#post=t1']] },
  { n: 'Giulia M.', tag: 'giuliamove', since: '18 marzo', c: 'var(--sc-6)', posts: [['Gambe in 25 minuti, senza attrezzi', 'Allenamento', 'allenamento.html#post=t2']] },
  { n: 'Marco, personal trainer', tag: 'marco.pt', since: '2 gennaio', c: 'var(--sc-4)', posts: [['Stacco rumeno: la schiena giusta', 'Allenamento', 'allenamento.html#post=t3']] },
  { n: 'Luca P.', tag: 'luca.trail', since: '9 aprile', c: 'var(--sc-1)', posts: [['Anello di Monte Morello', 'Allenamento', 'allenamento.html#post=t4'], ['Pasta integrale con ragù di lenticchie', 'Dieta', 'dieta.html#post=c-2']] },
  { n: 'Andrea B.', tag: 'andrea.runs', since: '21 maggio', c: 'var(--sc-5)', posts: [['Salite brevi per correre più forte', 'Allenamento', 'allenamento.html#post=t5']] },
  { n: 'Elena R.', tag: 'elena.pullup', since: '30 giugno', c: 'var(--sc-3)', posts: [['Dalla prima alla decima trazione', 'Allenamento', 'allenamento.html#post=t6']] },
  { n: 'Davide C.', tag: 'davide.c', since: '14 luglio', c: 'var(--sc-3)', posts: [["Lungotevere all'alba", 'Allenamento', 'allenamento.html#post=t7']] },
  { n: 'Chiara F.', tag: 'chiara.swim', since: '2 agosto', c: 'var(--sc-3)', posts: [['Piramide in vasca da 1.500 m', 'Allenamento', 'allenamento.html#post=t8']] },
  { n: 'Martina R.', tag: 'martina.eats', since: '11 marzo', c: 'var(--m-colazione)', posts: [['Bowl di yogurt greco, mirtilli e granola', 'Dieta', 'dieta.html#post=c-1']] },
  { n: 'Sofia B.', tag: 'sofiab', since: '5 maggio', c: 'var(--m-cena)', posts: [['Frittata al forno con spinaci', 'Dieta', 'dieta.html#post=c-3']] },
  { n: 'Andrea C.', tag: 'andrea.cook', since: '17 aprile', c: 'var(--m-colazione)', posts: [['Toast di pane integrale, avocado e uovo', 'Dieta', 'dieta.html#post=c-4']] },
  { n: 'Giorgia T.', tag: 'giorgia.t', since: '28 febbraio', c: 'var(--m-cena)', posts: [['Salmone, riso basmati e zucchine', 'Dieta', 'dieta.html#post=c-5']] },
  { n: 'Paolo M.', tag: 'paolo.shake', since: '8 giugno', c: 'var(--m-spuntino)', posts: [["Shake banana e burro d'arachidi", 'Dieta', 'dieta.html#post=c-6']] },
  { n: 'Elisa F.', tag: 'elisa.green', since: '22 gennaio', c: 'var(--m-pranzo)', posts: [['Insalata di ceci, pomodorini e feta', 'Dieta', 'dieta.html#post=c-7']] },
];
const person = (n) => PEOPLE.find((p) => p.n === n);
// ---- il Livtag: il nome unico di ognuno (si sceglie al primo avvio), per trovarsi nelle community.
// Si scrive con o senza @; solo lettere minuscole, numeri, punto e trattino basso, da 3 a 20.
const tagClean = (v) => String(v || '').toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9._]/g, '').slice(0, 20);
const tagOk = (t) => /^[a-z0-9](?:[a-z0-9._]{1,18})[a-z0-9]$/.test(t) && !/[._]{2}/.test(t);
const tagTaken = (t) => PEOPLE.some((p) => p.tag === t) || ['livness', 'admin', 'supporto', 'help', 'staff'].includes(t);
// le persone che corrispondono a una ricerca: per Livtag (anche con la @) o per nome
function peopleHits(q) {
  const v = String(q || '').trim().toLowerCase(); if (!v) return [];
  const t = tagClean(v); const at = v.startsWith('@');
  return PEOPLE.filter((p) => (t && p.tag?.includes(t)) || (!at && p.n.toLowerCase().includes(v)))
    .sort((a, b) => (b.tag === t) - (a.tag === t) || (b.tag?.startsWith(t)) - (a.tag?.startsWith(t))).slice(0, 6);
}
// il blocco «Persone» in cima ai risultati di ricerca delle community
const peopleResHTML = (q) => { const hits = peopleHits(q); return hits.length ? `<section class="ppl-res" data-r="26"><p class="ppl-t">Persone</p>${hits.map((p) => `<button type="button" class="ppl-r tap tap-soft" data-act="person" data-n="${esc(p.n)}">${avHTML(p.n, p.c, 40)}<span class="grow"><b>${esc(p.n)}</b><small>@${esc(p.tag)}</small></span>${isFollowing(p.n) ? '<span class="ppl-f">Segui già</span>' : ''}${ic('chevR', 16, 2.2)}</button>`).join('')}</section>` : ''; };
const FOLLOW_KEY = 'livness-seguiti';
const FOLLOW0 = () => (NUOVO ? [] : ['Marco, personal trainer', 'Luca P.']);
const following = () => { try { return JSON.parse(localStorage.getItem(FOLLOW_KEY) || 'null') ?? FOLLOW0(); } catch { return FOLLOW0(); } };
const isFollowing = (n) => following().includes(n);
function setFollow(n, on) { const f = following().filter((x) => x !== n); if (on) f.push(n); try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(f)); } catch {} document.dispatchEvent(new CustomEvent('follow', { detail: { n, on } })); }
const avHTML = (n, c, size = 40) => `<span class="pav" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px;background:${c || 'var(--g-soft)'}">${esc(n.charAt(0))}</span>`;
// il profilo pubblico di una persona (o il tuo, visto dagli altri: me = true). data = una persona che non è
// nella community (es. un cliente visto dallo Studio): i suoi dati e, al posto di Segui/Scrivi, i tasti in data.acts
function ppMount(html) {
  let v = $('#pp'); if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="pp" id="pp" role="dialog" aria-modal="true" aria-label="Profilo"></div>'); v = $('#pp'); }
  v.innerHTML = `<div class="pp-in"><button type="button" class="back on glassbox tap pp-x" data-r="17" data-act="ppClose" aria-label="Chiudi">${ic('back', 22, 2)}</button>${html}</div>`;
  const fresh = !v.classList.contains('on');
  if (fresh) navPush(closePersonV);
  v.classList.add('on'); document.documentElement.classList.add('pp-on'); sqScan(v);
  if (fresh) { v.scrollTop = 0; if (!reduce) [...$('.pp-in', v).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 60, easing: SPRING_SOFT, fill: 'backwards' })); }
}
function openPerson(n, me = null, data = null) {
  const pr = !me && !data && proFind(n); if (pr) { openPro(pr); return; }
  const p = me || data || person(n) || { n, since: '', c: 'var(--g-soft)', posts: [] };
  const on = !me && !data && isFollowing(p.n); const self = Boolean(me) && Boolean(PPSELF);
  const real = Boolean(p.gallery?.length);
  const gal = (p.gallery || Array.from({ length: 6 }, (_, k) => ({ c: [p.c, 'var(--s2)', 'var(--sc-3)', 'var(--sc-1)', 'var(--sc-2)', 'var(--sc-4)'][k % 6] }))).slice(0, 9);
  const acts = me ? `<p class="pp-note">${self ? `Così ti vedono gli altri · tocca il nome per cambiarlo${real && gal.length > 1 ? ', tieni premuta una foto per spostarla' : ''}` : 'Così ti vedono gli altri'}</p>` : data ? (data.acts || '')
    : `<div class="pp-b"><button type="button" class="btn ${on ? 'tonal' : 'green'} tap" data-r="20" data-act="ppFollow" data-n="${esc(p.n)}">${on ? `${ic('check', 18, 2.4)}Segui già` : `${ic('plus', 18, 2.4)}Segui`}</button><a class="btn tonal tap" data-r="20" href="profilo.html${location.search}#chat=${encodeURIComponent(p.n)}">${ic('chat', 18, 2)}Scrivi</a></div>`;
  ppMount(`<header class="pp-h">${p.photo ? `<img class="pav big" src="${p.photo}" alt="">` : avHTML(p.n, p.c, 96)}${ppName(p.n, self)}${p.tag ? `<p class="pp-tag">@${esc(p.tag)}</p>` : ''}${p.since ? `<p class="sub">Con LIVnESS dal ${esc(p.since)}</p>` : ''}${acts}</header>
    <section class="pp-sec"><div class="pp-gal ${self && real ? 'movable' : ''}" id="pp-gal">${gal.map((g, i) => (g.src ? `<span class="pp-ph" data-gi="${i}" style="background-image:url(${g.src})"></span>` : `<span class="pp-ph" style="background:${g.c}"></span>`)).join('')}</div></section>
    ${pubHTML(p.posts || [], self ? 'Quello che pubblichi nelle community lo ritrovi qui.' : 'Ancora niente.')}`);
  if (self) ppSelfOn();
}
function closePersonV() { $('#pp')?.classList.remove('on'); document.documentElement.classList.remove('pp-on'); if (PPSELF) { const r = PPSELF.restore; PPSELF = null; r?.(); } }
// un messaggio con allegato (la foto o il video di un pasto o di un allenamento, commentati dal professionista)
const bubAtt = (m) => (m.att ? `<span class="b-att" style="background-image:url('${esc(m.att.src)}')">${m.att.video ? `<i>${ic('play', 12, 2.6)}Video</i>` : ''}${m.att.cap ? `<small>${esc(m.att.cap)}</small>` : ''}</span>` : '');
// LO SCORRIMENTO DELLE RIGHE (piatti, chat dell'app e dello Studio) — trascinando una riga da destra a sinistra
// escono tre tasti: Preferito, Archivia, Elimina. Dietro la riga non c'è nessun colore: i tasti compaiono solo
// mentre la sposti (niente rosso che spunta dagli angoli). Un tocco fuori la richiude; il tocco su un tasto
// funziona sempre (il click finto che segue il trascinamento viene scartato solo subito dopo).
// sw3HTML(chiave, riga, [{ act, i, t, cls, on }]) — act lo gestisce la pagina, che riceve data-k.
const SW3_W = 64; let SW3_T = 0;
const sw3HTML = (k, row, acts) => `<div class="sw3" data-k="${esc(k)}" style="--n:${acts.length}"><div class="sw3-acts">${acts.map((a) => `<button type="button" class="sw3-a ${a.cls || ''} ${a.on ? 'on' : ''}" data-act="${a.act}" data-k="${esc(k)}" tabindex="-1" aria-label="${esc(a.t)}"><span class="sw3-i">${ic(a.i, 19, 2.1)}</span><small>${esc(a.t)}</small></button>`).join('')}</div><div class="sw3-row">${row}</div></div>`;
(function sw3() {
  let st = null;
  const W = (sw) => SW3_W * (Number(sw.style.getPropertyValue('--n')) || 3) + 8;
  const set = (sw, x, anim) => { const r = $('.sw3-row', sw); r.style.transition = anim ? '' : 'none'; r.style.transform = x ? `translateX(${x}px)` : ''; sw.style.setProperty('--p', Math.min(1, -x / W(sw)).toFixed(3)); sw.classList.toggle('on', x < 0); };
  const closeAll = (except) => $$('.sw3.open').forEach((o) => { if (o !== except) { o.classList.remove('open'); set(o, 0, true); } });
  document.addEventListener('pointerdown', (e) => {
    const sw = e.target.closest('.sw3'); if (!sw || e.button || e.target.closest('.sw3-a')) { if (!e.target.closest('.sw3')) closeAll(); return; }
    closeAll(sw); st = { sw, x: e.clientX, y: e.clientY, base: sw.classList.contains('open') ? -W(sw) : 0, moved: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { st = null; return; } if (Math.abs(dx) > 8) st.moved = true; else return; }
    let x = Math.min(0, st.base + dx); const w = W(st.sw); if (x < -w) x = -w - (-x - w) * 0.25; // oltre i tasti: si allunga poco, come una molla
    set(st.sw, x, false);
  });
  const end = (e) => {
    if (!st) return; const s2 = st; st = null; if (!s2.moved) return; SW3_T = performance.now();
    const x = Math.min(0, s2.base + (e.clientX - s2.x)); const open = x < -W(s2.sw) * 0.35;
    s2.sw.classList.toggle('open', open); set(s2.sw, open ? -W(s2.sw) : 0, true);
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  // il click che il browser manda alla fine del trascinamento non deve aprire la riga
  document.addEventListener('click', (e) => { if (performance.now() - SW3_T < 350 && e.target.closest('.sw3-row')) { e.stopPropagation(); e.preventDefault(); } }, true);
  // una riga aperta: toccarla la richiude (invece di aprirla)
  document.addEventListener('click', (e) => { const sw = e.target.closest('.sw3.open'); if (sw && e.target.closest('.sw3-row')) { e.stopPropagation(); e.preventDefault(); sw.classList.remove('open'); set(sw, 0, true); } }, true);
})();
// dopo un tasto: la riga si chiude (o esce del tutto, se è stata eliminata) e poi la pagina ridisegna
function sw3Done(k, gone, then) {
  const sw = $$('.sw3').find((x) => x.dataset.k === String(k)); if (!sw || reduce) { then(); return; }
  const r = $('.sw3-row', sw);
  if (!gone) { sw.classList.remove('open', 'on'); r.style.transition = ''; r.style.transform = ''; sw.style.setProperty('--p', 0); setTimeout(then, 280); return; }
  sw.classList.remove('on'); let ok = false; const go = () => { if (!ok) { ok = true; then(); } };
  r.animate([{ transform: getComputedStyle(r).transform }, { transform: `translateX(${-sw.offsetWidth - 20}px)` }], { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => {
    sw.style.overflow = 'hidden'; sw.animate([{ height: `${sw.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = go; };
  setTimeout(go, 620); // anche se l'animazione non parte (telefono lento, scheda in sottofondo) la riga se ne va
}
// le chat: Preferito (va in cima), Archivia, Elimina
const chswHTML = (k, row, c = {}) => sw3HTML(k, row, [{ act: 'chFav', i: 'star', t: c.fav ? 'Togli' : 'Preferito', cls: 'fav', on: c.fav }, { act: 'chArchSw', i: 'archive', t: c.arch ? 'Riporta' : 'Archivia', cls: 'arc' }, { act: 'chDel', i: 'trash', t: 'Elimina', cls: 'del' }]);
// la nuova chat: in alto la ricerca, sotto al massimo 5 suggerimenti (la pagina dice quali e come cercare)
function sheetChatNew(res) {
  openSheet({ title: 'Nuova chat', body: `<label class="fp-q" data-r="16">${ic('search', 18, 2)}<input id="nc-q" type="search" placeholder="Cerca per nome o @livtag" autocomplete="off" aria-label="Cerca a chi scrivere"></label><div class="nc-res" id="nc-res">${res('')}</div>`,
    onOpen: () => { const i = $('#nc-q'); i.addEventListener('input', () => { const r = $('#nc-res'); r.innerHTML = res(i.value); sqScan(r); }); } });
}

// LA BARRA IN BASSO MENTRE CREI UN POST (un piatto o uno spunto da pubblicare): restano la Home e, al posto delle
// altre voci, il tasto «Pubblica» (act lo gestisce la pagina). nbPub(false) la rimette com'era.
function nbPub(on, act = 'publish', label = 'Pubblica') {
  const tb = $('#nb'); if (!tb) return; let b = $('.nb-pub', tb);
  if (on && !b) { tb.insertAdjacentHTML('beforeend', `<button type="button" class="nb-pub tap" data-r="20" data-act="${act}">${ic('plus', 20, 2.4)}<span>${esc(label)}</span></button>`); b = $('.nb-pub', tb); sqScan(tb); if (!reduce) b.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING }); }
  if (b) { b.dataset.act = act; $('span', b).textContent = label; }
  if (!on && b) b.remove();
  tb.classList.toggle('pubm', on);
}

// I MIEI PUBBLICATI D'ESEMPIO (solo coi dati di prova, una volta sola): tre piatti nella community della Dieta e tre
// spunti in quella dell'Allenamento, così nel Profilo si vede come funzionano i «Pubblicati».
// Si scrivono SOLO nelle pagine dell'app e solo se i dati di prova sono accesi nell'account: un «?demo» nell'indirizzo
// (lo Studio d'esempio, l'ingresso) mostra l'esempio ma non deve lasciare post veri. Con i dati di prova spenti,
// quelli scritti per errore prima si tolgono.
(() => {
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };
  if (ACCOUNT?.nuovo) { try { if (!localStorage.getItem('livness-seed-pub')) return;
    const pl0 = ld('livness-piatti', null); if (pl0) { pl0.mine = (pl0.mine || []).filter((x) => !/^myd\d$/.test(x.id)); pl0.posts = (pl0.posts || []).filter((x) => !/^mypost\d$/.test(x.id)); localStorage.setItem('livness-piatti', JSON.stringify(pl0)); }
    const pa0 = ld('livness-all-community', null); if (pa0) { pa0.mine = (pa0.mine || []).filter((x) => !/^mytp\d$/.test(x.id)); localStorage.setItem('livness-all-community', JSON.stringify(pa0)); }
    localStorage.removeItem('livness-seed-pub'); } catch {} return; }
  if (!ACCOUNT || !TAB_PAGES[document.body.dataset.tab]) return; try { if (localStorage.getItem('livness-seed-pub')) return; } catch { return; }
  const pl = ld('livness-piatti', { mine: [], saved: [], posts: [], fav: [] }); pl.mine ||= []; pl.posts ||= [];
  const D = [
    ['myd1', 'pranzo', 'Farro, ceci e zucca al forno', 690, 32, ['80 g di farro', '1 barattolo di ceci', '250 g di zucca a cubetti', '1 cucchiaio di olio extravergine', 'Rosmarino']],
    ['myd2', 'colazione', 'Porridge al cacao e banana', 560, 24, ['70 g di fiocchi d\'avena', '250 ml di latte', '1 banana', '1 cucchiaino di cacao amaro', '10 g di noci']],
    ['myd3', 'cena', 'Salmone, patate e fagiolini', 720, 41, ['150 g di salmone', '250 g di patate', '200 g di fagiolini', '1 cucchiaio di olio extravergine', 'Limone']],
  ];
  D.forEach(([id, slot, name, kcal, prot, ing], i) => { if (!pl.mine.some((x) => x.id === id)) pl.mine.push({ id, slot, name, kcal, prot, min: 20, ing, how: 'Semplice, come piace a me.' });
    if (!pl.posts.some((x) => x.from === id)) pl.posts.push({ id: `mypost${i + 1}`, from: id, slot, name, kcal, prot, min: 20, ing, how: 'Semplice, come piace a me.', photo: null, saves: [12, 7, 21][i] }); });
  localStorage.setItem('livness-piatti', JSON.stringify(pl));
  const pa = ld('livness-all-community', { fav: [], mine: [], hide: [] }); pa.mine ||= [];
  const A = [
    { id: 'mytp1', type: 'allenamento', title: 'Total body da 30 minuti', text: 'Per i giorni pieni: tre giri, poche pause, tutto il corpo.', c: 2, stars: 9, photo: null, sport: 'palestra', items: [['Squat', 3, '12', 60], ['Piegamenti', 3, '10', 60], ['Rematore con manubrio', 3, '12', 60], ['Plank', 3, '40 secondi', 45]] },
    { id: 'mytp2', type: 'esecuzione', title: 'Stacco rumeno', exercise: 'Stacco rumeno', text: 'La schiena resta dritta, si spinge il bacino indietro.', c: 5, stars: 14, photo: null, tips: ['Schiena neutra dall\'inizio alla fine', 'Il bilanciere scivola lungo le gambe', 'Spingi il bacino indietro, non scendere col busto'] },
    { id: 'mytp3', type: 'percorso', title: 'Le colline di Fiesole', text: 'Partenza da San Domenico, vista su Firenze a metà strada.', c: 3, stars: 6, photo: null, place: 'San Domenico → Fiesole', km: 8.4, dplus: 320, route: null, dur: '2 h', sport: 'escursione', seed: 11 },
  ];
  A.forEach((p) => { if (!pa.mine.some((x) => x.id === p.id)) pa.mine.push(p); });
  localStorage.setItem('livness-all-community', JSON.stringify(pa)); localStorage.setItem('livness-seed-pub', '1');
})();

// IL QUESTIONARIO — si compila una volta sola (nel Profilo e nelle Impostazioni) e vale per tutti: per i
// professionisti che ti seguiranno (non lo rifai ogni volta) e per l'app, che dà consigli più mirati.
// Otto parti; le risposte stanno in «livness-questionario» = { a: { id: valore }, done: { parte: true } }.
const QPARTS = [{"id": "chi", "title": "Chi sei e che cosa vuoi ottenere", "sub": "Obiettivi", "minutes": 2, "questions": [{"id": "peso_stabile", "type": "single", "label": "Negli ultimi anni il tuo peso è stato…", "options": ["Stabile", "In salita", "In discesa", "Su e giù"]}, {"id": "obiettivo", "type": "rank", "label": "Cosa vuoi ottenere?", "options": ["Mettere massa", "Definirmi", "Mantenere", "Stare meglio in generale", "Altro"], "other": true, "why": "Decide calorie e allenamento di partenza.", "max": 3, "sub": "Fino a 3, in ordine di importanza: tocca prima quello che conta di più"}]}, {"id": "salute", "title": "Salute e cose da tenere d'occhio", "sub": "Dati sensibili: li vede solo chi scegli tu", "minutes": 3, "sensitive": true, "questions": [{"id": "disturbi", "type": "multi", "label": "Hai qualcuno di questi disturbi?", "options": ["Acidità", "Reflusso", "Digestione lenta", "Intestino irregolare", "Mal di testa", "Altro", "Nessuno"], "none": "Nessuno", "other": true}, {"id": "dolori", "type": "multi", "label": "Dolori o limitazioni?", "options": ["Collo", "Schiena", "Spalle", "Ginocchia", "Polsi", "Altro", "Nessuno"], "none": "Nessuno", "other": true, "why": "L'allenatore evita gli esercizi che li peggiorano."}, {"id": "allergie", "type": "multi", "label": "Allergie e intolleranze", "options": ["Lattosio", "Glutine", "Frutta a guscio", "Uova", "Pesce", "Altro", "Nessuna"], "none": "Nessuna", "other": true, "why": "Sono sempre rispettate, senza eccezioni."}, {"id": "farmaci", "type": "single", "label": "Prendi farmaci o integratori?", "options": ["Sì", "No"], "detail": {"when": "Sì", "label": "Quali?", "placeholder": "Es. vitamina D, ferro, pillola…"}}, {"id": "giorni_no", "type": "scale", "label": "Ti capitano giorni \"no\", in cui tutto pesa?", "min": 1, "max": 5, "labels": ["Mai", "Spesso"]}, {"id": "dolori_dettagli", "type": "text", "label": "Vuoi dirci di più sui dolori?", "showIf": {"q": "dolori", "notIn": ["Nessuno"]}, "optional": true, "placeholder": "Da quanto, quando peggiorano, cosa dicono i medici"}]}, {"id": "cibo", "title": "Cosa mangi e cosa no", "sub": "Regime, gusti, limiti", "minutes": 3, "questions": [{"id": "regime", "type": "single", "label": "Come mangi?", "options": ["Onnivoro", "Vegetariano", "Vegano", "Sto passando al vegetariano", "Altro"], "other": true}, {"id": "uova", "type": "single", "label": "Uova?", "options": ["Sì", "No"], "showIf": {"q": "regime", "in": ["Vegetariano", "Sto passando al vegetariano"]}}, {"id": "pesce", "type": "single", "label": "Pesce?", "options": ["Sì", "No"], "showIf": {"q": "regime", "in": ["Vegetariano", "Sto passando al vegetariano"]}}, {"id": "frequenze", "type": "freq", "label": "Quanto spesso li mangeresti?", "sub": "1 = mai · 5 = spesso", "items": ["Latticini", "Carne rossa", "Dolci", "Fritti"], "labels": ["Mai", "Spesso"]}, {"id": "amati", "type": "multi", "label": "Cibi che ami", "options": ["Ceci", "Uova", "Yogurt greco", "Pasta", "Riso", "Banana", "Tofu", "Altro"], "other": true}, {"id": "da_imparare", "type": "multi", "label": "Non ti piacciono, ma vorresti imparare a mangiarli", "options": ["Pesce", "Verdure cotte", "Legumi", "Tofu", "Altro", "Nessuno"], "other": true, "why": "Il piano te li propone in preparazioni facili.", "none": "Nessuno"}, {"id": "mai", "type": "multi", "label": "Cosa non vuoi assolutamente?", "options": ["Carne rossa", "Maiale", "Pesce", "Frutti di mare", "Funghi", "Cipolla e aglio", "Piccante", "Latticini", "Altro", "Niente"], "none": "Niente", "other": true}, {"id": "pesare", "type": "scale", "label": "Ti va di pesare il cibo?", "sub": "1 = mi pesa, non lo faccio mai · 5 = lo faccio sempre, non mi pesa", "min": 1, "max": 5, "labels": ["Mai, mi pesa", "Sempre, senza fatica"]}]}, {"id": "giornata", "title": "Giornata, sonno ed energia", "sub": "Impegni, orari, come ti senti", "minutes": 2, "questions": [{"id": "impegni", "type": "week", "label": "Quando sei impegnato?", "sub": "Tocca mattina, pomeriggio o sera", "why": "Riempie il calendario e la settimana tipo.", "noneLabel": "Non ho impegni fissi"}, {"id": "sveglia", "type": "sky", "label": "Sveglia nei giorni di impegno", "min": 0, "max": 23.75, "step": 15, "def": "07:00"}, {"id": "sveglia_libero", "type": "sky", "label": "Sveglia nei giorni liberi", "min": 0, "max": 23.75, "step": 15, "def": "08:30"}, {"id": "sonno", "type": "single", "label": "Quante ore dormi?", "options": ["Meno di 6", "6–7", "7–8", "Più di 8"]}, {"id": "energia", "type": "scale", "label": "La tua energia di solito", "min": 1, "max": 5, "labels": ["Scarica", "Carica"]}, {"id": "energia_cala", "type": "single", "label": "Quando cala di più?", "options": ["Mattina", "Dopo pranzo", "Pomeriggio", "Sera"], "showIf": {"q": "energia", "in": [1, 2, 3]}}]}, {"id": "cucina", "title": "Cucina, spesa e budget", "sub": "Tempo, attrezzi, quanto spendi", "minutes": 2, "questions": [{"id": "attrezzi", "type": "multi", "label": "Cosa hai in cucina?", "options": ["Forno", "Microonde", "Frullatore", "Freezer grande", "Freezer piccolo", "Friggitrice ad aria", "Altro", "Nessuno di questi"], "other": true, "none": "Nessuno di questi"}, {"id": "tempo_cucina", "type": "single", "label": "Quanto tempo puoi cucinare al massimo?", "options": ["10 minuti", "20 minuti", "30 minuti", "Anche di più"]}, {"id": "batch", "type": "scale", "label": "Cucini in quantità per più giorni?", "min": 1, "max": 5, "labels": ["Mai", "Sempre"]}, {"id": "pranzo_fuori", "type": "single", "label": "Il pranzo lo porti da casa?", "options": ["Sì, freddo", "Sì, da scaldare", "No, mensa", "Dipende"]}, {"id": "budget", "type": "number", "label": "Budget per la spesa", "unit": "€ al mese", "min": 0, "max": 2000}]}, {"id": "allenamento", "title": "Allenamento", "sub": "Dove, quando, esperienza", "minutes": 2, "questions": [{"id": "dove", "type": "multi", "label": "Dove ti alleni, o dove ti piacerebbe allenarti?", "sub": "Puoi sceglierne più di uno", "options": ["Palestra", "Casa", "All'aperto", "Piscina", "Campo sportivo", "Studio (pilates, yoga)", "Altro", "Non ancora"], "none": "Non ancora", "other": true}, {"id": "sport", "type": "multi", "label": "Che sport fai, o ti piacerebbe fare?", "sub": "Puoi sceglierne più di uno", "options": ["Corsa", "Nuoto", "Bici", "Calcio", "Tennis o padel", "Pilates o yoga", "Arti marziali", "Altro", "Nessuno"], "none": "Nessuno", "other": true, "why": "Il trainer lo mette nella settimana insieme alla palestra."}, {"id": "giorni", "type": "days", "label": "Quanti giorni a settimana, realisticamente?", "min": 1, "max": 7}, {"id": "orario", "type": "sky", "label": "A che ora ti alleni più volentieri?", "min": 0, "max": 23.5, "step": 30, "def": "18:00"}, {"id": "esperienza", "type": "single", "label": "Che esperienza hai con l'allenamento?", "options": ["Principiante", "Ho già fatto qualcosa", "Mi alleno da anni"]}, {"id": "odiati", "type": "multi", "label": "Cosa non ti va di fare, o ti fa male?", "options": ["Altro", "Nessuno"], "none": "Nessuno", "other": true, "sub": "Gli esempi cambiano in base a dove e cosa ti alleni. Aggiungi i tuoi con il +.", "optionsFrom": {"q": ["dove", "sport"], "base": ["Salti", "Addominali", "Corsa", "Esercizi a terra", "Stare fermo in piedi"], "map": {"Palestra": ["Squat", "Affondi", "Stacchi", "Trazioni", "Burpees"], "Corsa": ["Salite", "Ripetute", "Corsa lunga"], "Nuoto": ["Vasche lunghe", "Acqua fredda", "Respirazione"], "Bici": ["Salite", "Uscite lunghe", "Rulli al chiuso"], "Calcio": ["Scatti", "Contrasti", "Esercizi tattici"], "Tennis o padel": ["Servizio", "Scambi lunghi", "Rovescio"], "Pilates o yoga": ["Equilibri", "Posizioni a terra", "Tenere la posizione"], "Arti marziali": ["Sparring", "Colpi al sacco", "Prese"], "Casa": ["Corpo libero", "Burpees", "Plank"], "All'aperto": ["Salite", "Scatti", "Stare al freddo"], "Piscina": ["Vasche lunghe", "Acqua fredda"]}}}]}, {"id": "piani", "title": "I piani che hai già provato", "sub": "Cosa ha funzionato e cosa no", "minutes": 1, "questions": [{"id": "professionisti", "type": "single", "label": "Sei già stato seguito?", "options": ["Sì, da un nutrizionista", "Sì, da un trainer", "Da entrambi", "No"]}, {"id": "cosa_funzionava", "type": "text", "label": "Cosa funzionava e perché hai smesso", "showIf": {"q": "professionisti", "notIn": ["No"]}, "optional": true}]}, {"id": "misure", "title": "Quando partire", "sub": "La data di inizio", "minutes": 1, "questions": [{"id": "inizio", "type": "date", "label": "Quando vuoi iniziare?"}]}];
const qLoad = () => { try { return JSON.parse(localStorage.getItem('livness-questionario') || 'null') || { a: {}, done: {} }; } catch { return { a: {}, done: {} }; } };
const qSave = (q) => { try { localStorage.setItem('livness-questionario', JSON.stringify(q)); } catch {} };
const qShow = (qq, a) => { const c = qq.showIf; if (!c) return true; const v = a[c.q]; const arr = Array.isArray(v) ? v : v == null ? [] : [v]; if (c.in) return arr.some((x) => c.in.includes(x)); if (c.notIn) return arr.length && !arr.every((x) => c.notIn.includes(x)); return true; };
// «Altro» si può aggiungere più volte: le voci stanno in una lista (le vecchie risposte erano un testo solo)
const qAlt = (a, id) => { const x = a[`${id}_altro`]; return Array.isArray(x) ? x : x ? [String(x)] : []; };
// le scelte di una domanda: fisse, oppure tratte da altre risposte (es. gli esercizi dipendono dallo sport)
function qOpts(qq, a = {}) {
  const f = qq.optionsFrom; if (!f) return qq.options;
  const picked = f.q.flatMap((id) => (Array.isArray(a[id]) ? a[id] : []));
  const ex = []; picked.forEach((p) => (f.map[p] || []).forEach((x) => { if (!ex.includes(x)) ex.push(x); }));
  return [...(ex.length ? ex : f.base), ...qq.options];
}
// la fascia del giorno e il suo nome (per il cursore con il sole e la luna)
const skyMin = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec(v || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const skyHM = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const skyName = (m) => { const h = m / 60; return h < 5 ? 'Notte' : h < 6.5 ? 'Alba' : h < 9 ? 'Mattina presto' : h < 12 ? 'Mattina' : h < 14.5 ? 'Pausa pranzo' : h < 17.5 ? 'Pomeriggio' : h < 19 ? 'Tardo pomeriggio' : h < 20.5 ? 'Tramonto' : h < 23 ? 'Sera' : 'Notte'; };
// le parti si fanno in ordine: una si apre solo quando la precedente è completata
const qLocked = (i, q = qLoad()) => i > 0 && !q.done[QPARTS[i - 1].id];
const qDoneN = (q = qLoad()) => QPARTS.filter((p) => q.done[p.id]).length;
const qComplete = (q = qLoad()) => qDoneN(q) === QPARTS.length;
// le risposte in chiaro (per lo Studio e per il riassunto)
const qVal = (qq, v, a = {}) => {
  if (qq.type === 'week' && a[`${qq.id}_none`]) return qq.noneLabel || 'Nessuno';
  if (qq.other && qq.type === 'multi') { const it = [...(Array.isArray(v) ? v : []).filter((x) => x !== 'Altro'), ...qAlt(a, qq.id)]; return it.length ? it.join(', ') : null; }
  const x = qVal0(qq, v); if (x == null) return null; let t = x;
  if (qq.other && qq.type === 'multi') { const it = [...(Array.isArray(v) ? v : []).filter((x) => x !== 'Altro'), ...qAlt(a, qq.id)]; return it.length ? it.join(', ') : null; }
  if (qq.other && qAlt(a, qq.id).length) t = t.replace('Altro', `Altro: ${qAlt(a, qq.id).join(', ')}`);
  if (qq.type === 'sky' && skyMin(v) != null) t = `${v} · ${skyName(skyMin(v))}`;
  if (qq.detail && v === qq.detail.when && a[`${qq.id}_det`]) t += ` (${a[`${qq.id}_det`]})`;
  return t;
};
// è risposta? (le facoltative non contano; «Altro» e «Sì» chiedono anche il loro testo)
function qAnswered(qq, a) {
  if (qq.optional) return true; const v = a[qq.id];
  if (qq.type === 'week') return Boolean(a[`${qq.id}_none`]) || Boolean(v && Object.keys(v).length);
  if (qq.type === 'freq') return Boolean(v) && qq.items.every((it) => v[it] != null);
  if (qq.other && qq.type === 'multi') return (Array.isArray(v) ? v : []).some((x) => x !== 'Altro') || qAlt(a, qq.id).length > 0; // le voci di «Altro» contano, anche se il chip si è chiuso
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return false;
  if (qq.type === 'single' && !qq.options.includes(v)) return false;
  if (qq.type === 'rank' && !(Array.isArray(v) ? v : [v]).some((x) => qq.options.includes(x))) return false;
  if (qq.type === 'sky' && skyMin(v) == null) return false; // una risposta vecchia («Sera»…): si sceglie l'ora // una risposta vecchia che non c'è più tra le scelte
  if (qq.other && (Array.isArray(v) ? v.includes('Altro') : v === 'Altro') && !qAlt(a, qq.id).length) return false;
  if (qq.detail && v === qq.detail.when && !String(a[`${qq.id}_det`] || '').trim()) return false;
  return true;
}
const qVal0 = (qq, v) => (v == null || v === '' || (Array.isArray(v) && !v.length) ? null : qq.type === 'rank' ? (Array.isArray(v) ? v : [v]).map((x, i) => `${i + 1}. ${x}`).join(' · ') : qq.type === 'week' ? `${Object.keys(v).length} momenti` : qq.type === 'freq' ? Object.entries(v).map(([k, x]) => `${k} ${x}/5`).join(' · ') : Array.isArray(v) ? v.join(', ') : qq.type === 'scale' ? `${v} di 5` : String(v));

// L'ANTEPRIMA DEL TUO PROFILO — la pagina pubblica com'è, ma tua: l'occhio in alto resta acceso (lo ritocchi per
// uscire), accanto l'omino apre la modifica del profilo; il nome si cambia toccandolo, le foto si spostano tenendole
// premute e trascinandole. La pagina che apre l'anteprima mette in PPSELF cosa fare: { acts, onName, onOrder, restore }.
let PPSELF = null;
const ppName = (n, edit) => (edit ? `<h2 class="display pp-name" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="Il tuo nome: tocca per cambiarlo">${esc(n)}</h2>` : `<h2 class="display">${esc(n)}</h2>`);
function ppSelfOn() {
  if (!PPSELF) return; setTopActions(PPSELF.acts, false);
  const nm = $('#pp .pp-name');
  if (nm) {
    let was = nm.textContent;
    nm.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nm.blur(); } if (e.key === 'Escape') { nm.textContent = was; nm.blur(); } });
    nm.addEventListener('blur', () => { const v = nm.textContent.replace(/\s+/g, ' ').trim().slice(0, 40); if (v.length < 2) { nm.textContent = was; toast('Il nome deve avere almeno 2 lettere'); return; } nm.textContent = v; if (v !== was) { was = v; PPSELF?.onName(v); } });
  }
  const g = $('#pp-gal.movable'); if (g) galDrag(g, (order) => PPSELF?.onOrder(order));
}
// spostare le foto: tieni premuta una foto un attimo e trascinala; le altre le fanno posto
function galDrag(box, onOrder) {
  let st = null;
  box.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.pp-ph[data-gi]'); if (!el || e.button) return;
    st = { el, x0: e.clientX, y0: e.clientY, ol: el.offsetLeft, ot: el.offsetTop, id: e.pointerId, on: false, t: setTimeout(() => { if (!st) return; st.on = true; el.classList.add('lift'); try { el.setPointerCapture(st.id); } catch {} navigator.vibrate?.(10); }, 220) };
  });
  box.addEventListener('pointermove', (e) => {
    if (!st) return; const { el } = st;
    if (!st.on) { if (Math.hypot(e.clientX - st.x0, e.clientY - st.y0) > 8) { clearTimeout(st.t); st = null; } return; }
    el.style.pointerEvents = 'none'; const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('#pp-gal .pp-ph[data-gi]'); el.style.pointerEvents = '';
    if (under && under !== el) {
      const kids = [...box.children]; const before = new Map(kids.map((k) => [k, k.getBoundingClientRect()]));
      if (kids.indexOf(under) > kids.indexOf(el)) under.after(el); else under.before(el);
      kids.forEach((k) => { if (k === el) return; const r0 = before.get(k); const r1 = k.getBoundingClientRect(); if (!reduce && (r0.left !== r1.left || r0.top !== r1.top)) k.animate([{ transform: `translate(${r0.left - r1.left}px,${r0.top - r1.top}px)` }, { transform: 'none' }], { duration: 320, easing: SPRING_SOFT }); });
    }
    el.style.transform = `translate(${e.clientX - st.x0 - (el.offsetLeft - st.ol)}px,${e.clientY - st.y0 - (el.offsetTop - st.ot)}px) scale(1.06)`;
  });
  const end = () => {
    if (!st) return; const { el, on } = st; clearTimeout(st.t); st = null; if (!on) return;
    const from = el.style.transform; el.style.transform = ''; el.classList.remove('lift');
    if (!reduce && from) el.animate([{ transform: from }, { transform: 'none' }], { duration: 380, easing: SPRING });
    const order = [...box.children].map((k) => Number(k.dataset.gi)); if (order.some((v, i) => v !== i)) onOrder(order);
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 300);
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('touchmove', (e) => { if (st?.on) e.preventDefault(); }, { passive: false });
  box.addEventListener('contextmenu', (e) => e.preventDefault());
}
// tenendo premuto un pubblicato: aprirlo, condividerlo; se è tuo (nel Profilo) anche toglierlo dalla community
holdMenu('.pubc', (el) => { const mine = Boolean(el.closest('.me-part')); return [{ i: 'expand', t: 'Apri', act: 'pubcOpen', data: { h: el.getAttribute('href') } }, { i: 'share', t: 'Condividi', act: 'pubcShare', data: { t: el.querySelector('b')?.textContent || '' } }, ...(mine ? [{ i: 'trash', t: 'Togli dalla community', s: 'Resta tra i tuoi creati', act: 'pubcDel', data: { h: el.getAttribute('href') }, danger: true }] : [])]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="pubcOpen"], #peek [data-act="pubcShare"]'); if (!el) return;
  if (el.dataset.act === 'pubcOpen') { location.href = el.dataset.h; return; }
  const text = `${el.dataset.t} · su LIVnESS`; (navigator.share ? navigator.share({ text }) : navigator.clipboard?.writeText(text).then(() => toast('Copiato'))).catch?.(() => {});
});
// I PUBBLICATI — non una lista: schede con l'immagine (il piatto sul colore del suo pasto, la foto dell'allenamento),
// divise per community (Tutti · Dieta · Allenamento). posts = [titolo, 'Dieta'|'Allenamento', link, slot o tipo?]
const POST_SLOT = { 'c-1': 'colazione', 'c-2': 'pranzo', 'c-3': 'cena', 'c-4': 'colazione', 'c-5': 'cena', 'c-6': 'spuntino', 'c-7': 'pranzo' };
const POST_TYPE = { t1: 'percorso', t2: 'allenamento', t3: 'esecuzione', t4: 'percorso', t5: 'allenamento', t6: 'esecuzione', t7: 'percorso', t8: 'allenamento' };
const TYPE_IMG = { percorso: 'percorsi', allenamento: 'allenamenti', esecuzione: 'esecuzioni' };
const TYPE_LAB = { percorso: 'Percorso', allenamento: 'Allenamento', esecuzione: 'Esecuzione' };
function postInfo([t, w, href, kind, ex = {}]) {
  const id = (/#post=([\w-]+)/.exec(href) || [])[1] || '';
  if (true) { const sl = kind || POST_SLOT[id] || 'pranzo'; const ty = kind || POST_TYPE[id] || 'allenamento'; const diet = w === 'Dieta';
    return { t, w, href, img: ex.photo || null, c: ex.c ? (String(ex.c).startsWith('var(') ? ex.c : `var(--sc-${ex.c})`) : diet ? `var(--m-${baseSlot(sl)})` : 'var(--sc-4)', lab: diet ? sl.charAt(0).toUpperCase() + sl.slice(1).replace(/\d+$/, '') : (TYPE_LAB[ty] || 'Allenamento'), ic: diet ? 'leaf' : ({ percorso: 'route', esecuzione: 'video' }[ty] || 'dumbbell') }; }
  if (w === 'Dieta') { const sl = kind || POST_SLOT[id] || 'pranzo'; return { t, w, href, img: `immagini/piatti/${sl === 'spuntino' ? 'spuntino_01_intreccio' : sl}.png`, c: `var(--m-${sl})`, lab: sl.charAt(0).toUpperCase() + sl.slice(1), plate: true }; }
  const ty = kind || POST_TYPE[id] || 'allenamento'; return { t, w, href, img: `immagini/foto allenamento/${TYPE_IMG[ty] || 'allenamenti'}.png`, c: 'var(--s3)', lab: TYPE_LAB[ty] || 'Allenamento', plate: false };
}
// i preferiti di un post: i miei li conta la pagina (ex.fav), quelli degli altri un numero fisso per post
const pubFav = (x) => { if (x.ex && Number.isFinite(x.ex.fav)) return x.ex.fav; let h = 0; for (const ch of String(x.href)) h = (h * 31 + ch.charCodeAt(0)) % 997; return 3 + (h % 38); };
const favLab = (n) => `${n} ${n === 1 ? 'preferito' : 'preferiti'}`;
function pubCards(list, row = false) {
  return list.map((x) => `<a class="pubc tap tap-soft ${row ? 'sm' : ''}" data-r="16" href="${x.href.replace('#', `${location.search}#`)}"><span class="pubc-im ${x.img ? '' : 'col'}" style="--c:${x.c}">${x.img ? `<img class="cover" src="${x.img}" alt="" loading="lazy">` : `<span class="pubc-ic">${ic(x.ic, row ? 22 : 26, 1.8)}</span>`}<i>${x.lab}</i><em class="pubc-fav" aria-label="${favLab(x.fav)}">${ic('star', 12, 2.4)}${x.fav}</em></span><b>${esc(x.t)}</b></a>`).join('');
}
const pubInfos = (posts) => posts.map((p) => ({ ...postInfo(p), ex: p[4] || {}, fav: pubFav({ ex: p[4] || {}, href: p[2] }) }));
function pubHTML(posts, empty) {
  const all = pubInfos(posts); const last = all.slice(-3).reverse(); const tot = all.reduce((a, x) => a + x.fav, 0);
  return `<section class="pp-sec pubs" data-posts="${esc(JSON.stringify(posts))}"><div class="pubs-h"><h3 class="title">Pubblicati</h3>${all.length ? `<span class="pubs-n">${all.length} · ${ic('star', 12, 2.4)} ${tot}</span>` : ''}</div>
    ${all.length ? `<div class="pubr">${pubCards(last, true)}</div>${all.length > 3 ? `<button type="button" class="btn tonal block tap" data-r="20" data-act="pubAll">Vedi tutti · ${all.length}</button>` : ''}`
      : `<p class="pub-none">${empty}</p>`}</section>`;
}
// la pagina di tutti i pubblicati: il titolo con una riga chiara (quanti, quanti preferiti), il più amato in evidenza,
// i filtri Tutti · Dieta · Allenamento, poi la griglia: ogni post con la sua immagine, il nome, la categoria e le stelle
let PA = { posts: [], k: 'Tutti' };
const paCard = (x) => `<a class="pa-c tap tap-soft" data-r="20" href="${x.href.replace('#', `${location.search}#`)}"><span class="pa-im" style="--c:${x.c}">${x.img ? `<img src="${x.img}" alt="" loading="lazy">` : `<span class="pubc-ic">${ic(x.ic, 24, 1.8)}</span>`}</span>
  <span class="pa-tx"><b>${esc(x.t)}</b><span class="pa-m"><span>${esc(x.lab)}</span><span class="pa-f">${ic('star', 12, 2.4)}${x.fav}</span></span></span></a>`;
function paBody() {
  const all = pubInfos(PA.posts); const n = (w) => all.filter((x) => x.w === w).length; const both = n('Dieta') && n('Allenamento');
  const list = all.filter((x) => PA.k === 'Tutti' || x.w === PA.k).reverse(); // dal più recente
  return `${both ? `<div class="chips pub-ch">${['Tutti', 'Dieta', 'Allenamento'].map((k) => `<button type="button" class="chip tap ${PA.k === k ? 'on' : ''}" data-act="paCat" data-k="${k}" aria-pressed="${PA.k === k}">${k}<span class="n">${k === 'Tutti' ? all.length : n(k)}</span></button>`).join('')}</div>` : ''}
    <div class="pa-g">${list.map(paCard).join('')}</div>`;
}
function openPubAll(posts, who) {
  PA = { posts, k: 'Tutti' }; const all = pubInfos(posts); const tot = all.reduce((a, x) => a + x.fav, 0); const top = [...all].sort((a, b2) => b2.fav - a.fav)[0];
  let v = $('#pa'); if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="pp pa" id="pa" role="dialog" aria-modal="true" aria-label="Pubblicati"></div>'); v = $('#pa'); }
  v.innerHTML = `<div class="pp-in"><button type="button" class="back on glassbox tap pp-x" data-r="17" data-act="paClose" aria-label="Indietro">${ic('back', 22, 2)}</button>
    <header class="pa-h"><h1 class="display">Pubblicati</h1><p class="sub">${who ? `${esc(who)} · ` : ''}${all.length} post · ${tot} ${tot === 1 ? 'preferito ricevuto' : 'preferiti ricevuti'}</p></header>
    ${top && all.length > 1 ? `<a class="pa-top tap tap-soft" data-r="28" href="${top.href.replace('#', `${location.search}#`)}"><span class="pa-im" style="--c:${top.c}">${top.img ? `<img src="${top.img}" alt="">` : `<span class="pubc-ic">${ic(top.ic, 28, 1.8)}</span>`}</span>
      <span class="pa-tx"><small>Il più amato</small><b>${esc(top.t)}</b><span class="pa-m"><span>${esc(top.lab)}</span><span class="pa-f">${ic('star', 13, 2.4)}${top.fav} preferiti</span></span></span></a>` : ''}
    <div id="pa-b">${paBody()}</div></div>`;
  const fresh = !v.classList.contains('on'); if (fresh) navPush(closePubAllV);
  v.classList.add('on'); sqScan(v); if (fresh) v.scrollTop = 0;
}
function closePubAllV() { $('#pa')?.classList.remove('on'); }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="pubAll"], [data-act="paCat"], [data-act="paClose"]'); if (!el) return; e.stopPropagation();
  if (el.dataset.act === 'paClose') { navBack(() => { navDrop((f) => f === closePubAllV); closePubAllV(); }); return; }
  if (el.dataset.act === 'pubAll') { const sec = el.closest('.pubs'); const who = el.closest('#pp') ? $('#pp .pp-name, #pp .pp-h b, #pp h1')?.textContent : ''; openPubAll(JSON.parse(sec.dataset.posts), who); return; }
  PA.k = el.dataset.k; $('#pa-b').innerHTML = paBody(); sqScan($('#pa-b'));
});
function closePerson() { if (!$('#pp')?.classList.contains('on')) return; navDrop((f) => f === closePersonV); closePersonV(); }

// =============================================================================
// I PROFESSIONISTI — nutrizionisti e personal trainer. Ognuno ha un profilo pubblico: la stessa pagina per
// chi lo cerca nell'app (Profilo · «Trova un professionista», le chat) e per lui, che si guarda dallo Studio.
// Chi è, cosa fa, dove e quando riceve, i pacchetti col prezzo. Dall'app si chiede di essere seguiti
// (la richiesta arriva nello Studio, «livness-richieste-pro») e si scrive. Il professionista dello Studio
// d'esempio è Giulia Rossi: quello che cambia nello Studio (presentazione, pacchetti, orari…) qui si vede
// subito; chi crea un suo studio compare in cima alla ricerca.
// =============================================================================
const STUDIO_KEY = 'livness-studio-4';
const PRO_REQ_KEY = 'livness-richieste-pro';
const PRO_WD = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
// senza i dati di prova ci sono solo i professionisti veri (chi ha creato il suo studio)
const PROS0 = NUOVO ? [] : [
  { n: 'Giulia Rossi', geo: [43.7731, 11.2486], voto: 4.9, op: 36, rev: [["Martina B.", 5, "Piani semplici e una spesa che finalmente riesco a fare. In tre mesi ho cambiato abitudini, non solo peso."], ["Luca C.", 5, "Precisa e sempre presente in chat. Mi ha aiutato a mettere massa senza stravolgere la mia giornata."], ["Sara L.", 4, "Brava e paziente. Avrei voluto un controllo in più a metà mese."]], tag: 'giulia.rossi', tipo: 'Nutrizionista', c: 'var(--m-pranzo)', citta: 'Firenze', dove: ['Studio', 'Online'], giorni: [1, 2, 3, 4, 5], dal: '09:00', al: '18:00', durata: 30, prima: 60,
    albo: 'Biologa nutrizionista · Ordine dei Biologi', bio: 'Mi occupo di alimentazione per chi vuole stare meglio senza rinunce: piani semplici, spesa compresa, e un controllo ogni mese.', spec: ['Dimagrimento', 'Sport', 'Intolleranze'],
    pk: [{ t: 'Prima visita', s: "Un'ora: storia, abitudini, obiettivi", p: 70 }, { t: 'Percorso di 3 mesi', s: 'Dieta su misura, spesa, un controllo al mese, chat', p: 240 }, { t: 'Controllo', s: 'Mezz\'ora, con le misure', p: 40 }] },
  { n: 'Marco Bianchi', geo: [43.7792, 11.2710], voto: 4.8, op: 25, rev: [["Andrea G.", 5, "Le correzioni dai video sono oro: in un mese corro meglio e senza dolori."], ["Elena R.", 5, "Schede brevi, fatte bene, che stanno davvero nella mia settimana."]], tag: 'marco.bianchi', tipo: 'Personal trainer', c: 'var(--sc-2)', citta: 'Firenze', dove: ['Studio', 'Online'], giorni: [1, 2, 3, 4, 5, 6], dal: '07:00', al: '21:00', durata: 60, prima: 60,
    albo: 'Laurea in Scienze motorie · istruttore certificato', bio: 'Corsa, forza e mobilità: allenamenti brevi e fatti bene, che stanno nella tua settimana. Correggo la tecnica dai video che mi mandi.', spec: ['Corsa', 'Forza', 'Sport'],
    pk: [{ t: 'Lezione singola', s: "Un'ora in palestra o all'aperto", p: 45 }, { t: 'Scheda su misura', s: '4 settimane, con le correzioni in chat', p: 60 }, { t: '10 lezioni', s: 'Da usare in due mesi', p: 400 }] },
  { n: 'Elena Conti', geo: [41.9028, 12.4964], voto: 4.7, op: 25, rev: [["Chiara F.", 5, "Perfetta per chi fa tanto sport: finalmente recupero bene."], ["Paolo M.", 4, "Tutto online e funziona, anche con orari strani."]], tag: 'elena.nutri', tipo: 'Nutrizionista', c: 'var(--m-colazione)', citta: 'Roma', dove: ['Online'], giorni: [1, 3, 5], dal: '14:00', al: '20:00', durata: 30, prima: 60,
    albo: 'Dietista · Albo dei Dietisti', bio: 'Nutrizione per lo sport e per chi si allena tanto: energia giusta prima, durante e dopo. Lavoro solo online, ovunque tu sia.', spec: ['Sport', 'Massa muscolare', 'Benessere'],
    pk: [{ t: 'Prima visita online', s: "Un'ora in videochiamata", p: 60 }, { t: 'Percorso di 2 mesi', s: 'Piano, due controlli, chat', p: 150 }] },
  { n: 'Davide Sala', geo: [43.7650, 11.2790], voto: 4.6, op: 25, rev: [["Davide C.", 5, "Parte dalle basi e misura tutto: si vede il progresso."], ["Giorgia T.", 4, "Esigente, ma è quello che cercavo."]], tag: 'davide.sala', tipo: 'Personal trainer', c: 'var(--sc-4)', citta: 'Firenze', dove: ['Studio'], giorni: [1, 2, 3, 4, 5], dal: '06:30', al: '20:00', durata: 60, prima: 45,
    albo: 'Laurea magistrale in Scienze motorie', bio: 'Forza e ricomposizione corporea. Si parte dai movimenti di base e si cresce un passo alla volta, misurando tutto.', spec: ['Forza', 'Dimagrimento', 'Massa muscolare'],
    pk: [{ t: 'Prova', s: '45 minuti, per conoscersi', p: 0 }, { t: 'Mese di allenamento', s: '8 lezioni e la scheda per i giorni da solo', p: 320 }] },
  { n: 'Francesca Neri', geo: [43.7905, 11.2235], voto: 4.9, op: 25, rev: [["Sofia B.", 5, "In gravidanza mi ha seguita con una cura incredibile."], ["Elisa F.", 5, "Ha risolto le mie intolleranze con ricette buone davvero."]], tag: 'francesca.dietista', tipo: 'Nutrizionista', c: 'var(--m-cena)', citta: 'Firenze', dove: ['Studio', 'Online'], giorni: [2, 3, 4], dal: '09:00', al: '17:00', durata: 45, prima: 60,
    albo: 'Dietista · Albo dei Dietisti', bio: 'Gravidanza, allattamento, intolleranze: piani su misura e tanta pazienza. Ti aiuto anche con la spesa e le ricette di famiglia.', spec: ['Gravidanza', 'Intolleranze', 'Benessere'],
    pk: [{ t: 'Prima visita', s: 'Un\'ora, anche online', p: 80 }, { t: 'Controllo', s: '45 minuti', p: 50 }] },
  { n: 'Luca Ferrara', geo: [45.0703, 7.6869], voto: 4.5, op: 25, rev: [["Andrea C.", 5, "Dieta e scheda che si parlano: comodissimo."], ["Marta F.", 4, "Bravo, a volte risponde un po' tardi."]], tag: 'luca.ferrara', tipo: 'Nutrizionista e trainer', c: 'var(--m-spuntino)', citta: 'Torino', dove: ['Online'], giorni: [1, 2, 3, 4, 5, 6], dal: '08:00', al: '19:00', durata: 45, prima: 60,
    albo: 'Biologo nutrizionista e istruttore', bio: 'Dieta e allenamento insieme, da una persona sola: un piano che si parla, per chi vuole mettere massa o correre di più.', spec: ['Massa muscolare', 'Sport', 'Corsa'],
    pk: [{ t: 'Dieta e scheda', s: 'Un mese, con un controllo a metà', p: 120 }, { t: 'Percorso di 3 mesi', s: 'Dieta, schede, tre controlli, chat', p: 320 }] },
];
// le città per la mappa (il professionista che crea il suo studio scrive solo la città)
const CITY_GEO = { firenze: [43.7696, 11.2558], roma: [41.9028, 12.4964], milano: [45.4642, 9.19], bologna: [44.4949, 11.3426], torino: [45.0703, 7.6869], napoli: [40.8518, 14.2681], genova: [44.4056, 8.9463], venezia: [45.4408, 12.3155], verona: [45.4384, 10.9916], padova: [45.4064, 11.8768], pisa: [43.7228, 10.4017], bari: [41.1171, 16.8719], palermo: [38.1157, 13.3615], catania: [37.5079, 15.083], cagliari: [39.2238, 9.1217], trieste: [45.6495, 13.7768], perugia: [43.1107, 12.3908], ancona: [43.6158, 13.5189], parma: [44.8015, 10.3279], brescia: [45.5416, 10.2118], bergamo: [45.6983, 9.6773], 'reggio emilia': [44.6983, 10.6312], modena: [44.6471, 10.9252], siena: [43.3188, 11.3308], lucca: [43.8429, 10.5027], prato: [43.8777, 11.1022] };
const proKind = (t) => (t === 'Personal trainer' ? 'pt' : t === 'Nutrizionista' ? 'nutri' : 'both');
// il professionista dello Studio (se ha creato il suo studio in questo telefono), coi dati di adesso
function studioPro() {
  let st = null; try { st = JSON.parse(localStorage.getItem(STUDIO_KEY) || 'null'); } catch {}
  const q = st?.acc && st.pro; if (!q) return null;
  return { geo: CITY_GEO[String(q.citta || '').trim().toLowerCase()] || null, n: `${q.nome} ${q.cognome}`.trim(), tag: q.tag, tipo: q.tipo, c: 'var(--g-soft)', citta: q.citta, dove: q.dove, giorni: q.giorni, dal: q.dal, al: q.al, durata: q.durata, prima: q.prima, albo: q.albo, bio: q.bio, spec: q.spec, pk: q.pk || [], photo: q.photo, gallery: q.gallery, studio: true };
}
function proList() {
  const mine = studioPro(); let list = PROS0.map((p) => (mine && p.tag === mine.tag ? { ...p, ...mine, c: p.c } : p));
  if (mine && !list.some((p) => p.tag === mine.tag)) list = [mine, ...list];
  return list.map((p) => ({ ...p, k: proKind(p.tipo) }));
}
const proFind = (n) => proList().find((p) => p.n === n || p.tag === n);
// LA PARTITA IVA italiana: 11 cifre, l'ufficio delle entrate (cifre 8–10) e la cifra di controllo (l'ultima).
// Restituisce '' se va bene, altrimenti cosa non va. Al lancio il server la controlla anche nel VIES europeo.
const pivaClean = (raw) => String(raw || '').toUpperCase().replace(/^IT/, '').replace(/[\s.-]/g, '');
function pivaWhy(v) {
  if (!/^\d{11}$/.test(v)) return v.length < 11 ? (11 - v.length === 1 ? 'Manca una cifra' : `Mancano ${11 - v.length} cifre`) : 'Sono 11 cifre, senza lettere';
  if (/^0+$/.test(v)) return 'Non è una partita IVA';
  const uff = Number(v.slice(7, 10)); if (!((uff >= 1 && uff <= 100) || [120, 121, 888, 999].includes(uff))) return 'Le cifre 8, 9 e 10 non corrispondono a un ufficio delle entrate';
  let sum = 0; for (let i = 0; i < 10; i++) { let d = Number(v[i]); if (i % 2) { d *= 2; if (d > 9) d -= 9; } sum += d; }
  return (10 - (sum % 10)) % 10 === Number(v[10]) ? '' : "L'ultima cifra non torna: controlla di averla scritta giusta";
}
const fmtEur = (n) => (Number(n) ? `${Number(n).toLocaleString('it-IT', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} €` : 'Gratis');
const proFrom = (p) => Math.min(...(p.pk?.length ? p.pk.map((k) => k.p) : [0]));
const proWhere = (p) => `${p.dove?.length === 2 ? 'In studio e online' : p.dove?.[0] === 'Online' ? 'Online' : 'In studio'}${p.citta && p.dove?.includes('Studio') ? ` · ${p.citta}` : ''}`;
function proWhen(p) {
  const g = [...(p.giorni || [])].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const run = g.length > 2 && g.every((d, i) => i === 0 || ((d + 6) % 7) === ((g[i - 1] + 6) % 7) + 1);
  return `${run ? `${PRO_WD[g[0]]}–${PRO_WD[g.at(-1)]}` : g.map((d) => PRO_WD[d]).join(', ') || 'Da concordare'} · ${String(p.dal || '').replace(/^0/, '')}–${String(p.al || '').replace(/^0/, '')}`;
}
// chi ti segue già (i professionisti che hai collegato) e le richieste che hai mandato
const myPros = () => { try { return JSON.parse(localStorage.getItem('livness-miei-pro') || 'null') ?? (NUOVO ? [] : ['Giulia Rossi', 'Marco Bianchi']); } catch { return []; } };
const proReqs = () => { try { return JSON.parse(localStorage.getItem(PRO_REQ_KEY) || '[]'); } catch { return []; } };
const proReqOf = (tag) => proReqs().find((r) => r.tag === tag && r.st !== 'ritirata');
const proFirst = (p) => p.n.split(' ')[0];
// la pagina pubblica: self = il professionista che si guarda dallo Studio (niente tasti, una nota)
// le valutazioni: le stelle, la media e le opinioni di chi è stato seguito; chi ti segue lo puoi valutare tu
const PRO_VOTI = 'livness-voti'; let PVOTE = 0;
const myVote = (tag) => { try { return JSON.parse(localStorage.getItem(PRO_VOTI) || '{}')[tag] || null; } catch { return null; } };
const starsHTML = (v, size = 14) => `<span class="stars" aria-label="${String(v).replace('.', ',')} su 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${v >= i - 0.25 ? 'on' : v >= i - 0.75 ? 'half' : ''}">${ic('star', size, 2)}</i>`).join('')}</span>`;
function proRating(p) { const mv = myVote(p.tag); const rev = [...(mv ? [['Tu', mv.v, mv.t || '']] : []), ...(p.rev || [])]; const n = (p.op || 0) + (mv ? 1 : 0); const v = n ? ((p.voto || 0) * (p.op || 0) + (mv ? mv.v : 0)) / n : 0; return { v: Math.round(v * 10) / 10, n, rev }; }
// l'indirizzo dello studio (nel prototipo: quelli d'esempio; lo Studio lo chiede nel profilo)
const PRO_IND = { 'giulia.rossi': 'Via dei Servi 32, Firenze', 'marco.bianchi': 'Viale dei Mille 18, Firenze', 'davide.sala': 'Via Gioberti 61, Firenze', 'francesca.dietista': 'Via Bolognese 104, Firenze' };
const PPO = {}; // le sezioni del profilo che hai chiuso
// quante stelle: la divisione 5…1 (dalla media, finché non arrivano le opinioni vere)
function proDist(R) { if (!R.n) return [0, 0, 0, 0, 0]; const w = [5, 4, 3, 2, 1].map((k) => Math.exp(-((k - R.v) ** 2) * 1.5)); const t = w.reduce((a, x) => a + x, 0); const d = w.map((x) => Math.round((x / t) * R.n)); d[0] += R.n - d.reduce((a, x) => a + x, 0); return d; }
// i prossimi orari liberi: nei suoi giorni, dalla sua prima ora, uno ogni visita (alcuni già presi)
function proSlots(p, max = 6, per = 2) {
  const out = []; const now = new Date(); const [h0, m0] = String(p.dal || '09:00').split(':').map(Number); const [h1, m1] = String(p.al || '18:00').split(':').map(Number); const step = Number(p.durata) || 30;
  for (let d = 0; d < 21 && out.length < max; d += 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d); if (!(p.giorni || []).includes(day.getDay())) continue; let n = 0;
    for (let t = h0 * 60 + m0; t + step <= h1 * 60 + m1 && n < per && out.length < max; t += step) {
      if (d === 0 && t < now.getHours() * 60 + now.getMinutes() + 90) continue;
      if ((day.getDate() * 7 + t / step + String(p.tag).length) % 3 < 1.2) continue;
      out.push({ d: day, t: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }); n += 1; }
  }
  return out;
}
const PRO_WDL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const slotDay = (d) => { const t = new Date(); const k = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); return k === 0 ? 'Oggi' : k === 1 ? 'Domani' : `${PRO_WD[d.getDay()]} ${d.getDate()}`; };
const slotLab = (x) => `${slotDay(x.d)} · ${x.t}`;
const ppBlk = (k, i, t, sub, body) => { const closed = PPO[k]; return `<section class="block pp-blk ${closed ? 'closed' : ''}" data-r="32" id="ppb-${k}"><button type="button" class="block-h" data-ppfold="ppb-${k}" aria-expanded="${!closed}"><span class="sec-ic solo"><span class="in">${ic(i, 22)}</span></span><span class="grow"><h2 class="title">${t}</h2><p class="sub">${sub}</p></span><span class="chev">${ic('chevD', 22)}</span></button><div class="block-b"><div class="block-in">${body}</div></div></section>`; };
function proPageHTML(p, self = false) {
  const R = proRating(p); const canVote = !self && myPros().includes(p.n);
  const req = !self && proReqOf(p.tag); const mine = !self && myPros().includes(p.n);
  const chatHref = `profilo.html${location.search}#chat=${encodeURIComponent(p.n)}`;
  const acts = self ? `<p class="pp-note">Così ti vedono i clienti${PPSELF ? ` · tocca il nome per cambiarlo${(p.gallery || []).length > 1 ? ', tieni premuta una foto per spostarla' : ''}` : ''}</p>`
    : mine ? `<div class="pp-b"><button type="button" class="btn green tap" data-r="20" data-act="proBook" data-tag="${esc(p.tag)}">${ic('calendar', 18, 2)}Prenota</button><a class="btn tonal tap" data-r="20" href="${chatHref}">${ic('chat', 18, 2)}Scrivi</a></div>`
    : `<div class="pp-b"><button type="button" class="btn ${req ? 'tonal' : 'green'} tap" data-r="20" data-act="proAsk" data-tag="${esc(p.tag)}">${req ? `${ic('check', 18, 2.4)}Inviata` : 'Fatti seguire'}</button><a class="btn tonal tap" data-r="20" href="${chatHref}">${ic('chat', 18, 2)}Scrivi</a></div>`;
  const gal = (p.gallery || []).slice(0, 9);
  const info = (i, t, s2) => `<div class="prow"><span class="pico">${ic(i, 19, 2)}</span><span class="grow"><b>${t}</b><small>${esc(s2)}</small></span></div>`;
  const edit = self && Boolean(PPSELF);
  return `<header class="pp-h pro"><div class="pph-r">${p.photo ? `<img class="pav" style="width:76px;height:76px" src="${p.photo}" alt="">` : avHTML(p.n, p.c, 76)}<span class="pph-t">${ppName(p.n, edit)}<p class="pp-tag">@${esc(p.tag)}</p><p class="pph-m">${ic(p.k === 'pt' ? 'dumbbell' : 'leaf', 14, 2)}${esc(p.tipo)} · ${esc(proWhere(p))}</p></span></div>${acts}</header>
    ${gal.length ? `<section class="pp-sec"><div class="pp-gal ${self && PPSELF ? 'movable' : ''}" id="pp-gal">${gal.map((g, i) => `<span class="pp-ph" data-gi="${i}" style="background-image:url(${g.src})"></span>`).join('')}</div></section>` : ''}
    ${(() => {
      const fr = proFirst(p); const dist = proDist(R); const mx = Math.max(1, ...dist); const tod = new Date().getDay(); const slots = proSlots(p);
      const ind = PRO_IND[p.tag] || p.ind || ''; const inSt = p.dove?.includes('Studio'); const onl = p.dove?.includes('Online');
      const durTxt = (m) => `${m} minuti`;
      const chi = ppBlk('chi', 'user', 'Chi sono', `${esc(p.tipo)}${p.albo ? ' · titolo verificato' : ''}`, `<p class="pp-bio">${esc(p.bio || 'Presto due righe su di me.')}</p>${p.spec?.length ? `<div class="pf-tags">${p.spec.map((x) => `<span class="tagc">${esc(x)}</span>`).join('')}</div>` : ''}${p.albo ? `<p class="pp-albo">${ic('shield', 16, 2)}<span>${esc(p.albo)}<small>Titolo verificato da LIVnESS</small></span></p>` : ''}`);
      const when = ppBlk('quando', 'calendar', 'Dove e quando', slots.length && !self ? `Primo posto libero: ${slotLab(slots[0]).toLowerCase()}` : esc(proWhere(p)),
        `<p class="pq-t">Dove ricevo</p><div class="pq-where">${inSt ? `<div class="pq-w" data-r="20"><span class="pico">${ic('pin', 20, 2)}</span><span class="grow"><b>In studio</b><small>${esc(ind || p.citta || 'Indirizzo in arrivo')}</small></span>${ind && !self ? `<a class="btn tonal sm tap" data-r="13" href="https://maps.apple.com/?q=${encodeURIComponent(ind)}" target="_blank" rel="noopener">Mappa</a>` : ''}</div>` : ''}${onl ? `<div class="pq-w" data-r="20"><span class="pico">${ic('video', 20, 2)}</span><span class="grow"><b>Online</b><small>In videochiamata, il link arriva in chat</small></span></div>` : ''}</div>
        <p class="pq-t">Gli orari</p><div class="pq-week" data-r="20">${[1, 2, 3, 4, 5, 6, 0].map((d) => { const on = (p.giorni || []).includes(d); return `<div class="pq-d ${on ? '' : 'off'} ${d === tod ? 'today' : ''}"><b>${PRO_WDL[d]}${d === tod ? '<i>Oggi</i>' : ''}</b><span class="num">${on ? `${String(p.dal).replace(/^0/, '')} – ${String(p.al).replace(/^0/, '')}` : 'Chiuso'}</span></div>`; }).join('')}</div>
        <p class="pq-t">Le visite</p><div class="pq-vis"><div class="pq-v" data-r="20"><b class="num">${p.prima || 60}'</b><span><b>Prima visita</b><small>${durTxt(p.prima || 60)}: storia, abitudini, obiettivi</small></span></div><div class="pq-v" data-r="20"><b class="num">${p.durata || 30}'</b><span><b>Controllo</b><small>${durTxt(p.durata || 30)}: misure e aggiustamenti</small></span></div></div>
        ${slots.length ? `<p class="pq-t">I prossimi posti liberi</p><div class="pq-slots">${slots.map((x) => `<${self ? 'span' : 'button type="button"'} class="pq-s ${self ? '' : 'tap'}" data-r="16" ${self ? '' : `data-act="proBook" data-tag="${esc(p.tag)}" data-day="${ymdOf(x.d)}" data-t="${x.t}"`}><small>${slotDay(x.d)}</small><b class="num">${x.t}</b></${self ? 'span' : 'button'}>`).join('')}</div>` : ''}
        ${self ? '' : `<ol class="pq-how"><li><span><b>Scegli il giorno e l'orario</b> o un pacchetto</span></li><li><span><b>Manda la richiesta</b> con due righe su di te</span></li><li><span><b>${esc(fr)} conferma</b> in chat: l'appuntamento finisce nel tuo calendario</span></li></ol>`}`);
      const pk = p.pk?.length ? ppBlk('pk', 'receipt', 'Pacchetti', `${p.pk.length} ${p.pk.length === 1 ? 'pacchetto' : 'pacchetti'} · da ${fmtEur(proFrom(p))}`, `<div class="pkl">${p.pk.map((k, i) => `<${self ? 'div' : 'button type="button"'} class="pk ${self ? '' : 'tap tap-soft'}" data-r="16" ${self ? '' : `data-act="proAsk" data-tag="${esc(p.tag)}" data-k="${i}"`}><span class="grow"><b>${esc(k.t)}</b><small>${esc(k.s)}</small></span><span class="pk-p num">${fmtEur(k.p)}</span></${self ? 'div' : 'button'}>`).join('')}</div><p class="pp-small">Il pagamento si concorda con ${self ? 'te' : esc(fr)} quando la richiesta è accettata.</p>`) : '';
      const op = `${ppBlk('op', 'star', 'Le opinioni', R.n ? `${String(R.v).replace('.', ',')} su 5 · ${R.n} opinioni` : 'Ancora nessuna',
        `${R.n ? `<div class="rv-sum" data-r="20"><div class="rv-big"><b class="num">${String(R.v).replace('.', ',')}</b>${starsHTML(R.v, 22)}<small>${R.n} opinioni</small></div><div class="rv-bars">${dist.map((c, k) => `<div class="rv-b"><span class="num">${5 - k}</span>${ic('star', 11, 2.4)}<i><em style="transform:scaleX(${c / mx})"></em></i><small class="num">${c}</small></div>`).join('')}</div></div>` : ''}
        ${R.rev.length ? `<div class="revs">${R.rev.map(([n, v, t]) => `<div class="rev" data-r="16"><div class="rev-h"><span class="rev-a">${avHTML(n, 'var(--s3)', 34)}<b>${esc(n)}</b></span>${starsHTML(v, 15)}</div>${t ? `<p>${esc(t)}</p>` : ''}</div>`).join('')}</div>` : '<p class="pub-none">Le opinioni arrivano da chi è stato seguito.</p>'}
        ${canVote ? `<button type="button" class="btn tonal block tap" data-r="20" data-act="proVote" data-tag="${esc(p.tag)}">${ic('star', 18, 2)}${myVote(p.tag) ? 'Cambia la tua opinione' : `Valuta ${esc(fr)}`}</button>` : ''}`)}`;
      return `${chi}${when}${pk}${op}`;
    })()}`;
}
document.addEventListener('click', (e) => { const f = e.target.closest('[data-ppfold]'); if (!f) return; e.stopPropagation(); const k = f.dataset.ppfold; toggleBlock({ dataset: { fold: k }, setAttribute: (x, y) => f.setAttribute(x, y) }); PPO[k.replace('ppb-', '')] = $(`#${k}`).classList.contains('closed'); });
function openPro(p, self = false) { ppMount(proPageHTML(p, self)); if (self && PPSELF) ppSelfOn(); }
// chiedere di essere seguiti: il pacchetto e due righe; la richiesta arriva nello Studio
function sheetProAsk(p, k = 0, slot = '') {
  const r = proReqOf(p.tag);
  if (r) {
    openSheet({ title: 'Richiesta inviata', sub: `A ${esc(p.n)} · ${esc(p.pk?.[r.k]?.t || 'un percorso')}`, body: `<p class="ptxt" style="margin:0 2px">${r.msg ? `«${esc(r.msg)}»` : 'Senza messaggio.'} Ti risponde in chat appena la legge.</p>
      <a class="btn green block tap" data-r="20" href="profilo.html${location.search}#chat=${encodeURIComponent(p.n)}">${ic('chat', 18, 2)}Scrivi a ${esc(proFirst(p))}</a>
      <button type="button" class="btn danger block tap" data-r="20" data-act="proUndo" data-tag="${esc(p.tag)}">Ritira la richiesta</button>` }); return;
  }
  openSheet({ title: `Chiedi a ${esc(proFirst(p))} di seguirti`, sub: `${esc(p.tipo)} · ${esc(proWhere(p))}`,
    body: `${!p.pk?.length ? '' : pbox('Cosa ti serve', `<div class="opts" id="pk-opts">${(p.pk || []).map((x, i) => `<button type="button" class="opt tap tap-soft ${i === k ? 'on' : ''}" data-r="20" data-act="proPk" data-k="${i}" aria-pressed="${i === k}"><span class="grow"><b>${esc(x.t)}</b><small>${esc(x.s)} · ${fmtEur(x.p)}</small></span><span class="radio"></span></button>`).join('')}</div>`)}
      ${slot ? pbox("L'orario che chiedi", `<div class="pq-pick" id="pr-slot" data-v="${esc(slot)}" data-r="16">${ic('calendar', 18, 2)}<b>${esc(slot)}</b></div>`, 'lo conferma in chat') : ''}
      ${pbox('Due righe su di te', `<textarea class="input" id="pr-msg" rows="3" maxlength="300" placeholder="Cosa vuoi ottenere, quando sei libero…"></textarea>`, 'facoltativo')}
      <button type="button" class="btn green block tap" data-r="20" data-act="proSend" data-tag="${esc(p.tag)}">Manda la richiesta</button>` });
}
// PRENOTARE UNA VISITA — prima si sceglie il giorno, poi l'orario di quel giorno, poi che visita è.
// Toccare un giorno non prenota niente: mostra solo i suoi orari. Si prenota col tasto in fondo.
// Chi ti segue già riceve la richiesta di un controllo in chat; per gli altri è la richiesta di essere
// seguiti, con l'orario della prima visita.
const ymdOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let BK = null;
function sheetBook(p, day = '', t = '') {
  const all = proSlots(p, 60, 8); const days = [...new Set(all.map((x) => ymdOf(x.d)))].slice(0, 10);
  if (!days.length) { toast(`${proFirst(p)} non ha posti liberi nei prossimi giorni: scrivigli in chat`); return; }
  const mine = myPros().includes(p.n);
  if (!BK || BK.tag !== p.tag || day) BK = { tag: p.tag, day: days.includes(day) ? day : days[0], t: day ? t : '', k: mine ? 'ctrl' : 'prima' };
  const ofDay = all.filter((x) => ymdOf(x.d) === BK.day); if (BK.t && !ofDay.some((x) => x.t === BK.t)) BK.t = '';
  const dd = (k) => all.find((x) => ymdOf(x.d) === k).d;
  const sel = BK.t ? `${slotDay(dd(BK.day))} alle ${BK.t}` : '';
  openSheet({ title: `Prenota con ${esc(proFirst(p))}`, sub: `${esc(p.tipo)} · ${esc(proWhere(p))}`,
    body: `${pbox('Il giorno', `<div class="bk-days" data-nodrag>${days.map((k) => { const d = dd(k); const n = all.filter((x) => ymdOf(x.d) === k).length; return `<button type="button" class="bk-d tap ${k === BK.day ? 'on' : ''}" data-r="18" data-act="proBkDay" data-tag="${esc(p.tag)}" data-day="${k}" aria-pressed="${k === BK.day}"><small>${slotDay(d).split(' ')[0]}</small><b class="num">${d.getDate()}</b><em>${n} ${n === 1 ? 'orario' : 'orari'}</em></button>`; }).join('')}</div>`)}
      ${pbox('L\'orario', `<div class="pq-slots">${ofDay.map((x) => `<button type="button" class="pq-s bk-t tap ${x.t === BK.t ? 'on' : ''}" data-r="16" data-act="proBkT" data-tag="${esc(p.tag)}" data-t="${x.t}" aria-pressed="${x.t === BK.t}"><b class="num">${x.t}</b></button>`).join('')}</div>`, slotDay(dd(BK.day)).toLowerCase())}
      ${pbox('Che visita', `<div class="opts">${[['prima', 'Prima visita', `${p.prima || 60} minuti: storia, abitudini, obiettivi`], ['ctrl', 'Controllo', `${p.durata || 30} minuti: misure e aggiustamenti`]].map(([k, l, s2]) => `<button type="button" class="opt tap tap-soft ${BK.k === k ? 'on' : ''}" data-r="20" data-act="proBkK" data-tag="${esc(p.tag)}" data-k="${k}" aria-pressed="${BK.k === k}"><span class="grow"><b>${l}</b><small>${s2}</small></span><span class="radio"></span></button>`).join('')}</div>`)}
      ${pbox('Due righe', `<textarea class="input" id="bk-msg" rows="2" maxlength="300" placeholder="${mine ? 'Qualcosa da dire prima della visita…' : 'Cosa vuoi ottenere…'}">${esc(BK.msg || '')}</textarea>`, 'facoltativo')}
      <button type="button" class="btn green block tap" data-r="20" data-act="proBkOk" data-tag="${esc(p.tag)}" ${sel ? '' : 'aria-disabled="true"'}>${sel ? `${ic('calendar', 18, 2)}Prenota ${esc(sel.toLowerCase())}` : 'Scegli un orario'}</button>
      <p class="pp-small">${esc(proFirst(p))} conferma in chat: l'appuntamento finisce nel tuo calendario.</p>` });
}
function bookSend(p) {
  const all = proSlots(p, 60, 8); const x = all.find((y) => ymdOf(y.d) === BK.day && y.t === BK.t); if (!x) { toast('Scegli un orario'); return; }
  const kind = BK.k === 'prima' ? 'una prima visita' : 'un controllo'; const lab = `${slotDay(x.d).toLowerCase()} alle ${x.t}`; const note = ($('#bk-msg')?.value || '').trim();
  let vis = []; try { vis = JSON.parse(localStorage.getItem('livness-visite') || '[]'); } catch {}
  vis.push({ id: `v${Date.now()}`, tag: p.tag, n: p.n, day: BK.day, t: BK.t, k: BK.k, stato: 'richiesta' }); try { localStorage.setItem('livness-visite', JSON.stringify(vis)); } catch {}
  if (myPros().includes(p.n)) proChatSay(p.n, `Ciao ${proFirst(p)}! Vorrei prenotare ${kind}: ${lab}.${note ? ` ${note}` : ''}`);
  else {
    const list = proReqs().filter((r) => r.tag !== p.tag); const msg = `Vorrei ${kind}: ${lab}.${note ? ` ${note}` : ''}`;
    list.push({ id: `r${Date.now()}`, tag: p.tag, n: p.n, k: 0, pkg: p.pk?.[0]?.t || '', msg, d: new Date().toISOString().slice(0, 10), from: { n: ACCOUNT?.nome || 'Nik', tag: ACCOUNT?.tag || 'nik' } });
    try { localStorage.setItem(PRO_REQ_KEY, JSON.stringify(list)); } catch {}
    proChatSay(p.n, `Ciao ${proFirst(p)}! ${msg}`); document.dispatchEvent(new CustomEvent('proreq'));
  }
  BK = null; closeSheet(); if ($('#pp')?.classList.contains('on')) openPro(proFind(p.tag));
  toast(`Prenotazione mandata a ${p.n}: ti conferma in chat`);
}
// un tuo messaggio a un professionista che ha lo Studio in questo telefono: gli arriva nei suoi Messaggi
function studioInbox(n, t) {
  const p = studioPro(); if (!p || p.n !== n) return;
  try { const st = JSON.parse(localStorage.getItem(STUDIO_KEY)); const c = st.clients.find((x) => x.tag === (ACCOUNT?.tag || 'nik') && x.st !== 'archiviato'); if (!c) return;
    (st.msgs[c.id] ||= []).push({ me: false, t, at: new Date().toTimeString().slice(0, 5) }); c.unread = (c.unread || 0) + 1; localStorage.setItem(STUDIO_KEY, JSON.stringify(st)); } catch {}
}
function proChatSay(n, t) { let ch = {}; try { ch = JSON.parse(localStorage.getItem('livness-chat') || 'null') || {}; } catch {} const p = proFind(n);
  ch[n] ||= { role: p?.tipo || '', c: p?.c || 'var(--g-soft)', msgs: [], unread: 0 }; ch[n].msgs.push({ me: true, t, at: new Date().toTimeString().slice(0, 5) }); try { localStorage.setItem('livness-chat', JSON.stringify(ch)); } catch {} }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="ppClose"], [data-act="ppFollow"], [data-act="person"], [data-act^="pro"]'); if (!el) return;
  const a = el.dataset.act; if (a.startsWith('pro') && !['proAsk', 'proPk', 'proSend', 'proUndo', 'proMine', 'proRev', 'proVote', 'proStar', 'proVoteOk', 'proBook', 'proBkDay', 'proBkT', 'proBkK', 'proBkOk'].includes(a)) return;
  e.stopPropagation();
  if (a === 'ppClose') { navBack(closePerson); return; }
  if (a === 'person') { openPerson(el.dataset.n); return; }
  if (a === 'proBook') { const p = proFind(el.dataset.tag); if (p) { BK = null; sheetBook(p, el.dataset.day || '', el.dataset.t || ''); } return; }
  if (a === 'proBkDay' || a === 'proBkT' || a === 'proBkK') { const p = proFind(el.dataset.tag); if (!p || !BK) return; BK.msg = $('#bk-msg')?.value || BK.msg;
    if (a === 'proBkDay') { BK.day = el.dataset.day; BK.t = ''; } else if (a === 'proBkT') BK.t = el.dataset.t; else BK.k = el.dataset.k; navigator.vibrate?.(6); sheetBook(p); return; }
  if (a === 'proBkOk') { const p = proFind(el.dataset.tag); if (!p || !BK) return; if (!BK.t) { toast('Scegli prima un orario'); return; } bookSend(p); return; }
  if (a === 'proAsk') { const p = proFind(el.dataset.tag); if (p) sheetProAsk(p, Number(el.dataset.k || 0), el.dataset.slot || ''); return; }
  if (a === 'proRev') { if (PPO.op) { PPO.op = false; const f = $('[data-ppfold="ppb-op"]'); if (f) toggleBlock({ dataset: { fold: 'ppb-op' }, setAttribute: (x, y) => f.setAttribute(x, y) }); } $('#ppb-op')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
  if (a === 'proVote') { const p = proFind(el.dataset.tag); if (!p) return; const mv = myVote(p.tag); PVOTE = mv?.v || 0;
    openSheet({ title: `Valuta ${esc(proFirst(p))}`, sub: 'La tua opinione aiuta chi cerca un professionista', body: `<div class="vote-st" id="vote-st">${[1, 2, 3, 4, 5].map((i) => `<button type="button" class="tap ${i <= PVOTE ? 'on' : ''}" data-act="proStar" data-v="${i}" aria-label="${i} stelle">${ic('star', 34, 1.8)}</button>`).join('')}</div>
      <textarea class="input" id="vote-t" rows="3" maxlength="300" placeholder="Com'è andata? (facoltativo)">${esc(mv?.t || '')}</textarea><button type="button" class="btn green block tap" data-r="20" data-act="proVoteOk" data-tag="${esc(p.tag)}">Pubblica l'opinione</button>` }); return; }
  if (a === 'proStar') { PVOTE = Number(el.dataset.v); $$('#vote-st button').forEach((b, i) => b.classList.toggle('on', i < PVOTE)); navigator.vibrate?.(6); return; }
  if (a === 'proVoteOk') { if (!PVOTE) { toast('Scegli le stelle'); return; } let all = {}; try { all = JSON.parse(localStorage.getItem(PRO_VOTI) || '{}'); } catch {} all[el.dataset.tag] = { v: PVOTE, t: ($('#vote-t')?.value || '').trim() }; try { localStorage.setItem(PRO_VOTI, JSON.stringify(all)); } catch {} closeSheet(); const p = proFind(el.dataset.tag); if (p && $('#pp')?.classList.contains('on')) openPro(p); toast('Grazie: la tua opinione è pubblicata'); return; }
  if (a === 'proMine') { const p = proFind(el.dataset.tag); toast(`${p ? p.n : 'Ti segue'} ti segue già · scrivi in chat`); return; }
  if (a === 'proPk') { $$('#pk-opts .opt').forEach((o) => { const on = o === el; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); }); return; }
  if (a === 'proSend' || a === 'proUndo') {
    const p = proFind(el.dataset.tag); if (!p) return; let list = proReqs().filter((r) => r.tag !== p.tag);
    if (a === 'proSend') {
      const k = Number($('#pk-opts .opt.on')?.dataset.k || 0); const slot = $('#pr-slot')?.dataset.v || ''; const msg = [slot ? `Vorrei ${slot.toLowerCase()}.` : '', ($('#pr-msg')?.value || '').trim()].filter(Boolean).join(' ');
      list.push({ id: `r${Date.now()}`, tag: p.tag, n: p.n, k, pkg: p.pk?.[k]?.t || '', msg, d: new Date().toISOString().slice(0, 10), from: { n: ACCOUNT?.nome || 'Nik', tag: ACCOUNT?.tag || 'nik' } });
      proChatSay(p.n, `Ciao ${proFirst(p)}! Ti ho chiesto di seguirmi (${p.pk?.[k]?.t || 'un percorso'}).${msg ? ` ${msg}` : ''}`);
    }
    try { localStorage.setItem(PRO_REQ_KEY, JSON.stringify(list)); } catch {}
    closeSheet(); if ($('#pp')?.classList.contains('on')) openPro(proFind(p.tag));
    document.dispatchEvent(new CustomEvent('proreq'));
    toast(a === 'proSend' ? `Richiesta mandata a ${p.n}: ti risponde in chat` : 'Richiesta ritirata');
    return;
  }
  const n = el.dataset.n; const on = !isFollowing(n); setFollow(n, on);
  el.className = `btn ${on ? 'tonal' : 'green'} tap`; el.innerHTML = on ? `${ic('check', 18, 2.4)}Segui già` : `${ic('plus', 18, 2.4)}Segui`;
  toast(on ? `Segui ${n}: i suoi spunti in cima ai «Per te»` : `Non segui più ${n}`);
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePerson(); });

// =============================================================================
// WIDGET SPOSTABILI — «Modifica widget»: le sezioni tremano appena; tieni premuta una sezione
// un attimo e trascinala sopra o sotto (le altre le fanno posto). Ognuna ha il «−» per toglierla;
// in alto + (aggiungi un widget) e la spunta (fine), che c'è anche in fondo alla pagina.
// wDrag(contenitore, ordine => …) va chiamata una volta; wEditOn(contenitore, sì/no) accende la modifica.
// =============================================================================
// «−» su un widget: si rimpicciolisce, sfuma e si chiude in altezza; quelli sotto salgono senza scatti
function wRemove(sec, done) {
  if (!sec) { done?.(); return; } const fin = () => { sec.hidden = true; sec.style.overflow = ''; sec.getAnimations().forEach((a) => a.cancel()); done?.(); };
  if (reduce) { fin(); return; }
  const gap = parseFloat(getComputedStyle(sec.parentElement).rowGap) || 0; const h = sec.offsetHeight; sec.style.overflow = 'hidden';
  sec.animate([{ height: `${h}px`, opacity: 1, transform: 'scale(1)', marginBottom: '0px' }, { height: `${h * 0.6}px`, opacity: 0, transform: 'scale(.94)', marginBottom: '0px', offset: 0.45 }, { height: '0px', opacity: 0, transform: 'scale(.94)', marginBottom: `${-gap}px` }],
    { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = fin;
}
// rimesso col +: si apre in altezza e compare
function wReveal(sec) {
  if (!sec) return; sec.hidden = false; if (reduce) return;
  const gap = parseFloat(getComputedStyle(sec.parentElement).rowGap) || 0; const h = sec.offsetHeight; sec.style.overflow = 'hidden';
  sec.animate([{ height: '0px', opacity: 0, transform: 'scale(.94)', marginBottom: `${-gap}px` }, { height: `${h}px`, opacity: 0, transform: 'scale(.94)', marginBottom: '0px', offset: 0.5 }, { height: `${h}px`, opacity: 1, transform: 'scale(1)', marginBottom: '0px' }],
    { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { sec.style.overflow = ''; };
  setTimeout(() => sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
}
function wEditOn(box, on) {
  box.classList.toggle('w-edit', on);
  $$(':scope > [data-w]', box).forEach((w, k) => { w.style.setProperty('--wk', k % 3); if (on && !$('.w-x', w)) w.insertAdjacentHTML('afterbegin', `<button type="button" class="w-x tap" data-act="wHide" data-w="${w.dataset.w}" aria-label="Togli il widget">${ic('minus', 16, 3)}</button>`); if (!on) $('.w-x', w)?.remove(); });
}
function wDrag(box, onOrder) {
  let st = null;
  const widgets = () => $$(':scope > [data-w]', box).filter((w) => !w.hidden);
  box.addEventListener('pointerdown', (e) => {
    if (!box.classList.contains('w-edit') || e.button) return;
    const w = e.target.closest('[data-w]'); if (!w || w.parentElement !== box || e.target.closest('.w-x')) return;
    st = { w, y0: e.clientY, id: e.pointerId, on: false, t: setTimeout(() => {
      if (!st) return; st.on = true; st.base = st.y0; w.classList.add('w-drag'); try { w.setPointerCapture(st.id); } catch {} navigator.vibrate?.(10);
    }, 170) };
  });
  box.addEventListener('pointermove', (e) => {
    if (!st) return; const { w } = st;
    if (!st.on) { if (Math.abs(e.clientY - st.y0) > 8) { clearTimeout(st.t); st = null; } return; }
    let dy = e.clientY - st.base;
    const list = widgets(); const i = list.indexOf(w); const nx = list[i + 1]; const pv = list[i - 1];
    const swap = (other, down) => {
      const before = other.getBoundingClientRect().top; const t0 = w.offsetTop;
      if (down) box.insertBefore(other, w); else box.insertBefore(w, other);
      st.base += w.offsetTop - t0; dy = e.clientY - st.base;
      const after = other.getBoundingClientRect().top;
      if (!reduce) other.animate([{ transform: `translateY(${before - after}px)` }, { transform: 'none' }], { duration: 380, easing: SPRING_SOFT });
    };
    if (nx && dy > nx.offsetHeight / 2) swap(nx, true);
    else if (pv && dy < -pv.offsetHeight / 2) swap(pv, false);
    w.style.transform = `translateY(${dy}px) scale(1.02)`;
  });
  const end = () => {
    if (!st) return; const { w, on } = st; clearTimeout(st.t); st = null; if (!on) return;
    const from = w.style.transform; w.style.transform = ''; w.classList.remove('w-drag');
    if (!reduce && from) w.animate([{ transform: from }, { transform: 'none' }], { duration: 420, easing: SPRING });
    onOrder(widgets().map((x) => x.dataset.w));
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 350);
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  // durante il trascinamento la pagina non scorre
  box.addEventListener('touchmove', (e) => { if (st?.on) e.preventDefault(); }, { passive: false });
  // in modifica i tocchi dentro le sezioni non aprono niente (solo il «−»)
  box.addEventListener('click', (e) => { if (box.classList.contains('w-edit') && e.target.closest('[data-w]') && !e.target.closest('.w-x')) { e.preventDefault(); e.stopPropagation(); } }, true);
}


// =============================================================================
// INDIETRO VERO — ogni cosa che si apre sopra (un piatto, una scheda, una chat, un profilo,
// l'allenamento) lascia un passo nella cronologia: «indietro» (il tasto in alto o il gesto del
// telefono) chiude l'ultima aperta. Senza niente aperto, «indietro» torna alla pagina di prima.
// =============================================================================
const NAV = []; let navSkip = 0;
function navPush(fn) { NAV.push(fn); try { history.pushState({ lv: NAV.length }, ''); } catch {} }
// chiusa dal codice (non con indietro): toglie anche i suoi passi dalla cronologia
function navDrop(pred) { let n = 0; while (NAV.length && pred(NAV[NAV.length - 1])) { NAV.pop(); n += 1; } if (n) { navSkip += 1; history.go(-n); } }
addEventListener('popstate', () => { if (navSkip) { navSkip -= 1; return; } const f = NAV.pop(); f?.(true); });
const fromApp = () => { try { return new URL(document.referrer).origin === location.origin; } catch { return false; } };
function navBack(fallback) { if (NAV.length || fromApp()) history.back(); else fallback?.(); }


// =============================================================================
// GLI AGGIORNAMENTI DI CHI SEGUI — come le storie: un cerchio per persona (colorato se c'è
// qualcosa di nuovo, grigio se l'hai già visto). Toccando si aprono a tutto schermo, una dopo
// l'altra: piatti, allenamenti, percorsi, foto. Tocchi a destra (avanti) o a sinistra (indietro),
// tieni premuto per fermare, «Apri» porta al post.
// =============================================================================
const POSTVIS = {
  'c-1': { img: 'colazione', ago: '2 ore fa' }, 'c-2': { img: 'pranzo', ago: '5 ore fa' }, 'c-3': { img: 'cena', ago: 'Ieri' }, 'c-4': { img: 'colazione', ago: '3 ore fa' },
  'c-5': { img: 'cena', ago: 'Ieri' }, 'c-6': { img: 'spuntino', ago: '1 ora fa' }, 'c-7': { img: 'pranzo', ago: '6 ore fa' },
  t1: { ic: 'route', ago: '4 ore fa', k: 'Percorso' }, t2: { ic: 'list', ago: '1 ora fa', k: 'Allenamento' }, t3: { ic: 'video', ago: '30 minuti fa', k: 'Esecuzione' }, t4: { ic: 'route', ago: 'Ieri', k: 'Percorso' },
  t5: { ic: 'list', ago: '3 ore fa', k: 'Allenamento' }, t6: { ic: 'video', ago: '2 ore fa', k: 'Esecuzione' }, t7: { ic: 'route', ago: 'Ieri', k: 'Percorso' }, t8: { ic: 'list', ago: '5 ore fa', k: 'Allenamento' },
};
const SEEN_KEY = 'livness-storie-viste';
const seenSet = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } };
const storyId = (href) => (/#post=([\w-]+)/.exec(href) || [])[1];
const storiesOf = (n) => (person(n)?.posts || []).map(([t, w, href]) => ({ n, t, w, href, id: storyId(href), ...(POSTVIS[storyId(href)] || {}) }));
const allSeen = (n) => { const s = seenSet(); return storiesOf(n).every((x) => s.has(x.id)); };
let SV = null;
function openStories(names, start = 0) {
  const seq = names.flatMap((n) => storiesOf(n)); if (!seq.length) return;
  const first = seq.findIndex((x) => x.n === names[start]);
  let v = $('#sv'); if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="sv" id="sv" role="dialog" aria-modal="true" aria-label="Aggiornamenti"></div>'); v = $('#sv'); }
  SV = { seq, i: Math.max(0, first), t0: 0, paused: false, raf: 0, el: v, dur: 5200, acc: 0 };
  v.classList.add('on'); document.documentElement.classList.add('sv-on'); navPush(closeStoriesV);
  svShow();
}
function svShow() {
  const { seq, i, el } = SV; const x = seq[i]; const pc = person(x.n)?.c || 'var(--g-soft)';
  const mine = seq.filter((y) => y.n === x.n); const k = mine.indexOf(x);
  el.style.setProperty('--svc', x.w === 'Dieta' ? `var(--m-${x.img === 'spuntino' ? 'spuntino' : x.img || 'pranzo'})` : pc);
  el.innerHTML = `<div class="sv-in">
    <div class="sv-bars">${mine.map((_, j) => `<span><i style="transform:scaleX(${j < k ? 1 : 0})" ${j === k ? 'id="sv-p"' : ''}></i></span>`).join('')}</div>
    <div class="sv-h">${avHTML(x.n, '#fff', 36)}<span class="grow"><b>${esc(x.n)}</b><small>${esc(x.ago || '')} · ${esc(x.k || x.w)}</small></span><button type="button" class="sv-x tap" data-act="svClose" aria-label="Chiudi">${ic('x', 22, 2.2)}</button></div>
    <div class="sv-art">${x.img ? `<img src="immagini/piatti/${x.img === 'spuntino' ? 'spuntino_02_nastro' : x.img}.png" alt="">` : `<span class="sv-ic">${ic(x.ic || 'pulse', 64, 1.5)}</span>`}</div>
    <div class="sv-f"><small>${esc(x.k || x.w)} · Community ${esc(x.w)}</small><b>${esc(x.t)}</b>
      <a class="btn sv-go tap" data-r="20" href="${x.href.replace('#', `${location.search}#`)}">Apri${ic('chevR', 18, 2.4)}</a></div>
    <button type="button" class="sv-tap l" data-act="svPrev" aria-label="Indietro"></button><button type="button" class="sv-tap r" data-act="svNext" aria-label="Avanti"></button></div>`;
  sqScan(el);
  const s = seenSet(); s.add(x.id); try { localStorage.setItem(SEEN_KEY, JSON.stringify([...s])); } catch {}
  if (!reduce) $('.sv-art', el).animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING_SOFT });
  SV.acc = 0; SV.t0 = performance.now(); cancelAnimationFrame(SV.raf); svTick();
}
function svTick() {
  if (!SV) return;
  const now = performance.now(); if (!SV.paused) SV.acc += now - SV.t0; SV.t0 = now;
  const f = Math.min(1, SV.acc / SV.dur); const bar = $('#sv-p'); if (bar) bar.style.transform = `scaleX(${f})`;
  if (f >= 1) { svGo(1); return; }
  SV.raf = requestAnimationFrame(svTick);
}
function svGo(d) { if (!SV) return; const n = SV.i + d; if (n < 0) { SV.acc = 0; return; } if (n >= SV.seq.length) { navBack(closeStoriesV); return; } SV.i = n; svShow(); }
function closeStoriesV() { if (!SV) return; cancelAnimationFrame(SV.raf); SV.el.classList.remove('on'); document.documentElement.classList.remove('sv-on'); SV = null; document.dispatchEvent(new CustomEvent('stories')); }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="svClose"], [data-act="svPrev"], [data-act="svNext"]'); if (!el || !SV) return; e.stopPropagation();
  if (SV.held) { SV.held = false; return; }
  if (el.dataset.act === 'svClose') navBack(closeStoriesV); else svGo(el.dataset.act === 'svNext' ? 1 : -1);
}, true);
// tenuto premuto: si ferma (e il tocco che lo rilascia non va avanti)
document.addEventListener('pointerdown', (e) => { if (!SV || !e.target.closest('.sv-tap')) return; SV.hold = setTimeout(() => { if (SV) { SV.paused = true; SV.held = true; } }, 220); });
document.addEventListener('pointerup', () => { if (!SV) return; clearTimeout(SV.hold); SV.paused = false; });
document.addEventListener('keydown', (e) => { if (!SV) return; if (e.key === 'ArrowRight') svGo(1); if (e.key === 'ArrowLeft') svGo(-1); if (e.key === 'Escape') navBack(closeStoriesV); });


// =============================================================================
// IL CALENDARIO — uguale da ogni pagina (tasto in alto). Due viste: Giorni (la settimana) e
// Mese (la griglia). Sotto i giorni: allenamento e alimentazione, poi impegni e visite del giorno.
// La settimana tipo (cosa fai ogni giorno) sta nell'Allenamento: qui si cambia solo un giorno.
// Impegni e visite: aggiungi, modifica, nascondi, elimina.
// =============================================================================
const CAL_EV = 'livness-impegni'; const CAL_WK = 'livness-settimana-tipo';
const WD_S = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
const WD_L = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
const CAL_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dOf = (k) => new Date(`${k}T12:00:00`);
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const wdOf = (d) => (d.getDay() + 6) % 7; // lunedì = 0
const calToday = () => ymd(new Date());
const calLoad = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? def; } catch { return def; } };
const calSave = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
// le schede (quelle salvate in Allenamento, altrimenti quelle di partenza)
const calSchede = () => { const l = calLoad('livness-schede', null); return (l && l.length ? l : [{ id: 'A', name: 'Scheda A', sport: 'palestra' }, { id: 'B', name: 'Scheda B', sport: 'palestra' }, { id: 'corsa', name: 'Corsa mattutina', sport: 'corsa', c: 5 }, { id: 'nuoto', name: 'Nuoto in vasca', sport: 'nuoto', c: 3 }]).filter((x) => !x.archived).map((x) => ({ id: x.id, name: x.name, sport: x.sport, note: x.note || '', c: x.c, ic: x.ic, items: x.items || [] })); };
const SPORT_IC = { palestra: 'dumbbell', corsa: 'run', nuoto: 'swim', bici: 'bike', escursione: 'mountain' };
const FOOD = { all: { t: 'Giorno di allenamento', k: 3000 }, rip: { t: 'Giorno di riposo', k: 2600 }, lib: { t: 'Giorno libero', k: null } };
const WK0 = [{ tr: 'A', at: '18:30', fo: 'all' }, { tr: null, fo: 'rip' }, { tr: 'B', at: '18:30', fo: 'all' }, { tr: 'corsa', at: '18:30', fo: 'all' }, { tr: null, fo: 'rip' }, { tr: 'nuoto', at: '10:00', fo: 'all' }, { tr: null, fo: 'lib' }];
let CALW = calLoad(CAL_WK, null) || {};
if (!CALW.A) CALW.A = WK0;
if (CALW.same == null) CALW.same = true;
if (!CALW.W) CALW.W = [0, 1, 2, 3].map(() => CALW.A.map((p) => ({ ...p })));
delete CALW.alt; delete CALW.B;
let CALE = calLoad(CAL_EV, null);
if (!CALE) { const t = new Date(); CALE = [{ id: 'e1', d: ymd(addD(t, 1)), t: '09:00', title: 'Visita dal nutrizionista', k: 'visita' }, { id: 'e2', d: ymd(addD(t, 4)), t: '20:00', title: 'Cena di compleanno', k: 'impegno' }, { id: 'e3', d: ymd(addD(t, 12)), t: '16:30', title: 'Dentista', k: 'visita' }]; }
const saveCalE = () => calSave(CAL_EV, CALE); const saveCalW = () => calSave(CAL_WK, CALW);
// la settimana del mese (1ª–4ª; dal 29 in poi conta come la 4ª)
const wom = (d) => Math.min(3, Math.floor((d.getDate() - 1) / 7));
const planOf = (d) => (CALW.same ? CALW.A : CALW.W[wom(d)])[wdOf(d)];
const kcalOf = (p) => p.k ?? FOOD[p.fo].k;
const calK = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const MEAL_N = [['colazione', 'Colazione'], ['pranzo', 'Pranzo'], ['spuntino', 'Spuntino'], ['cena', 'Cena']];
// come va la dieta in un giorno (dal prototipo): il piano di sempre, oppure un modo diverso su alcuni pasti
const DIET_MODES = [
  { k: 'normale', l: 'Piano normale', s: 'Segui il piano di sempre', i: 'plate', c: '--c-meal' },
  { k: 'fuori', l: 'Sono fuori', s: 'Mangi fuori casa', i: 'pin', c: '--c-sleep', meals: ['pranzo', 'cena'] },
  { k: 'sgarro', l: 'Sgarro', s: 'Un pasto libero, il resto normale', i: 'star', c: '--c-mood', meals: ['cena'] },
  { k: 'poco_tempo', l: 'Poco tempo per cucinare', s: 'Ricette da 10 minuti', i: 'clock', c: '--c-kcal', meals: ['pranzo', 'cena'] },
  { k: 'minimo', l: 'Non posso seguirlo bene', s: 'Solo il minimo: una proteina, nessun pasto saltato', i: 'leaf', c: '--c-train', meals: ['colazione', 'pranzo', 'spuntino', 'cena'] },
  { k: 'down', l: 'Giorno down', s: 'Solo le 3 regole minime', i: 'down', c: '--c-prot' },
];
const DMODE = Object.fromEntries(DIET_MODES.map((m) => [m.k, m]));
const CAL_DAY = 'livness-giorni';
let DAYO = calLoad(CAL_DAY, {});
Object.values(DAYO).forEach((o) => { delete o.meals; delete o.fo; delete o.k; });
const saveDayO = () => calSave(CAL_DAY, DAYO);
const dayO = (k) => DAYO[k] || {};
const setDayO = (k, patch) => { const o = { ...dayO(k), ...patch }; Object.keys(o).forEach((x) => o[x] === undefined && delete o[x]); if (Object.keys(o).length) DAYO[k] = o; else delete DAYO[k]; saveDayO(); };
// il piano di quel giorno: la settimana tipo, più i cambi fatti solo per lui
function planDay(k) { const b = planOf(dOf(k)); const o = dayO(k); const p = { ...b };
  if ('tr' in o) { p.tr = o.tr; p.at = o.at; }
  return { ...p, modTr: 'tr' in o, dm: o.dm || 'normale', dmeals: o.dmeals || [] }; }
const mealWhich = (ms) => { const n = MEAL_N.filter(([m]) => ms.includes(m)).map(([, l]) => l.toLowerCase()); return n.length === 4 ? 'tutta la giornata' : n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0] || ''; };
const evOf = (k) => CALE.filter((e) => e.d === k).sort((a, b) => a.t.localeCompare(b.t));

let CAL = null; let CAL_T0 = 0;
function openCal(day) {
  CAL_T0 = performance.now();
  let v = $('#calv'); if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="pp calv" id="calv" role="dialog" aria-modal="true" aria-label="Calendario"></div>'); v = $('#calv'); }
  const k = day || calToday(); ntfSeen((o) => o.go === `cal:${k}`); CAL = { view: 'giorni', sel: k, month: k.slice(0, 7), wk: wom(dOf(k)) };
  renderCal(true);
  if (!v.classList.contains('on')) navPush(closeCalV);
  v.classList.add('on'); document.documentElement.classList.add('pp-on'); v.scrollTop = 0;
}
function closeCalV() { $('#calv')?.classList.remove('on'); if (!$('#pp')?.classList.contains('on')) document.documentElement.classList.remove('pp-on'); document.dispatchEvent(new Event('plan')); }
const calSegHTML = (name, opts, val) => `<div class="seg" role="group" data-seg="${name}"><span class="seg-ind" aria-hidden="true"></span>${opts.map(([v, l]) => `<button type="button" class="tap" data-act="calSeg" data-name="${name}" data-v="${v}" aria-pressed="${v === val}">${l}</button>`).join('')}</div>`;
const dayName = (k) => { const d = dOf(k); const t = calToday(); const diff = Math.round((d - dOf(t)) / 864e5); const base = `${WD_L[wdOf(d)]} ${d.getDate()} ${CAL_MESI[d.getMonth()]}`; return diff === 0 ? `Oggi · ${base}` : diff === 1 ? `Domani · ${base}` : diff === -1 ? `Ieri · ${base}` : base; };
function dotsOf(k) { const p = planDay(k); const ev = evOf(k).filter((e) => !e.hide); return `${p.tr ? '<i class="cd tr"></i>' : ''}${p.dm !== 'normale' ? '<i class="cd cdm"></i>' : ''}${ev.length ? '<i class="cd ev"></i>' : ''}`; }
function weekHTML() {
  const d = dOf(CAL.sel); const mon = addD(d, -wdOf(d)); const t = calToday();
  const days = Array.from({ length: 7 }, (_, i) => ymd(addD(mon, i)));
  const sun = addD(mon, 6); const lab = mon.getMonth() === sun.getMonth() ? `${mon.getDate()}–${sun.getDate()} ${CAL_MESI[sun.getMonth()]}` : `${mon.getDate()} ${CAL_MESI[mon.getMonth()].slice(0, 3)} – ${sun.getDate()} ${CAL_MESI[sun.getMonth()].slice(0, 3)}`;
  return `<div class="cal-nav"><button type="button" class="cal-arr tap" data-act="calStep" data-n="-7" aria-label="Settimana prima">${ic('chevR', 20, 2.2)}</button><b>${lab}</b><button type="button" class="cal-arr tap" data-act="calStep" data-n="7" aria-label="Settimana dopo">${ic('chevR', 20, 2.2)}</button></div>
    <div class="cal-week">${days.map((k, i) => `<button type="button" class="cal-d tap ${k === CAL.sel ? 'sel' : ''} ${k === t ? 'today' : ''}" data-act="calDay" data-k="${k}" aria-pressed="${k === CAL.sel}" aria-label="${dayName(k)}"><small>${WD_S[i]}</small><b class="num">${dOf(k).getDate()}</b><span class="cdots">${dotsOf(k)}</span></button>`).join('')}</div>`;
}
function monthHTML() {
  const [y, m] = CAL.month.split('-').map(Number); const first = new Date(y, m - 1, 1, 12); const n = new Date(y, m, 0).getDate(); const pad = wdOf(first); const t = calToday();
  const cells = [...Array(pad).fill(''), ...Array.from({ length: n }, (_, i) => ymd(new Date(y, m - 1, i + 1, 12)))];
  return `<div class="cal-nav"><button type="button" class="cal-arr tap" data-act="calMonth" data-n="-1" aria-label="Mese prima">${ic('chevR', 20, 2.2)}</button><b>${CAL_MESI[m - 1].replace(/^./, (c) => c.toUpperCase())} ${y}</b><button type="button" class="cal-arr tap" data-act="calMonth" data-n="1" aria-label="Mese dopo">${ic('chevR', 20, 2.2)}</button></div>
    <div class="cal-month"><div class="cal-wh">${WD_S.map((w) => `<span>${w.charAt(0)}</span>`).join('')}</div><div class="cal-grid">${cells.map((k) => (k ? `<button type="button" class="cal-c tap ${k === CAL.sel ? 'sel' : ''} ${k === t ? 'today' : ''} ${k < t ? 'past' : ''}" data-act="calDay" data-k="${k}" aria-pressed="${k === CAL.sel}" aria-label="${dayName(k)}"><b class="num">${dOf(k).getDate()}</b><span class="cdots">${dotsOf(k)}</span></button>` : '<span></span>')).join('')}</div>
    <p class="cal-leg"><span><i class="cd tr"></i>Allenamento</span><span><i class="cd cdm"></i>Dieta cambiata</span><span><i class="cd ev"></i>Impegni</span></p></div>`;
}
function agendaHTML() {
  const k = CAL.sel; const p = planDay(k); const sk = p.tr && calSchede().find((x) => x.id === p.tr); const ev = evOf(k); const past = k < calToday();
  const dm = DMODE[p.dm]; const kc = kcalOf(p);
  const foSub = p.dm === 'normale' ? (kc ? `${calK(kc)} kcal` : FOOD[p.fo].t) : p.dm === 'down' ? '3 regole minime' : mealWhich(p.dmeals).replace(/^./, (c) => c.toUpperCase());
  const tile = (act, c, i, lab, t, sub, mod) => `<button type="button" class="dtile tap" data-r="24" data-act="${act}" style="--c:var(${c})" ${past ? 'disabled' : ''}><small>${ic(i, 15, 2.2)}${lab}</small><b>${esc(t)}</b><span class="dt-s">${esc(sub)}</span>${past ? '' : `<span class="dt-chg">${ic('pencil', 13, 2.2)}${mod ? 'Cambiato' : 'Cambia'}</span>`}</button>`;
  return `<h3 class="cal-dn">${dayName(k)}</h3>
    <div class="dtiles">${tile('cdTr', sk ? '--c-train' : '--c-sleep', sk ? (sk.ic || SPORT_IC[sk.sport] || 'pulse') : 'sun', 'Allenamento', sk ? sk.name : 'Riposo', sk ? (p.at ? `Alle ${p.at}` : 'Quando vuoi') : 'Recupero', p.modTr)}
      ${tile('cdFo', dm.c, dm.i, 'Alimentazione', p.dm === 'normale' ? (p.fo === 'lib' ? 'Giorno libero' : 'Piano normale') : dm.l, foSub, p.dm !== 'normale')}</div>
    ${(dayO(k).wx || []).length ? `<section class="pp-sec"><h3 class="title">Anche</h3>${dayO(k).wx.map((w) => { const x = calSchede().find((o) => o.id === w.id); return x ? `<div class="prow"><span class="pico cal-meal" style="background:var(--c-train)">${ic(x.ic || SPORT_IC[x.sport] || 'pulse', 19, 2)}</span><span class="grow"><b>${esc(x.name)}</b><small>Alle ${w.at} · aggiunto dalla Home</small></span></div>` : ''; }).join('')}</section>` : ''}
    <section class="pp-sec"><h3 class="title">Impegni e visite</h3>
      ${ev.map((e) => `<button type="button" class="prow tap tap-soft ${e.hide ? 'hid' : ''}" data-act="calEv" data-id="${e.id}"><span class="pico cal-meal" style="background:var(${e.k === 'visita' ? '--sc-6' : '--sc-3'})">${ic(e.k === 'visita' ? 'pill' : 'pin', 19, 2)}</span><span class="grow"><b>${esc(e.title)}</b><small>Alle ${e.t} · ${e.k === 'visita' ? 'Visita' : 'Impegno'}${e.hide ? ' · nascosto' : ''}</small></span>${ic('pencil', 16, 2)}</button>`).join('')}
      <button type="button" class="btn tonal block tap" data-r="16" data-act="calAdd">${ic('plus', 18, 2.4)}Aggiungi un impegno</button></section>`;
}
const dShort = (k) => { const d = dOf(k); return `${WD_L[wdOf(d)]} ${d.getDate()}`.toLowerCase(); };
const optRow = (act, v, on, ico, t, sub) => `<button type="button" class="opt tap tap-soft ${on ? 'on' : ''}" data-r="20" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}"><span class="ico">${ic(ico, 20, 2)}</span><span class="grow"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="opt-ck">${ic('check', 16, 3)}</span></button>`;
let CDD = null;
// l'allenamento di un giorno: le schede (con la loro nota), riposo, e l'ora
function sheetDayTr() {
  const k = CAL.sel; const p = planDay(k); const base = planOf(dOf(k)); const sch = calSchede(); CDD = { tr: p.tr || '' };
  const bsk = base.tr && sch.find((x) => x.id === base.tr);
  openSheet({ title: 'Allenamento', sub: `${dShort(k).replace(/^./, (c) => c.toUpperCase())} · solo questo giorno · di solito: ${bsk ? `${bsk.name}${base.at ? ` alle ${base.at}` : ''}` : 'riposo'}`,
    body: `<div class="opts" id="cd-opts">${optRow('cdTrPick', '', !CDD.tr, 'sun', 'Riposo', 'Nessun allenamento')}${sch.map((x) => optRow('cdTrPick', x.id, CDD.tr === x.id, x.ic || SPORT_IC[x.sport] || 'pulse', x.name, x.note)).join('')}</div>
      <div class="cd-at" ${CDD.tr ? '' : 'hidden'}>${pbox('A che ora', `<div class="fields one"><label class="fld" data-r="18"><span>Ora</span><input type="time" id="cd-at" value="${p.at || base.at || '18:30'}"></label></div>`)}</div>
      <button type="button" class="btn green block tap" data-r="20" data-act="cdTrSave">${ic('check', 18, 2.4)}Conferma</button>
      <a class="btn ghost block tap" data-r="20" href="allenamento.html${location.search}#settimana">${ic('calendar', 18, 2)}Cambia la tua settimana</a>` });
}
// l'alimentazione di un giorno: il modo, su quali pasti, per quanti giorni
function sheetDayFo() {
  const k = CAL.sel; const p = planDay(k); CDD = { dm: p.dm, meals: [...p.dmeals], range: 'oggi', from: k, to: k };
  openSheet({ title: 'Alimentazione', sub: dShort(k).replace(/^./, (c) => c.toUpperCase()), body: `<div id="cd-fo" class="cd-fo">${foBody()}</div>` });
}
function foBody() {
  const k = CAL.sel; const needs = Boolean(DMODE[CDD.dm].meals); const all = MEAL_N.every(([m]) => CDD.meals.includes(m));
  const sun = ymd(addD(dOf(k), 6 - wdOf(dOf(k)))); const ranges = [['oggi', 'Solo questo giorno'], ['2', '2 giorni'], ['3', '3 giorni']];
  if (sun > ymd(addD(dOf(k), 2))) ranges.push(['dom', 'Fino a domenica']); ranges.push(['date', 'Scegli le date']);
  const chip = (act, v, l, on) => `<button type="button" class="chip tap ${on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
  return `<div class="opts">${DIET_MODES.map((m) => optRow('cdDm', m.k, CDD.dm === m.k, m.i, m.l, m.s)).join('')}</div>
    ${needs ? pbox('Su quali pasti?', `<div class="chips">${MEAL_N.map(([m, l]) => chip('cdMeal', m, l, CDD.meals.includes(m))).join('')}${chip('cdMealAll', '', 'Tutta la giornata', all)}</div>`) : ''}
    ${pbox('Per quanti giorni?', `<div class="chips">${ranges.map(([v, l]) => chip('cdRange', v, l, CDD.range === v)).join('')}</div>
      ${CDD.range === 'date' ? `<div class="fields"><label class="fld" data-r="18"><span>Dal</span><input type="date" id="cd-from" value="${CDD.from}" min="${k}"></label><label class="fld" data-r="18"><span>Al</span><input type="date" id="cd-to" value="${CDD.to}" min="${CDD.from}"></label></div>` : ''}`)}
    <button type="button" class="btn green block tap" data-r="20" data-act="cdFoSave" ${needs && !CDD.meals.length ? 'disabled' : ''}>${ic('check', 18, 2.4)}Conferma</button>`;
}
// ridisegna il foglio dell'alimentazione tenendo il punto in cui eri
function foRedraw() { const b = $('.sheet .sheet-b') || $('.sheet [data-sheet-body]') || $('#cd-fo'); const box = $('#cd-fo'); if (!box) return; const y = box.closest('.sheet')?.scrollTop || 0; box.innerHTML = foBody(); sqScan(box); if (box.closest('.sheet')) box.closest('.sheet').scrollTop = y; }
function rangeDays() {
  const k = CAL.sel; const r = CDD.range; const out = [];
  if (r === 'oggi') return [k];
  if (r === '2' || r === '3') { for (let i = 0; i < +r; i += 1) out.push(ymd(addD(dOf(k), i))); return out; }
  const end = r === 'dom' ? ymd(addD(dOf(k), 6 - wdOf(dOf(k)))) : ($('#cd-to')?.value || CDD.to); const start = r === 'dom' ? k : ($('#cd-from')?.value || CDD.from);
  for (let x = start; x <= (end < start ? start : end) && out.length < 62; x = ymd(addD(dOf(x), 1))) out.push(x);
  return out;
}
function calAfter(msg) { closeSheet(); const y = $('#calv').scrollTop; keepSegs($('#calv'), () => renderCal()); $('#calv').scrollTop = y; const ag = $('#calv .cal-ag'); if (ag && !reduce) ag.animate([{ opacity: 0.4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING_SOFT }); toast(msg); }
function renderCal(first = false) {
  const v = $('#calv'); if (!v) return; const y = v.scrollTop;
  const body = `<section class="pp-sec cal-top">${CAL.view === 'mese' ? monthHTML() : weekHTML()}</section><div class="cal-ag">${agendaHTML()}</div>`;
  v.innerHTML = `<div class="pp-in">
    <div class="cal-bar"><button type="button" class="back on glassbox tap" data-r="17" data-act="calClose" aria-label="Chiudi">${ic('back', 22, 2)}</button>
      <div class="acts glassbox" data-r="17"><button type="button" class="tap" data-act="calNtf" aria-label="Avvisi">${ic('bell', 22, 1.75)}</button><button type="button" class="tap" data-act="calAdd" aria-label="Aggiungi un impegno">${ic('plus', 22, 1.75)}</button><button type="button" class="tap" data-act="calToday" aria-label="Torna a oggi">${ic('today', 22, 1.75)}</button></div></div>
    <h2 class="display cal-h">Calendario</h2>
    <div class="seg-w full">${calSegHTML('calv', [['giorni', 'Giorni'], ['mese', 'Mese']], CAL.view)}</div>
    ${body}</div>`;
  sqScan(v); segsIn(v); v.scrollTop = y;
  if (first && !reduce) [...$('.pp-in', v).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 60, easing: SPRING_SOFT, fill: 'backwards' }));
}
// solo la parte dei giorni (la selezione del giorno non ridisegna tutto)
function calSelect(k) {
  CAL.sel = k; CAL.month = k.slice(0, 7);
  $$('#calv [data-act="calDay"]').forEach((b) => { const on = b.dataset.k === k; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); });
  const ag = $('#calv .cal-ag'); ag.innerHTML = agendaHTML(); sqScan(ag);
  if (!reduce) ag.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING_SOFT });
}
// il foglio di un impegno: nuovo o da modificare
let CALD = null;
function sheetEv(id) {
  const e = id ? CALE.find((x) => x.id === id) : null;
  CALD = e ? { ...e } : { id: null, d: CAL.sel, t: '10:00', title: '', k: 'impegno' };
  const chips = [['impegno', 'Impegno', 'pin'], ['visita', 'Visita', 'pill']];
  openSheet({ title: e ? 'Modifica l\'impegno' : 'Un impegno nuovo',
    body: `${pbox('Che cosa', `<input class="input" id="ce-t" placeholder="Es. visita dal medico" value="${esc(CALD.title)}" autocomplete="off" aria-label="Che cosa">`)}
      ${pbox('Tipo', `<div class="chips">${chips.map(([v, l, i]) => `<button type="button" class="chip tap ${CALD.k === v ? 'on' : ''}" data-act="ceK" data-v="${v}" aria-pressed="${CALD.k === v}">${ic(i, 16, 2)} ${l}</button>`).join('')}</div>`)}
      ${pbox('Quando', `<div class="fields"><label class="fld" data-r="18"><span>Giorno</span><input type="date" id="ce-d" value="${CALD.d}"></label><label class="fld" data-r="18"><span>Ora</span><input type="time" id="ce-h" value="${CALD.t}"></label></div>`)}
      <button type="button" class="btn green block tap" data-r="20" data-act="ceSave">${ic('check', 18, 2.4)}Salva</button>
      ${e ? `<div class="cal-2"><button type="button" class="btn tonal tap" data-r="20" data-act="ceHide">${ic('eye', 18, 2)}${e.hide ? 'Mostra' : 'Nascondi'}</button><button type="button" class="btn danger tap" data-r="20" data-act="ceDel">${ic('trash', 18, 2)}Elimina</button></div>` : ''}`,
    onOpen: () => { if (!e) setTimeout(() => $('#ce-t')?.focus(), 360); } });
}
const chipPick = (el) => $$('.chip', el.parentElement).forEach((c) => { const on = c === el; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
document.addEventListener('click', (e) => {
  // appena aperto, un secondo tocco «fantasma» (lo stesso dito) non deve premere nulla nel calendario
  if (performance.now() - CAL_T0 < 500 && e.target.closest('#calv')) { e.stopPropagation(); e.preventDefault(); return; }
  const el = e.target.closest('[data-act^="cal"], [data-act^="ce"], [data-act^="ct"], [data-act^="cd"]'); if (!el || !el.closest('#calv, .sheet')) return;
  const a = el.dataset.act; if (!/^(cal(Close|Ntf|Seg|Step|Month|Day|Ev|Add|Today)|cd(Tr|Fo|TrPick|TrSave|Dm|Meal|MealAll|Range|FoSave)|ce(K|Save|Hide|Del))$/.test(a)) return;
  e.stopPropagation();
  switch (a) {
    case 'calClose': navBack(() => { navDrop((f) => f === closeCalV); closeCalV(); }); break;
    case 'calSeg': {
      const seg = el.closest('.seg'); if (segBusy(seg)) return; $$('button', seg).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); liquid($('.seg-ind', seg), el);
      if (el.dataset.name === 'calv') { CAL.view = el.dataset.v; setTimeout(() => keepSegs($('#calv'), () => renderCal()), 180); }
      else { CAL.wk = +el.dataset.v; setTimeout(() => keepSegs($('#calv'), () => renderCal()), 180); }
      break; }
    case 'calStep': CAL.sel = ymd(addD(dOf(CAL.sel), +el.dataset.n)); CAL.month = CAL.sel.slice(0, 7); keepSegs($('#calv'), () => renderCal()); break;
    case 'calMonth': { const [y, m] = CAL.month.split('-').map(Number); const d = new Date(y, m - 1 + +el.dataset.n, 1, 12); CAL.month = ymd(d).slice(0, 7); const t = calToday(); CAL.sel = CAL.month === t.slice(0, 7) ? t : ymd(d); keepSegs($('#calv'), () => renderCal()); break; }
    case 'calDay': calSelect(el.dataset.k); break;
    case 'calEv': sheetEv(el.dataset.id); break;
    case 'calNtf': sheetNotifiche(); break;
    case 'calAdd': sheetEv(null); break;
    case 'calToday': { const t = calToday(); if (CAL.sel === t && CAL.month === t.slice(0, 7)) { toast('Sei già su oggi'); break; } CAL.sel = t; CAL.month = t.slice(0, 7); keepSegs($('#calv'), () => renderCal()); toast('Oggi'); break; }
    case 'cdTr': if (!el.disabled) sheetDayTr(); break;
    case 'cdFo': if (!el.disabled) sheetDayFo(); break;
    case 'cdTrPick': CDD.tr = el.dataset.v; $$('#cd-opts .opt').forEach((o) => { const on = o === el; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); }); { const a = $('.sheet .cd-at'); if (a) a.hidden = !CDD.tr; } break;
    case 'cdTrSave': { const k = CAL.sel; const base = planOf(dOf(k)); const at = CDD.tr ? ($('#cd-at')?.value || '18:30') : undefined;
      if ((CDD.tr || null) === (base.tr || null) && (!CDD.tr || at === base.at)) { const o = { ...dayO(k) }; delete o.tr; delete o.at; DAYO[k] = o; setDayO(k, {}); } else setDayO(k, { tr: CDD.tr || null, at });
      calAfter('Allenamento aggiornato'); break; }
    case 'cdDm': CDD.dm = el.dataset.v; CDD.meals = [...(DMODE[CDD.dm].meals || [])]; foRedraw(); break;
    case 'cdMeal': CDD.meals = CDD.meals.includes(el.dataset.v) ? CDD.meals.filter((x) => x !== el.dataset.v) : [...CDD.meals, el.dataset.v]; foRedraw(); break;
    case 'cdMealAll': CDD.meals = MEAL_N.every(([m]) => CDD.meals.includes(m)) ? [] : MEAL_N.map(([m]) => m); foRedraw(); break;
    case 'cdRange': CDD.from = $('#cd-from')?.value || CDD.from; CDD.to = $('#cd-to')?.value || CDD.to; CDD.range = el.dataset.v; foRedraw(); break;
    case 'cdFoSave': { const days = rangeDays(); const needs = Boolean(DMODE[CDD.dm].meals);
      days.forEach((d) => { if (CDD.dm === 'normale') { const o = { ...dayO(d) }; delete o.dm; delete o.dmeals; DAYO[d] = o; setDayO(d, {}); } else setDayO(d, { dm: CDD.dm, dmeals: needs ? MEAL_N.map(([m]) => m).filter((m) => CDD.meals.includes(m)) : undefined }); });
      calAfter(days.length === 1 ? 'Giornata aggiornata' : `Aggiornati ${days.length} giorni`); break; }
    case 'ceK': CALD.k = el.dataset.v; chipPick(el); break;
    case 'ceSave': {
      const t = $('#ce-t').value.trim(); if (!t) { $('#ce-t').focus(); toast('Scrivi che cosa'); return; }
      Object.assign(CALD, { title: t, d: $('#ce-d').value || CALD.d, t: $('#ce-h').value || CALD.t });
      if (CALD.id) Object.assign(CALE.find((x) => x.id === CALD.id), CALD); else CALE.push({ ...CALD, id: `e${Date.now()}` });
      saveCalE(); closeSheet(); CAL.sel = CALD.d; CAL.month = CALD.d.slice(0, 7); keepSegs($('#calv'), () => renderCal()); toast(CALD.id ? 'Impegno aggiornato' : 'Impegno aggiunto'); break; }
    case 'ceHide': { const x = CALE.find((y) => y.id === CALD.id); x.hide = !x.hide; saveCalE(); closeSheet(); calSelect(CAL.sel); toast(x.hide ? 'Nascosto: resta qui, ma non in Home' : 'Di nuovo visibile'); break; }
    case 'ceDel': CALE = CALE.filter((x) => x.id !== CALD.id); saveCalE(); closeSheet(); keepSegs($('#calv'), () => renderCal()); toast('Impegno eliminato'); break;
    default: break;
  }
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#calv')?.classList.contains('on') && !document.querySelector('.sheet.on')) navBack(closeCalV); });


// =============================================================================
// BARRE A CAPSULA — un grafico a barre morbido: ogni barra è una capsula che si riempie
// dal basso (il binario pieno = l'obiettivo). Toccandola esce il valore in una nuvoletta;
// oggi (se c'è) è a righe, perché la giornata non è finita. Il colore lo dà --c.
// =============================================================================
function pillBars(vals, { goal = null, labels = [], fmt = (v) => v, today = -1, color = 'var(--g)', unit = '', every = 1, skip = [] } = {}) {
  const max = goal || Math.max(...vals) * 1.08 || 1;
  return `<div class="tpills" style="--c:${color}">${vals.map((v, i) => { const ok = goal && v >= goal * 0.95 && i !== today;
    return `<button type="button" class="tp tap ${i === today ? 'today' : ''} ${ok ? 'ok' : ''} ${skip.includes(i) ? 'skp' : ''}" data-act="tpill" style="--i:${i}" aria-label="${esc(labels[i] || '')}: ${fmt(v)} ${unit}"><span class="tp-bub num">${fmt(v)}</span><span class="tp-tr">${skip.includes(i) ? `<span class="tp-sk" title="Saltato">${ic('x', 11, 2.8)}</span>` : ''}<i style="height:${v ? Math.max(8, Math.min(1, v / max) * 100) : 0}%"></i>${ok ? `<span class="tp-ok">${ic('check', 11, 3.2)}</span>` : ''}</span><span class="tp-d">${i % every === 0 || i === vals.length - 1 ? esc(labels[i] || '') : ''}</span></button>`; }).join('')}</div>`;
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act="tpill"]'); if (!el) return; e.stopPropagation();
  const on = !el.classList.contains('sel'); $$('.tp', el.parentElement).forEach((b) => b.classList.toggle('sel', on && b === el));
}, true);


// LA MASCOTTE delle pagine vuote: Livvy, un germoglio tondo che si guarda intorno con la lente.
// emptyHTML({ t: 'titolo', p: 'frase', btn: '<button…>' }) — fluttua, sbatte le palpebre, la foglia ondeggia
function emptyHTML({ t = '', p = '', btn = '' } = {}) {
  return `<div class="mempty" data-r="30"><svg class="mascot" viewBox="0 0 140 120" aria-hidden="true">
    <ellipse class="m-sh" cx="68" cy="110" rx="30" ry="5"/>
    <g class="m-b">
      <path class="m-stem" d="M66 34c0-8 2-13 7-18"/><g class="m-leaf"><path d="M73 16C77 5 91 0 104 3 100 15 87 21 73 16Z"/><path class="m-rib" d="M74 15Q88 10 101 4.5"/></g>
      <path class="m-body" d="M68 32c23 0 38 17 38 38s-15 34-38 34-38-13-38-34 15-38 38-38z"/>
      <ellipse class="m-shine" cx="53" cy="49" rx="7" ry="3.5" transform="rotate(-30 53 49)"/>
      <g class="m-eyes"><ellipse cx="57" cy="66" rx="4.6" ry="6.4"/><ellipse cx="80" cy="66" rx="4.6" ry="6.4"/></g>
      <circle class="m-ck" cx="48" cy="79" r="5"/><circle class="m-ck" cx="89" cy="79" r="5"/>
      <path class="m-mouth" d="M64 82q4.5 4 9 0"/>
      <g class="m-lens"><path class="m-arm" d="M100 80c6-2 10-7 12-13"/><circle class="m-glass" cx="117" cy="56" r="11"/><path class="m-handle" d="M110 64l-6 7"/></g>
    </g></svg>${t ? `<b>${t}</b>` : ''}${p ? `<p>${p}</p>` : ''}${btn}</div>`;
}
