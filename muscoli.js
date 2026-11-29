'use strict';
// Mappa dei muscoli (dal prototipo): corpo di fronte e di schiena; ogni esercizio dice i muscoli
// principali (verde pieno) e secondari (verde tenue). Script normale: va caricato dopo ds.js.
// Mappa muscolare: corpo umano visto di fronte e di schiena, muscolo per muscolo.
// Le forme del lato sinistro sono scritte una volta e specchiate per il destro (asse x = 100).
// Ogni esercizio dice quali muscoli lavora: principali (rosso pieno) e secondari (rosso chiaro).

const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${Math.round((200 - Number(x)) * 10) / 10},${y}`);
const both = (d) => [d, mirror(d)];

// Parti che non sono muscoli (testa, mani, ginocchia, piedi): fanno da base
const BASE_FRONT = [
  '<ellipse cx="100" cy="30" rx="16" ry="20"/>',
  '<path d="M90,46 C92,52 92,56 90,60 L110,60 C108,56 108,52 110,46 Z"/>',
  ...both('M44,190 C41,198 41,208 45,214 C49,216 53,210 55,200 L56,191 Z').map((d) => `<path d="${d}"/>`),
  ...both('M69,278 C70,290 76,294 82,294 C88,293 92,288 92,278 C86,282 76,282 69,278 Z').map((d) => `<path d="${d}"/>`),
  ...both('M73,372 C69,380 68,388 73,392 L92,392 C93,384 90,377 86,371 Z').map((d) => `<path d="${d}"/>`),
  '<path d="M80,170 C88,180 95,188 100,190 C105,188 112,180 120,170 C114,176 106,180 100,180 C94,180 86,176 80,170 Z"/>',
];
const BASE_BACK = [
  '<ellipse cx="100" cy="30" rx="16" ry="20"/>',
  '<path d="M90,46 C92,52 92,56 90,60 L110,60 C108,56 108,52 110,46 Z"/>',
  ...both('M44,190 C41,198 41,208 45,214 C49,216 53,210 55,200 L56,191 Z').map((d) => `<path d="${d}"/>`),
  ...both('M70,276 C70,286 76,292 82,292 C88,292 92,286 92,276 C86,280 76,280 70,276 Z').map((d) => `<path d="${d}"/>`),
  ...both('M73,372 C69,380 68,388 73,392 L92,392 C93,384 90,377 86,371 Z').map((d) => `<path d="${d}"/>`),
];

const FRONT = {
  trapezio: both('M91,58 C84,62 76,64 67,66 C72,70 80,70 88,68 C91,66 92,62 91,58 Z'),
  deltoidi: both('M66,66 C56,66 48,74 47,88 C47,96 50,103 53,107 C56,97 62,88 70,82 C74,76 75,70 73,67 Z'),
  petto: both('M75,68 C84,66 93,68 98.5,71 L98.5,99 C90,104 78,104 70,98 C64,93 63,87 66,81 C68,75 71,71 75,68 Z'),
  bicipiti: both('M51,108 C48,120 48,132 52,143 C56,146 60,144 62,139 C64,126 64,114 62,102 C58,100 54,103 51,108 Z'),
  avambracci: both('M51,147 C48,162 46,176 46,189 C50,191 54,191 56,189 C60,175 62,160 62,143 C58,147 54,148 51,147 Z'),
  addome: [
    ...both('M88,103 C92,102 96,102 98.5,103 L98.5,119 L88,119 C87,113 87,108 88,103 Z'),
    ...both('M88,122 L98.5,122 L98.5,138 L88,138 Z'),
    ...both('M88,141 L98.5,141 L98.5,157 L88,157 Z'),
    ...both('M88,160 L98.5,160 L98.5,182 C94,180 90,176 88,170 Z'),
  ],
  obliqui: both('M70,101 C76,106 82,107 85.5,106 L85.5,166 C81,172 76,172 73,167 C71,150 71,130 68,112 Z'),
  quadricipiti: both('M71,174 C66,196 64,222 66,248 C68,262 73,271 81,276 C88,270 92,259 94,245 C96,226 96,208 94,193 C86,188 78,182 71,174 Z'),
  adduttori: both('M95,194 C98,206 99,222 97,240 C95,232 93,215 90,199 Z'),
  polpacci: both('M70,296 C65,318 67,344 73,366 C77,370 82,370 85,366 C89,344 91,318 89,296 C83,299 76,299 70,296 Z'),
};

const BACK = {
  trapezio: both('M100,50 C93,54 81,61 67,66 C76,72 87,86 99.5,108 L99.5,50 Z'),
  deltoidi: both('M66,66 C56,66 48,74 47,88 C47,96 50,103 53,107 C56,97 62,88 70,82 C74,76 75,70 73,67 Z'),
  dorsali: both('M70,86 C67,102 69,122 75,140 C83,147 92,150 98.5,152 L98.5,112 C90,99 80,90 70,86 Z'),
  tricipiti: both('M51,108 C48,120 48,132 52,143 C56,146 60,144 62,139 C64,126 64,114 62,102 C58,100 54,103 51,108 Z'),
  avambracci: both('M51,147 C48,162 46,176 46,189 C50,191 54,191 56,189 C60,175 62,160 62,143 C58,147 54,148 51,147 Z'),
  lombari: both('M84,152 C89,158 95,162 98.5,164 L98.5,178 C92,176 86,172 82,165 Z'),
  glutei: both('M74,172 C67,182 67,198 74,208 C84,214 94,212 99,206 L99,180 C92,176 82,172 74,172 Z'),
  femorali: both('M70,212 C66,232 67,254 73,272 C80,278 88,276 92,270 C96,250 96,231 96,214 C88,216 78,216 70,212 Z'),
  polpacci: both('M70,294 C63,312 65,332 71,347 C77,353 84,351 88,342 C91,324 91,308 89,295 C83,298 76,298 70,294 Z'),
  adduttori: both('M96,216 C98,226 98,240 96,252 C94,244 93,230 92,218 Z'),
};

const MUSCOLI = {
  petto: 'Pettorali', deltoidi: 'Spalle', bicipiti: 'Bicipiti', tricipiti: 'Tricipiti', avambracci: 'Avambracci',
  addome: 'Addominali', obliqui: 'Obliqui', quadricipiti: 'Quadricipiti', adduttori: 'Adduttori', polpacci: 'Polpacci',
  trapezio: 'Trapezio', dorsali: 'Dorsali', lombari: 'Lombari', glutei: 'Glutei', femorali: 'Femorali',
};

// Esercizio → muscoli principali (p) e secondari (s)
const MAP = [
  [/leg press|squat|affondi/i, { p: ['quadricipiti', 'glutei'], s: ['femorali', 'adduttori', 'polpacci'] }],
  [/stacco/i, { p: ['femorali', 'glutei', 'lombari'], s: ['dorsali', 'trapezio', 'avambracci'] }],
  [/hip thrust|ponte/i, { p: ['glutei'], s: ['femorali', 'lombari'] }],
  [/leg curl/i, { p: ['femorali'], s: ['polpacci'] }],
  [/leg extension/i, { p: ['quadricipiti'], s: [] }],
  [/calf/i, { p: ['polpacci'], s: [] }],
  [/panca inclinata/i, { p: ['petto', 'deltoidi'], s: ['tricipiti'] }],
  [/panca|chest press|croci|flessioni|dip/i, { p: ['petto'], s: ['deltoidi', 'tricipiti'] }],
  [/trazioni|lat machine/i, { p: ['dorsali'], s: ['bicipiti', 'trapezio', 'avambracci'] }],
  [/rematore|pulley/i, { p: ['dorsali', 'trapezio'], s: ['bicipiti', 'deltoidi', 'lombari'] }],
  [/face pull|alzate posteriori/i, { p: ['deltoidi', 'trapezio'], s: [] }],
  [/alzate laterali|lento avanti/i, { p: ['deltoidi'], s: ['trapezio', 'tricipiti'] }],
  [/curl/i, { p: ['bicipiti'], s: ['avambracci'] }],
  [/french press|push down|tricipiti/i, { p: ['tricipiti'], s: [] }],
  [/plank|crunch|dead bug|sollevamento gambe|addominali/i, { p: ['addome'], s: ['obliqui'] }],
  [/cyclette|bici/i, { p: ['quadricipiti'], s: ['glutei', 'polpacci', 'femorali'] }],
  [/tapis|corsa|camminata/i, { p: ['quadricipiti', 'polpacci'], s: ['glutei', 'femorali'] }],
  [/vogatore|nuoto/i, { p: ['dorsali', 'quadricipiti'], s: ['deltoidi', 'bicipiti', 'glutei'] }],
  [/riscaldamento|mobilità/i, { p: ['trapezio'], s: ['deltoidi'] }],
];
function muscleOf(name) {
  if (typeof MUSC_X !== 'undefined' && MUSC_X[name]) return MUSC_X[name];
  for (const [re, m] of MAP) if (re.test(name)) return m;
  return { p: [], s: [] };
}

function figure(shapes, base, m, label) {
  const cls = (k) => (m.p.includes(k) ? 'mu p' : m.s.includes(k) ? 'mu s' : 'mu');
  const parts = Object.entries(shapes).map(([k, ds]) => ds.map((d) => `<path d="${d}" class="${cls(k)}"><title>${MUSCOLI[k]}</title></path>`).join('')).join('');
  return `<svg class="body" viewBox="36 2 128 396" role="img" aria-label="${label}"><g class="skin">${base.join('')}</g>${parts}</svg>`;
}

/** Corpo fronte e retro con le aree allenate in rosso; sotto, la legenda dei muscoli. */
function muscleMap(name, { legend = true } = {}) {
  const m = muscleOf(name);
  return `<div class="muscle-map">
    <div class="mm-figs">${figure(FRONT, BASE_FRONT, m, 'Corpo di fronte')}${figure(BACK, BASE_BACK, m, 'Corpo di schiena')}</div>
    ${legend && (m.p.length || m.s.length) ? `<div class="mm-legend">
      ${m.p.length ? `<span><i class="p"></i>${m.p.map((k) => MUSCOLI[k]).join(', ')}</span>` : ''}
      ${m.s.length ? `<span><i class="s"></i>${m.s.map((k) => MUSCOLI[k]).join(', ')}</span>` : ''}
    </div>` : ''}
  </div>`;
}

