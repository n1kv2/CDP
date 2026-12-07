'use strict';
// =============================================================================
// ALLENAMENTO · la stessa giornata della Home e della Dieta: giovedì 10 dicembre,
// giorno di riposo; domani (venerdì, 6:35) la Scheda B.
// Le schede sono la base: palestra (si procede serie per serie, col peso) oppure
// un altro sport (la scheda è una sequenza di blocchi: vasche, giri, km, slalom…).
// Prima di iniziare uno sport l'app chiede se l'hai già fatto: se sì scrivi i numeri,
// se no si procede blocco per blocco e l'app tiene i tempi.
// =============================================================================
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? f; } catch { return f; } };
const save = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const checkSvg = (s = 16) => ic('check', s, 2.6);
const fmtK = (n) => String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtN = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
let UID = Date.now() % 100000;
const nid = (p = 'x') => `${p}${(++UID).toString(36)}`;

// ---- gli sport: ognuno dice che numeri contano quando l'hai già fatto -------------------
const SPORTS = {
  palestra: { l: 'Palestra', ic: 'dumbbell', gym: true },
  casa: { l: 'A casa', ic: 'home', gym: true },
  corsa: { l: 'Corsa', ic: 'run', fields: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']] },
  nuoto: { l: 'Nuoto', ic: 'swim', fields: [['vasche', 'Vasche', ''], ['metri', 'Metri', 'm']] },
  bici: { l: 'Bici', ic: 'bike', fields: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']] },
  calcio: { l: 'Calcio', ic: 'ball', fields: [['gol', 'Gol', '']] },
  escursione: { l: 'Escursione', ic: 'mountain', fields: [['dist', 'Distanza', 'km'], ['dplus', 'Dislivello', 'm']] },
  altro: { l: 'Altro sport', ic: 'pulse', fields: [['dist', 'Distanza', 'km']] },
};
const isGym = (sk) => Boolean(SPORTS[sk.sport]?.gym);
const skIc = (s) => s.ic || (SPORTS[s.sport] || SPORTS.altro).ic;
// il pacchetto di icone tra cui scegliere
const SK_ICS = ['dumbbell', 'run', 'swim', 'bike', 'ball', 'mountain', 'route', 'home', 'pulse', 'flame', 'timer', 'target', 'trophy', 'star', 'sun', 'leaf', 'drop', 'users', 'flag'];
const iconsHTML = (cur, act) => `<div class="ic-pick">${SK_ICS.map((k) => `<button type="button" class="icp tap ${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}" aria-label="Icona ${k}">${ic(k, 20, 2)}</button>`).join('')}</div>`;
const SC_N = 12; // i colori delle schede
const scol = (c) => `var(--sc-${((c || 1) - 1) % SC_N + 1})`;
// «2'» → 120, «90"» → 90, «30–45"» → 40
const restSec = (t) => { if (typeof t === 'number') return t; const s = String(t || ''); const m = /(\d+)(?:[–-](\d+))?\s*(['"″′])/.exec(s); if (!m) return 0; const v = m[2] ? Math.round((+m[1] + +m[2]) / 2) : +m[1]; return /['′]/.test(m[3]) ? v * 60 : v; };
const fmtRest = (s) => (!s ? 'senza pausa' : s % 60 === 0 ? `${s / 60}'` : s > 60 ? `${Math.floor(s / 60)}'${String(s % 60).padStart(2, '0')}"` : `${s}"`);
const mmss = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const s = t % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };

// ---- l'archivio degli esercizi (per aggiungerli a una scheda) e come si eseguono ---------
const ESERCIZI = [
  ['Leg press', 'Gambe'], ['Squat con bilanciere', 'Gambe'], ['Squat goblet con manubrio', 'Gambe'], ['Squat bulgaro con manubri', 'Gambe'],
  ['Squat al multipower', 'Gambe'], ['Adduttori alla macchina', 'Gambe'], ['Abduttori alla macchina', 'Gambe'], ['Squat isometrico alla parete', 'Gambe'], ['Affondi con manubri', 'Gambe'], ['Leg curl', 'Gambe'], ['Leg extension', 'Gambe'], ['Stacco rumeno con manubri', 'Gambe'],
  ['Stacco da terra', 'Gambe'], ['Hip thrust', 'Glutei'], ['Ponte per i glutei', 'Glutei'], ['Calf raise in piedi', 'Polpacci'],
  ['Panca piana con manubri', 'Petto'], ['Panca piana con bilanciere', 'Petto'], ['Panca inclinata con manubri', 'Petto'], ['Croci ai cavi', 'Petto'],
  ['Chest press', 'Petto'], ['Flessioni', 'Petto'], ['Dip alle parallele', 'Petto'],
  ['Trazioni presa prona (assistite se serve)', 'Schiena'], ['Lat machine', 'Schiena'], ['Rematore con petto in appoggio', 'Schiena'],
  ['Rematore con manubrio', 'Schiena'], ['Pulley basso', 'Schiena'], ['Face pull (leggero)', 'Spalle'],
  ['Alzate laterali', 'Spalle'], ['Lento avanti con manubri', 'Spalle'], ['Alzate posteriori', 'Spalle'],
  ['Curl con manubri', 'Braccia'], ['Curl a martello', 'Braccia'], ['Curl al cavo', 'Braccia'], ['French press', 'Braccia'], ['Push down ai cavi', 'Braccia'],
  ['Plank', 'Addome'], ['Crunch', 'Addome'], ['Crunch ai cavi', 'Addome'], ['Dead bug', 'Addome'], ['Sollevamento gambe', 'Addome'],
  ['Cyclette', 'Cardio'], ['Tapis roulant in salita', 'Cardio'], ['Vogatore', 'Cardio'],
  ...[["Squat frontale con bilanciere", "Gambe"], ["Hack squat", "Gambe"], ["Stacco sumo", "Gambe"], ["Good morning", "Gambe"], ["Step-up sulla panca", "Gambe"], ["Affondi indietro", "Gambe"], ["Calf raise seduto", "Polpacci"], ["Slanci ai cavi per i glutei", "Glutei"], ["Glute bridge a una gamba", "Glutei"], ["Panca declinata", "Petto"], ["Pectoral machine", "Petto"], ["Croci con manubri", "Petto"], ["Pullover con manubrio", "Petto"], ["Lat machine presa stretta", "Schiena"], ["Rematore con bilanciere", "Schiena"], ["Pulldown a braccia tese", "Schiena"], ["Hyperextension", "Schiena"], ["Scrollate con manubri", "Schiena"], ["Military press", "Spalle"], ["Arnold press", "Spalle"], ["Alzate frontali", "Spalle"], ["Shoulder press alla macchina", "Spalle"], ["Curl con bilanciere", "Braccia"], ["Curl concentrato", "Braccia"], ["Curl alla panca Scott", "Braccia"], ["Dip alla panca", "Braccia"], ["Estensioni sopra la testa", "Braccia"], ["Kickback con manubrio", "Braccia"], ["Russian twist", "Addome"], ["Mountain climber", "Addome"], ["Ruota per addominali", "Addome"], ["Hollow hold", "Addome"], ["Plank laterale", "Addome"], ["Kettlebell swing", "Tutto il corpo"], ["Burpees", "Tutto il corpo"], ["Box jump", "Tutto il corpo"], ["Farmer walk", "Tutto il corpo"], ["Thruster con manubri", "Tutto il corpo"], ["Corda", "Cardio"], ["Ellittica", "Cardio"], ["Stepper", "Cardio"], ["Air bike", "Cardio"], ["Fartlek", "Corsa"], ["Corsa in salita", "Corsa"], ["Allunghi", "Corsa"], ["Skip alto", "Corsa"], ["Corsa lunga lenta", "Corsa"], ["Rana", "Nuoto"], ["Dorso", "Nuoto"], ["Delfino", "Nuoto"], ["Stile libero tecnica", "Nuoto"], ["Gambe a dorso con le braccia avanti", "Nuoto"], ["Uscita lunga in bici", "Bici"], ["Ripetute in salita in bici", "Bici"], ["Shadow boxing", "Boxe"], ["Sacco", "Boxe"], ["Saluto al sole", "Yoga e mobilità"], ["Cane a testa in giù", "Yoga e mobilità"], ["Posizione del piccione", "Yoga e mobilità"], ["Mobilità delle anche", "Yoga e mobilità"], ["Stretching dei femorali", "Yoga e mobilità"], ["Gatto e mucca", "Yoga e mobilità"]],
].map(([name, group]) => ({ name, group }));
// gli esercizi che hai creato tu (quando nell'archivio non c'è quello che cerchi)
load('livness-esercizi-miei', []).forEach((e) => { if (e?.name && !ESERCIZI.some((y) => y.name === e.name)) ESERCIZI.push({ name: e.name, group: e.group || 'Creati da te' }); });
const GROUP = Object.fromEntries(ESERCIZI.map((e) => [e.name, e.group]));
const KP = {
  'Leg press': ['Schiena e testa sempre appoggiate allo schienale', 'Piedi alla larghezza delle spalle, a metà pedana', 'Scendi fino a circa 90° senza staccare il bacino'],
  'Panca piana con manubri': ['Scapole strette e basse, piedi ben piantati a terra', 'Scendi lento finché i gomiti sono poco sotto il busto', 'Gomiti a circa 45° dal busto, non aperti a croce'],
  'Trazioni presa prona (assistite se serve)': ['Presa poco più larga delle spalle, palmi in avanti', 'Prima abbassa le scapole, poi tira i gomiti verso i fianchi', 'Mento sopra la sbarra, poi scendi controllato fino in fondo'],
  'Stacco rumeno con manubri': ['Ginocchia appena piegate, e restano così', 'Spingi il bacino indietro con la schiena dritta', 'Scendi finché senti tirare dietro le cosce, risali stringendo i glutei'],
  'Alzate laterali': ['Gomiti appena piegati', "Sali fino all'altezza delle spalle, non oltre", 'Scendi lento, senza slancio'],
  'Curl con manubri': ['Gomiti fermi accanto al busto', "Sali ruotando il palmo verso l'alto", 'Scendi fino in fondo, piano'],
  Plank: ['Gomiti sotto le spalle, corpo in linea come una tavola', 'Glutei e addome stretti, il bacino non scende', 'Respira piano, non trattenere il fiato'],
  Crunch: ['Piedi a terra, mani dietro la testa senza tirare il collo', 'Stacca solo le spalle, il mento lontano dal petto', 'Scendi lento'],
  'Squat goblet con manubrio': ['Manubrio stretto al petto, gomiti in basso', 'Piedi larghi come le spalle, punte leggermente aperte', 'Scendi con la schiena dritta, risali spingendo coi talloni'],
  'Squat al multipower': ['Piedi leggermente avanti rispetto alla barra', 'Scendi finché le cosce sono quasi parallele al pavimento', 'Ginocchia in linea con le punte dei piedi, risali senza bloccarle'],
  'Leg extension': ['Schienale regolato: il ginocchio è in linea col perno', 'Stendi le gambe senza scatto, un attimo di pausa in alto', 'Scendi lento, senza far cadere il peso'],
  'Adduttori alla macchina': ['Schiena appoggiata, peso leggero', 'Chiudi le gambe piano, senza strappi', 'Riapri lentamente, controllando'],
  'Abduttori alla macchina': ['Schiena appoggiata, peso leggero', 'Apri le gambe spingendo con le ginocchia', 'Torna lento, senza far battere i pesi'],
  'Calf raise in piedi': ['Appoggio sulle punte, talloni nel vuoto', 'Sali più in alto che puoi, pausa di un secondo', 'Scendi lento fino a sentire tirare il polpaccio'],
  'Squat isometrico alla parete': ['Schiena appoggiata al muro, cosce parallele al pavimento', 'Ginocchia sopra le caviglie, non oltre le punte', 'Respira piano: è la posizione dello sciatore, tienila'],
  'Squat bulgaro con manubri': ['Piede dietro su una panca, passo lungo', 'Scendi dritto: il ginocchio davanti resta sopra il piede', 'Risali spingendo col tallone della gamba davanti'],
  'Panca inclinata con manubri': ['Schienale a 30° circa, non di più', 'Scendi lento, gomiti più vicini al busto', 'Spingi in alto senza far battere i manubri'],
  'Rematore con petto in appoggio': ['Petto fermo sullo schienale', 'Tira i gomiti indietro, vicini ai fianchi', 'In alto stringi le scapole per un attimo'],
  'Leg curl': ['Ginocchia allineate al perno della macchina', 'Piega fino in fondo senza alzare il bacino', 'Torna lento, non lasciar cadere il peso'],
  Flessioni: ['Mani sotto le spalle, corpo dritto come una tavola', 'Scendi col petto quasi a terra', 'Se servono, mani su una panca o su una sedia'],
  'Face pull (leggero)': ["Corda all'altezza del viso", 'Tira verso la fronte aprendo i gomiti', 'Peso leggero, movimento pulito'],
  'Dead bug': ['La parte bassa della schiena resta attaccata a terra', 'Braccio e gamba opposti si allungano insieme, lenti', 'Torna al centro e cambia lato'],
  'Sollevamento gambe': ['Sdraiato, mani sotto il bacino', 'Gambe tese, scendi solo finché la schiena resta giù', 'Risali senza slancio'],
};
// i punti chiave degli esercizi dell'archivio grande
Object.assign(KP, {"Squat frontale con bilanciere": ["Bilanciere sulle spalle davanti, gomiti alti", "Busto dritto, scendi tra i talloni", "Risali spingendo con tutto il piede"], "Hack squat": ["Schiena tutta appoggiata allo schienale", "Piedi a metà pedana, larghezza spalle", "Scendi controllato, non bloccare le ginocchia in alto"], "Stacco sumo": ["Piedi larghi, punte aperte", "Bilanciere vicino alle gambe, schiena neutra", "Spingi il pavimento e porta avanti il bacino"], "Good morning": ["Bilanciere leggero dietro il collo", "Ginocchia appena piegate, bacino indietro", "Schiena dritta: scendi solo finché la tieni"], "Step-up sulla panca": ["Tutto il piede sulla panca", "Sali spingendo con la gamba davanti, non con quella dietro", "Scendi lento"], "Affondi indietro": ["Passo lungo all'indietro", "Il ginocchio dietro sfiora il pavimento", "Busto dritto, risali col tallone davanti"], "Calf raise seduto": ["Ginocchia sotto il cuscinetto", "Sali più in alto che puoi", "Scendi lento fino in fondo"], "Slanci ai cavi per i glutei": ["Cavigliera al cavo basso", "Spingi la gamba indietro senza inarcare la schiena", "Torna piano"], "Glute bridge a una gamba": ["Una gamba piegata, l'altra tesa", "Spingi col tallone e alza il bacino", "In alto stringi i glutei un secondo"], "Panca declinata": ["Piedi bloccati, scapole strette", "Scendi verso la parte bassa del petto", "Spingi senza staccare i glutei"], "Pectoral machine": ["Gomiti all'altezza delle spalle", "Chiudi le braccia come un abbraccio", "Torna lento, senza far battere i pesi"], "Croci con manubri": ["Gomiti appena piegati, sempre uguali", "Apri finché senti allungare il petto", "Chiudi sopra il petto senza far toccare i manubri"], "Pullover con manubrio": ["Sdraiato di traverso o lungo la panca", "Braccia quasi tese, scendi dietro la testa", "Risali fino sopra il petto"], "Lat machine presa stretta": ["Petto in fuori, busto appena indietro", "Tira la maniglia verso lo sterno", "Risali fino a braccia tese"], "Rematore con bilanciere": ["Busto inclinato a 45°, schiena dritta", "Tira il bilanciere verso l'ombelico", "Scendi controllato"], "Pulldown a braccia tese": ["Braccia quasi tese, busto un po' avanti", "Porta la barra fino alle cosce", "Senti lavorare i dorsali, non le braccia"], "Hyperextension": ["Bacino sul cuscino, piedi bloccati", "Scendi con la schiena dritta", "Risali fino al corpo in linea, non oltre"], "Scrollate con manubri": ["Braccia tese lungo i fianchi", "Alza le spalle verso le orecchie", "Niente rotazioni, scendi lento"], "Military press": ["In piedi, glutei e addome stretti", "Spingi il bilanciere sopra la testa", "La testa passa avanti quando la barra sale"], "Arnold press": ["Parti coi palmi verso di te", "Ruota i polsi mentre spingi in alto", "Scendi ruotando al contrario"], "Alzate frontali": ["Braccia quasi tese", "Sali fino all'altezza degli occhi", "Niente slancio col busto"], "Shoulder press alla macchina": ["Maniglie all'altezza delle spalle", "Spingi in alto senza bloccare i gomiti", "Torna lento"], "Curl con bilanciere": ["Gomiti fermi ai fianchi", "Sali senza dondolare", "Scendi fino a braccia tese"], "Curl concentrato": ["Seduto, gomito sull'interno coscia", "Sali lento e stringi in alto", "Scendi fino in fondo"], "Curl alla panca Scott": ["Braccia tutte appoggiate al cuscino", "Non staccare i gomiti", "Scendi senza distendere di colpo"], "Dip alla panca": ["Mani sul bordo della panca, dita avanti", "Scendi finché i gomiti sono a 90°", "Spingi con le braccia, non con le gambe"], "Estensioni sopra la testa": ["Manubrio a due mani sopra la testa", "Scendi dietro la testa coi gomiti fermi", "Distendi senza inarcare la schiena"], "Kickback con manubrio": ["Busto in avanti, gomito alto e fermo", "Distendi il braccio indietro", "Torna lento"], "Russian twist": ["Seduto, busto un po' indietro", "Ruota le spalle da un lato all'altro", "Piedi a terra se sei all'inizio"], "Mountain climber": ["Posizione di plank alto", "Porta le ginocchia al petto, alternate", "Bacino basso e fermo"], "Ruota per addominali": ["In ginocchio, schiena dritta", "Vai avanti solo finché tieni il bacino", "Torna tirando con l'addome"], "Hollow hold": ["Lombari attaccati a terra", "Gambe e spalle sollevate", "Respira piano e tieni"], "Plank laterale": ["Gomito sotto la spalla", "Corpo in linea, bacino alto", "Tieni senza far cadere i fianchi"], "Kettlebell swing": ["Il movimento parte dalle anche, non dalle braccia", "Schiena dritta, il kettlebell arriva all'altezza del petto", "Stringi i glutei in alto"], "Burpees": ["Giù in squat, mani a terra", "Gambe indietro, flessione se ce la fai", "Torna su e salta"], "Box jump": ["Salta con entrambi i piedi", "Atterra morbido, ginocchia piegate", "Scendi camminando, non saltando"], "Farmer walk": ["Due pesi pesanti, braccia tese", "Cammina a passi corti, busto dritto", "Spalle basse e ferme"], "Thruster con manubri": ["Manubri sulle spalle, scendi in squat", "Risali e spingi i manubri in alto", "Un solo movimento fluido"], "Corda": ["Saltelli piccoli, sulle punte", "Gira la corda coi polsi, non con le braccia", "Respira con calma"], "Ellittica": ["Spingi anche con le braccia", "Busto dritto, non appoggiarti", "Ritmo in cui riesci a parlare"], "Stepper": ["Tutto il piede sul gradino", "Non appoggiarti troppo alle maniglie", "Passo regolare"], "Air bike": ["Spingi e tira con le braccia", "Gambe e braccia insieme", "Scatti brevi, recuperi lenti"], "Fartlek": ["Alterna tratti veloci e lenti a sensazione", "I tratti veloci: tra un lampione e l'altro", "Non fermarti mai del tutto"], "Corsa in salita": ["Passo corto, ginocchia alte", "Braccia che spingono", "Scendi camminando o al trotto"], "Allunghi": ["80-100 metri in progressione", "Arrivi veloce ma sciolto", "Torna indietro camminando"], "Skip alto": ["Ginocchia all'altezza del bacino", "Appoggio sull'avampiede", "Braccia coordinate"], "Corsa lunga lenta": ["Ritmo in cui riesci a parlare", "Bevi se dura più di un'ora", "Il passo corto stanca meno"], "Rana": ["Gambe a frusta, piedi a martello", "Bracciata piccola davanti al petto", "Scivola un attimo dopo ogni gambata"], "Dorso": ["Testa ferma, orecchie in acqua", "Braccio teso che entra dietro la spalla", "Gambe piccole e continue"], "Delfino": ["Ondulazione che parte dal petto", "Due gambate per bracciata", "Respira guardando avanti, poco"], "Stile libero tecnica": ["Respira ogni tre bracciate", "Gomito alto sotto l'acqua", "Ruota le spalle a ogni bracciata"], "Gambe a dorso con le braccia avanti": ["Braccia tese sopra la testa", "Gambe dall'anca, piedi morbidi", "Bacino alto"], "Uscita lunga in bici": ["Cadenza alta, rapporto agile", "Mangia qualcosa ogni 45 minuti", "Casco sempre"], "Ripetute in salita in bici": ["Salita costante di 3-5 minuti", "Seduto, spingi tutto il giro di pedale", "Scendi pedalando piano"], "Shadow boxing": ["Guardia alta, mento basso", "Jab, diretto, gancio: combinazioni brevi", "Sempre in movimento sulle punte"], "Sacco": ["Colpisci con le nocche giuste, polso dritto", "Ruota il busto nei colpi", "Respira a ogni colpo"], "Saluto al sole": ["Un respiro per ogni posizione", "Movimenti lenti e continui", "Piega le ginocchia se tira troppo"], "Cane a testa in giù": ["Mani larghe come le spalle", "Bacino alto, schiena lunga", "Talloni verso terra, senza forzare"], "Posizione del piccione": ["Ginocchio davanti verso la mano", "Gamba dietro tesa", "Respira e lascia andare il bacino"], "Mobilità delle anche": ["Cerchi ampi con le ginocchia", "Lento, senza dolore", "10 per lato"], "Stretching dei femorali": ["Gamba tesa su un rialzo", "Busto avanti con la schiena dritta", "30 secondi per lato"], "Gatto e mucca": ["A quattro zampe", "Inspira e inarca, espira e arrotonda", "Lento, seguendo il respiro"]});
// e i loro muscoli (principali e secondari): li usa la mappa del corpo
var MUSC_X = {"Squat frontale con bilanciere": {"p": ["quadricipiti", "glutei"], "s": ["addome", "lombari"]}, "Hack squat": {"p": ["quadricipiti"], "s": ["glutei", "adduttori"]}, "Stacco sumo": {"p": ["glutei", "adduttori", "femorali"], "s": ["lombari", "quadricipiti"]}, "Good morning": {"p": ["femorali", "lombari"], "s": ["glutei"]}, "Step-up sulla panca": {"p": ["quadricipiti", "glutei"], "s": ["polpacci"]}, "Affondi indietro": {"p": ["quadricipiti", "glutei"], "s": ["femorali"]}, "Calf raise seduto": {"p": ["polpacci"], "s": []}, "Slanci ai cavi per i glutei": {"p": ["glutei"], "s": ["femorali"]}, "Glute bridge a una gamba": {"p": ["glutei"], "s": ["femorali", "lombari"]}, "Panca declinata": {"p": ["petto"], "s": ["tricipiti"]}, "Pectoral machine": {"p": ["petto"], "s": ["deltoidi"]}, "Croci con manubri": {"p": ["petto"], "s": ["deltoidi"]}, "Pullover con manubrio": {"p": ["petto", "dorsali"], "s": ["tricipiti"]}, "Lat machine presa stretta": {"p": ["dorsali"], "s": ["bicipiti", "trapezio"]}, "Rematore con bilanciere": {"p": ["dorsali", "trapezio"], "s": ["bicipiti", "lombari"]}, "Pulldown a braccia tese": {"p": ["dorsali"], "s": ["tricipiti"]}, "Hyperextension": {"p": ["lombari", "glutei"], "s": ["femorali"]}, "Scrollate con manubri": {"p": ["trapezio"], "s": ["avambracci"]}, "Military press": {"p": ["deltoidi"], "s": ["tricipiti", "trapezio"]}, "Arnold press": {"p": ["deltoidi"], "s": ["tricipiti"]}, "Alzate frontali": {"p": ["deltoidi"], "s": ["petto"]}, "Shoulder press alla macchina": {"p": ["deltoidi"], "s": ["tricipiti"]}, "Curl con bilanciere": {"p": ["bicipiti"], "s": ["avambracci"]}, "Curl concentrato": {"p": ["bicipiti"], "s": []}, "Curl alla panca Scott": {"p": ["bicipiti"], "s": ["avambracci"]}, "Dip alla panca": {"p": ["tricipiti"], "s": ["petto", "deltoidi"]}, "Estensioni sopra la testa": {"p": ["tricipiti"], "s": []}, "Kickback con manubrio": {"p": ["tricipiti"], "s": []}, "Russian twist": {"p": ["obliqui", "addome"], "s": []}, "Mountain climber": {"p": ["addome"], "s": ["deltoidi", "quadricipiti"]}, "Ruota per addominali": {"p": ["addome"], "s": ["dorsali", "deltoidi"]}, "Hollow hold": {"p": ["addome"], "s": []}, "Plank laterale": {"p": ["obliqui"], "s": ["deltoidi", "glutei"]}, "Kettlebell swing": {"p": ["glutei", "femorali"], "s": ["lombari", "deltoidi", "addome"]}, "Burpees": {"p": ["quadricipiti", "petto"], "s": ["addome", "deltoidi", "glutei"]}, "Box jump": {"p": ["quadricipiti", "glutei"], "s": ["polpacci"]}, "Farmer walk": {"p": ["avambracci", "trapezio"], "s": ["addome", "glutei"]}, "Thruster con manubri": {"p": ["quadricipiti", "deltoidi"], "s": ["glutei", "tricipiti"]}, "Corda": {"p": ["polpacci"], "s": ["deltoidi", "quadricipiti"]}, "Ellittica": {"p": ["quadricipiti", "glutei"], "s": ["polpacci", "deltoidi"]}, "Stepper": {"p": ["quadricipiti", "glutei"], "s": ["polpacci"]}, "Air bike": {"p": ["quadricipiti"], "s": ["deltoidi", "glutei"]}, "Fartlek": {"p": ["quadricipiti", "polpacci"], "s": ["glutei", "femorali"]}, "Corsa in salita": {"p": ["glutei", "polpacci"], "s": ["quadricipiti"]}, "Allunghi": {"p": ["quadricipiti", "polpacci"], "s": ["femorali"]}, "Skip alto": {"p": ["quadricipiti"], "s": ["polpacci", "addome"]}, "Corsa lunga lenta": {"p": ["quadricipiti", "polpacci"], "s": ["glutei", "femorali"]}, "Rana": {"p": ["petto", "adduttori"], "s": ["quadricipiti", "deltoidi"]}, "Dorso": {"p": ["dorsali", "deltoidi"], "s": ["addome"]}, "Delfino": {"p": ["dorsali", "addome"], "s": ["deltoidi", "glutei"]}, "Stile libero tecnica": {"p": ["dorsali", "deltoidi"], "s": ["tricipiti", "addome"]}, "Gambe a dorso con le braccia avanti": {"p": ["quadricipiti", "addome"], "s": ["glutei"]}, "Uscita lunga in bici": {"p": ["quadricipiti", "glutei"], "s": ["polpacci", "femorali"]}, "Ripetute in salita in bici": {"p": ["quadricipiti", "glutei"], "s": ["polpacci"]}, "Shadow boxing": {"p": ["deltoidi"], "s": ["addome", "polpacci"]}, "Sacco": {"p": ["deltoidi", "petto"], "s": ["addome", "tricipiti"]}, "Saluto al sole": {"p": ["femorali", "dorsali"], "s": ["deltoidi", "addome"]}, "Cane a testa in giù": {"p": ["femorali", "polpacci"], "s": ["deltoidi", "dorsali"]}, "Posizione del piccione": {"p": ["glutei"], "s": ["adduttori"]}, "Mobilità delle anche": {"p": ["glutei", "adduttori"], "s": []}, "Stretching dei femorali": {"p": ["femorali"], "s": ["polpacci"]}, "Gatto e mucca": {"p": ["lombari", "addome"], "s": []}};
const KP0 = ['Movimento lento e controllato', "Espiri nello sforzo, inspiri tornando", 'Se senti dolore ti fermi e lo dici a chi ti segue'];
const kpOf = (it) => it.tips || KP[it.name] || KP0;
// il peso delle ultime sei volte (dallo storico); l'ultima è quella che proponiamo oggi
const KG = {
  'Leg press': [100, 105, 110, 110, 115, 120], 'Panca piana con manubri': [18, 18, 20, 20, 22, 22], 'Stacco rumeno con manubri': [18, 20, 20, 22, 22, 24],
  'Alzate laterali': [6, 6, 7, 7, 8, 8], 'Curl con manubri': [10, 10, 10, 12, 12, 12], 'Squat bulgaro con manubri': [8, 10, 10, 12, 12, 14],
  'Panca inclinata con manubri': [16, 16, 18, 18, 20, 20], 'Rematore con petto in appoggio': [18, 18, 20, 20, 22, 22], 'Leg curl': [25, 27.5, 30, 30, 32.5, 35],
  'Face pull (leggero)': [10, 10, 12.5, 12.5, 15, 15], 'Croci ai cavi': [10, 10, 12.5, 12.5, 12.5, 15], 'Pulley basso': [35, 40, 40, 45, 45, 50],
};
const LASTREPS = { 'Croci ai cavi': [14, 13, 12], 'Pulley basso': [12, 11, 10], 'Leg press': [12, 11, 10], 'Panca piana con manubri': [9, 8, 8], 'Trazioni presa prona (assistite se serve)': [7, 6, 5], 'Stacco rumeno con manubri': [10, 10, 9], 'Alzate laterali': [15, 13], 'Curl con manubri': [12, 10],
  'Squat bulgaro con manubri': [10, 9, 9], 'Panca inclinata con manubri': [11, 10, 9], 'Rematore con petto in appoggio': [12, 11, 10], 'Leg curl': [12, 12, 11], Flessioni: [16, 14], 'Face pull (leggero)': [15, 15] };

// ---- le schede: Scheda A e B (palestra), la corsa del mattino e il nuoto -------------------
const WARM = { name: 'Riscaldamento', sets: 1, reps: '10 minuti', rest: 0, warm: true, steps: ['5 minuti di cardio leggero (bici, tapis roulant o vogatore)', 'Mobilità: spalle, anche, caviglie', '1–2 serie leggere del primo esercizio'] };
const it = (name, sets, reps, rest, x = {}) => ({ name, sets, reps, rest: restSec(rest), ...x });
const SK0 = [
  { id: 'A', name: 'Scheda A', sport: 'palestra', c: 1, note: 'Total body', items: [{ ...WARM },
    it('Leg press', 3, '8–12', "2'"), it('Panca piana con manubri', 3, '6–10', "2'"), it('Trazioni presa prona (assistite se serve)', 3, '5–10', "2'"),
    it('Stacco rumeno con manubri', 3, '8–10', "2'"), it('Alzate laterali', 2, '12–15', '60"'), it('Curl con manubri', 2, '10–12', '60"'), it('Plank', 3, '30 secondi', '40"'), it('Crunch', 3, '15', '40"')] },
  { id: 'B', name: 'Scheda B', sport: 'palestra', c: 2, note: 'Total body', items: [{ ...WARM },
    it('Squat bulgaro con manubri', 3, '8–10 per gamba', "2'"), it('Panca inclinata con manubri', 3, '8–12', "2'"), it('Rematore con petto in appoggio', 3, '8–12', "2'"),
    it('Leg curl', 3, '10–12', '90"'), it('Flessioni', 2, 'massimo meno 2', '90"'), it('Face pull (leggero)', 2, '15', '60"'), it('Dead bug', 3, '10 per lato', '40"'), it('Sollevamento gambe', 3, '12', '40"')] },
  // petto e schiena in un'ora: come la Scheda A (riscaldamento, i multiarticolari pesanti prima, poi i complementari)
  { id: 'ps', name: 'Petto e schiena', sport: 'palestra', c: 4, note: 'Petto e schiena · 1 ora', items: [{ ...WARM },
    it('Panca piana con manubri', 4, '6–10', "2'"), it('Trazioni presa prona (assistite se serve)', 4, '6–10', "2'"), it('Panca inclinata con manubri', 3, '8–12', '90"'),
    it('Rematore con petto in appoggio', 3, '8–12', '90"'), it('Croci ai cavi', 3, '12–15', '60"'), it('Pulley basso', 3, '10–12', '90"')] },
  { id: 'corsa', name: 'Corsa mattutina', sport: 'corsa', c: 5, note: 'Ripetute · velocità', tasks: ['Scarpe da corsa giuste', "Un bicchiere d'acqua prima di partire", 'Stretching appena finisci'], items: [
    it('Riscaldamento', 1, '10 minuti', 0, { warm: true, steps: ['5 minuti di camminata veloce', 'Andature: skip, calciata, passo laterale', '2 allunghi da 80 m'] }),
    it('Corsa lenta', 1, '3 km', 0, { tips: ['Ritmo in cui riesci a parlare', 'Passo corto, appoggio sotto il bacino', 'Spalle sciolte, braccia a 90°'] }),
    it('Ripetute da 400 m', 6, '400 m', '90"', { tips: ['Veloce ma uguale: la sesta come la prima', 'Recupero camminando o al trotto', 'Se il tempo cala molto, fermati a cinque'] }),
    it('Affondi camminati', 3, '12 per gamba', '60"'), it('Defaticamento', 1, '1 km', 0), it('Stretching gambe', 1, '8 minuti', 0)] },
  { id: 'nuoto', name: 'Nuoto in vasca', sport: 'nuoto', c: 3, note: 'Resistenza · vasca da 25 m', tasks: ['Occhialini, cuffia e ciabatte', 'Asciugamano e lucchetto', 'Bevi dopo: in acqua si suda anche se non lo senti'], items: [
    it('Riscaldamento in acqua', 1, '200 m misti', 0, { warm: true, steps: ['100 m stile libero lento', '50 m dorso', '50 m gambe con la tavoletta'] }),
    it('Stile libero', 1, '10 vasche', 0, { tips: ['Respira ogni tre bracciate', 'Viso in acqua, sguardo sul fondo', 'Bracciata lunga, gambe piccole e veloci'] }),
    it('Gambe con la tavoletta', 4, '50 m', '30"'), it('Braccia con il pull buoy', 4, '50 m', '30"'), it('Defaticamento a dorso', 1, '4 vasche', 0)] },
];
SK0.forEach((sk) => sk.items.forEach((x) => { x.id ||= nid('i'); }));
// le preferite sono quelle che vedi subito nella prima pagina (le altre stanno in «Le tue schede»)
['A', 'B', 'ps', 'corsa', 'nuoto'].forEach((id) => { SK0.find((x) => x.id === id).fav = true; });
// chi ha appena iniziato non ha schede: le crea lui (oppure gliele prepara un trainer)
let SK = load('livness-schede', null) || (NUOVO ? [] : SK0);
if (!SK.some((x) => 'fav' in x)) SK.forEach((x) => { x.fav = ['A', 'B', 'ps', 'corsa', 'nuoto'].includes(x.id); });
const saveSK = () => save('livness-schede', SK);
// gli addominali «a giri» (plank + crunch, dead bug + gambe) diventano esercizi veri, con serie e tempo
SK.forEach((x) => { x.items = x.items.flatMap((y) => {
  if (y.name === 'Addominali: plank + crunch') return [{ ...y, id: nid('i'), name: 'Plank', reps: '30 secondi' }, { ...y, id: nid('i'), name: 'Crunch', reps: '15' }];
  if (y.name === 'Addominali: dead bug + sollevamento gambe') return [{ ...y, id: nid('i'), name: 'Dead bug', reps: '10 per lato' }, { ...y, id: nid('i'), name: 'Sollevamento gambe', reps: '12' }];
  return [y]; }); });
// via le schede di prova di una volta (restano solo A, B, la corsa e il nuoto, più quelle che hai creato tu)
if (!load('livness-schede-v4', false)) {
  const OUT = ['calcio', 'sci', 'push', 'pull', 'legs', 'funz', 'fondo', 'bici', 'nuototec', 'boxe', 'yoga', 'min', 'casa'];
  SK = SK.filter((x) => !OUT.includes(x.id)); const c = SK.find((x) => x.id === 'corsa'); if (c && c.name === 'Ripetute in pista') c.name = 'Corsa mattutina';
  save('livness-schede-v4', true); saveSK();
}
// la scheda Petto e schiena arriva anche a chi aveva già le schede salvate (solo coi dati di prova)
if (!NUOVO && !load('livness-schede-ps', false)) { if (!SK.some((x) => x.id === 'ps')) SK.push(JSON.parse(JSON.stringify(SK0.find((x) => x.id === 'ps')))); save('livness-schede-ps', true); saveSK(); }
const sk = (id) => SK.find((x) => x.id === id);
const activeSK = () => SK.filter((x) => !x.archived);
// oggi è riposo; domani la Scheda B (la settimana tipo la decide il calendario)
// il prossimo allenamento: dalla tua settimana (e dai cambi fatti nel calendario)
const NEXT = (() => { const now = new Date(); const nowM = now.getHours() * 60 + now.getMinutes(); const t2m = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  for (let i = 0; i < 8; i += 1) { const k = ymd(addD(now, i)); const p = planDay(k); if (!p.tr || !SK.some((x) => x.id === p.tr && !x.archived)) continue; if (i === 0 && t2m(p.at) < nowM - 60) continue;
    const when = i === 0 ? 'Oggi' : i === 1 ? 'Domani' : WD_L[wdOf(addD(now, i))]; return { id: p.tr, when, at: `${when.toLowerCase()} alle ${p.at || '18:30'}`, time: p.at || '18:30' }; }
  return { id: null, when: '', at: '', time: '' }; })();
// le volte prima (le più recenti in cima)
const ST0 = [
  { id: 'h1', d: 'Martedì 8 dicembre', sk: 'A', name: 'Scheda A', sport: 'palestra', c: 1, min: 58, sets: 21, vol: 5240, feel: 4 },
  { id: 'h2', d: 'Domenica 6 dicembre', sk: 'corsa', name: 'Corsa mattutina', sport: 'corsa', c: 5, min: 41, dist: 6.2, feel: 5 },
  { id: 'h3', d: 'Venerdì 4 dicembre', sk: 'B', name: 'Scheda B', sport: 'palestra', c: 2, min: 61, sets: 22, vol: 4310, feel: 3 },
  { id: 'h4', d: 'Mercoledì 2 dicembre', sk: 'A', name: 'Scheda A', sport: 'palestra', c: 1, min: 55, sets: 21, vol: 5080, feel: 4 },
  { id: 'h5', d: 'Lunedì 30 novembre', sk: 'nuoto', name: 'Nuoto in vasca', sport: 'nuoto', c: 3, min: 42, metri: 1200, feel: 4 },
  { id: 'h6', d: 'Sabato 28 novembre', sk: 'nuoto', name: 'Nuoto in vasca', sport: 'nuoto', c: 3, min: 45, metri: 1300, feel: 5 },
];
// gli allenamenti di esempio: il dettaglio esercizio per esercizio, dai pesi delle volte prima
const demoEx = (skId, back, extra = {}) => { const s0 = SK0.find((x) => x.id === skId); return s0.items.filter((x) => !x.warm).map((x) => { const unit = /secondi/.test(x.reps) ? 's' : ''; const kgs = KG[x.name]; const kg = kgs ? kgs[Math.max(0, kgs.length - 1 - back)] : ''; const lr = LASTREPS[x.name] || []; const low = /^\d+/.exec(x.reps)?.[0] || '';
  const sk2 = extra.skip === x.name;
  return { name: x.name, kind: 'gym', unit, target: x.reps, done: !sk2, skipped: sk2, added: false, note: '', sets: Array.from({ length: x.sets }, (_, j) => ({ kg: unit ? '' : kg, reps: String(unit ? low : lr[j] ?? low), done: !sk2, skip: false, add: false, lap: null })) }; }); };
// gli sport d'esempio: i blocchi fatti e, dove ci sono i giri, i tempi di ognuno
const demoExSport = (skId, seed) => SK0.find((x) => x.id === skId).items.filter((x) => !x.warm).map((x, k) => (x.sets > 1
  ? { name: x.name, kind: 'rounds', unit: '', target: x.reps, done: true, skipped: false, added: false, note: '', sets: Array.from({ length: x.sets }, (_, j) => ({ kg: '', reps: '', done: true, skip: false, add: false, lap: (((seed + j * 7 + k * 13) % 30) + 80) * 1000 })) }
  : { name: x.name, kind: 'block', unit: '', target: x.reps, done: true, skipped: false, added: false, note: '', sets: [] }));
ST0.forEach((h) => { if (h.ex) return; if (h.id === 'h2') h.ex = demoExSport('corsa', 3); if (h.id === 'h5') h.ex = demoExSport('nuoto', 5); if (h.id === 'h6') h.ex = demoExSport('nuoto', 9); });
ST0.forEach((h) => { if (h.ex) return; if (h.id === 'h1') h.ex = demoEx('A', 0); if (h.id === 'h4') h.ex = demoEx('A', 2, { skip: 'Curl con manubri' }); if (h.id === 'h3') { h.ex = demoEx('B', 1); h.ex.push({ name: 'Calf raise in piedi', kind: 'gym', unit: '', target: '15', done: true, skipped: false, added: true, note: '', sets: [{ kg: 40, reps: '15', done: true }, { kg: 40, reps: '15', done: true }].map((o) => ({ ...o, skip: false, add: false, lap: null })) }); } });
let ST = load('livness-storico-all', null) || (NUOVO ? [] : ST0);
// chi ha già lo storico salvato: gli esempi prendono il dettaglio (una volta)
ST.forEach((h) => { const d = ST0.find((x) => x.id === h.id); if (d && !h.ex && d.ex) h.ex = d.ex; });
const saveST = () => save('livness-storico-all', ST);
{ const fh = load('livness-fatti-home', []); if (fh.length) { fh.reverse().forEach((h) => { const { slot, ...r } = h; ST.unshift(r); }); saveST(); save('livness-fatti-home', []); } }
// quanto dura, circa: i minuti scritti, i km a 6' l'uno, le vasche a 1', il resto serie per pausa
function estMin(s) {
  const t = s.items.reduce((n, x) => {
    if (x.circ) return n + circSec(x) / 60;
    const r = String(x.reps || ''); let m = /(\d+)\s*min/.exec(r); if (m && x.sets <= 1) return n + +m[1];
    m = /(\d+(?:[.,]\d+)?)\s*km/.exec(r); if (m) return n + x.sets * Number(m[1].replace(',', '.')) * 6;
    m = /(\d+)\s*vasch/.exec(r); if (m) return n + x.sets * +m[1];
    return n + x.sets * (50 + (x.rest || 0)) / 60 + (x.warm ? 8 : 0);
  }, 0);
  return Math.max(5, Math.round(t / 5) * 5);
}
const nSets = (s) => s.items.filter((x) => !x.warm).reduce((n, x) => n + x.sets, 0);
const itemQ = (x, gym) => x.circ ? circQ(x) : (x.warm ? (x.sets > 1 ? `${x.sets} × ${x.reps}` : x.reps) + (/^\d+$/.test(String(x.reps).trim()) ? ' ripetizioni' : '') + (x.rest && x.sets > 1 ? ` · pausa ${fmtRest(x.rest)}` : '') : /^giro\b/.test(x.reps) ? `${x.sets} ${x.sets === 1 ? 'giro' : 'giri'}${x.reps.slice(4)}` : x.sets > 1 ? `${x.sets} × ${x.reps}` : x.reps) + (!x.warm && x.rest && x.sets > 1 ? ` · pausa ${fmtRest(x.rest)}` : '') + (gym && KG[x.name] ? ` · ${fmtN(KG[x.name].at(-1))} kg` : '');
// un circuito: più esercizi uno dopo l'altro, per qualche giro. «A tempo»: ognuno dura «lavoro» secondi, poi
// «pausa»; «A ripetizioni»: ognuno ha le sue ripetizioni e passi avanti tu. Tra un giro e l'altro la pausa.
const circQ = (x) => `${x.sets} ${x.sets === 1 ? 'giro' : 'giri'} · ${x.circ.ex.length} esercizi · ${x.circ.mode === 'tempo' ? `${x.circ.work}" lavoro / ${x.circ.pause}" pausa` : 'a ripetizioni'}${x.rest ? ` · ${fmtRest(x.rest)} tra i giri` : ''}`;
const circSec = (x) => x.sets * x.circ.ex.reduce((a) => a + (x.circ.mode === 'tempo' ? x.circ.work + x.circ.pause : 45), 0) + Math.max(0, x.sets - 1) * (x.rest || 0);
const nItems = (s) => s.items.filter((x) => !x.warm).length;
const skMeta = (s) => { const n = nItems(s); return `${n} ${isGym(s) ? (n === 1 ? 'esercizio' : 'esercizi') : (n === 1 ? 'blocco' : 'blocchi')} · circa ${estMin(s)} min`; };

// =============================================================================
// DOVE SEI — gli itinerari si propongono in base al comune in cui ti trovi. Lo scegli tu, oppure
// «Usa la mia posizione» (il telefono dà le coordinate, il comune più vicino lo trova l'app, da sola).
// La distanza: solo nel tuo comune, raggiungibili a piedi, in macchina, oppure fino a 4 comuni più in là.
// =============================================================================
const COMUNI = [
  ['Firenze', 43.7696, 11.2558], ['Sesto Fiorentino', 43.8319, 11.1990], ['Fiesole', 43.8067, 11.2930], ['Calenzano', 43.8650, 11.1650], ['Scandicci', 43.7543, 11.1897],
  ['Bagno a Ripoli', 43.7590, 11.3200], ['Prato', 43.8777, 11.1022], ['Vaglia', 43.9116, 11.2786], ['Roma', 41.9028, 12.4964], ['Fiumicino', 41.7710, 12.2390],
  ['Guidonia Montecelio', 41.9940, 12.7240], ['Agerola', 40.6386, 14.5390], ['Positano', 40.6281, 14.4850], ['Amalfi', 40.6340, 14.6027], ['Praiano', 40.6120, 14.5240],
  ['Sorrento', 40.6263, 14.3757], ['Napoli', 40.8518, 14.2681],
].map(([n, la, lo]) => ({ n, la, lo }));
const RANGES = [
  ['comune', 'Solo vicino', 'Nel tuo comune'],
  ['piedi', 'A piedi', 'Entro 5 km'],
  ['auto', 'In macchina', 'Entro un\'ora, circa 60 km'],
  ['lontano', 'Anche lontano', 'Fino a 4 comuni più in là'],
];
const kmBetween = (a, b) => { const r = (v) => (v * Math.PI) / 180; const h = Math.sin(r(b.la - a.la) / 2) ** 2 + Math.cos(r(a.la)) * Math.cos(r(b.la)) * Math.sin(r(b.lo - a.lo) / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
const comune = (n) => COMUNI.find((c) => c.n === n) || COMUNI[0];
const LOC = load('livness-posizione', { n: 'Firenze', range: 'auto' });
const saveLoc = () => save('livness-posizione', LOC);
// dove parte un percorso: il primo punto della traccia (oppure il suo comune)
const startOf = (p) => { const r = ROUTES[p.id] || p.route; if (r?.length) return { la: r[0][0], lo: r[0][1] }; const c = COMUNI.find((x) => x.n === p.comune); return c || null; };
const kmFromMe = (p) => { const a = startOf(p); return a ? kmBetween(comune(LOC.n), a) : null; };
function inRange(p) {
  if (p.type !== 'percorso') return true;
  const km = kmFromMe(p); if (km == null) return true;
  if (LOC.range === 'comune') return p.comune === LOC.n || km < 6;
  if (LOC.range === 'piedi') return km <= 5;
  if (LOC.range === 'auto') return km <= 60;
  // fino a 4 comuni più in là: il tuo e i quattro più vicini a te
  const near = COMUNI.slice().sort((a, b) => kmBetween(comune(LOC.n), a) - kmBetween(comune(LOC.n), b)).slice(0, 5).map((c) => c.n);
  return near.includes(p.comune);
}
function renderLoc() { $('#loc').innerHTML = `${ic('pin', 18, 2.2)}<span class="loc-t"><b>${esc(LOC.n)}</b><small>${RANGES.find((r) => r[0] === LOC.range)[1]}</small></span>${ic('chevD', 15, 2.4)}`; }
// «Dove cerchi i percorsi»: da dove parti (la tua posizione, o un comune) e quanto lontano.
// Sotto, in una frase, cosa ti mostreremo; si salva col tasto in fondo.
const LOC_IC = { comune: 'pin', piedi: 'run', auto: 'route', lontano: 'mountain' };
const locSum = () => `Ti mostriamo percorsi e itinerari ${{ comune: 'nel comune di', piedi: 'a piedi da', auto: 'entro un\'ora di macchina da', lontano: 'fino a 4 comuni da' }[ui.locD.range]} <b>${esc(ui.locD.n)}</b>.`;
const locNear = () => COMUNI.filter((c) => c.n !== ui.locD.n).sort((a, b) => kmBetween(comune(ui.locD.n), a) - kmBetween(comune(ui.locD.n), b)).slice(0, 5);
function locUpd() { $('#lc-n').textContent = ui.locD.n; $('#lc-sum').innerHTML = locSum(); if (!$('#loc-q').value.trim()) $('#loc-list').innerHTML = locChips(locNear()); }
function sheetLoc() {
  ui.locD = { n: LOC.n, range: LOC.range };
  openSheet({ title: 'Dove cerchi i percorsi', sub: 'Ti proponiamo percorsi e itinerari a partire da qui',
    body: `<p class="lc-t">Da dove parti</p>
      <div class="lc-pos" data-r="24"><span class="lc-pin">${ic('pin', 22, 2.2)}</span><span class="grow"><b id="lc-n">${esc(ui.locD.n)}</b><small>Il tuo punto di partenza</small></span><button type="button" class="btn sm tonal tap" data-r="16" data-act="locGps">${ic('target', 16, 2.2)}Dove sono</button></div>
      <label class="search lc-q" data-r="18">${ic('search', 18, 2)}<input class="input" id="loc-q" type="search" placeholder="Cerca un altro comune" autocomplete="off" aria-label="Cerca un comune"></label>
      <div class="lc-list" id="loc-list">${locChips(locNear())}</div>
      <p class="lc-t">Quanto lontano</p>
      <div class="lc-grid">${RANGES.map(([k, l, sub]) => `<button type="button" class="lc-r tap ${ui.locD.range === k ? 'on' : ''}" data-r="22" data-stroke data-act="locRange" data-v="${k}" aria-pressed="${ui.locD.range === k}"><span class="ic">${ic(LOC_IC[k], 20, 2)}</span><b>${l}</b><small>${sub}</small></button>`).join('')}</div>
      <p class="lc-sum" id="lc-sum">${locSum()}</p>
      <button type="button" class="btn green block tap" data-r="20" data-act="locSave">${ic('check', 18, 2.4)}Salva</button>` });
}
const locChips = (list) => list.map((c) => `<button type="button" class="lc-c tap tap-soft ${c.n === ui.locD.n ? 'on' : ''}" data-act="locSet" data-v="${esc(c.n)}" aria-pressed="${c.n === ui.locD.n}"><span class="grow">${esc(c.n)}</span><small>${c.n === ui.locD.n ? 'scelto' : `${Math.round(kmBetween(comune(ui.locD.n), c))} km`}</small></button>`).join('');
// una scelta nel foglio: cambia solo lo stato dei tasti (nessun ridisegno), il chip fa il suo molleggio
const pickIn = (sel, el) => $$(sel).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });

// =============================================================================
// Le parti: Il mio allenamento · Community (anche nell'indirizzo: #community)
// =============================================================================
const PARTS = ['mio', 'schede', 'community'];
let part = 'mio';
const ui = { q: '', search: false, ccat: '', edit: false, skI: null, start: null, pub: null, add: null };
const TOP = {
  mio: () => [{ ic: 'plus', label: 'Nuova scheda', act: 'newSk' }, { ic: 'more', label: 'Storico, archiviate, allenamento libero', act: 'menuMio' }],
  schede: () => [{ ic: 'plus', label: 'Nuova scheda', act: 'newSk' }, { ic: 'more', label: 'Storico, archiviate, allenamento libero', act: 'menuMio' }],
  community: () => [{ ic: 'search', label: 'Cerca nella community', act: 'search', on: ui.search }, { ic: 'plus', label: 'Pubblica uno spunto', act: 'publish' }],
};
const RENDER = { mio: () => renderMio(), schede: () => renderSchede(), community: () => renderCommunity() };
// «indietro» in alto a sinistra (al posto del logo): con una pagina aperta sopra, o dentro la classifica della community
function topBackSync() { const top = part === 'community' && ui.ccat === 'top'; $('#b-back')?.classList.toggle('on', Boolean(DET) || Boolean(LIVE_OPEN) || top); document.documentElement.classList.toggle('top-back', top);
  document.documentElement.classList.toggle('loc-on', part === 'community' && (ui.ccat === '' || ui.ccat === 'percorso') && !ui.q?.trim()); }
function showPart(v, animate = true) {
  if (!PARTS.includes(v)) v = 'mio';
  const from = part; part = v;
  if (from !== v) { ui.search = false; $('#dsearch').classList.remove('on'); }
  PARTS.forEach((k) => { $(`#v-${k}`).hidden = k !== v; });
  RENDER[v](); topBackSync();
  if (!DET && !LIVE_OPEN) setTopActions(TOP[v](), animate && from !== v); if (!DET) nbPub(false);
  const btns = $$('#dnav button'); const on = btns.find((b) => b.dataset.v === v);
  btns.forEach((b) => { b.classList.toggle('on', b === on); b.setAttribute('aria-selected', String(b === on)); });
  liquid($('#dnav .seg-ind'), on, animate && from !== v && !reduce);
  if (animate && from !== v) {
    scrollTo({ top: 0 });
    const dir = PARTS.indexOf(v) > PARTS.indexOf(from) ? 1 : -1;
    if (!reduce) [...$(`#v-${v}`).children].slice(0, 6).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }
  const want = v === 'mio' ? '' : `#${v}`;
  if (location.hash !== want) history.replaceState(null, '', want || location.pathname + location.search);
}
function toggleSearch(force) {
  ui.search = force ?? !ui.search;
  $('#dsearch').classList.toggle('on', ui.search);
  setTopActions(TOP[part](), false);
  const inp = $('#ds-q');
  if (ui.search) { inp.value = ui.q; setTimeout(() => inp.focus({ preventScroll: true }), 120); }
  else { inp.blur(); if (ui.q) { ui.q = ''; renderCommunity(); } }
}

// =============================================================================
// IL MIO ALLENAMENTO — la prima schermata: una frase su oggi, le schede (grandi, una alla
// volta, scorrono di lato). La prima è quella che tocca. In fondo alla fila: crea una scheda.
// =============================================================================
function skCard(s, i) {
  const gym = isGym(s); const sp = SPORTS[s.sport] || SPORTS.altro; const shown = s.items.slice(0, 3);
  const next = s.id === NEXT.id; const on = LIVE?.stage === 'live' && LIVE.sk === s.id;
  return `<article class="sk ${on ? 'is-live' : ''}" data-r="32" style="--sc:${scol(s.c)}" data-sk="${s.id}" aria-label="${esc(s.name)}${on ? ', allenamento in corso' : ''}">
    <button type="button" class="sk-open" data-act="openSk" data-id="${s.id}" aria-label="Apri ${esc(s.name)}">
      <span class="sk-top"><span class="eyebrow">${sp.l}</span>${on ? `<span class="tag-n tag-live"><i class="dotlive"></i>In corso · <span id="a-live-t">${mmss(elapsed())}</span></span>` : next ? `<span class="tag-n">${NEXT.when}</span>` : ''}<span class="sk-ic">${ic(skIc(s), 20, 1.9)}</span></span>
      <span class="sk-name">${esc(s.name)}</span>
      <span class="sk-meta">${on ? `${doneLabel()}${LIVE.paused ? ' · in pausa' : ''}` : skMeta(s)}</span>
      ${on ? `<span class="sk-prog" aria-hidden="true"><i style="--p:${(() => { const r = LIVE.items.filter((y) => !y.warm); return r.length ? r.filter(doneOf).length / r.length : 0; })()}"></i></span>` : ''}
      <ol class="sk-list">${shown.map((x, k) => `<li><span class="i">${x.warm ? ic('flame', 13, 2.2) : k + 1 - (s.items[0]?.warm ? 1 : 0)}</span><span class="t">${esc(x.name)}</span></li>`).join('')}
        ${s.items.length > shown.length ? `<li class="more"><span class="i"></span><span class="t">e altri ${s.items.length - shown.length}</span></li>` : ''}
        ${s.items.length ? '' : `<li class="more"><span class="i"></span><span class="t">Ancora vuota: aggiungi ${gym ? 'gli esercizi' : 'i blocchi'}</span></li>`}</ol>
    </button>
    <div class="sk-acts">
      ${on ? `<button type="button" class="btn ink tap" data-r="20" data-act="resume">${ic('play', 18)}Torna all'allenamento</button>` : `<button type="button" class="btn ink tap" data-r="20" data-act="start" data-id="${s.id}" ${s.items.length ? '' : 'disabled'}>${ic('play', 18)}Inizia</button>`}
      <button type="button" class="ib on-c tap" data-r="20" data-act="openSk" data-id="${s.id}" aria-label="Apri la scheda">${ic('list', 22)}</button>
    </div>
  </article>`;
}
// le schede in ordine fisso: prima la palestra, poi gli sport (così si ritrovano sempre allo stesso posto)
const GROUPS = [['Palestra', (x) => isGym(x)], ['Sport', (x) => !isGym(x)]];
const orderedSK = () => GROUPS.flatMap(([, f]) => activeSK().filter(f));
const favSK = () => orderedSK().filter((x) => x.fav);
function renderMio() {
  const all = orderedSK(); const L = LIVE && LIVE.stage === 'live';
  // con un allenamento in corso la sua scheda sta nel mazzo (anche se non è tra le preferite) e si vede subito
  const ls = L ? sk(LIVE.sk) : null; const list = ls && !favSK().includes(ls) ? [ls, ...favSK()] : favSK();
  if (ls) ui.skI = list.indexOf(ls);
  else if (ui.skI == null) ui.skI = Math.max(0, list.findIndex((x) => x.id === NEXT.id));
  ui.skI = ((ui.skI % (list.length + 1)) + list.length + 1) % (list.length + 1);
  const hero = NUOVO && !all.length ? `<section class="av0 rise" style="--d:2" data-r="30">
      <span class="av-ic">${ic('dumbbell', 26, 1.9)}</span>
      <h2 class="av-t">Il tuo allenamento è tutto da costruire.</h2>
      <p class="sub av-s">Crea una scheda in palestra o a casa, oppure segna uno sport che fai già. Le schede le fai tu, un trainer te le prepara su misura.</p>
      <button type="button" class="btn green block tap" data-r="20" data-act="newSk">${ic('plus', 18, 2.4)}Crea la tua prima scheda</button>
    </section>` : '';
  $('#v-mio').innerHTML = `${hero}
    <div class="deck rise" style="--d:4" id="deck">${list.map(skCard).join('')}<button type="button" class="sk add tap" data-sk="+" data-act="${list.length < all.length ? 'toSchede' : 'newSk'}"><span class="ib">${ic('plus', 28, 2)}</span><b>${list.length < all.length ? 'Aggiungi alle preferite' : 'Nuova scheda'}</b>${list.length < all.length ? '<small>Dalle tue schede, con la stellina</small>' : ''}</button></div>
    <div class="deck-ctl rise" style="--d:5"><button type="button" class="ib tap" data-r="16" data-act="skStep" data-d="-1" aria-label="Scheda prima">${ic('back', 18, 2.2)}</button><span class="num" id="deck-n"></span><button type="button" class="ib tap" data-r="16" data-act="skStep" data-d="1" aria-label="Scheda dopo">${ic('chevR', 18, 2.2)}</button></div>
`;
  sqScan($('#v-mio'));
  layoutDeck(); deckDrag();
}
// =============================================================================
// LA TUA SETTIMANA — cosa fai ogni giorno (solo le schede salvate, e l'ora). La Home e il calendario la
// seguono; un cambio per un giorno solo si fa dal calendario. Si salva in «livness-settimana-tipo».
// =============================================================================
const wkTpl = () => (CALW.same ? CALW.A : CALW.W[ui.wkN ?? wom(new Date())]);
const wkSk = (p) => p?.tr && activeSK().find((x) => x.id === p.tr);
// SCHEDE: due sezioni compatte. Chiuse mostrano il riassunto (la settimana in 7 giorni, le schede in
// pallini); toccando l'intestazione si aprono (come i widget della Home) e si cambia tutto lì.
function renderSchede() {
  ui.saOpen ||= {};
  const w = wkTpl(); const today = wdOf(new Date()); const all = orderedSK(); const cur = ui.wkN ?? wom(new Date());
  const blk = (id, icn, title, sum, body) => `<section class="block sa-blk ${ui.saOpen[id] ? '' : 'closed'}" data-r="30" id="sa-${id}">
      <button type="button" class="block-h" data-act="saFold" data-fold="sa-${id}" data-k="${id}" aria-expanded="${Boolean(ui.saOpen[id])}"><span class="sec-ic"><span class="in">${ic(icn, 19, 2)}</span></span><span class="grow"><h2 class="title">${title}</h2></span><span class="chev">${ic('chevD', 18, 2)}</span></button>
      ${sum}<div class="block-b"><div class="block-in">${body}</div></div></section>`;
  // la settimana: il riassunto (tocchi un giorno e lo cambi), aperta la lista con i nomi
  const days = `<div class="wk-days">${w.map((p, i) => { const x = wkSk(p); return `<button type="button" class="wkd tap ${i === today ? 'today' : ''} ${x ? 'on' : ''}" data-act="weekDay" data-i="${i}" style="--sc:${x ? scol(x.c) : 'var(--s2)'}" aria-label="${WD_L[i]}: ${x ? `${esc(x.name)} alle ${p.at || '18:30'}` : 'riposo'}"><small>${WD_S[i].charAt(0)}</small><span class="wkd-ic">${x ? ic(skIc(x), 16, 2) : ''}</span><b class="num">${x ? p.at || '18:30' : '—'}</b></button>`; }).join('')}</div>`;
  const wkBody = `${CALW.same ? '' : `<div class="seg-w full">${segHTML('wkN', ['1ª', '2ª', '3ª', '4ª'], `${cur + 1}ª`)}</div>`}
    <div class="sa-rows">${w.map((p, i) => { const x = wkSk(p); return `<button type="button" class="sa-row tap tap-soft" data-act="weekDay" data-i="${i}"><span class="sr-d ${i === today ? 'today' : ''}">${WD_S[i]}</span><span class="sr-ic ${x ? '' : 'off'}" style="--sc:${x ? scol(x.c) : 'var(--s2)'}">${ic(x ? skIc(x) : 'sun', 15, 2)}</span><span class="grow ${x ? '' : 'is-rest'}">${x ? esc(x.name) : 'Riposo'}</span><span class="sr-t num">${x ? p.at || '18:30' : ''}</span>${ic('chevR', 15, 2)}</button>`; }).join('')}</div>
    <div class="sa-same"><span class="grow">Tutte le settimane uguali</span>${switchHTML(CALW.same, 'data-act="wkSame" aria-label="Tutte le settimane uguali"')}</div>`;
  // le schede: il riassunto in pallini, aperta la lista (filtri, preferite, nuova)
  const dots = `<div class="skps">${all.map((x) => `<button type="button" class="skp tap" data-r="22" data-act="openSk" data-id="${x.id}" data-sk="${x.id}" style="--sc:${scol(x.c)}" aria-label="${esc(x.name)}, tieni premuto per le altre azioni">
      <span class="skp-top"><small>${(SPORTS[x.sport] || SPORTS.altro).l}</small><span class="skp-ic">${ic(skIc(x), 16, 2)}</span></span><b>${esc(x.name)}</b><em>${nItems(x)} ${isGym(x) ? (nItems(x) === 1 ? 'esercizio' : 'esercizi') : (nItems(x) === 1 ? 'blocco' : 'blocchi')} · ${estMin(x)} min</em></button>`).join('')}
    <button type="button" class="skp add tap" data-r="22" data-act="newSk"><span class="skp-ic">${ic('plus', 18, 2.4)}</span><b>Nuova scheda</b></button></div>`;
  const sports = [...new Set(all.filter((x) => !isGym(x)).map((x) => x.sport))];
  const F = [['', 'Tutte', () => true], ['fav', 'Preferite', (x) => x.fav], ['gym', 'Palestra', (x) => isGym(x)], ...sports.map((k) => [k, (SPORTS[k] || SPORTS.altro).l, (x) => x.sport === k])];
  const fc = F.find(([k]) => k === ui.lf) || F[0]; const list = all.filter(fc[2]);
  const skBody = `<div class="chips scroll">${F.map(([k, l, f]) => `<button type="button" class="chip tap ${fc[0] === k ? 'on' : ''}" data-act="lf" data-v="${k}" aria-pressed="${fc[0] === k}">${l}<span class="n">${all.filter(f).length}</span></button>`).join('')}</div>
    <div class="sa-rows">${list.map((x) => `<div class="sa-row sk-r" data-sk="${x.id}"><button type="button" class="sr-main tap tap-soft" data-act="openSk" data-id="${x.id}"><span class="sr-ic" style="--sc:${scol(x.c)}">${ic(skIc(x), 15, 2)}</span><span class="grow">${esc(x.name)}<small>${skMeta(x)}</small></span></button><button type="button" class="sr-fav tap ${x.fav ? 'on' : ''}" data-act="skFav" data-id="${x.id}" aria-pressed="${Boolean(x.fav)}" aria-label="${x.fav ? 'Togli dalle preferite' : 'Metti tra le preferite'}">${ic('star', 17, 2)}</button></div>`).join('')}
      <button type="button" class="sa-row tap tap-soft sr-new" data-act="newSk"><span class="sr-ic">${ic('plus', 15, 2.4)}</span><span class="grow">Nuova scheda</span></button></div>`;
  $('#v-schede').innerHTML = `<div class="sa">${blk('wk', 'calendar', 'La tua settimana', days, wkBody)}${blk('sk', 'dumbbell', 'Le tue schede', dots, skBody)}${blk('md', 'camera', 'Foto e video', '<p class="sub md-sum" id="md-sum" style="margin:-4px 16px 16px">Quelli che ti fai durante gli allenamenti</p>', '<div id="md-b"><p class="sub" style="margin:0 2px">Un attimo…</p></div>')}</div>`;
  sqScan($('#v-schede')); refreshSegs($('#v-schede')); mediaFill();
}
function weekPage() { return weekBody(false); }
function weekBody(inline) {
  const w = wkTpl(); const today = wdOf(new Date()); const cur = ui.wkN ?? wom(new Date());
  return `<header class="lst-h ${inline ? 'sa-h' : ''}">${inline ? '<h2 class="title">La tua settimana</h2>' : '<h1 class="display">La tua settimana</h1>'}<p class="sub">Tocca un giorno: scegli la scheda e l'ora. La Home e il calendario la seguono.</p></header>
    ${CALW.same ? '' : `<div class="seg-w full" style="margin-bottom:12px">${segHTML('wkN', ['1ª', '2ª', '3ª', '4ª'], `${cur + 1}ª`)}</div>`}
    <div class="wk-rows">${w.map((p, i) => { const x = wkSk(p); return `<button type="button" class="wrow tap tap-soft ${x ? '' : 'is-rest'}" data-r="24" data-act="weekDay" data-i="${i}" style="--sc:${x ? scol(x.c) : 'var(--s2)'}">
      <span class="wr-d"><b>${WD_S[i]}</b>${i === today ? '<small>oggi</small>' : ''}</span>
      <span class="nx-ic">${x ? ic(skIc(x), 20, 1.9) : ic('sun', 20, 1.9)}</span>
      <span class="grow"><b>${x ? esc(x.name) : 'Riposo'}</b><small>${x ? `alle ${p.at || '18:30'}` : 'Recupero'}</small></span>
      <span class="wr-go">${ic('pencil', 15, 2)}</span></button>`; }).join('')}</div>
    <div class="circ-all wk-same" data-r="24"><span class="grow"><b>Tutte le settimane uguali</b><small>${CALW.same ? 'Spegni per alternare 4 settimane diverse' : 'Ogni settimana del mese è diversa'}</small></span>${switchHTML(CALW.same, 'data-act="wkSame" aria-label="Tutte le settimane uguali"')}</div>`;
}
// il foglio di un giorno: prima la scheda (solo quelle salvate), subito sotto l'ora (orari pronti o la tua)
const WK_TIMES = ['7:00', '8:00', '12:30', '17:30', '18:30', '19:30', '20:30'];
let WKD = null;
function sheetWeekDay(i) {
  const w = wkTpl(); const p = w[i]; WKD = { i, tr: wkSk(p) ? p.tr : '', at: p.at || '18:30' };
  openSheet({ title: WD_L[i], sub: CALW.same ? 'Ogni settimana' : `La ${(ui.wkN ?? wom(new Date())) + 1}ª settimana del mese`, body: `<div id="wkd-b">${weekDayBody()}</div>` });
}
function weekDayBody() {
  const list = activeSK();
  const pick = (id, ico, name, c) => `<button type="button" class="wpick tap ${WKD.tr === id ? 'on' : ''}" data-r="22" data-stroke data-act="wkPick" data-v="${id}" aria-pressed="${WKD.tr === id}" style="--sc:${c}"><span class="wp-ic">${ic(ico, 20, 1.9)}</span><b>${esc(name)}</b></button>`;
  const at = WKD.at; const custom = !WK_TIMES.includes(at);
  return `${pbox('Che allenamento', `<div class="wpicks">${pick('', 'sun', 'Riposo', 'var(--s2)')}${list.map((x) => pick(x.id, skIc(x), x.name, scol(x.c))).join('')}</div>`)}
    ${WKD.tr ? pbox('A che ora', `<div class="chips wk-times">${WK_TIMES.map((t) => `<button type="button" class="chip tap ${at === t ? 'on' : ''}" data-act="wkAt" data-v="${t}" aria-pressed="${at === t}">${t}</button>`).join('')}</div>
      <label class="wk-own ${custom ? 'on' : ''}" data-r="18" data-stroke><span>${ic('clock', 17, 2)}Un'altra ora</span><input type="time" id="wkd-at" value="${at.padStart(5, '0')}" step="300" aria-label="Un'altra ora"></label>`) : ''}
    <button type="button" class="btn green block tap" data-r="20" data-act="wkSave">${ic('check', 18, 2.4)}Salva</button>`;
}
function weekRedraw() { const b = $('#wkd-b'); if (!b) return; b.innerHTML = weekDayBody(); sqScan(b); }
function weekAfter(msg) {
  saveCalW(); closeSheet();
  if (DET?.kind === 'week') { const el = $('#mreel'); const y = el.scrollTop; renderDetail(); el.scrollTop = y; }
  if (part === 'mio' || part === 'schede') { const y = scrollY; RENDER[part](); scrollTo(0, y); }
  toast(msg);
}
// il mazzo non finisce mai: dopo l'ultima scheda c'è «Nuova scheda» (tratteggiata, uno stacco) e poi si
// ricomincia dalla prima. Davanti la scelta, sotto sbucano le due dopo, quella prima esce a sinistra.
function layoutDeck() {
  const cards = $$('#deck > .sk'); if (!cards.length) return; const n = cards.length; const i = ((ui.skI % n) + n) % n;
  // la prima volta (arrivando nella pagina) le schede sono già al loro posto: niente volo d'entrata
  const deck = $('#deck'); const first = !deck.dataset.laid; if (first) cards.forEach((c) => { c.style.transition = 'none'; });
  cards.forEach((c, k) => {
    let d = ((k - i) % n + n) % n; if (d === n - 1 && n > 2) d = -1;
    const b = Math.min(Math.max(d, 0), 3);
    c.style.transform = d < 0 ? 'translateX(-118%) rotate(-9deg)' : d === 0 ? 'none' : `translateY(${b * 15}px) scale(${1 - b * 0.05})`;
    c.style.opacity = d < 0 || d > 2 ? '0' : d === 2 ? '.6' : '1';
    c.style.zIndex = String(60 - (d < 0 ? 5 : d)); c.inert = d !== 0; c.classList.toggle('front', d === 0);
  });
  if (first) { deck.dataset.laid = '1'; void deck.offsetWidth; cards.forEach((c) => { c.style.transition = ''; }); }
  const t = $('#deck-n'); if (t) t.textContent = cards[i].dataset.sk === '+' ? 'Nuova' : `${i + 1} di ${n - 1}`;
}
function deckGo(k) {
  const n = $$('#deck > .sk').length; if (!n) return; k = ((k % n) + n) % n;
  if (k === ui.skI) { layoutDeck(); return; }
  ui.skI = k; layoutDeck(); navigator.vibrate?.(6);
  // il saltello: la scheda che arriva davanti fa un piccolo balzo
  const f = $('#deck > .sk.front');
  if (f && !reduce) f.animate([{ translate: '0 0' }, { translate: '0 -14px', offset: 0.35 }, { translate: '0 3px', offset: 0.7 }, { translate: '0 0' }], { duration: 700, delay: 120, easing: 'cubic-bezier(.3,.7,.4,1)' });
}
// trascinare la scheda davanti: a sinistra la dopo, a destra la prima (ai bordi resiste)
function deckDrag() {
  const deck = $('#deck'); if (!deck) return; let st = null;
  deck.addEventListener('pointerdown', (e) => { const c = e.target.closest('.sk.front'); if (!c || e.button) return; st = { x: e.clientX, y: e.clientY, c, moved: false, t: performance.now(), dx: 0 }; });
  deck.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { st.moved = true; st.c.setPointerCapture(e.pointerId); st.c.style.transition = 'none'; } else if (Math.abs(dy) > 10) { st = null; return; } else return; }
    st.dx = dx; st.c.style.transform = `translateX(${st.dx}px) rotate(${st.dx * 0.035}deg)`;
  });
  const end = () => {
    if (!st) return; const s2 = st; st = null; if (!s2.moved) return;
    s2.c.style.transition = ''; const v = s2.dx / Math.max(1, performance.now() - s2.t);
    // il clic che segue il trascinamento non deve aprire la scheda (se non arriva, il blocco si toglie da solo)
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 350);
    if (s2.dx < -70 || v < -0.6) deckGo(ui.skI + 1); else if (s2.dx > 70 || v > 0.6) deckGo(ui.skI - 1); else layoutDeck();
  };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
}

// =============================================================================
// LA SCHEDA — si apre sopra. In alto la card (sport, nome, quanto dura, «Inizia»), poi gli
// esercizi o i blocchi in ordine, cosa preparare prima e le ultime volte.
// La matita in alto la mette in modifica: nome, riordina, aggiungi, togli.
// =============================================================================
let DET = null; // { kind: 'sk'|'post', id }
function skDetail(s, pv = null) {
  const gym = isGym(s); const sp = SPORTS[s.sport] || SPORTS.altro; const E = pv ? false : ui.edit;
  const hist = ST.filter((h) => h.sk === s.id).slice(0, 4);
  const liveOn = LIVE?.stage === 'live' && LIVE.sk === s.id;
  return `<article class="meal mr-card sk-card ${liveOn && !E ? 'is-live' : ''}" data-r="32" style="--sc:${scol(s.c)}"><div class="meal-in">
      <div class="meal-top"><span class="eyebrow">${pv ? `Suggerita · ${esc(TPL_OBI.find(([x]) => x === pv)[1].toLowerCase())}` : sp.l}</span></div>
      <span class="sk-ic big">${ic(skIc(s), 30, 1.7)}</span>
      ${E ? `<input class="name-in" id="sk-name" value="${esc(s.name)}" maxlength="40" aria-label="Nome della scheda" autocomplete="off">` : `<h2 class="meal-name">${esc(s.name)}</h2>`}
      <div class="mr-chips ${E ? 'edit' : ''}"><span class="chip-time num">${ic('clock', 14, 2)}circa ${estMin(s)} min</span><span class="chip-time num">${nItems(s)} ${gym ? (nItems(s) === 1 ? 'esercizio' : 'esercizi') : (nItems(s) === 1 ? 'blocco' : 'blocchi')}</span>${gym ? `<span class="chip-time num">${nSets(s)} serie</span>` : ''}</div>
      ${E ? `<div class="sk-col"><span>Colore</span>${swatchesHTML(s.c, 'skC')}</div><div class="sk-col"><span>Icona</span>${iconsHTML(skIc(s), 'skIc')}</div>` : pv ? `<p class="tpl-note">${esc(s.note)}</p><div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="nsTpl" data-k="${pv}">${ic('plus', 18, 2.4)}Usa questa scheda</button></div>` : `<div class="meal-acts">${liveOn ? `<button type="button" class="btn ink tap" data-r="20" data-act="resume">${ic('play', 18)}Torna all'allenamento</button>` : `<button type="button" class="btn ink tap" data-r="20" data-act="start" data-id="${s.id}" ${s.items.length ? '' : 'disabled'}>${ic('play', 18)}Inizia</button>`}</div>`}
    </div></article>
    <section class="mr-sec" data-r="28"><h3 class="title">${gym ? 'Gli esercizi' : 'La sequenza'}</h3>${E ? '<p class="sub">Trascina per cambiare l\'ordine</p>' : ''}
      ${E && !s.items.some((x) => x.warm) ? `<button type="button" class="xwarm tap tap-soft" data-r="20" data-act="xWarm"><span class="n w">${ic('flame', 16, 2)}</span><span class="grow"><b>Aggiungi il riscaldamento</b><small>Va in cima: a tempo o a ripetizioni, come un esercizio</small></span>${ic('plus', 18, 2.4)}</button>` : ''}
      <div class="xrows" id="xrows">${s.items.map((x, k) => `<div class="xrow ${E ? '' : 'tap tap-soft'}" data-r="20" data-row="${x.id}" ${E ? '' : `role="button" tabindex="0" data-act="xInfo" data-id="${x.id}"`}>
          ${E ? `<span class="handle" role="button" aria-label="Trascina per spostare ${esc(x.name)}">${ic('grip', 20, 2)}</span>` : `<span class="n ${x.warm ? 'w' : ''}">${x.warm ? ic('flame', 16, 2) : k + 1 - (s.items[0]?.warm ? 1 : 0)}</span>`}
          <span class="grow" ${E ? `data-act="xEdit" data-id="${x.id}" role="button" tabindex="0"` : ''}><b>${esc(x.name)}</b><small>${esc(itemQ(x, gym))}</small></span>
          ${E ? `<button type="button" class="x rm-x tap" data-act="xDel" data-id="${x.id}" aria-label="Togli ${esc(x.name)}">${ic('x', 16, 2.4)}</button>` : ic('chevR', 18, 2)}
        </div>`).join('') || `<p class="sub" style="margin:0 4px 6px">Ancora niente: ${gym ? 'aggiungi il primo esercizio' : 'aggiungi il primo blocco (es. 10 vasche, 5 km, slalom tra i coni)'}.</p>`}</div>
      ${E ? `<div class="xrows-acts"><button type="button" class="btn tonal block tap" data-r="20" data-act="xAdd">${ic('plus', 18, 2.4)}${gym ? 'Aggiungi un esercizio' : 'Aggiungi un blocco'}</button>${gym ? '' : `<button type="button" class="btn tonal block tap" data-r="20" data-act="xCirc">${ic('timer', 18, 2.2)}Aggiungi un circuito</button>`}</div>` : ''}</section>
    ${E ? `<section class="mr-sec" data-r="28"><h3 class="title">Prima di iniziare</h3><p class="sub">Cosa preparare: lo vedi quando tocchi Inizia</p>
      <div class="tk-list">${(s.tasks || []).filter(Boolean).map((t, k) => `<div class="tk-i"><span class="check sm" aria-hidden="true">${checkSvg(13)}</span><span class="grow">${esc(t)}</span><button type="button" class="tk-x rm-x tap" data-act="tkDel" data-k="${k}" aria-label="Togli ${esc(t)}">${ic('x', 15, 2.2)}</button></div>`).join('')}</div>
      <div class="sub-add tk-add"><input class="input" id="tk-new" maxlength="60" placeholder="Es. borraccia, asciugamano" autocomplete="off" enterkeyhint="done" aria-label="Una cosa da fare"><button type="button" class="ib tap" data-r="14" data-act="tkAdd" aria-label="Aggiungi">${ic('plus', 20, 2.4)}</button></div></section>` : ''}
    ${s.tasks?.length && !E ? `<section class="mr-sec" data-r="28"><h3 class="title">Prima di iniziare</h3>${s.tasks.map((t, k) => { const on = TASKS.has(`${s.id}:${k}`); return `<div class="sub-i ${on ? 'done' : ''}"><button type="button" class="sub-tg" data-act="skTask" data-k="${s.id}:${k}" aria-pressed="${on}"><span class="check sm ${on ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(t)}</b></span></button></div>`; }).join('')}</section>` : ''}
    ${E || pv ? '' : `<section class="mr-sec" data-r="28"><h3 class="title">Le ultime volte</h3>${hist.length ? hist.map(histRow).join('') : '<p class="sub" style="margin:-4px 2px 4px">Ancora mai fatta.</p>'}</section>`}
    ${E ? `<button type="button" class="btn green block tap" data-r="20" data-act="editDone">${ic('check', 18, 2.4)}Fatto</button>` : ''}`;
}
// com'è andata rispetto alla volta prima con la stessa scheda: palestra = quanto hai sollevato in tutto,
// sport = quanta strada (o vasche), altrimenti uguale. ↑ meglio, ↓ peggio, = più o meno uguale
function trendOf(h) {
  const prev = ST.slice(ST.indexOf(h) + 1).find((x) => x.sk && x.sk === h.sk); if (!prev) return null;
  // con il dettaglio degli esercizi: quanti sono andati meglio e quanti peggio (niente «volume»)
  if (h.ex?.length && prev.ex?.length) { const n = h.ex.reduce((m, e) => { const t = exCmp(h, e).t; return m + (t === 'up' ? 1 : t === 'down' ? -1 : 0); }, 0); return n > 0 ? 'up' : n < 0 ? 'down' : 'equal'; }
  const key = h.vol && prev.vol ? 'vol' : h.dist && prev.dist ? 'dist' : h.metri && prev.metri ? 'metri' : null; if (!key) return 'equal';
  const r = h[key] / prev[key]; return r > 1.02 ? 'up' : r < 0.98 ? 'down' : 'equal';
}
const TREND_L = { up: 'meglio della volta prima', down: 'meno della volta prima', equal: 'come la volta prima' };
const histRow = (h) => { const t = trendOf(h); return `<button type="button" class="hrow hbtn tap tap-soft" data-act="hist" data-id="${h.id}"><span class="ico" style="background:${scol(h.c)}">${ic((SPORTS[h.sport] || SPORTS.altro).ic, 18, 1.9)}</span><span class="grow"><b>${esc(h.d)}</b><small>${esc(h.name)}${h.done === false ? ' · non completo' : ''}</small></span><span class="v">${h.min} min</span>${t ? `<span class="trend ${t}" title="${TREND_L[t]}" aria-label="${TREND_L[t]}">${ic(t, 15, 2.6)}</span>` : '<span class="trend none"></span>'}</button>`; };
const FEEL = ['', 'Male', 'Così così', 'Normale', 'Bene', 'Benissimo'];
// cosa resta di ogni esercizio nello storico: le serie (kg, ripetizioni o tempo), saltato o no, la nota
const exOf = (L) => L.items.filter((x) => !x.warm).map((x) => ({ name: x.name, kind: x.kind, unit: x.unit || '', target: x.target, done: doneOf(x) && !x.skipped, skipped: Boolean(x.skipped), added: Boolean(x.added), note: (x.note || '').trim(),
  sets: x.sets.map((o) => ({ kg: o.kg, reps: o.reps, done: Boolean(o.done), skip: Boolean(o.skip), add: Boolean(o.add), lap: o.lap ?? null })) }));
const exDone = (e) => e.sets.filter((o) => o.done);
const exBest = (e) => Math.max(0, ...exDone(e).map((o) => Number(o.kg) || 0));
const exTot = (e) => exDone(e).reduce((n, o) => n + (parseFloat(String(o.reps).replace(',', '.')) || 0), 0);
// la volta prima in cui hai fatto lo stesso esercizio (in qualsiasi scheda)
function exPrev(h, name) { for (const p of ST.slice(ST.indexOf(h) + 1)) { const e = p.ex?.find((y) => y.name === name && exDone(y).length); if (e) return { p, e }; } return null; }
// meglio o peggio: prima il peso più alto, se è uguale quante ripetizioni (o secondi) in tutto
function exCmp(h, e) {
  if (e.skipped) return { t: null, txt: 'Saltato' };
  if (!e.sets.length) return { t: null, txt: e.done ? 'Fatto' : 'Non fatto' };
  if (!exDone(e).length) return { t: null, txt: 'Non fatto' };
  const pv = exPrev(h, e.name); if (!pv) return { t: null, txt: 'La prima volta che lo registri' };
  const b1 = exBest(e); const b0 = exBest(pv.e); const r1 = exTot(e); const r0 = exTot(pv.e);
  const u = e.unit === 's' ? ' secondi' : e.unit === 'm' ? ' minuti' : ' ripetizioni';
  if (b1 && b0 && b1 !== b0) return { t: b1 > b0 ? 'up' : 'down', txt: `${b1 > b0 ? '+' : '−'}${fmtN(Math.abs(b1 - b0))} kg rispetto alla volta prima (${fmtN(b0)} kg)` };
  if (r1 !== r0) return { t: r1 > r0 ? 'up' : 'down', txt: `${r1 > r0 ? '+' : '−'}${fmtN(Math.abs(r1 - r0))}${u} in tutto rispetto alla volta prima` };
  return { t: 'equal', txt: 'Come la volta prima' };
}
const setTxt = (e, o) => (e.kind === 'gym' ? `${o.kg !== '' && o.kg != null ? `${fmtN(o.kg)} kg × ` : ''}${esc(o.reps || '–')}${e.unit ? ` ${e.unit}` : ''}` : o.lap != null ? mmss(o.lap) : 'fatto');
// una sessione, esercizio per esercizio: cosa hai fatto davvero (anche quelli saltati o aggiunti
// e le serie in più), con le serie una sotto l'altra e il confronto con la volta prima
function exHTML(h) {
  return h.ex.map((e) => {
    const c = exCmp(h, e); const tag = e.skipped ? '<span class="hx-tag sk">Saltato</span>' : e.added ? '<span class="hx-tag add">Aggiunto</span>' : !exDone(e).length && e.sets.length ? '<span class="hx-tag sk">Non fatto</span>' : !e.done ? '<span class="hx-tag sk">Non finito</span>' : '';
    const gym = e.kind === 'gym'; const timed = Boolean(e.unit);
    const dn = e.sets.filter((o) => o.done); const miss = e.sets.length - dn.length;
    const rows = dn.map((o, k) => `<div class="hx-r"><span class="n">${k + 1}</span>
        ${gym && !timed ? `<span class="v">${o.kg !== '' && o.kg != null ? `${fmtN(o.kg)}<em>kg</em>` : '–'}</span>` : ''}
        <span class="v">${gym ? `${esc(o.reps || '–')}<em>${timed ? (e.unit === 'm' ? 'min' : 's') : 'rip.'}</em>` : o.lap != null ? mmss(o.lap) : '–'}</span>
        <span class="s">${o.add ? 'in più' : ''}</span></div>`).join('');
    return `<div class="hx" data-r="22"><div class="hx-h"><b>${esc(e.name)}</b>${tag}${c.t ? `<span class="trend ${c.t}" aria-label="${esc(c.txt)}">${ic(c.t, 15, 2.6)}</span>` : ''}</div>
      ${dn.length ? `<div class="hx-t">${rows}</div>${miss && !e.skipped ? `<p class="hx-cmp">${miss === 1 ? '1 serie non fatta' : `${miss} serie non fatte`}</p>` : ''}<p class="hx-cmp">${esc(c.txt)}</p>`
        : e.sets.length ? '' : `<p class="hx-cmp">${e.done ? 'Fatto' : 'Non fatto'}${e.target ? ` · ${esc(e.target)}` : ''}</p>`}${e.note ? `<p class="hx-note">${ic('pencil', 13, 2)}${esc(e.note)}</p>` : ''}</div>`;
  }).join('');
}
// le ultime volte di un esercizio (nel «Come si fa»)
function exLogHTML(name) {
  const log = ST.map((h) => ({ h, e: h.ex?.find((y) => y.name === name && exDone(y).length) })).filter((r) => r.e).slice(0, 4);
  if (!log.length) return '';
  return pbox('Le ultime volte', log.map(({ h, e }) => { const c = exCmp(h, e); return `<div class="hx"><div class="hx-h"><b>${esc(h.d)} · ${esc(h.name)}</b>${c.t ? `<span class="trend ${c.t}">${ic(c.t, 15, 2.6)}</span>` : ''}</div><div class="hx-sets">${exDone(e).map((o) => `<span>${setTxt(e, o)}</span>`).join('')}</div>${e.note ? `<p class="hx-note">«${esc(e.note)}»</p>` : ''}</div>`; }).join(''));
}
// ---- i video che ti fai durante l'allenamento: restano nel telefono (IndexedDB), non solo per oggi
const VDB = (() => {
  let p = null;
  const db = () => (p ||= new Promise((ok, ko) => { const r = indexedDB.open('livness-video', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }));
  const run = async (mode, fn) => { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction('v', mode); const q = fn(t.objectStore('v')); t.oncomplete = () => ok(q?.result); t.onerror = () => ko(t.error); }); };
  return { add: (v) => run('readwrite', (st) => st.put(v)), all: () => run('readonly', (st) => st.getAll()).then((a) => a || []), del: (id) => run('readwrite', (st) => st.delete(id)) };
})();
const VURL = new Map();
const vDate = (t) => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
function vidTag(v) {
  let u = VURL.get(v.id); if (!u) { u = URL.createObjectURL(v.blob); VURL.set(v.id, u); }
  return `<figure>${v.video ? `<video src="${u}" controls playsinline preload="metadata"></video>` : `<img src="${u}" alt="">`}<figcaption>${vDate(v.at)}${v.sk ? ` · ${esc(v.sk)}` : ''}</figcaption></figure>`;
}
async function sheetVideos() {
  openSheet({ title: 'I miei video', sub: 'Quelli che ti fai durante gli allenamenti, divisi per esercizio', body: '<div id="vids-b"><p class="sub" style="margin:0 2px">Un attimo…</p></div>' });
  let all = []; try { all = await VDB.all(); } catch {}
  const b = $('#vids-b'); if (!b) return;
  if (!all.length) { b.innerHTML = '<p class="sub" style="margin:0 2px">Ancora nessun video. Durante un allenamento tocca la fotocamera sul box colorato dell\'esercizio: il video finisce qui, nello storico di quel giorno e in «Come si fa».</p>'; return; }
  const by = {}; all.sort((a, z) => z.at - a.at).forEach((v) => { (by[v.name] ||= []).push(v); });
  b.innerHTML = Object.entries(by).map(([n, vs]) => `<div class="vid-g"><p>${esc(n)} <small>· ${vs.length}</small></p><div class="vids">${vs.map(vidTag).join('')}</div></div>`).join('');
}
// LE FOTO E I VIDEO DEGLI ALLENAMENTI — quelli che ti fai durante una seduta (la fotocamera sul box dell'esercizio)
// restano nel telefono e li ritrovi qui, nelle Schede, divisi per esercizio. Toccandone uno: lo guardi, lo mandi a chi
// ti segue (il trainer lo vede solo quando glielo mandi tu) o lo elimini. Sono cose tue: non si pubblicano.
// Con tante foto non si fa confusione: fuori, una cartella per scheda (quante sono e «+N» se ce ne sono di nuove
// che non hai ancora visto); dentro la scheda gli esercizi che hanno foto; dentro l'esercizio le foto e i video con la data.
let MEDIA = [];
let MD = { sk: null, ex: null }; // dove sei: la scheda e l'esercizio aperti
const MD_SEEN_KEY = 'livness-media-visti';
let MD_SEEN = load(MD_SEEN_KEY, null);
const mdSeen = (v) => !MD_SEEN || MD_SEEN.includes(v.id);
const mdMark = (vs) => { MD_SEEN ||= []; let ch = false; vs.forEach((v) => { if (!MD_SEEN.includes(v.id)) { MD_SEEN.push(v.id); ch = true; } }); if (ch) save(MD_SEEN_KEY, MD_SEEN); };
const mdSkOf = (v) => v.sk || 'Senza scheda';
const mdCount = (vs) => { const nv = vs.filter((v) => v.video).length; const nf = vs.length - nv; return [nf ? `${nf} foto` : '', nv ? `${nv} video` : ''].filter(Boolean).join(' e '); };
const mdUrl = (v) => { let u = VURL.get(v.id); if (!u) { u = URL.createObjectURL(v.blob); VURL.set(v.id, u); } return u; };
const mdThumb = (v, cls = 'md-th') => `<span class="${cls}" data-r="12">${v.video ? `<video src="${mdUrl(v)}#t=0.1" muted playsinline preload="metadata"></video>` : `<img src="${mdUrl(v)}" alt="">`}</span>`;
const mdNew = (vs) => { const n = vs.filter((v) => !mdSeen(v)).length; return n ? `<span class="md-new num">+${n}</span>` : ''; };
const mdGroup = (vs, f) => { const by = {}; vs.forEach((v) => { (by[f(v)] ||= []).push(v); }); return Object.entries(by); };
function mediaFill() {
  VDB.all().then((all) => {
    MEDIA = all.sort((a, z) => z.at - a.at); if (MD_SEEN == null) { MD_SEEN = MEDIA.map((v) => v.id); save(MD_SEEN_KEY, MD_SEEN); }
    const b = $('#md-b'); const sm = $('#md-sum'); if (!b) return;
    const nNew = MEDIA.filter((v) => !mdSeen(v)).length;
    if (sm) sm.innerHTML = MEDIA.length ? `${MEDIA.length} ${MEDIA.length === 1 ? 'foto o video' : 'foto e video'}${nNew ? ` · <b class="md-new-t">${nNew} ${nNew === 1 ? 'nuovo' : 'nuovi'}</b>` : ''}` : 'Quelli che ti fai durante gli allenamenti';
    if (!MEDIA.length) { b.innerHTML = '<p class="sub" style="margin:0 2px">Ancora niente. Durante un allenamento tocca la fotocamera sul box dell\'esercizio: la foto o il video finisce qui, nella cartella della scheda.</p>'; return; }
    b.innerHTML = `<div class="md-fs">${mdGroup(MEDIA, mdSkOf).map(([n, vs]) => { const t = SK.find((x) => x.name === n);
      return `<button type="button" class="md-f tap tap-soft" data-r="20" data-act="mdSk" data-n="${esc(n)}" style="--sc:${t ? scol(t.c) : 'var(--s3)'}"><span class="md-fi">${ic(t ? skIc(t) : 'camera', 18, 2)}</span>
        <span class="grow"><b>${esc(n)}</b><small>${mdCount(vs)} · ${mdGroup(vs, (v) => v.name).length} ${mdGroup(vs, (v) => v.name).length === 1 ? 'esercizio' : 'esercizi'}</small></span>${mdNew(vs)}${mdThumb(vs[0])}${ic('chevR', 16, 2.2)}</button>`; }).join('')}</div>`;
    sqScan(b);
  }).catch(() => { const b = $('#md-b'); if (b) b.innerHTML = '<p class="sub" style="margin:0 2px">Questo telefono non riesce a tenere le foto e i video.</p>'; });
}
// dentro la scheda: gli esercizi con le foto
function sheetMdSk(n) {
  MD = { sk: n, ex: null }; const vs = MEDIA.filter((v) => mdSkOf(v) === n); if (!vs.length) { closeSheet(); return; }
  const g = mdGroup(vs, (v) => v.name);
  openSheet({ title: esc(n), sub: `${mdCount(vs)} · ${g.length} ${g.length === 1 ? 'esercizio' : 'esercizi'}`,
    body: `<div class="md-fs">${g.map(([e, xs]) => `<button type="button" class="md-f tap tap-soft" data-r="20" data-act="mdEx" data-n="${esc(e)}">${mdThumb(xs[0], 'md-th lg')}
      <span class="grow"><b>${esc(e)}</b><small>${mdCount(xs)} · l'ultimo il ${vDate(xs[0].at)}</small></span>${mdNew(xs)}${ic('chevR', 16, 2.2)}</button>`).join('')}</div>` });
}
// dentro l'esercizio: le foto e i video, con la data (i più recenti prima); visti, il «+N» sparisce
function sheetMdEx(n, e) {
  MD = { sk: n, ex: e }; const vs = MEDIA.filter((v) => mdSkOf(v) === n && v.name === e); if (!vs.length) { sheetMdSk(n); return; }
  openSheet({ title: esc(e), sub: `${esc(n)} · ${mdCount(vs)}`, back: 'mdBack',
    body: `<div class="md-grid">${vs.map((v) => `<button type="button" class="md-gi tap" data-act="mdOpen" data-id="${v.id}" aria-label="${v.video ? 'Video' : 'Foto'} del ${vDate(v.at)}">
      <span class="md-gm" data-r="16">${v.video ? `<video src="${mdUrl(v)}#t=0.1" muted playsinline preload="metadata"></video><i>${ic('play', 10, 2.6)}</i>` : `<img src="${mdUrl(v)}" alt="">`}${mdSeen(v) ? '' : '<em class="md-nb">Nuovo</em>'}${v.sent ? `<span class="sent">${ic('check', 11, 3)}</span>` : ''}</span>
      <small>${vDate(v.at)}</small></button>`).join('')}</div>` });
  if (vs.some((v) => !mdSeen(v))) { mdMark(vs); mediaFill(); }
}
function sheetMedia(id) {
  const v = MEDIA.find((x) => x.id === id); if (!v) return; const u = mdUrl(v); MD = { sk: mdSkOf(v), ex: v.name, one: id };
  let pros = []; try { pros = JSON.parse(localStorage.getItem('livness-miei-pro') || 'null') ?? (NUOVO ? [] : ['Giulia Rossi', 'Marco Bianchi']); } catch {}
  const pt = pros.map(proFind).filter(Boolean).find((x) => x.k !== 'nutri') || pros.map(proFind).filter(Boolean)[0];
  openSheet({ title: `${v.video ? 'Video' : 'Foto'} · ${esc(v.name)}`, sub: `${vDate(v.at)}${v.sk ? ` · ${esc(v.sk)}` : ''}`, back: 'mdBack',
    body: `${v.video ? `<video class="md-big" src="${u}" controls playsinline></video>` : `<img class="md-big" src="${u}" alt="">`}
      ${pt ? `<button type="button" class="btn ${v.sent ? 'tonal' : 'green'} block tap" data-r="20" data-act="mdSend" data-id="${v.id}" data-n="${esc(pt.n)}">${v.sent ? `${ic('check', 18, 2.4)}Mandato a ${esc(pt.n.split(' ')[0])}` : `${ic('send', 18, 2)}Manda a ${esc(pt.n.split(' ')[0])}`}</button>` : ''}
      <button type="button" class="btn danger block tap" data-r="20" data-act="mdDel" data-id="${v.id}">Elimina</button>` });
}
function histVideos(h) { if (!h.sid) return; VDB.all().then((all) => { const vs = all.filter((v) => v.sid === h.sid); const b = $('#hist-v'); if (vs.length && b) b.innerHTML = pbox('I video', `<div class="vids">${vs.map(vidTag).join('')}</div>`); }).catch(() => {}); }
function infoVideos(name) { VDB.all().then((all) => { const vs = all.filter((v) => v.name === name).sort((a, z) => z.at - a.at).slice(0, 6); const b = $('#info-v'); if (vs.length && b) b.innerHTML = pbox('I tuoi video', `<div class="vids">${vs.map(vidTag).join('')}</div>`); }).catch(() => {}); }
function sheetHist(id) {
  const h = ST.find((x) => x.id === id); if (!h) return; const t = trendOf(h); const exN = h.ex?.length ? h.ex.filter((e) => e.done).length : 0;
  const st = [['Durata', `${h.min}<em>min</em>`], h.sets ? ['Serie', h.sets] : null, h.ex?.length ? ['Esercizi', `${exN}<em>di ${h.ex.length}</em>`] : null, h.dist ? ['Distanza', `${fmtN(h.dist)}<em>km</em>`] : null, h.metri ? ['Metri', fmtK(h.metri)] : null, h.dplus ? ['Dislivello', `${fmtK(h.dplus)}<em>m</em>`] : null].filter(Boolean);
  openSheet({ title: esc(h.name), sub: `${esc(h.d)}${h.done === false ? ' · non completo' : ''}`,
    body: `<div class="stats">${st.map(([k, v]) => `<div class="stat s2" data-r="22"><small>${k}</small><b class="num">${v}</b></div>`).join('')}</div>
      ${t ? `<div class="advice" data-r="18">${ic(t, 18, 2.4)}<span>${TREND_L[t][0].toUpperCase()}${TREND_L[t].slice(1)}${h.ex?.length ? ', esercizio per esercizio' : h.vol ? ' (il peso sollevato in tutto)' : h.dist ? ' (la strada fatta)' : ''}.</span></div>` : ''}
      ${h.ex?.length ? `<h3 class="title hx-title">Cosa hai fatto</h3><div class="hxs">${exHTML(h)}</div>` : ''}
      <div id="hist-v"></div>
      ${h.feel || h.energy || h.note ? pbox('Com\'è andata', `${h.feel ? `<div class="kv"><span class="k"><b>Com'è andata</b></span><span class="v">${FEEL[h.feel]}</span></div>` : ''}${h.energy ? `<div class="kv"><span class="k"><b>Energia dopo</b></span><span class="v">${h.energy} di 5</span></div>` : ''}${h.note ? `<p class="ptxt">«${esc(h.note)}»</p>` : ''}`) : ''}
      <button type="button" class="btn danger block tap" data-r="20" data-act="histDel" data-id="${h.id}">${ic('trash', 18, 2)}Elimina dallo storico</button>` });
  histVideos(h);
}
const TASKS = new Set(load('livness-all-task', []));

// i filtri: Tutte, Palestra, poi gli sport che hai
function listPage(inline = false) {
  const all = orderedSK(); const sports = [...new Set(all.filter((x) => !isGym(x)).map((x) => x.sport))];
  const F = [['', 'Tutte', () => true], ['fav', 'Preferite', (x) => x.fav], ['gym', 'Palestra', (x) => isGym(x)], ...sports.map((k) => [k, (SPORTS[k] || SPORTS.altro).l, (x) => x.sport === k])];
  const cur = F.find(([k]) => k === ui.lf) || F[0]; const list = all.filter(cur[2]);
  return `<header class="lst-h ${inline ? 'sa-h' : ''}">${inline ? '<h2 class="title">Le tue schede</h2>' : '<h1 class="display">Le tue schede</h1>'}</header>
    <div class="chips scroll">${F.map(([k, l, f]) => `<button type="button" class="chip tap ${cur[0] === k ? 'on' : ''}" data-act="lf" data-v="${k}" aria-pressed="${cur[0] === k}">${l}<span class="n">${all.filter(f).length}</span></button>`).join('')}</div>
    <div class="lst">${list.map((x) => { const sp = SPORTS[x.sport] || SPORTS.altro; return `<div class="lwrap"><button type="button" class="lrow tap tap-soft" data-r="26" data-act="openSk" data-id="${x.id}" data-sk="${x.id}" style="--sc:${scol(x.c)}"><span class="nx-ic">${ic(skIc(x), 22, 1.9)}</span><span class="grow"><small>${sp.l}${x.id === NEXT.id ? ` · ${NEXT.when.toLowerCase()}` : ''}</small><b>${esc(x.name)}</b><em>${skMeta(x)}</em></span></button>
        <button type="button" class="lfav tap ${x.fav ? 'on' : ''}" data-act="skFav" data-id="${x.id}" aria-pressed="${Boolean(x.fav)}" aria-label="${x.fav ? 'Togli dalle preferite' : 'Metti tra le preferite'}">${ic('star', 20, 2)}</button></div>`; }).join('')}
      <button type="button" class="lrow add tap" data-act="newSk"><span class="nx-ic">${ic('plus', 22, 2.2)}</span><span class="grow"><b>Nuova scheda</b></span></button></div>`;
}
function detailHTML() { if (DET.kind === 'list') return listPage(); if (DET.kind === 'week') return weekPage(); return DET.kind === 'tpl' ? skDetail(tplSk(DET.id), DET.id) : DET.kind === 'sk' ? skDetail(sk(DET.id)) : DET.kind === 'pub' ? pubPage() : postDetail(allPosts().find((p) => p.id === DET.id)); }
function renderDetail() {
  const el = $('#mreel'); el.innerHTML = `<div class="mr">${detailHTML()}</div>`; sqScan(el);
  if (DET.kind === 'sk' && ui.edit) dragList($('#xrows'), (rows) => { const s = sk(DET.id); s.items = rows.map((r) => s.items.find((x) => x.id === r.dataset.row)); saveSK(); });
  detActions();
}
function detActions() {
  nbPub(DET?.kind === 'pub', 'pbGo', 'Pubblica');
  if (!DET) return;
  if (DET.kind === 'week') { setTopActions([{ ic: 'plus', label: 'Nuova scheda', act: 'newSk' }, { ic: 'calendar', label: 'Calendario', act: 'topCal' }], false); refreshSegs($('#mreel')); return; }
  if (DET.kind === 'list') { setTopActions([{ ic: 'plus', label: 'Nuova scheda', act: 'newSk' }, { ic: 'more', label: 'Storico e archiviate', act: 'menuMio' }], false); return; }
  if (DET.kind === 'pub') { setTopActions([{ ic: 'archive', label: 'Salva e archivia: lo tieni da parte, senza pubblicarlo', act: 'pbArch' }, { ic: 'more', label: 'Altro', act: 'pubMore' }], false); return; }
  if (DET.kind === 'tpl') { setTopActions([], false); return; }
  if (DET.kind === 'sk') setTopActions([{ ic: 'pencil', label: ui.edit ? 'Fine modifica' : 'Modifica la scheda', act: 'edit', on: ui.edit }, { ic: 'more', label: 'Altro della scheda', act: 'menuSk' }], false);
  else { const on = PLA.fav.includes(DET.id); const ar = PLA.hide.includes(DET.id); setTopActions([{ ic: 'star', label: on ? 'Togli dai salvati' : 'Salva', act: 'star', on }, { ic: 'archive', label: ar ? 'Togli dagli archiviati' : 'Archivia', act: 'postArch', on: ar }], false); }
}
// le pagine che si aprono una sull'altra (elenco → scheda → …): «indietro» torna a quella prima
let DSTACK = [];
function openDetail(kind, id, edit = false, push = true) {
  if (DET) { saveName(); DSTACK.push({ ...DET, edit: ui.edit, y: $('#mreel').scrollTop }); }
  if (push) navPush(detBack);
  DET = { kind, id }; ui.edit = edit;
  const el = $('#mreel'); el.scrollTop = 0; renderDetail();
  el.classList.add('on'); document.documentElement.style.overflow = 'hidden';
  document.documentElement.classList.add('det-on'); $('#b-back').classList.add('on');
  if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 60 + k * 70, easing: SPRING_SOFT, fill: 'backwards' }));
  if (edit) setTimeout(() => $('#sk-name')?.focus({ preventScroll: true }), 500);
}
function closeDetailQuiet() { navDrop((f) => f === detBack); DSTACK = []; const el = $('#mreel'); el.classList.remove('on'); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('det-on'); $('#b-back').classList.remove('on'); queueMicrotask(topBackSync); DET = null; nbPub(false); setTopActions(TOP[part](), false); }
// indietro di un passo: la pagina di prima, oppure si chiude
function detBack() {
  if (LIVE_OPEN) { closeLiveV(); return; }
  if (DSTACK.length) { saveName(); const prev = DSTACK.pop(); DET = { kind: prev.kind, id: prev.id }; ui.edit = prev.edit; renderDetail(); $('#mreel').scrollTop = prev.y || 0;
    if (!reduce) [...$('.mr', $('#mreel')).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: k * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); return; }
  closeDetailV();
}
// chiusa dal codice: tutte le pagine aperte, e i loro passi nella cronologia
function closeDetail() { if (!$('#mreel').classList.contains('on')) return; navDrop((f) => f === detBack); DSTACK = []; closeDetailV(); }
function closeDetailV() {
  const el = $('#mreel'); if (!el.classList.contains('on')) return;
  saveName(); DSTACK = [];
  el.classList.remove('on'); document.documentElement.style.overflow = ''; nbPub(false);
  document.documentElement.classList.remove('det-on'); $('#b-back').classList.remove('on'); queueMicrotask(topBackSync);
  DET = null; ui.edit = false;
  if (typeof FROM_HOME !== 'undefined' && FROM_HOME && !LIVE_OPEN) { goHome(); return; }
  RENDER[part](); setTopActions(TOP[part](), false);
}
function saveName() { const inp = $('#sk-name'); if (!inp || DET?.kind !== 'sk') return; const s = sk(DET.id); if (!s) return; const v = inp.value.trim(); if (v && v !== s.name) { s.name = v; saveSK(); } readTasks(s); }
// le cose da fare prima di iniziare, lette dai campi (le vuote si tolgono quando chiudi la modifica)
function readTasks(s) { const v = $('#tk-new')?.value.trim(); if (v) { (s.tasks ||= []).push(v); $('#tk-new').value = ''; } s.tasks = (s.tasks || []).filter(Boolean); saveSK(); }
function toggleEdit(force) {
  saveName(); ui.edit = force ?? !ui.edit;
  const el = $('#mreel'); const y = el.scrollTop; renderDetail(); el.scrollTop = y;
  if (!reduce) $$('#xrows > *').forEach((r, k) => r.animate([{ opacity: 0.4, transform: `translateX(${ui.edit ? -10 : 10}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: k * 30, easing: 'cubic-bezier(.2,.8,.2,1)' }));
  if (!ui.edit) toast('Scheda salvata');
}

// ---- un esercizio: come si esegue, il peso delle ultime volte ---------------------------------
const MYV = {}; // i video e le foto che ti fai durante l'allenamento (per oggi)
const ytUrl = (name) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} esecuzione corretta`)}`;
function sheetInfo(s, x) {
  const gym = isGym(s); const kg = KG[x.name]; const reps = LASTREPS[x.name];
  const max = kg ? Math.max(...kg) : 0; const m = muscleOf(x.name); const mine = MYV[x.name] || [];
  openSheet({ title: esc(x.name), sub: esc([GROUP[x.name], itemQ(x, false)].filter(Boolean).join(' · ')),
    body: `${x.warm ? pbox('I passi', `<div class="keyp">${x.steps.map((t, k) => `<div data-r="16"><i>${k + 1}</i><span>${esc(t)}</span></div>`).join('')}</div>`) : ''}
      ${!x.warm && (m.p.length || m.s.length) ? pbox('I muscoli', muscleMap(x.name)) : ''}
      ${x.warm ? '' : pbox('Il video', `<a class="vid tap" data-r="18" href="${ytUrl(x.name)}" target="_blank" rel="noopener"><span class="vid-p">${ic('play', 22)}</span><span class="grow"><b>Guarda come si fa</b><small>Video di spiegazione</small></span>${ic('chevR', 18, 2)}</a>
        ${mine.length ? `<div class="myv">${mine.map((v) => (v.video ? `<video src="${v.src}" controls playsinline></video>` : `<img src="${v.src}" alt="">`)).join('')}</div>` : ''}`)}
      ${x.warm ? '' : pbox(gym ? 'Come si esegue' : 'Come si fa', `<div class="keyp">${kpOf(x).map((t, k) => `<div data-r="16"><i>${k + 1}</i><span>${esc(t)}</span></div>`).join('')}</div>`)}
      ${kg ? pbox('Il peso, le ultime sei volte', `<div class="bars">${kg.map((v) => `<span><i style="height:${Math.round(18 + ((v - Math.min(...kg)) / Math.max(1, max - Math.min(...kg))) * 46)}px"></i>${fmtN(v)}</span>`).join('')}</div>${reps ? `<p class="bars-l">La volta scorsa ${fmtN(kg.at(-1))} kg × ${reps.join(', ')}</p>` : ''}`) : ''}
      ${x.warm ? '' : exLogHTML(x.name)}<div id="info-v"></div>` });
  if (!x.warm) infoVideos(x.name);
}
// ---- modifica un esercizio o un blocco -------------------------------------------------------
function stepperHTML(key, label, sub, v, fmt) { return `<div class="stepper" data-r="18"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="ctl"><button type="button" class="ib tap" data-act="step" data-k="${key}" data-d="-1" aria-label="Meno">${ic('minus', 18, 2.2)}</button><span class="v" id="st-${key}">${fmt(v)}</span><button type="button" class="ib tap" data-act="step" data-k="${key}" data-d="1" aria-label="Più">${ic('plus', 18, 2.2)}</button></span></div>`; }
const STEP = { sets: [1, 12, 1, (v) => String(v)], rest: [0, 300, 15, (v) => (v ? fmtRest(v) : 'niente')] };
// cosa si misura in un esercizio o in un blocco: così l'app capisce (30 secondi = un tempo, 400 m = una distanza)
const MEAS_GYM = [['reps', 'Ripetizioni'], ['time', 'A tempo']];
// («A parole» tolto: un blocco si misura sempre in distanza, tempo, vasche o giri; un vecchio testo libero resta com'è)
const MEAS_SP = [['dist', 'Distanza'], ['time', 'Tempo'], ['vasche', 'Vasche'], ['giri', 'Giri']];
const UNITS = { dist: [['m', 'metri'], ['km', 'km']], time: [['s', 'secondi'], ['min', 'minuti']] };
const MEAS_DEF = { corsa: 'dist', bici: 'dist', escursione: 'dist', nuoto: 'vasche', calcio: 'giri' };
const num = (v) => String(v).replace('.', ',');
// dal testo salvato («400 m in 60 secondi») ai pezzi, per modificarlo
function parseQ(reps, gym) {
  const t = String(reps || '').trim(); const lo = t.toLowerCase(); const q = { k: gym ? 'reps' : 'altro', n: t, u: '', lim: null };
  const lm = / (?:in|entro) (\d+(?:[.,]\d+)?)\s*(secondi|minuti)$/.exec(lo); const base = lm ? lo.slice(0, lm.index) : lo;
  if (lm) q.lim = { n: lm[1], u: lm[2] === 'minuti' ? 'min' : 's' };
  let m;
  if ((m = /^(\d+(?:[.,]\d+)?)\s*(secondi|sec|s|")$/.exec(base))) Object.assign(q, { k: 'time', n: m[1], u: 's' });
  else if ((m = /^(\d+(?:[.,]\d+)?)\s*(minuti|min|')$/.exec(base))) Object.assign(q, { k: 'time', n: m[1], u: 'min' });
  else if (!gym && (m = /^(\d+(?:[.,]\d+)?)\s*(km|m)$/.exec(base))) Object.assign(q, { k: 'dist', n: m[1], u: m[2] });
  else if (!gym && (m = /^(\d+)\s*vasche$/.exec(base))) Object.assign(q, { k: 'vasche', n: m[1] });
  else if (!gym && /^giro$/.test(base)) Object.assign(q, { k: 'giri', n: '' });
  else if (lm) q.n = t.slice(0, lm.index);
  return q;
}
// dai pezzi al testo che si vede (e che legge l'allenamento in corso)
function buildQ(q, gym) {
  const n = String(q.n || '').trim(); if (!n && q.k !== 'giri') return '';
  const word = q.k === 'time' ? (q.u === 'min' ? 'minuti' : 'secondi') : q.k === 'dist' ? (q.u === 'km' ? 'km' : 'm') : q.k === 'vasche' ? 'vasche' : '';
  const base = q.k === 'giri' ? 'giro' : word ? `${num(n)} ${word}` : n;
  return !gym && q.k !== 'time' && q.lim?.n ? `${base} entro ${num(q.lim.n)} ${q.lim.u === 'min' ? 'minuti' : 'secondi'}` : base;
}
function sheetEdit(s, x, isNew = false) {
  const gym = isGym(s);
  const q = x ? parseQ(x.reps, gym) : { k: gym ? 'reps' : MEAS_DEF[s.sport] || 'time', n: '', u: '', lim: null };
  if (!q.u) q.u = q.k === 'dist' ? (s.sport === 'corsa' || s.sport === 'bici' ? 'km' : 'm') : q.k === 'time' ? (gym ? 's' : 'min') : '';
  ui.add = { sk: s.id, id: x?.id || null, gym, isNew, q, v: { name: x?.name || '', sets: x?.sets ?? (gym ? 3 : 1), reps: x?.reps || '', rest: x?.rest ?? (gym ? 90 : 60), kg: x && KG[x.name] ? KG[x.name].at(-1) : '', note: x ? noteOf(x) : '' } };
  const v = ui.add.v;
  openSheet({ onOpen: () => { if (!v.name) setTimeout(() => $('#ed-name')?.focus({ preventScroll: true }), 350); }, title: isNew ? (gym ? 'Nuovo esercizio' : 'Nuovo blocco') : 'Modifica',
    body: `<div id="ed-b">${edBody()}</div>` });
}
function edBody() {
  const { gym, q, v, isNew } = ui.add; const M = gym ? MEAS_GYM : MEAS_SP;
  const chip = (act, val, l, on) => `<button type="button" class="chip tap ${on ? 'on' : ''}" data-act="${act}" data-v="${val}" aria-pressed="${on}">${l}</button>`;
  const units = UNITS[q.k];
  const ph = { reps: '8–12', time: gym ? '30' : '10', dist: q.u === 'km' ? '5' : '400', vasche: '10', altro: 'Es. andata e ritorno' }[q.k];
  const free = q.k === 'reps' || q.k === 'altro';
  const lab = { reps: 'Ripetizioni', time: 'Quanto tempo', dist: 'Quanta strada', vasche: 'Quante vasche', altro: 'Scrivilo tu' }[q.k];
  const value = q.k === 'giri' ? '' : `<div class="q-row"><label class="fld" data-r="18"><span>${lab}</span><input id="ed-n" ${free ? '' : 'inputmode="decimal"'} value="${esc(q.n)}" maxlength="24" placeholder="${ph}" autocomplete="off"></label>
      ${units ? `<div class="chips sm q-u">${units.map(([u, l]) => chip('qU', u, l, q.u === u)).join('')}</div>` : ''}</div>`;
  const canLim = !gym && q.k !== 'time';
  const setsL = gym ? 'Quante serie' : q.k === 'giri' ? 'Quanti giri' : 'Quante volte'; const setsW = gym ? 'Serie' : q.k === 'giri' ? 'Giri' : 'Volte';
  return `${pbox('Il nome', `<input class="input" id="ed-name" value="${esc(v.name)}" maxlength="60" placeholder="${gym ? 'Nome dell\'esercizio' : 'Es. Slalom tra i coni'}" aria-label="Nome" autocomplete="off">`)}
    ${pbox(gym ? 'Ogni serie' : 'Cosa fai', `<div class="chips sm q-k">${M.map(([k, l]) => chip('qK', k, l, q.k === k)).join('')}</div>${value}
      ${gym ? `<div class="fields one q-kg"><label class="fld" data-r="18"><span>Peso (kg)</span><input id="ed-kg" inputmode="decimal" value="${v.kg === '' ? '' : fmtN(v.kg)}" placeholder="–" autocomplete="off"></label></div>` : ''}`)}
    ${pbox(setsL, stepperHTML('sets', setsW, gym ? '' : q.k === 'giri' ? '' : 'Es. 6 volte 400 m', v.sets, STEP.sets[3]))}
    ${canLim ? pbox('Tempo massimo', `<div class="q-lim" data-r="18"><span class="grow"><b>${q.k === 'giri' ? 'Ogni giro entro un tempo' : 'Entro un tempo'}</b><small>${q.k === 'giri' ? 'Es. 3 giri, ognuno entro 60 secondi' : 'Es. 400 m entro 90 secondi'}</small></span>${switchHTML(Boolean(q.lim), 'data-act="qLim" aria-label="Con un tempo massimo"')}</div>
      ${q.lim ? `<div class="q-row q-limv"><label class="fld" data-r="18"><span>Entro</span><input id="ed-lim" inputmode="decimal" value="${esc(q.lim.n || '')}" placeholder="60" autocomplete="off"></label><div class="chips sm">${UNITS.time.map(([u, l]) => chip('qLU', u, l, q.lim.u === u)).join('')}</div></div>` : ''}`) : ''}
    ${pbox(gym ? 'Pausa' : 'Recupero', stepperHTML('rest', gym ? 'Tra le serie' : q.k === 'giri' ? 'Tra un giro e l\'altro' : 'Tra una volta e l\'altra', '', v.rest, STEP.rest[3]))}
    ${pbox('Nota', `<input class="input" id="ed-note" value="${esc(v.note)}" maxlength="200" placeholder="Se vuoi (es. sedile al 4, presa stretta)" aria-label="Nota" autocomplete="off">`, 'facoltativa')}
    ${ui.add.live ? pbox('Dove vale', `<div class="q-lim" data-r="18"><span class="grow"><b>Anche nella scheda</b><small>Spento: cambia solo l'allenamento di oggi</small></span>${switchHTML(Boolean(ui.add.keep), 'data-act="edKeep" aria-label="Salva anche nella scheda"')}</div>`) : ''}
    <button type="button" class="btn green block tap" data-r="20" data-act="edSave">${ic('check', 18, 2.4)}${isNew ? 'Aggiungi alla scheda' : 'Salva'}</button>`;
}
// legge i campi prima di ridisegnare il foglio (così non si perde niente)
function edRead() { const A = ui.add; A.v.name = $('#ed-name')?.value ?? A.v.name; A.v.note = $('#ed-note')?.value ?? A.v.note; if ($('#ed-kg')) A.v.kg = $('#ed-kg').value; A.q.n = $('#ed-n')?.value ?? A.q.n; if (A.q.lim && $('#ed-lim')) A.q.lim.n = $('#ed-lim').value; }
function edRedraw() { edRead(); const b = $('#ed-b'); if (!b) return; b.innerHTML = edBody(); sqScan(b); }
// aggiungere un esercizio di palestra: dall'archivio (una ricerca), oppure uno scritto da te
function sheetAddGym(s) {
  ui.add = { sk: s.id, q: '' };
  openSheet({ title: 'Aggiungi un esercizio', sub: `A ${esc(s.name)}`,
    body: `${`${s.items.some((x) => x.warm) ? '' : `<button type="button" class="ax-w tap" data-r="20" data-act="axWarm"><span class="ax-wi">${ic('flame', 20, 2)}</span><span class="grow"><b>Riscaldamento</b><small>A tempo o a ripetizioni · va in cima alla scheda</small></span>${ic('plus', 18, 2.4)}</button>`}<div class="ax-new"><button type="button" class="ax-t ex tap" data-r="20" data-act="axNew">${ic('pencil', 20, 2)}<b>Nuovo esercizio</b><small>Scrivi tu nome, serie e ripetizioni</small></button><button type="button" class="ax-t ci tap" data-r="20" data-act="axCirc">${ic('timer', 20, 2)}<b>Nuovo circuito</b><small>Più esercizi di fila: cardio, a tempo, a ripetizioni</small></button></div>`}<label class="search pk-search">${ic('search', 18, 2)}<input class="input" type="search" id="ax-q" placeholder="Cerca un esercizio o un muscolo" autocomplete="off" aria-label="Cerca un esercizio"></label>
      <div class="pk-list" id="ax-list">${addList(s, '')}</div>` });
}
function addList(s, q) {
  const f = (t) => t.toLowerCase(); const have = new Set(s.items.map((x) => x.name));
  const hits = ESERCIZI.filter((e) => !have.has(e.name) && (!q || f(e.name).includes(f(q)) || f(e.group).includes(f(q)))).slice(0, q ? 20 : 8);
  return `${q ? '' : '<p class="f-lab">I più usati</p>'}${hits.map((e) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="axPick" data-n="${esc(e.name)}"><span class="grow"><b>${esc(e.name)}</b><small>${e.group}</small></span>${ic('plus', 20, 2.2)}</button>`).join('')}
    ${q && !hits.some((e) => f(e.name) === f(q)) ? `<button type="button" class="opt tap tap-soft" data-r="20" data-act="axOwn"><span class="grow"><b>«${esc(q)}»</b><small>Un esercizio tuo, con questo nome</small></span>${ic('plus', 20, 2.2)}</button>` : ''}
    ${q ? `<button type="button" class="opt tap tap-soft" data-r="20" data-act="axNew"><span class="grow"><b>Nuovo esercizio</b><small>Non c'è o non sai come si chiama: scrivi tu nome, serie e ripetizioni</small></span>${ic('pencil', 20, 2)}</button>` : ''}`;
}

// =============================================================================
// PRIMA DI INIZIARE — un foglio. Palestra: «Come stai oggi?» (facoltativo, con un consiglio)
// e via. Gli altri sport: «Hai già fatto questo allenamento?». Sì → i numeri (tempo,
// distanza… in base allo sport) e il circuito completato. No → si parte, blocco per blocco.
// =============================================================================
function sheetStart(id) {
  const s = sk(id); const gym = isGym(s);
  ui.start ||= { id, mood: null, done: false, all: true, got: new Set(), f: {} };
  const st = ui.start; const sp = SPORTS[s.sport] || SPORTS.altro;
  const tasks = s.tasks?.length ? pbox('Prima di iniziare', `<div class="circ">${s.tasks.map((t, k) => { const on = TASKS.has(`${s.id}:${k}`); return `<div class="sub-i ${on ? 'done' : ''}"><button type="button" class="sub-tg" data-act="skTask" data-k="${s.id}:${k}" aria-pressed="${on}"><span class="check sm ${on ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(t)}</b></span></button></div>`; }).join('')}</div>`) : '';
  const already = `<div class="opts"><button type="button" class="opt tap tap-soft ${st.done ? '' : 'on'}" data-r="20" data-act="stDone" data-v="0" aria-pressed="${!st.done}"><span class="grow"><b>Inizio adesso</b></span><span class="radio"></span></button>
      <button type="button" class="opt tap tap-soft ${st.done ? 'on' : ''}" data-r="20" data-act="stDone" data-v="1" aria-pressed="${st.done}"><span class="grow"><b>L'ho già fatto</b></span><span class="radio"></span></button></div>`;
  const doneBody = `${pbox('I numeri', fieldsHTML(s.sport, st.f))}
        ${pbox(gym ? 'Gli esercizi' : 'Il circuito', `<div class="circ-all" data-r="18"><span class="grow"><b>Completato tutto</b></span>${switchHTML(st.all, 'data-act="stAll" aria-label="Tutto completato"')}</div>
        ${st.all ? '' : `<div class="circ">${s.items.map((x) => { const on = st.got.has(x.id); return `<div class="sub-i ${on ? 'done' : ''}"><button type="button" class="sub-tg" data-act="stGot" data-id="${x.id}" aria-pressed="${on}"><span class="check sm ${on ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(x.name)}</b><small>${esc(itemQ(x, gym))}</small></span></button></div>`; }).join('')}</div>`}`)}
        <button type="button" class="btn green block tap" data-r="20" data-act="stSave">${ic('check', 18, 2.4)}Salva l'allenamento</button>`;
  const body = `${tasks}${already}` + (st.done ? doneBody : gym
    ? `${pbox('Come stai oggi?', `<div class="seg-w full">${segHTML('mood', [1, 2, 3, 4, 5], st.mood)}<div class="seg-ends"><span>Male</span><span>Benissimo</span></div></div>
      ${st.mood && st.mood <= 2 ? `<div class="advice" data-r="18">${ic('bulb', 18, 2)}<span>Giornata storta? Togli una serie o scendi un po' col peso: anche un allenamento leggero conta.</span></div>` : st.mood >= 4 ? `<div class="advice" data-r="18">${ic('bulb', 18, 2)}<span>Bene: se la volta scorsa hai fatto tutte le ripetizioni, oggi prova a salire un po' col peso.</span></div>` : ''}`, 'facoltativo')}
      <button type="button" class="btn green block tap" data-r="20" data-act="go">${ic('play', 18)}Inizia</button>`
    : `<button type="button" class="btn green block tap" data-r="20" data-act="go">${ic('play', 18)}Inizia</button>`);
  openSheet({ title: esc(s.name), sub: skMeta(s), body });
  refreshSegs($('#sheet'));
}
// i numeri di uno sport: il tempo sempre, poi quelli che contano per lui
function fieldsHTML(sport, f = {}) {
  const sp = SPORTS[sport] || SPORTS.altro; const all = [['min', 'Tempo', 'min'], ...(sp.fields || [])];
  return `<div class="fields ${all.length === 3 ? 'three' : all.length === 1 ? 'one' : ''}">${all.map(([k, l, u]) => `<label class="fld" data-r="18"><span>${l}${u ? ` (${u})` : ''}</span><input data-fld="${k}" inputmode="decimal" value="${f[k] ?? ''}" placeholder="–" autocomplete="off"></label>`).join('')}</div>`;
}
const readFields = (root) => Object.fromEntries($$('[data-fld]', root).map((i) => [i.dataset.fld, Number(String(i.value).replace(',', '.')) || null]));
function refreshStart() { const sh = $('#sheet'); const y = sh.scrollTop; const f = readFields(sh); Object.assign(ui.start.f, Object.fromEntries(Object.entries(f).filter(([, v]) => v != null))); sheetStart(ui.start.id); $$('.sheet-b > *', sh).forEach((x) => { x.style.animation = 'none'; }); sh.scrollTop = y; sqScan(sh); }
// già fatto: entra nello storico come un allenamento vero
function saveDone() {
  const s = sk(ui.start.id); const st = ui.start; const f = { ...st.f, ...readFields($('#sheet')) };
  if (!f.min) { toast('Scrivi almeno quanto è durato'); $('[data-fld="min"]')?.focus(); return; }
  const done = st.all || st.got.size === s.items.length;
  ST.unshift({ id: nid('h'), d: 'Oggi', sk: s.id, name: s.name, sport: s.sport, c: s.c, min: f.min, dist: f.dist, dplus: f.dplus, metri: f.metri || (f.vasche ? f.vasche * 25 : null), vasche: f.vasche, done, blocks: done ? s.items.length : st.got.size });
  saveST(); closeSheet(); ui.start = null;
  setTimeout(() => toast(done ? `${s.name}: salvato, ${isGym(s) ? 'tutto fatto' : 'circuito completato'}` : `${s.name}: salvato, ${st.got.size} di ${s.items.length} ${isGym(s) ? 'esercizi' : 'blocchi'}`), 260);
  if (DET) renderDetail();
}

// =============================================================================
// L'ALLENAMENTO IN CORSO — a tutto schermo. In alto il tempo totale e la strada della scheda
// (un pezzo per esercizio). La card colorata è l'esercizio di adesso: il tasto grande fa
// avanzare (serie fatta, giro fatto, fatto, avanti). Dopo ogni serie la pausa scende dal
// basso (−15, +15, salta). Si può ridurre con «indietro»: continua, e si riprende dalla pagina.
// =============================================================================
let LIVE = load('livness-seduta-all', null);
let LIVE_OPEN = false;
const saveLive = () => { save('livness-seduta-all', LIVE); syncLiveTab(); };
const now = () => Date.now();
const elapsed = () => (!LIVE ? 0 : (LIVE.paused || now()) - LIVE.t0 - LIVE.pausedMs);
const curIt = () => LIVE.items[LIVE.i];
// il riscaldamento è un esercizio vero: serie a tempo o a ripetizioni (senza chili); se non ha un numero, un blocco unico
const kindOf = (x, gym) => (x.warm ? (/\d/.test(String(x.reps)) ? 'gym' : 'block') : gym ? 'gym' : x.sets > 1 ? 'rounds' : 'block');
// le note di un esercizio: restano sempre (non si cancellano a ogni allenamento), per nome dell'esercizio
const NOTES = load('livness-note-esercizi', {});
const saveNotes = () => save('livness-note-esercizi', NOTES);
const noteOf = (x) => NOTES[x.name] ?? x.note ?? '';
// una serie a tempo (palestra): «40 secondi», «30 s», «45"» → s; «1 minuto», «2 min» → m
const unitOf = (t) => { const v = String(t || '').toLowerCase(); return /\d\s*(?:s\b|sec|second|")/.test(v) ? 's' : /\d\s*(?:min|minut|')/.test(v) ? 'm' : ''; };
function liveItem(x, gym) {
  if (x.circ) return { id: x.id, name: x.name, kind: 'circ', target: `${x.sets} giri`, rest: x.rest || 0, warm: false, t0: null, t1: null, mark: null, unit: '', timed: false, note: noteOf(x), added: Boolean(x.added), steps: [],
    circ: JSON.parse(JSON.stringify(x.circ)), st: 0, run: null, sets: Array.from({ length: x.sets }, () => ({ kg: '', reps: '', done: false, lap: null })) };
  let k = kindOf(x, gym); if (k === 'gym' && !/\d/.test(String(x.reps))) k = 'rounds';
  const kg = KG[x.name]?.at(-1) ?? ''; const lr = LASTREPS[x.name] || [];
  const low = /^\d+/.exec(String(x.reps))?.[0] || '';
  const unit = k === 'gym' ? unitOf(x.reps) : '';
  return { id: x.id, name: x.name, kind: k, target: x.reps, rest: x.rest || 0, warm: Boolean(x.warm), t0: null, t1: null, mark: null, unit, timed: Boolean(unit), note: noteOf(x), added: Boolean(x.added),
    steps: (x.steps || []).map((t) => ({ t, done: false })),
    sets: k === 'gym' || k === 'rounds' ? Array.from({ length: x.sets }, (_, j) => ({ kg: k === 'gym' && !unit && !x.warm ? kg : '', reps: k === 'gym' ? String(unit ? low : (lr[j] ?? low)) : '', done: false, lap: null })) : [] };
}
function newLive(s, mood) {
  const gym = isGym(s);
  LIVE = { sk: s.id, name: s.name, sport: s.sport, c: s.c, gym, mood, t0: now(), paused: null, pausedMs: 0, i: 0, rest: null, tm: null, stage: 'live',
    items: s.items.map((x) => liveItem(x, gym)) };
  LIVE.items[0].t0 = now(); LIVE.items[0].mark = now();
  saveLive();
}
// 3, 2, 1, Vai!
// 3, 2, 1, Vai!: un cerchio il cui tratto si svuota piano per tre secondi; i numeri scivolano uno
// dentro l'altro (quello che esce sale e sfuma, quello che entra arriva da sotto), senza scatti
function countdown(done) {
  const el = $('#cdown'); if (reduce) { done(); return; }
  el.innerHTML = `<div class="cd"><svg viewBox="0 0 220 220" aria-hidden="true"><circle class="t" cx="110" cy="110" r="100"/><circle class="p" id="cd-p" cx="110" cy="110" r="100" pathLength="100"/></svg><div class="cd-n" id="cd-n"></div></div>`;
  el.classList.add('on');
  const ring = $('#cd-p'); ring.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], { duration: 3000, easing: 'linear', fill: 'forwards' });
  const box = $('#cd-n'); let cur = null;
  const show = (txt, go = false) => {
    if (cur) { const o = cur; o.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-38%) scale(1.12)', filter: 'blur(8px)' }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => o.remove(); }
    const n = document.createElement('b'); n.textContent = txt; if (go) n.className = 'go'; box.appendChild(n); cur = n;
    n.animate([{ opacity: 0, transform: 'translateY(38%) scale(.82)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    navigator.vibrate?.(go ? 30 : 8);
  };
  show('3'); setTimeout(() => show('2'), 1000); setTimeout(() => show('1'), 2000);
  setTimeout(() => { show('Vai!', true); $('.cd svg', el).animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 500, easing: 'ease-out', fill: 'forwards' }); }, 3000);
  setTimeout(() => { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out' }).onfinish = () => { el.classList.remove('on'); el.innerHTML = ''; }; done(); }, 3750);
}
function startLive(id, mood = null) {
  const s = sk(id);
  if (LIVE && LIVE.stage === 'live') { closeSheet(); toast(`Prima termina ${LIVE.name}`); setTimeout(() => { if (DET) closeDetail(); openLive(); }, 240); return; }
  closeSheet(); ui.start = null;
  setTimeout(() => { if (DET) closeDetail(); countdown(() => { newLive(s, mood); openLive(); }); }, 240);
}
function openLive(push = true) {
  if (!LIVE_OPEN && push) navPush(detBack);
  LIVE_OPEN = true; const el = $('#live'); el.classList.add('on');
  document.documentElement.classList.add('live-on'); document.documentElement.style.overflow = 'hidden';
  $('#b-back').classList.add('on'); renderLive(); liveActions(); tickOn();
  if (!reduce) [...$('.lv', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: k * 50, easing: SPRING_SOFT, fill: 'backwards' }));
}
// «indietro» durante l'allenamento: lo riduci, continua da solo
function closeLive() { if (!LIVE_OPEN) return; navDrop((f) => f === detBack && !DET); closeLiveV(); }
function closeLiveV() {
  LIVE_OPEN = false; $('#live').classList.remove('on'); ['#rest', '#restf', '#tmr', '#focus'].forEach((q) => $(q).classList.remove('on')); reorderOff();
  document.documentElement.classList.remove('live-on'); document.documentElement.style.overflow = '';
  if (!DET) $('#b-back').classList.remove('on'); queueMicrotask(topBackSync);
  if (typeof FROM_HOME !== 'undefined' && FROM_HOME && !DET) { goHome(); return; }
  setTopActions(TOP[part](), false); RENDER[part]();
}
function liveActions() {
  if (LIVE.stage === 'end') setTopActions([{ ic: 'share', label: 'Condividi', act: 'shareLive' }, { ic: 'more', label: 'Altro', act: 'menuEnd' }], false);
  else setTopActions([{ ic: 'eye', label: 'Modalità focus', act: 'focus' }, { ic: 'list', label: 'La scheda: vai a un esercizio', act: 'lvList' }, { ic: 'more', label: 'Pausa, aggiungi, elimina', act: 'menuLive' }], false);
}
const doneOf = (x) => (x.kind === 'gym' || x.kind === 'rounds' || x.kind === 'circ' ? x.sets.length > 0 && x.sets.every((o) => o.done || o.skip) : x.kind === 'steps' ? Boolean(x.t1) || x.steps.every((o) => o.done) : Boolean(x.t1));
const progOf = (x) => (x.kind === 'circ' ? (x.sets.length ? (x.sets.filter(handled).length + (doneOf(x) ? 0 : x.st / Math.max(1, x.circ.ex.length))) / x.sets.length : 0) : x.kind === 'gym' || x.kind === 'rounds' ? (x.sets.length ? x.sets.filter((o) => o.done || o.skip).length / x.sets.length : 0) : doneOf(x) ? 1 : 0);
// tutta la scheda fatta? Allora «Termina» diventa verde (prima è rosso: smetti prima della fine)
const allLiveDone = () => LIVE.items.filter((x) => !x.warm).every(doneOf);
const endBtnHTML = () => `<button type="button" class="btn ${allLiveDone() ? 'green' : 'danger'} block tap lv-end" data-r="20" data-act="lvEndAsk" id="lv-endb">${ic('flag', 18, 2)}Termina l'allenamento</button>`;
// una serie ha tre stati: da fare, fatta (✓), annullata (✗: l'hai fatta ma male, o non l'hai finita)
const handled = (o) => o.done || o.skip;
const musclesOf = (name) => { const m = muscleOf(name); return m.p.map((k) => MUSCOLI[k]); };
function setRowHTML(x, o, j, nextSet) {
  const st = o.done ? 'done' : o.skip ? 'skip' : '';
  const lbl = `${x.kind === 'gym' ? 'Serie' : 'Giro'} ${j + 1}`;
  const k = o.add && !handled(o) ? `<button type="button" class="k kx tap" data-act="setDel" data-j="${j}" aria-label="Togli ${lbl.toLowerCase()}">${ic('x', 14, 2.6)}</button>` : `<span class="k">${j + 1}</span>`;
  const cells = x.kind === 'gym'
    ? `${x.timed || x.warm ? '' : `<label class="cell"><input data-set="${j}" data-f="kg" inputmode="decimal" value="${o.kg === '' ? '' : fmtN(o.kg)}" placeholder="–" aria-label="Chili, ${lbl.toLowerCase()}"><em>kg</em></label>`}
      <label class="cell"><input data-set="${j}" data-f="reps" inputmode="${x.unit ? 'decimal' : 'numeric'}" value="${esc(o.reps)}" placeholder="${esc(x.unit ? '–' : x.target)}" aria-label="${x.unit ? (x.unit === 'm' ? 'Minuti' : 'Secondi') : 'Ripetizioni'}, ${lbl.toLowerCase()}">${x.unit ? `<em>${x.unit}</em>` : ''}</label>`
    : `<span class="cell ro">${esc(x.target)}</span><span class="cell ro" ${j === nextSet ? 'id="lap-t"' : ''}>${o.lap != null ? mmss(o.lap) : o.skip ? '–' : j === nextSet ? mmss(lapMs(x)) : '–'}</span>`;
  return `<div class="set ${st} ${j === nextSet ? 'cur' : ''}" data-r="18">${k}${cells}
    <button type="button" class="check tap ${o.done ? 'on' : ''} ${o.skip ? 'skip' : ''}" data-act="setTg" data-j="${j}" aria-label="${lbl}: ${o.done ? 'fatta' : o.skip ? 'annullata' : 'da fare'}, tocca per cambiare">${o.skip ? ic('x', 18, 2.6) : checkSvg(18)}</button></div>`;
}
function cardHTML() {
  if (curIt().kind === 'circ') return circCardHTML();
  const x = curIt(); const L = LIVE; const n = L.items.length; const last = L.i === n - 1;
  // il riscaldamento non conta come esercizio: «Esercizio 1 di 7» parte dal primo vero
  const w0 = L.items.filter((y) => y.warm).length; const real = L.items.slice(0, L.i).filter((y) => !y.warm).length;
  const idxLabel = x.warm ? 'Riscaldamento' : `${L.gym ? 'Esercizio' : 'Blocco'} ${real + 1} di ${n - w0}`;
  const sets = x.sets; const nextSet = sets.findIndex((o) => !handled(o)); const allDone = doneOf(x);
  const label = allDone ? (last ? 'Termina' : 'Avanti') : x.kind === 'gym' ? (x.timed ? `Inizia serie ${nextSet + 1}` : `Serie ${nextSet + 1} fatta`) : x.kind === 'rounds' ? `Giro ${nextSet + 1} fatto` : 'Fatto';
  // in alto solo la pausa (le ripetizioni e i pesi sono nelle serie qui sotto); per un blocco unico, quanto
  const chip = x.kind === 'block' ? x.target : x.kind === 'steps' ? '' : x.rest ? `${ic('timer', 14, 2.2)}${x.kind === 'gym' ? 'Pausa' : 'Recupero'} ${fmtRest(x.rest)}` : '';
  const mu = x.warm ? [] : musclesOf(x.name);
  return `<article class="meal lv-card" data-r="32" id="lv-card"><div class="meal-in">
      <div class="meal-top" style="justify-content:center"><span class="eyebrow" style="text-align:center">${idxLabel}</span></div>
      <h2 class="meal-name" style="text-align:center">${esc(x.name)}</h2>
      ${mu.length ? `<p class="lv-mu">${esc(mu.join(' · '))}</p>` : ''}
      ${x.kind === 'block' || x.kind === 'rounds' ? `<div class="blk-clock num" style="text-align:center" id="blk-t">${mmss(blockMs(x))}<small>${x.kind === 'rounds' ? 'questo blocco' : 'su questo blocco'}</small></div>` : ''}
      ${chip ? `<div class="lv-chips"><span class="chip-time num">${chip}</span></div>` : ''}
      <div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="lvMain">${allDone ? '' : ic(x.timed ? 'play' : 'check', 20, 2.4)}${label}${allDone && !last ? ic('chevR', 18, 2.4) : ''}</button>
        <button type="button" class="ib on-c tap" data-r="20" data-act="lvHow" aria-label="Come si fa: muscoli, video, punti chiave">${ic('bulb', 21, 1.9)}</button>
        <label class="ib on-c tap" data-r="20" aria-label="Fatti un video per controllare l'esecuzione">${ic('camera', 22)}<input type="file" accept="video/*,image/*" capture="environment" data-lvvideo></label></div>
    </div></article>
    ${x.kind === 'gym' || x.kind === 'rounds' ? `<section class="sets" data-r="28"><div class="sets-h"><span class="c1"></span>${x.timed || x.warm ? '' : `<span class="c2">${x.kind === 'gym' ? 'kg' : 'Giro'}</span>`}<span class="c3">${x.kind === 'gym' ? (x.timed ? 'Tempo' : 'Ripetizioni') : 'Tempo'}</span><span class="c4"></span></div>
      ${sets.map((o, j) => setRowHTML(x, o, j, nextSet)).join('')}
      <button type="button" data-r="20" class="btn ghost tap add-set" data-act="setAdd">${ic('plus', 16, 2)}${x.kind === 'gym' ? 'Aggiungi una serie' : 'Aggiungi un giro'}</button></section>` : ''}
    ${x.kind === 'steps' || (x.warm && x.steps.length) ? `<section class="wsteps" data-r="28">${x.steps.map((o, j) => `<div class="sub-i ${o.done ? 'done' : ''}"><button type="button" class="sub-tg" data-act="stepTg" data-j="${j}" aria-pressed="${o.done}"><span class="check sm ${o.done ? 'on' : ''}" aria-hidden="true">${checkSvg(13)}</span><span class="tx"><b>${esc(o.t)}</b></span></button></div>`).join('')}</section>` : ''}
    ${x.warm ? '' : `<textarea class="lv-note" data-lvnote rows="2" maxlength="300" placeholder="Una nota su questo esercizio (es. sedile al 4, spalla rigida): resta anche le prossime volte" aria-label="Nota sull'esercizio, resta anche le prossime volte">${esc(x.note || '')}</textarea>`}`;
}
const doneLabel = () => { const r = LIVE.items.filter((x) => !x.warm); return `${r.filter(doneOf).length} di ${r.length} ${LIVE.gym ? 'esercizi' : 'blocchi'} fatti`; };
const blockMs = (x) => (!x.t0 ? 0 : (x.t1 || (LIVE.paused || now())) - x.t0);
const lapMs = (x) => (!x.mark ? 0 : Math.max(0, (LIVE.paused || now()) - x.mark));
const roadHTML = () => `<div class="lv-road" role="group" aria-label="La scheda">${LIVE.items.map((x, k) => `<button type="button" class="${k === LIVE.i ? 'on' : ''}" data-act="lvJump" data-k="${k}" aria-label="${esc(x.name)}" style="--p:${progOf(x)}"><i></i></button>`).join('')}</div>`;
function syncRoad() { const r = $('#live .lv-road'); if (r) r.outerHTML = roadHTML(); }
function renderLive(anim = 0) {
  const el = $('#live'); const L = LIVE;
  if (L.stage === 'end') { el.innerHTML = `<div class="lv">${endHTML()}</div>`; sqScan(el); refreshSegs(el); return; }
  el.innerHTML = `<div class="lv" style="--sc:${scol(L.c)}">
    <div class="lv-top" id="lv-top" data-s="${ui.tS || 0}">${topHTML()}</div>
    ${roadHTML()}
    <div id="lv-cur">${cardHTML()}</div>
    ${endBtnHTML()}
  </div>`;
  sqScan(el);
  if (anim && !reduce) [...$('#lv-cur').children].forEach((c, k) => c.animate([{ opacity: 0, transform: `translateX(${anim * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  renderRest(); renderTimer();
}
// ---- il tempo: tre misure. 0 = una piccola icona col cronometro che scorre; 1 = il tempo grande
// dell'allenamento; 2 = un cronometro vero (quadrante, Avvia, Giro, Azzera), che parte da zero e va
// per conto suo (il tempo dell'allenamento continua). Si apre toccando o tirando giù dall'alto,
// si chiude tirando su; uno strappo lungo dall'icona apre subito il cronometro.
const swMs = () => { const w = LIVE.sw; return !w ? 0 : w.acc + (w.run ? now() - w.run : 0); };
const swFmt = (ms) => { const t = Math.floor(ms / 100); const m = Math.floor(t / 600); const sec = Math.floor((t % 600) / 10); return `${m}:${String(sec).padStart(2, '0')},${t % 10}`; };
function dialSVG() {
  const ticks = Array.from({ length: 60 }, (_, k) => { const a = (k * 6 * Math.PI) / 180; const big = k % 5 === 0; const r1 = big ? 84 : 89; return `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 94 * Math.sin(a)}" y2="${100 - 94 * Math.cos(a)}" class="${big ? 'tb' : 'ts'}"/>`; }).join('');
  const nums = Array.from({ length: 12 }, (_, k) => { const a = ((k + 1) * 30 * Math.PI) / 180; return `<text x="${100 + 72 * Math.sin(a)}" y="${100 - 72 * Math.cos(a) + 4}">${(k + 1) * 5}</text>`; }).join('');
  return `<svg class="dial" viewBox="0 0 200 200" aria-hidden="true"><circle class="face" cx="100" cy="100" r="97"/>${ticks}${nums}
    <circle class="sub" cx="100" cy="134" r="18"/><line id="sw-mh" class="mh" x1="100" y1="134" x2="100" y2="120"/>
    <line id="sw-sh" class="sh" x1="100" y1="114" x2="100" y2="12"/><circle class="hub" cx="100" cy="100" r="4.5"/></svg>`;
}
function topHTML() {
  const L = LIVE; const st = ui.tS || 0; const w = L.sw || { acc: 0, run: null, laps: [] };
  const pill = `<button type="button" class="lv-pill tap" data-act="tOpen" aria-label="Il tempo: apri il cronometro"><span class="mini"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="13.5" r="8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M10 3h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><line id="pill-hand" x1="12" y1="13.5" x2="12" y2="8" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="transform-origin:12px 13.5px"/></svg></span><span class="num lvc">${mmss(elapsed())}</span>${ic('chevD', 16, 2.2)}</button>`;
  if (st === 0) return pill;
  if (st === 1) return `<button type="button" class="lv-h tap" data-act="tOpen" aria-label="Il tempo: tocca per il cronometro">${L.paused ? '<span class="eyebrow">In pausa</span>' : ''}<span class="lv-clock lvc ${L.paused ? 'paused' : ''}">${mmss(elapsed())}</span><p class="sub">${doneLabel()}</p></button>`;
  const laps = w.laps || []; const durs = laps.map((t, k) => t - (k ? laps[k - 1] : 0));
  return `<div class="sw"><div class="sw-head"><span class="sw-tot"><small>Allenamento</small><b class="num lvc">${mmss(elapsed())}</b></span><button type="button" class="sw-x tap" data-act="tClose" aria-label="Chiudi il cronometro">${ic('x', 18, 2.4)}</button></div>${dialSVG()}
    <span class="sw-t num" id="sw-t">${swFmt(swMs())}</span>
    <div class="sw-b"><button type="button" class="swb tap" data-act="swLap" ${w.run || w.acc ? '' : 'disabled'}>${w.run || !w.acc ? 'Giro' : 'Azzera'}</button>
      <button type="button" class="swb go tap ${w.run ? 'stop' : ''}" data-act="swGo">${w.run ? 'Ferma' : w.acc ? 'Riprendi' : 'Avvia'}</button></div>
    ${laps.length ? `<div class="sw-laps">${durs.map((d2, k) => ({ k, d2 })).reverse().map(({ k, d2 }) => `<span><i>Giro ${k + 1}</i><b class="num">${swFmt(d2)}</b></span>`).join('')}</div>` : ''}
  </div>`;
}
function setTop(st, dir = 1) {
  const box = $('#lv-top'); if (!box) return; st = Math.max(0, Math.min(2, st));
  if (st === (ui.tS || 0)) return; ui.tS = st;
  const h0 = box.offsetHeight; box.dataset.s = st; box.innerHTML = topHTML(); const h1 = box.offsetHeight;
  morphHeight(box, h0, h1); tick();
  if (!reduce) [...box.children].forEach((c, k) => c.animate([{ opacity: 0, transform: `translateY(${dir * -14}px) scale(.96)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 60 + k * 40, easing: SPRING_SOFT, fill: 'backwards' }));
  navigator.vibrate?.(6);
}
// aggiorna solo la card e la strada (i campi non perdono il cursore)
function syncCur() {
  const L = LIVE; $('#lv-cur').innerHTML = cardHTML(); sqScan($('#lv-cur'));
  $$('.lv-road button').forEach((b, k) => { b.style.setProperty('--p', progOf(L.items[k])); b.classList.toggle('on', k === L.i); });
  const p = $('.lv-h .sub'); if (p) p.textContent = doneLabel();
  const eb = $('#lv-endb'); if (eb) { eb.outerHTML = endBtnHTML(); sqScan($('#live')); }
  renderFocus();
}
function goItem(k, dir) {
  const L = LIVE; if (k < 0 || k >= L.items.length || k === L.i) return;
  if (L.tm) return; reorderOff();
  L.i = k; const x = curIt(); if (!x.t0) { x.t0 = now(); x.mark = L.rest ? L.rest.until : now(); }
  saveLive(); syncCur(); renderRest();
  if (!reduce && dir !== 0) [...$('#lv-cur').children].forEach((c, n) => c.animate([{ opacity: 0, transform: `translateX(${(dir ?? 1) * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: n * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  $('#live').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}
// il tasto grande: fa la cosa dopo
function lvMain() {
  const L = LIVE; const x = curIt();
  if (x.kind === 'circ' && !doneOf(x)) { circMain(); return; }
  if (doneOf(x)) { if (L.i === L.items.length - 1) endAsk(); else goItem(L.i + 1, 1); return; }
  if (x.kind === 'gym' && x.timed) { startTimed(x.sets.findIndex((o) => !handled(o))); return; }
  if (x.kind === 'gym' || x.kind === 'rounds') { tickSet(x.sets.findIndex((o) => !handled(o))); return; }
  if (x.kind === 'steps') { x.steps.forEach((s) => { s.done = true; }); }
  x.t1 = now(); saveLive(); syncCur(); navigator.vibrate?.(12);
  popCheck($('#lv-card .btn.ink'));
  // dopo il riscaldamento la pausa c'è sempre (se non è scritta, un minuto); dopo un blocco, se è scritta
  const rs = x.warm ? x.rest || 60 : x.rest; if (rs && L.i < L.items.length - 1) startRest(rs);
  if (L.i < L.items.length - 1) setTimeout(() => { if (LIVE?.i === L.i && doneOf(curIt())) goItem(L.i + 1, 1); }, 900);
}
function tickSet(j, opt = {}) {
  const L = LIVE; const x = curIt(); const o = x.sets[j]; if (!o) return;
  readSetInputs();
  if (o.done && !opt.force) { o.done = false; o.skip = true; o.lap = null; navigator.vibrate?.(8); stopRest(); x.mark = now(); }
  else if (o.skip && !opt.force) { o.skip = false; x.t1 = null; }
  else {
    o.done = true; o.skip = false; navigator.vibrate?.(10);
    if (x.kind === 'rounds') o.lap = lapMs(x);
    if (x.rest && !opt.noRest) startRest(x.rest); else { stopRest(); x.mark = now(); }
  }
  x.t1 = x.sets.every(handled) ? (x.t1 || now()) : null;
  saveLive(); syncCur();
  const c = $$('#lv-cur .set .check')[j]; if (c && (o.done || o.skip)) popCheck(c);
  if (x.t1 && L.i === L.items.length - 1 && allLiveDone()) toast('Scheda completata: termina quando vuoi');
}
// un campo appena toccato è vuoto (il numero di prima resta grigio): finché non scrivi vale quello
function readSetInputs() { const x = curIt(); $$('#lv-cur [data-set]').forEach((i) => { const s = x.sets[Number(i.dataset.set)]; if (!s) return; const v = i.value === '' && i.dataset.old != null ? i.dataset.old : i.value; if (i.dataset.f === 'kg') s.kg = v === '' ? '' : Number(String(v).replace(',', '.')) || 0; else s.reps = v; }); }

// ---- la pausa: il cerchio si svuota; a zero diventa verde e dice «Vai» ----------------------
function startRest(sec) { const frac = elapsed() % 1000; LIVE.rest = { until: now() + sec * 1000 - frac, dur: sec * 1000, start: now() }; curIt().mark = LIVE.rest.until; saveLive(); renderRest(true); }
function stopRest() { if (!LIVE) return; if (LIVE.rest) { curIt().mark = Math.min(now(), LIVE.rest.until); LIVE.rest = null; saveLive(); } $('#rest').classList.remove('on', 'over'); $('#restf').classList.remove('on', 'over'); renderFocus(); }
// cosa viene dopo: lo vedi durante la pausa dell'ultima serie di un esercizio
function nextPrevHTML() {
  const x = curIt(); if (!doneOf(x)) return ''; const n = LIVE.items[LIVE.i + 1]; if (!n) return '';
  const q = n.sets.length ? `${n.sets.length} × ${n.target}${n.kind === 'gym' && n.sets[0].kg !== '' && n.sets[0].kg != null ? ` · ${fmtN(n.sets[0].kg)} kg` : ''}` : n.target;
  return `<div class="nextp" data-r="20"><i>Dopo</i><b>${esc(n.name)}</b><span>${esc(q)}</span></div>`;
}
// la pausa: come sempre, piccola in basso mentre scorre. Quando scade lo schermo si colora tutto
// («Pausa finita», e cosa viene dopo); sparisce da sola dopo 6 secondi, o toccando dove vuoi
const restEnded = () => LIVE?.rest && LIVE.rest.until - (LIVE.paused || now()) <= 0;
function renderRest(anim = false) {
  const r = LIVE?.rest; const el = $('#rest'); const f = $('#restf');
  if (!r || !LIVE_OPEN || LIVE.stage !== 'live' || ui.focus) { if (!LIVE?.tm || ui.focus) el.classList.remove('on'); f.classList.remove('on'); renderFocus(); return; }
  if (restEnded()) {
    el.classList.remove('on');
    f.innerHTML = `<small>Pausa finita</small><b class="fin">Vai!</b>${nextPrevHTML()}<p class="hint">Tocca per continuare</p>`;
    sqScan(f); f.classList.add('on', 'over');
    if (!reduce) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  } else {
    f.classList.remove('on', 'over');
    const cx = curIt(); const n = doneOf(cx) ? LIVE.items[LIVE.i + 1] : null; const dn = cx.sets.filter((o) => o.done).length;
    const nq = n ? (n.kind === 'circ' ? `${n.sets.length} giri` : n.sets.length ? `${n.sets.length} × ${n.target}${n.kind === 'gym' && n.sets[0].kg !== '' && n.sets[0].kg != null ? ` · ${fmtN(n.sets[0].kg)} kg` : ''}` : n.target) : '';
    const top = n ? `<div class="rest-x"><i>Dopo</i><b>${esc(n.name)}</b><span>${esc(nq)}</span></div>`
      : `<div class="rest-x"><i>${cx.kind === 'circ' ? 'Giro' : 'Serie'} ${dn} di ${cx.sets.length}</i><b>${esc(cx.name)}</b><span>${cx.kind === 'circ' ? 'Pausa tra i giri' : `Poi la serie ${dn + 1}`}</span></div>`;
    el.innerHTML = `${top}<div class="rest-row"><span class="rring"><svg viewBox="0 0 52 52"><circle class="t" cx="26" cy="26" r="23"/><circle class="p" id="rr-p" cx="26" cy="26" r="23" pathLength="100"/></svg><span>${ic('timer', 20, 2)}</span></span>
      <span class="grow"><small id="rr-l">Pausa</small><b class="num" id="rr-t">0:00</b></span>
      <button type="button" class="rb tap" data-act="restAdd" data-d="-15" aria-label="Quindici secondi in meno">−15</button>
      <button type="button" class="rb tap" data-act="restAdd" data-d="15" aria-label="Quindici secondi in più">+15</button>
      <button type="button" class="rb go tap" data-act="restSkip">Salta</button></div>`;
    sqScan(el); el.classList.remove('over', 'timing'); el.classList.add('on');
    if (anim && !reduce) el.animate([{ transform: 'translate(-50%, 160%)' }, { transform: 'translate(-50%, 0)' }], { duration: 700, easing: SPRING_SOFT });
  }
  tickRest(); renderFocus();
}
function tickRest() {
  const r = LIVE?.rest; if (!r) return; const left = r.until - (LIVE.paused || now());
  if (left <= 0) {
    if (!$('#restf').classList.contains('on') && LIVE_OPEN && !ui.focus) { renderRest(); navigator.vibrate?.([30, 60, 30]); }
    if (left < -6000) stopRest();
    return;
  }
  const t = $('#rr-t'); if (!t) return;
  t.textContent = mmss(left + 999); // arrotondato in su: arriva a 0:00 nello stesso istante in cui l'orologio grande cambia secondo
  const pr = $('#rr-p'); if (pr) pr.style.strokeDashoffset = String(100 - (left / r.dur) * 100);
}

// ---- le serie a tempo: «Inizia serie 1» → il tempo scorre nel box in basso (lo stesso della pausa).
// Quando scade lo schermo si colora tutto e resta lì finché non lo tocchi: allora parte la pausa
function startTimed(j) {
  readSetInputs(); const x = curIt(); const o = x.sets[j]; if (!o) return;
  const n = parseFloat(String(o.reps).replace(',', '.')) || parseFloat(String(x.target)) || 30;
  const sec = Math.max(1, Math.round(n * (x.unit === 'm' ? 60 : 1)));
  stopRest(); LIVE.tm = { j, i: LIVE.i, until: now() + sec * 1000, dur: sec * 1000 }; saveLive(); renderTimer(true); navigator.vibrate?.(14);
}
const timerOver = () => LIVE?.tm && LIVE.tm.until <= (LIVE.paused || now());
function renderTimer(anim = false) {
  const t = LIVE?.tm; const el = $('#tmr'); const bar = $('#rest');
  if (!t || !LIVE_OPEN || LIVE.stage !== 'live' || ui.focus) { el.classList.remove('on'); if (!LIVE?.rest || ui.focus) bar.classList.remove('on', 'timing'); renderFocus(); return; }
  const x = LIVE.items[t.i]; el.style.setProperty('--sc', scol(LIVE.c)); bar.style.setProperty('--sc', scol(LIVE.c));
  if (timerOver()) {
    bar.classList.remove('on', 'timing');
    el.innerHTML = `<small>${esc(x.name)} · serie ${t.j + 1} di ${x.sets.length}</small><b class="fin">Fatto!</b><p class="hint">Tocca lo schermo: parte la pausa</p>`;
    el.classList.add('on', 'over');
    if (!reduce) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  } else {
    el.classList.remove('on', 'over');
    bar.innerHTML = `<span class="rring"><svg viewBox="0 0 52 52"><circle class="t" cx="26" cy="26" r="23"/><circle class="p" id="tm-p" cx="26" cy="26" r="23" pathLength="100"/></svg><span>${ic('play', 18, 2)}</span></span>
      <span class="grow"><small>Serie ${t.j + 1} · ${esc(x.name)}</small><b class="num" id="tm-t">0:00</b></span>
      <button type="button" class="rb tap" data-act="tmCancel">Annulla</button>
      <button type="button" class="rb go tap" data-act="tmDone">Finito</button>`;
    sqScan(bar); bar.classList.remove('over'); bar.classList.add('on', 'timing');
    if (anim && !reduce) bar.animate([{ transform: 'translate(-50%, 160%)' }, { transform: 'translate(-50%, 0)' }], { duration: 700, easing: SPRING_SOFT });
  }
  tickTimer(); renderFocus();
}
function tickTimer() {
  const t = LIVE?.tm; if (!t) return; const left = t.until - (LIVE.paused || now());
  if (left <= 0) { if (!t.rang) { t.rang = true; saveLive(); navigator.vibrate?.([40, 60, 40, 60, 40]); renderTimer(); } return; }
  const tt = $('#tm-t'); if (!tt) return;
  tt.textContent = mmss(left + 999); const pr = $('#tm-p'); if (pr) pr.style.strokeDashoffset = String(100 - (left / t.dur) * 100);
}
function finishTimed() {
  const t = LIVE?.tm; if (!t) return; LIVE.tm = null; $('#tmr').classList.remove('on', 'over'); $('#rest').classList.remove('on', 'timing');
  const x = LIVE.items[t.i]; if (x === curIt() && x.sets[t.j] && !x.sets[t.j].done) tickSet(t.j, { force: true }); else { saveLive(); syncCur(); }
}
function cancelTimed() { if (!LIVE?.tm) return; LIVE.tm = null; saveLive(); $('#rest').classList.remove('on', 'timing'); renderTimer(); }

// ---- modalità focus: nero, essenziale. In alto: chiudi (X) e il tempo dell'allenamento che scorre;
// sotto i progressi della scheda. Al centro il nome, il numero grande e le serie (pallini).
// In basso tasti veri, con il loro box: la cosa da fare adesso e «Salta».
function renderFocus() {
  const el = $('#focus'); if (!el) return;
  if (!ui.focus || !LIVE_OPEN || !LIVE || LIVE.stage !== 'live' || curIt().kind === 'circ') { el.classList.remove('on'); return; }
  const L = LIVE; const x = curIt(); const j = x.sets.findIndex((o) => !handled(o)); const all = doneOf(x); const nx = L.items[L.i + 1];
  let big; let sub = ''; let sm = false; let go; let alt = '';
  if (L.tm) {
    big = '<span id="fc-t"></span>'; sub = `Serie ${L.tm.j + 1} di ${x.sets.length}`;
    go = timerOver() ? `<button type="button" class="f-go green tap" data-act="tmDone">${ic('timer', 20, 2.2)}Avvia la pausa</button>` : `<button type="button" class="f-go tap" data-act="tmDone">${ic('check', 20, 2.4)}Finito</button>`;
    if (!timerOver()) alt = '<button type="button" class="f-alt tap" data-act="tmCancel">Annulla</button>';
  } else if (L.rest) {
    big = '<span id="fc-t"></span>'; sub = all && nx ? `Dopo: ${esc(nx.name)}` : 'Pausa';
    go = `<button type="button" class="f-go tap" data-act="restSkip">${ic('skip', 20, 2.2)}Salta la pausa</button>`;
  } else if (all) {
    big = nx ? '→' : '✓'; sub = nx ? esc(nx.name) : 'Scheda finita';
    go = nx ? `<button type="button" class="f-go tap" data-act="lvMain">${ic('chevR', 20, 2.4)}Avanti</button>` : `<button type="button" class="f-go green tap" data-act="lvEndAsk">${ic('flag', 20, 2.2)}Termina</button>`;
  } else {
    const label = x.kind === 'gym' ? (x.timed ? `Inizia serie ${j + 1}` : `Serie ${j + 1} fatta`) : x.kind === 'rounds' ? `Giro ${j + 1} fatto` : 'Fatto';
    if (x.kind === 'gym') { const o = x.sets[j]; big = `${esc(o.reps || x.target)}<em>${x.unit || '×'}</em>`; sm = String(o.reps || x.target).length > 4; sub = o.kg !== '' && o.kg != null ? `${fmtN(o.kg)} kg` : ''; }
    else { big = esc(x.target || 'Vai'); sm = String(x.target || '').length > 4; sub = x.warm ? 'Riscaldamento' : ''; }
    go = `<button type="button" class="f-go tap" data-act="lvMain">${ic(x.timed ? 'play' : 'check', 20, 2.4)}${label}</button>`;
    alt = '<button type="button" class="f-alt tap" data-act="fcSkip">Salta l\'esercizio</button>';
  }
  const dots = x.sets.length > 1 ? `<div class="f-dots" aria-label="Serie">${x.sets.map((o, k) => `<i class="${o.done ? 'ok' : o.skip ? 'sk' : k === j ? 'cur' : ''}"></i>`).join('')}</div>` : '';
  el.style.setProperty('--sc', scol(L.c));
  el.innerHTML = `<div style="width:100%"><div class="f-top"><button type="button" class="f-x tap" data-act="focus" aria-label="Esci dalla modalità focus">${ic('x', 20, 2.4)}</button><span class="f-clock num lvc ${L.paused ? 'paused' : ''}">${mmss(elapsed())}</span><span></span></div>
      <div class="f-road" aria-hidden="true">${L.items.map((y, k) => `<i class="${k === L.i ? 'on' : ''}" style="--p:${progOf(y)}"><b></b></i>`).join('')}</div></div>
    <div class="f-mid"><span class="f-n">${esc(x.name)}</span><div class="f-big num ${sm ? 'sm' : ''}">${big}</div>${sub ? `<span class="f-sub">${sub}</span>` : ''}${dots}</div>
    <div class="f-bot">${go}${alt}</div>`;
  sqScan(el); el.classList.toggle('resting', Boolean(L.rest) && !L.tm); el.classList.toggle('timing', Boolean(L.tm)); el.classList.add('on'); tickFocus();
}
function tickFocus() {
  const s = $('#fc-t'); if (!s || !LIVE) return; const t = LIVE.tm || LIVE.rest; if (!t) return;
  const left = t.until - (LIVE.paused || now()); s.textContent = left > 0 ? mmss(left + 999) : LIVE.tm ? 'Fatto' : 'Vai';
}
function toggleFocus(on = !ui.focus) {
  ui.focus = on; renderRest(); renderTimer(); renderFocus();
  if (on && !reduce) $('#focus').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  navigator.vibrate?.(8);
}

// ---- cambiare l'ordine durante l'allenamento: tieni premuto il box colorato → «Sposta». Il box si
// rimpicciolisce, i punti in alto diventano posti numerati; lo trascini su un posto (o tocchi il posto).
// Mentre ci passi sopra vedi tra quali esercizi finisce. Toccando fuori si annulla.
function reorderOn() {
  const road = $('#live .lv-road'); if (!road || !LIVE || LIVE.tm) return; ui.reorder = true; road.classList.add('slots');
  $$('button', road).forEach((b, k) => { b.dataset.n = k + 1; b.dataset.act = 'lvSlot'; b.setAttribute('aria-label', `Sposta qui, posto ${k + 1}`); });
  road.insertAdjacentHTML('afterend', `<p class="lv-mv on" id="lv-mv">Trascina il box su un numero</p>`);
  $('#lv-cur').classList.add('moving'); $('#lv-card').classList.add('moving');
  $('#live').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); navigator.vibrate?.(12);
}
function reorderOff() {
  if (!ui.reorder) return; ui.reorder = false; $('.lv-ghost')?.remove(); $('#lv-mv')?.remove();
  $('#lv-cur')?.classList.remove('moving'); $('#lv-card')?.classList.remove('moving');
  const road = $('#live .lv-road'); if (!road) return; road.classList.remove('slots');
  $$('button', road).forEach((b, k) => { b.dataset.act = 'lvJump'; b.classList.remove('hov'); b.setAttribute('aria-label', LIVE?.items[k]?.name || ''); });
}
// tra chi finisce, se lo metti al posto «to»
function mvHint(to) {
  const m = $('#lv-mv'); if (!m) return;
  if (to == null) { m.innerHTML = 'Trascina il box su un numero'; return; }
  if (to === LIVE.i) { m.innerHTML = 'Resta dov\'è'; return; }
  const rest = LIVE.items.filter((_, k) => k !== LIVE.i); const pv = rest[to - 1]; const nx = rest[to];
  m.innerHTML = `<span><small>Prima</small>${pv ? `<b>${esc(pv.name)}</b>` : 'niente, è il primo'}</span><span class="me">${esc(curIt().name)}</span><span><small>Dopo</small>${nx ? `<b>${esc(nx.name)}</b>` : 'niente, è l\'ultimo'}</span>`;
}
function moveLive(to) {
  const L = LIVE; const from = L.i; reorderOff(); if (to == null || to === from || to < 0 || to >= L.items.length) return;
  const [x] = L.items.splice(from, 1); L.items.splice(to, 0, x); L.i = to; saveLive(); syncRoad(); syncCur();
  toast(`${x.name}: ora è al posto ${to + 1}`);
}
// la scheda (dalla lista in alto): tocchi per andarci, trascini per cambiare l'ordine
function sheetLvList() {
  openSheet({ title: 'La scheda', sub: 'Tocca per andarci · trascina per cambiare l\'ordine', body: `<div class="xrows" id="lv-xrows">${LIVE.items.map((x, k) => `<div class="xrow" data-r="20" data-row="${x.id}"><span class="handle" role="button" aria-label="Trascina per spostare ${esc(x.name)}">${ic('grip', 20, 2)}</span><span class="grow tap" role="button" tabindex="0" data-act="lvJumpS" data-id="${x.id}"><b>${esc(x.name)}</b><small>${k === LIVE.i ? 'Adesso · ' : ''}${x.skipped ? 'Saltato' : x.sets.length ? `${x.sets.filter((y) => y.done).length} di ${x.sets.length} ${LIVE.gym ? 'serie' : 'giri'}` : doneOf(x) ? 'Fatto' : esc(x.target)}</small></span>${doneOf(x) ? `<span class="n w">${ic('check', 16, 2.6)}</span>` : ''}</div>`).join('')}</div>` });
  dragList($('#lv-xrows'), (rows) => { const cur = curIt(); LIVE.items = rows.map((r) => LIVE.items.find((y) => y.id === r.dataset.row)); LIVE.i = LIVE.items.indexOf(cur); saveLive(); syncRoad(); syncCur(); });
}
// tenendo premuto il box colorato (o lo schermo in modalità focus)
function lvHold(act) {
  const L = LIVE; const x = curIt(); if (!x) return;
  if (act === 'hLvSet') { const j = x.sets.findIndex((o) => !handled(o)); if (j >= 0) tickSet(j, { force: true, noRest: true }); else lvMain(); return; }
  if (act === 'hLvMove') { setTimeout(reorderOn, 120); return; }
  stopRest();
  if (act === 'hLvAll') { x.sets.forEach((o) => { if (!handled(o)) o.done = true; }); x.steps.forEach((o) => { o.done = true; }); x.skipped = false; x.t1 = now(); }
  if (act === 'hLvSkip') { x.sets.forEach((o) => { if (!handled(o)) o.skip = true; }); x.skipped = true; x.t1 = now(); }
  if (act === 'hLvUndo') { x.sets.forEach((o) => { o.done = false; o.skip = false; o.lap = null; }); x.steps.forEach((o) => { o.done = false; }); x.skipped = false; x.t1 = null; x.mark = now(); }
  saveLive(); syncCur(); navigator.vibrate?.(12);
  if (act === 'hLvSkip') toast(`${x.name}: saltato`);
  if ((act === 'hLvAll' || act === 'hLvSkip') && L.i < L.items.length - 1) setTimeout(() => { if (LIVE?.i === L.i) goItem(L.i + 1, 1); }, act === 'hLvSkip' ? 500 : 800);
}

// un solo orologio per tutto: aggiorna i numeri, non ridisegna la pagina
let ticking = false;
function tickOn() { if (ticking) return; ticking = true; const loop = () => { if (!LIVE || LIVE.stage !== 'live') { ticking = false; return; } tick(); requestAnimationFrame(loop); }; loop(); }
function tick() {
  $$('.lvc').forEach((c) => { c.textContent = mmss(elapsed()); });
  const ph = $('#pill-hand'); if (ph) ph.style.transform = `rotate(${(Math.floor(elapsed() / 1000) % 60) * 6}deg)`;
  const swt = $('#sw-t'); if (swt) { const ms = swMs(); swt.textContent = swFmt(ms); $('#sw-sh').style.transform = `rotate(${((ms / 1000) % 60) * 6}deg)`; $('#sw-mh').style.transform = `rotate(${((ms / 60000) % 30) * 12}deg)`; }
  const a = $('#a-live-t'); if (a) a.textContent = mmss(elapsed());
  if (!LIVE_OPEN) return;
  const x = curIt(); const b = $('#blk-t'); if (b) b.firstChild.textContent = mmss(blockMs(x));
  const l = $('#lap-t'); if (l && x.kind === 'rounds') l.textContent = LIVE.rest ? '–' : mmss(lapMs(x));
  tickRest(); tickTimer(); tickFocus(); tickCirc();
}
function togglePause() {
  const L = LIVE;
  if (L.paused) { const d = now() - L.paused; L.pausedMs += d; if (L.rest) { L.rest.until += d; L.rest.start = (L.rest.start || 0) + d; } if (L.tm) L.tm.until += d; L.items.forEach((y) => { if (y.run) y.run.until += d; }); L.items.forEach((x) => { if (x.t0 && !x.t1) x.t0 += d; if (x.mark) x.mark += d; }); L.paused = null; toast('Si riparte'); }
  else { L.paused = now(); toast('In pausa: il tempo è fermo'); }
  saveLive(); renderLive();
}
// terminare: se manca qualcosa lo chiedo, poi la pagina di fine
function endAsk() {
  const left = LIVE.items.filter((x) => !x.warm && !doneOf(x));
  if (!left.length) { finish(); return; }
  openSheet({ title: 'Terminare adesso?', sub: `${left.length === 1 ? 'Manca' : 'Mancano'} ${left.length} ${LIVE.gym ? (left.length === 1 ? 'esercizio' : 'esercizi') : (left.length === 1 ? 'blocco' : 'blocchi')}`,
    body: `<button type="button" class="btn danger block tap" data-r="20" data-act="lvFinish">${ic('flag', 18, 2)}Termina così</button>
      <button type="button" class="btn tonal block tap" data-r="20" data-act="close">Continua l'allenamento</button>` });
}
function finish() {
  readSetInputs(); stopRest(); reorderOff(); LIVE.tm = null; ui.focus = false; $('#tmr').classList.remove('on', 'over'); $('#focus').classList.remove('on');
  const L = LIVE; if (L.paused) { L.pausedMs += now() - L.paused; L.paused = null; }
  L.end = now(); L.stage = 'end'; L.feel = { feel: null, energy: null, note: '' };
  saveLive(); closeSheet(); renderLive(); liveActions(); $('#live').scrollTo({ top: 0 });
  if (!reduce) { [...$('.lv', $('#live')).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 80 + k * 70, easing: SPRING, fill: 'backwards' })); $('.done-h .ok').animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'none' }], { duration: 800, delay: 120, easing: SPRING, fill: 'backwards' }); }
  navigator.vibrate?.([20, 40, 20]);
}
// ---- fine: com'è andata ---------------------------------------------------------------------
function liveStats() {
  const L = LIVE; const min = Math.max(1, Math.round((L.end - L.t0 - L.pausedMs) / 60000));
  const sets = L.items.reduce((n, x) => n + x.sets.filter((s) => s.done).length, 0);
  const vol = L.items.filter((x) => x.kind === 'gym').reduce((n, x) => n + x.sets.filter((s) => s.done).reduce((m, s) => m + (Number(s.kg) || 0) * (parseInt(s.reps, 10) || 0), 0), 0);
  const recs = L.items.filter((x) => x.kind === 'gym' && KG[x.name]).map((x) => ({ x, best: Math.max(0, ...x.sets.filter((s) => s.done).map((s) => Number(s.kg) || 0)), prev: Math.max(...KG[x.name]) })).filter((r) => r.best > r.prev);
  const blocks = L.items.filter((x) => x.kind !== 'gym' && x.kind !== 'steps' && x.t0 && x.t1);
  const real = L.items.filter((x) => !x.warm);
  return { min, sets, vol, recs, blocks, done: real.filter(doneOf).length, tot: real.length };
}
function endHTML() {
  const L = LIVE; const S2 = liveStats(); const F = L.feel || {};
  const all = S2.done === S2.tot;
  return `<div class="done-h"><span class="ok">${ic('check', 38, 2.6)}</span><h2 class="display">${all ? 'Fatto!' : 'Bravo lo stesso'}</h2><p class="sub">${esc(L.name)} · ${all ? 'completa' : `${S2.done} di ${S2.tot} ${L.gym ? 'esercizi' : 'blocchi'}`}</p></div>
    <div class="stats"><div class="stat" data-r="22"><small>Durata</small><b class="num">${S2.min}<em>min</em></b></div>
      ${L.gym ? `<div class="stat" data-r="22"><small>Serie</small><b class="num">${S2.sets}</b></div><div class="stat" data-r="22"><small>Esercizi</small><b class="num">${S2.done}<em>di ${S2.tot}</em></b></div><div class="stat" data-r="22"><small>Record</small><b class="num">${S2.recs.length}</b></div>`
        : `<div class="stat" data-r="22"><small>Giri</small><b class="num">${S2.sets}</b></div>`}</div>
    ${S2.recs.length ? `<section class="mr-sec" data-r="28"><h3 class="title">Record di oggi</h3>${S2.recs.map((r) => `<div class="rec"><span class="ico">${ic('trophy', 18, 2)}</span><span class="grow"><b>${esc(r.x.name)}</b><small>${fmtN(r.best)} kg · prima ${fmtN(r.prev)} kg</small></span></div>`).join('')}</section>` : ''}
    ${S2.blocks.length ? `<section class="mr-sec" data-r="28"><h3 class="title">I tempi</h3>${S2.blocks.map((x) => `<div class="rec"><span class="ico">${ic('timer', 18, 2)}</span><span class="grow"><b>${esc(x.name)}</b><small>${x.kind === 'rounds' ? x.sets.filter((s) => s.lap != null).map((s) => mmss(s.lap)).join(' · ') : esc(x.target)}</small></span><span class="v num">${mmss(x.t1 - x.t0)}</span></div>`).join('')}</section>` : ''}
    ${L.gym ? '' : `<section class="mr-sec" data-r="28"><h3 class="title">I numeri</h3>${fieldsHTML(L.sport, { min: S2.min, ...(F.f || {}) }).replace('<div class="fields', '<div id="end-f" class="fields')}</section>`}
    <section class="mr-sec feel" data-r="28"><h3 class="title">Com'è andata?</h3>
      <p class="f-lab">Com'è andata</p><div class="seg-w full">${segHTML('feel', [1, 2, 3, 4, 5], F.feel)}<div class="seg-ends"><span>Male</span><span>Benissimo</span></div></div>
      <p class="f-lab">Energia dopo</p><div class="seg-w full">${segHTML('energy', [1, 2, 3, 4, 5], F.energy)}<div class="seg-ends"><span>A terra</span><span>Carico</span></div></div>
      <p class="f-lab">Una nota</p><textarea id="end-note" maxlength="300" placeholder="Es. spalla un po' rigida, la prossima volta più peso alla leg press">${esc(F.note || '')}</textarea></section>
    <button type="button" class="btn green block tap" data-r="20" data-act="lvSave">${ic('check', 18, 2.4)}Salva e chiudi</button>
    <button type="button" class="btn danger block tap" data-r="20" data-act="lvDiscardAsk">${ic('trash', 18, 2)}Elimina la sessione</button>`;
}
function saveLiveEnd() {
  const L = LIVE; const S2 = liveStats(); const f = readFields($('#live'));
  ST.unshift({ id: nid('h'), d: 'Oggi', sk: L.sk, name: L.name, sport: L.sport, c: L.c, min: f.min || S2.min, sets: S2.sets, vol: L.gym ? S2.vol : null, dist: f.dist, dplus: f.dplus, metri: f.metri || (f.vasche ? f.vasche * 25 : null), feel: L.feel?.feel, energy: L.feel?.energy, note: $('#end-note')?.value.trim() || '', done: S2.done === S2.tot, sid: L.t0, ex: exOf(L) });
  // i pesi di oggi diventano «la volta scorsa»
  if (L.gym) L.items.filter((x) => x.kind === 'gym').forEach((x) => { const d = x.sets.filter((s) => s.done && s.kg !== ''); if (!d.length) return; const top = Math.max(...d.map((s) => Number(s.kg) || 0)); if (top) (KG[x.name] ||= []).push(top); if (KG[x.name].length > 6) KG[x.name].shift(); LASTREPS[x.name] = d.map((s) => parseInt(s.reps, 10) || 0); });
  saveST(); const name = L.name; LIVE = null; saveLive(); closeLive(); toast(`${name}: salvato nello storico`);
}
function discardLive() { const name = LIVE.name; LIVE = null; saveLive(); closeSheet(); closeLive(); setTimeout(() => toast(`${name}: sessione eliminata`), 200); }

// =============================================================================
// COMMUNITY — non un social: niente commenti, niente «guarda cosa ho fatto». Solo spunti:
// un allenamento da provare, come si esegue un esercizio, un percorso o un'uscita.
// Le stelline sono i preferiti: più ne ricevi, più sali in classifica (punti e premi
// arriveranno col profilo). Da ogni spunto si prende qualcosa: una scheda, un esercizio, un'uscita.
// =============================================================================
const TYPES = { allenamento: ['Allenamento', 'list'], esecuzione: ['Esecuzione', 'video'], percorso: ['Percorso', 'route'] };
const TP0 = [
  { id: 't1', wk: 41, type: 'percorso', author: 'Sara L.', title: 'Sentiero degli Dei', place: 'Bomerano (Agerola) → Nocelle, Positano', comune: 'Agerola', sport: 'escursione', km: 7.8, dplus: 180, dur: '3 h', level: 'Facile', c: 2, stars: 264, seed: 7,
    text: 'A piedi sopra la Costiera: quasi tutto in piano o in leggera discesa. Partenza presto per evitare il caldo e la folla.', tips: ['Parti entro le 8, all\'ombra fino a metà', 'Scarpe da trekking: ci sono tratti di roccia liscia', 'Da Nocelle scendi a Positano con 1.700 gradini, oppure prendi la navetta'] },
  { id: 't2', wk: 38, type: 'allenamento', author: 'Giulia M.', title: 'Gambe in 25 minuti, senza attrezzi', sport: 'casa', c: 6, stars: 212,
    text: 'Per i giorni in cui la palestra non c\'è: tre giri, pause brevi, e le gambe le senti lo stesso.', items: [['Squat a corpo libero', 3, '20', 30], ['Affondi indietro', 3, '12 per gamba', 30], ['Ponte per i glutei', 3, '15', 30], ['Wall sit (sedia al muro)', 3, '45 secondi', 45], ['Calf raise sul gradino', 3, '20', 30]] },
  { id: 't3', wk: 35, type: 'esecuzione', author: 'Marco, personal trainer', title: 'Stacco rumeno: la schiena giusta', exercise: 'Stacco rumeno con manubri', c: 4, stars: 187,
    text: 'L\'errore più comune è piegarsi con la schiena invece che con le anche. Tre cose da guardare allo specchio.', tips: ['Immagina di chiudere un cassetto col sedere', 'I manubri scivolano lungo le cosce, sempre vicini', 'Ti fermi quando la schiena sta per arrotondarsi, non quando tocchi terra'] },
  { id: 't4', wk: 12, type: 'percorso', author: 'Luca P.', title: 'Anello di Monte Morello', place: 'Sesto Fiorentino (FI)', comune: 'Sesto Fiorentino', sport: 'escursione', km: 11.4, dplus: 620, dur: '3 h 30', level: 'Medio', c: 1, stars: 158, seed: 3,
    text: 'Il polmone verde di Firenze: bosco quasi tutto il tempo, e dalla cima si vede tutta la piana.', tips: ['Parcheggio a Colonnata, fontanella alla partenza', 'Segui il segnavia CAI 2, poi il 4 per tornare', 'In inverno fango dopo la pioggia: bastoncini utili'] },
  { id: 't5', wk: 29, type: 'allenamento', author: 'Andrea B.', title: 'Salite brevi per correre più forte', sport: 'corsa', c: 5, stars: 141,
    text: 'Una volta a settimana al posto delle ripetute in piano: meno impatto, più forza nelle gambe.', items: [['Corsa lenta di riscaldamento', 1, '2 km', 0], ['Salite da 150 m', 8, '150 m in salita', 90], ['Corsa lenta di defaticamento', 1, '1 km', 0]] },
  { id: 't6', wk: 22, type: 'esecuzione', author: 'Elena R.', title: 'Dalla prima alla decima trazione', exercise: 'Trazioni presa prona (assistite se serve)', c: 3, stars: 122,
    text: 'Come sono passata da zero a dieci trazioni in tre mesi, due volte a settimana.', tips: ['Settimane 1–4: solo la discesa, lentissima (5 secondi)', 'Settimane 5–8: con l\'elastico, ogni settimana uno più sottile', 'Dalla 9: serie corte (3–4) ma tante, mai fino allo sfinimento'] },
  { id: 't7', wk: 9, type: 'percorso', author: 'Davide C.', title: 'Lungotevere all\'alba', place: 'Roma · da Ponte Milvio a Testaccio', comune: 'Roma', sport: 'corsa', km: 10, dplus: 25, dur: '1 h', level: 'Facile', c: 3, stars: 97, seed: 11,
    text: 'Dieci chilometri pianeggianti lungo il fiume, sulla banchina bassa: niente semafori e niente macchine.', tips: ['Si scende dalle scalette di Ponte Milvio', 'Dopo la pioggia la banchina può essere allagata', 'Fontanelle a Ponte Sisto e all\'Isola Tiberina'] },
  { id: 't8', wk: 15, type: 'allenamento', author: 'Chiara F.', title: 'Piramide in vasca da 1.500 m', sport: 'nuoto', c: 3, stars: 76,
    text: 'Per non annoiarsi a nuotare avanti e indietro: si sale e si scende, con recuperi brevi.', items: [['Riscaldamento misti', 1, '200 m', 0], ['Stile libero', 1, '100 m', 20], ['Stile libero', 1, '200 m', 30], ['Stile libero', 1, '300 m', 40], ['Stile libero', 1, '200 m', 30], ['Stile libero', 1, '100 m', 20], ['Defaticamento dorso', 1, '200 m', 0]] },
];
const PLA = load('livness-all-community', null) || { fav: [], mine: [], hide: [] };
const savePLA = () => save('livness-all-community', PLA);
// prima i percorsi presi dalla community diventavano schede: ora stanno nei preferiti
(() => { const ids = new Set(TP0.filter((p) => p.type === 'percorso').map((p) => p.id)); const moved = SK.filter((x) => x.from && ids.has(x.from)); if (!moved.length) return; moved.forEach((x) => { if (!PLA.fav.includes(x.from)) PLA.fav.push(x.from); }); SK = SK.filter((x) => !moved.includes(x)); saveSK(); savePLA(); })();
const allPosts = () => [...PLA.mine.map((p) => ({ ...p, mine: true, author: 'Tu' })), ...(NUOVO ? [] : TP0)].filter((p) => (ui.carch ? PLA.hide.includes(p.id) : !PLA.hide.includes(p.id)));
const starsOf = (p) => (p.stars || 0) + (PLA.fav.includes(p.id) ? 1 : 0);
// il punteggio per «Per te»: chi segui prima; poi le stelle divise per il massimo del suo tipo (0–1), e un piccolo
// premio ai percorsi più vicini. Così allenamenti ed esecuzioni (nazionali) e percorsi (locali) stanno nella stessa scala
function feedScore(p, pool) {
  const same = pool.filter((x) => x.type === p.type); const mx = Math.max(1, ...same.map(starsOf));
  const km = p.type === 'percorso' ? kmFromMe(p) : null; const near = km == null ? 0 : Math.max(0, 1 - km / 60) * 0.25;
  return (isFollowing(p.author) ? 2 : 0) + starsOf(p) / mx + near;
}
// i preferiti ricevuti questa settimana (la classifica riparte ogni lunedì)
const wkOf = (p) => (p.wk || 0) + (PLA.fav.includes(p.id) ? 1 : 0);
// le categorie con la loro foto (immagini/categorie-allenamento)
const CIMG = { '': 'per-te', fav: 'preferiti', mine: 'creati-da-me', allenamento: 'allenamenti', esecuzione: 'esecuzioni', percorso: 'percorsi' };
const CCATS = [['', 'Per te', () => true], ['mine', 'Creati da me', (p) => p.mine], ['fav', 'Preferiti', (p) => PLA.fav.includes(p.id)], ['allenamento', 'Allenamenti', (p) => p.type === 'allenamento'], ['esecuzione', 'Esecuzioni', (p) => p.type === 'esecuzione'], ['percorso', 'Percorsi', (p) => p.type === 'percorso'], ['top', 'Classifica', () => true]];
// i percorsi: la traccia vera (latitudine, longitudine) sulla cartina. Le tessere della cartina sono di
// OpenStreetMap (nel tema scuro scurite); la traccia è sempre dentro il riquadro.
const ROUTES = {
  t1: [[40.6292, 14.5431], [40.6287, 14.5401], [40.6281, 14.5368], [40.6286, 14.5341], [40.6295, 14.5314], [40.6303, 14.5287], [40.6309, 14.5259], [40.6314, 14.5229], [40.6319, 14.5199], [40.6322, 14.5173], [40.6326, 14.5146]],
  t4: [[43.8302, 11.2290], [43.8345, 11.2310], [43.8390, 11.2335], [43.8432, 11.2362], [43.8478, 11.2385], [43.8520, 11.2405], [43.8556, 11.2428], [43.8548, 11.2470], [43.8510, 11.2462], [43.8466, 11.2440], [43.8420, 11.2418], [43.8375, 11.2385], [43.8336, 11.2340], [43.8302, 11.2290]],
  t7: [[41.9356, 12.4669], [41.9318, 12.4652], [41.9290, 12.4660], [41.9228, 12.4673], [41.9145, 12.4686], [41.9087, 12.4721], [41.9047, 12.4744], [41.9022, 12.4688], [41.9007, 12.4652], [41.8962, 12.4683], [41.8920, 12.4708], [41.8899, 12.4752], [41.8862, 12.4776], [41.8814, 12.4752], [41.8781, 12.4725]],
};
const merc = (z, [la, lo]) => { const n = 256 * 2 ** z; const sn = Math.sin((la * Math.PI) / 180); return [((lo + 180) / 360) * n, (0.5 - Math.log((1 + sn) / (1 - sn)) / (4 * Math.PI)) * n]; };
function mapHTML(p, H = 210) {
  const pts = ROUTES[p.id] || p.route;
  if (!pts?.length) return `<span class="noroute">${ic('route', 44, 1.5)}</span>`;
  const W = 440; const fitW = 290; const fitH = H - 70;
  let z = 16;
  for (; z > 4; z--) { const P = pts.map((q) => merc(z, q)); const xs = P.map((v) => v[0]); const ys = P.map((v) => v[1]); if (Math.max(...xs) - Math.min(...xs) <= fitW && Math.max(...ys) - Math.min(...ys) <= fitH) break; }
  const P = pts.map((q) => merc(z, q)); const xs = P.map((v) => v[0]); const ys = P.map((v) => v[1]);
  const ox = (Math.min(...xs) + Math.max(...xs)) / 2 - W / 2; const oy = (Math.min(...ys) + Math.max(...ys)) / 2 - H / 2;
  // tessere del livello dopo, a metà misura: nitide anche sugli schermi ad alta densità
  let tiles = '';
  for (let tx = Math.floor(ox / 128); tx <= Math.floor((ox + W) / 128); tx++) for (let ty = Math.floor(oy / 128); ty <= Math.floor((oy + H) / 128); ty++) {
    tiles += `<img src="https://tile.openstreetmap.org/${z + 1}/${tx}/${ty}.png" alt="" loading="lazy" draggable="false" style="left:${(tx * 128 - ox).toFixed(1)}px;top:${(ty * 128 - oy).toFixed(1)}px">`;
  }
  const L = P.map(([x, y]) => [x - ox, y - oy]); const d = `M${L.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
  const loop = Math.hypot(L[0][0] - L.at(-1)[0], L[0][1] - L.at(-1)[1]) < 6;
  return `<span class="tmap" aria-hidden="true"><span class="tl" style="width:${W}px;height:${H}px;margin-left:${-W / 2}px">${tiles}<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path class="trk-s" d="${d}"/><path class="trk" d="${d}"/>${loop ? '' : `<circle class="p1" cx="${L.at(-1)[0].toFixed(1)}" cy="${L.at(-1)[1].toFixed(1)}" r="6"/>`}<circle class="p0" cx="${L[0][0].toFixed(1)}" cy="${L[0][1].toFixed(1)}" r="7"/></svg></span><span class="attr">© OpenStreetMap</span></span>`;
}
function artHTML(p) {
  if (p.photo) return `<img class="ph" src="${p.photo}" alt="">`;
  if (p.type === 'percorso') return mapHTML(p);
  if (p.type === 'allenamento') return `<ol>${p.items.slice(0, 4).map((x, k) => `<li><i>${k + 1}</i><span>${esc(x[0])}</span><em>${esc(x[1] > 1 ? `${x[1]} × ${x[2]}` : x[2])}</em></li>`).join('')}${p.items.length > 4 ? `<li><i></i><span style="opacity:.6">e altri ${p.items.length - 4}</span></li>` : ''}</ol>`;
  return `<span class="quote"><span class="q-ic">${ic('video', 20, 1.9)}</span>«${esc(p.tips[0])}»</span>`;
}
const kmLabel = (p) => { const km = kmFromMe(p); return km == null ? null : km < 1 ? 'qui vicino' : `a ${km < 10 ? fmtN(km) : fmtK(km)} km`; };
const postMeta = (p) => (p.type === 'percorso' ? [[ic('route', 14, 2), `${fmtN(p.km)} km`], [ic('mountain', 14, 2), `${fmtK(p.dplus)} m`], [ic('clock', 14, 2), p.dur], ...(kmLabel(p) ? [[ic('pin', 14, 2), kmLabel(p)]] : [])]
  : p.type === 'allenamento' ? [[ic((SPORTS[p.sport] || SPORTS.altro).ic, 14, 2), (SPORTS[p.sport] || SPORTS.altro).l], [ic('list', 14, 2), `${p.items.length} ${(SPORTS[p.sport] || {}).gym ? (p.items.length === 1 ? 'esercizio' : 'esercizi') : (p.items.length === 1 ? 'blocco' : 'blocchi')}`]]
    : [[ic('dumbbell', 14, 2), p.exercise || 'Esercizio']]);
function postCard(p, rank) {
  const meta = [...postMeta(p), rank ? [ic('trophy', 14, 2), `+${wkOf(p)} questa settimana`] : [ic('star', 14, 2), String(starsOf(p))]];
  const on = PLA.fav.includes(p.id);
  return `<article class="tc ${p.photo ? 'has-ph' : ''}" data-r="30" style="--sc:${scol(p.c)}"><button type="button" class="open" data-act="post" data-id="${p.id}" aria-label="${esc(p.title)}, di ${esc(p.author)}">
      <span class="tc-art">${artHTML(p)}</span>
      <span class="tc-info">${!rank && !p.mine && isFollowing(p.author) ? '<span class="fol">Segui</span>' : ''}${rank ? `<span class="rank num">${rank}° della settimana</span>` : ''}<small>${TYPES[p.type][0]}${p.place ? ` · ${esc(p.place.split(/ · | → | \(/)[0])}` : ''}</small><b>${esc(p.title)}</b>
        <span class="meta">${meta.map(([i, t]) => `<span>${i}${esc(t)}</span>`).join('')}</span></span></button>
    ${p.mine ? `<span class="tc-author" data-r="18"><span class="av">T</span>Tu</span>` : `<button type="button" class="tc-author tap" data-r="18" data-act="person" data-n="${esc(p.author)}"><span class="av">${esc(p.author.charAt(0))}</span>${esc(p.author)}</button>`}
    ${p.mine ? '' : `<div class="tc-top" data-r="18"><button type="button" class="tap ${on ? 'on' : ''}" data-act="star" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ic('star', 20, 2)}</button><button type="button" class="tap" data-act="pcMore" data-id="${p.id}" aria-label="Altro">${ic('more', 20)}</button></div>`}
</article>`;
}
function renderCommunity() {
  const all = allPosts(); const q = ui.q.trim().toLowerCase(); const cat = CCATS.find(([k]) => k === ui.ccat) || CCATS[0];
  const top = ui.ccat === 'top';
  let list = all.filter(cat[2]).filter((p) => q || inRange(p) || p.mine || PLA.fav.includes(p.id)).filter((p) => !q || `${p.title} ${p.author} ${p.place || ''} ${p.text} ${p.exercise || ''}`.toLowerCase().includes(q)).sort((a, b) => (top ? wkOf(b) - wkOf(a) : feedScore(b, all) - feedScore(a, all)));
  if (top) list = list.slice(0, 10);
  else if (ui.ccat === 'percorso') list = list.sort((a, b) => (kmFromMe(a) ?? 1e9) - (kmFromMe(b) ?? 1e9));
  const best = all.slice().sort((a, b) => wkOf(b) - wkOf(a)).slice(0, 3);
  $('#v-community').innerHTML = `<div class="cats">${CCATS.filter(([k]) => k !== 'top').map(([k, l, f]) => `<button type="button" class="cat tap tap-soft ${ui.ccat === k ? 'on' : ''}" data-act="ccat" data-v="${k}" aria-pressed="${ui.ccat === k}"><span class="ph" data-r="26"><span class="im" data-r="23" style="background-image:url('immagini/categorie-allenamento/${CIMG[k]}.jpg')"></span></span><span class="cat-t"><b>${l}</b><small class="num">${all.filter(f).filter(inRange).length}</small></span></button>`).join('')}</div>
    ${!ui.ccat && !q && best.length ? fanHTML(best.map((p) => ({ c: scol(p.c), inner: ic(TYPES[p.type][1], 24, 1.9) })), 'ccatTop') : ''}
    ${top ? '<div class="top-h"><h2 class="title">Le migliori della settimana</h2></div>' : ''}

    ${q ? peopleResHTML(ui.q) : ''}
    ${ui.ccat === 'mine' && PLA.drafts?.length ? `<div class="dsec-h"><h2 class="title">Archiviati</h2><span class="n">${PLA.drafts.length}</span></div><div class="opts drafts">${PLA.drafts.map((x) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="draftOpen" data-id="${x.did}"><span class="ico" style="background:${scol(x.c || 4)};color:var(--ink)">${ic(TYPES[x.type][1], 18, 2)}</span><span class="grow"><b>${esc(x.title || 'Senza titolo')}</b><small>${TYPES[x.type][0]} · non pubblicato</small></span>${ic('chevR', 16, 2.2)}</button>`).join('')}</div>` : ''}
    <div class="tfeed">${list.map((p, k) => postCard(p, top ? k + 1 : 0)).join('') || emptyHTML(q ? { t: 'Nessuno spunto trovato', p: `Niente con «${esc(ui.q.trim())}». Prova con un'altra parola.` }
      : ui.ccat === 'mine' ? { t: 'Non hai ancora condiviso niente', p: 'Allenamenti, esecuzioni e percorsi che pubblichi li ritrovi qui.', btn: `<button type="button" class="btn green tap" data-r="20" data-act="publish">${ic('plus', 18, 2.2)}Pubblica uno spunto</button>` }
        : ui.ccat === 'fav' ? { t: 'Ancora nessun preferito', p: 'Tocca la stellina di uno spunto per ritrovarlo qui.' }
          : top ? { t: 'La classifica è ancora vuota', p: 'Si riempie con gli spunti più apprezzati della settimana.' }
            : ui.ccat ? { t: `Ancora nessun ${{ allenamento: 'allenamento', esecuzione: 'video di esecuzione', percorso: 'percorso' }[ui.ccat] || 'spunto'}`, p: 'Quando qualcuno ne condivide uno, lo trovi qui.' }
              : { t: 'Qui è ancora tutto tranquillo', p: 'Quando la community condivide allenamenti e percorsi, li trovi qui. Intanto puoi pubblicare il primo tu.' })}</div>`;
  sqScan($('#v-community')); topBackSync();
}
// ---- la pagina di uno spunto ----------------------------------------------------------------
function postDetail(p) {
  const T = TYPES[p.type]; const takes = { allenamento: 'Aggiungi alle mie schede', percorso: PLA.fav.includes(p.id) ? 'Nei tuoi preferiti' : 'Salva nei preferiti', esecuzione: 'Aggiungi a una scheda' }[p.type];
  return `<article class="meal mr-card" data-r="32" style="--sc:${scol(p.c)};--mc:${scol(p.c)}"><div class="meal-in">
      <div class="meal-top"><span class="eyebrow">${T[0]} · ${esc(p.author)}</span></div>
      ${p.type === 'percorso' && !p.photo ? `<span class="tc-art">${mapHTML(p, 230)}</span>` : p.photo ? `<img class="mr-plate" src="${p.photo}" alt="" style="width:100%;height:220px;border-radius:22px;object-fit:cover">` : `<span class="sk-ic big" style="margin-top:18px">${ic(p.type === 'allenamento' ? (SPORTS[p.sport] || SPORTS.altro).ic : 'video', 30, 1.7)}</span>`}
      <h2 class="meal-name">${esc(p.title)}</h2>
      <div class="mr-chips">${postMeta(p).map(([i, t]) => `<span class="chip-time num">${i}${esc(t)}</span>`).join('')}${p.level ? `<span class="chip-time">${esc(p.level)}</span>` : ''}<span class="chip-time num">${ic('star', 14, 2)}${starsOf(p)}</span></div>
      ${p.type === 'percorso' ? `<div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="route" data-id="${p.id}">${ic('route', 18, 2.2)}Vedi l'itinerario</button>${p.mine ? '' : `<button type="button" class="ib on-c tap ${PLA.fav.includes(p.id) ? 'on' : ''}" data-r="20" data-act="take" data-id="${p.id}" aria-label="${takes}">${ic('star', 22)}</button>`}</div>`
        : p.mine ? '' : `<div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="take" data-id="${p.id}">${ic('plus', 18, 2.4)}${takes}</button></div>`}
    </div></article>
    <section class="mr-sec" data-r="28"><h3 class="title">L'idea</h3><p class="how">${esc(p.text)}</p></section>
    ${p.type === 'allenamento' ? `<section class="mr-sec" data-r="28"><h3 class="title">${(SPORTS[p.sport] || {}).gym ? 'Gli esercizi' : 'La sequenza'}</h3><div class="xrows">${p.items.map((x, k) => `<div class="xrow" data-r="20"><span class="n">${k + 1}</span><span class="grow"><b>${esc(x[0])}</b><small>${esc(x[1] > 1 ? `${x[1]} × ${x[2]}` : x[2])}${x[3] && x[1] > 1 ? ` · pausa ${fmtRest(x[3])}` : ''}</small></span></div>`).join('')}</div></section>` : ''}
    ${p.tips?.length ? `<section class="mr-sec" data-r="28"><h3 class="title">${p.type === 'esecuzione' ? 'Come si esegue' : 'Da sapere'}</h3><div class="keyp">${p.tips.map((t, k) => `<div data-r="16"><i>${k + 1}</i><span>${esc(t)}</span></div>`).join('')}</div></section>` : ''}
    ${p.place ? `<section class="mr-sec" data-r="28"><h3 class="title">Dove</h3><div class="hrow"><span class="ico" style="background:${scol(p.c)}">${ic('pin', 18, 2)}</span><span class="grow"><b>${esc(p.place)}</b><small>${p.level ? `${esc(p.level)} · ` : ''}${fmtN(p.km)} km · ${fmtK(p.dplus)} m di dislivello</small></span></div>
      <a class="btn tonal block tap" data-r="20" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.place.split(' · ').pop().split(' → ')[0])}" target="_blank" rel="noopener">${ic('pin', 18, 2)}Apri nelle mappe</a></section>` : ''}
    ${p.mine ? `<button type="button" class="btn danger block tap" data-r="20" data-act="unpublish" data-id="${p.id}">${ic('trash', 18, 2)}Togli dalla community</button>` : ''}`;
}
// prendere spunto: diventa una scheda tua (o un esercizio dentro una scheda)
function takePost(p) {
  if (p.type === 'esecuzione') {
    const gyms = activeSK().filter(isGym);
    openSheet({ title: 'Aggiungi a una scheda', sub: esc(p.exercise), body: gyms.map((s) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="takeTo" data-sk="${s.id}" data-id="${p.id}"><span class="ico" style="background:${scol(s.c)};color:var(--ink)">${ic('dumbbell', 18, 2)}</span><span class="grow"><b>${esc(s.name)}</b><small>${skMeta(s)}</small></span>${ic('plus', 20, 2.2)}</button>`).join('') });
    return;
  }
  if (p.type === 'percorso') {
    const on = !PLA.fav.includes(p.id); PLA.fav = on ? [...PLA.fav, p.id] : PLA.fav.filter((x) => x !== p.id); savePLA(); renderDetail();
    toast(on ? 'Nei preferiti: lo ritrovi in Community › Preferiti' : 'Tolto dai preferiti'); return;
  }
  const items = p.type === 'allenamento' ? p.items.map(([name, sets, reps, rest], k) => ({ id: nid('i'), name, sets, reps, rest, warm: k === 0 && /riscald/i.test(name) }))
    : [{ id: nid('i'), name: p.title, sets: 1, reps: `${fmtN(p.km)} km · ${fmtK(p.dplus)} m di dislivello`, rest: 0, tips: p.tips }];
  const s = { id: nid('s'), name: p.title, sport: p.sport || 'altro', c: p.c, note: `Da ${p.author}`, items, from: p.id };
  SK.push(s); saveSK();
  toast(`«${p.title}» è nelle tue schede: con la stellina la metti tra le preferite`);
  setTimeout(() => { closeDetail(); showPart('mio'); openDetail('list'); }, 500);
}
// inizia l'itinerario: niente navigatore dentro l'app (non rifacciamo AllTrails). Lo apri nelle mappe
// che usi già, oppure scarichi la traccia per Google Earth, l'orologio o un'app da escursioni
function sheetRoute(p) {
  const has = (ROUTES[p.id] || p.route)?.length;
  openSheet({ title: 'Vedi l\'itinerario', sub: esc(p.title),
    body: `${pbox('Aprilo nelle mappe', `<div class="opts">
        <button type="button" class="opt tap tap-soft" data-r="20" data-act="rtGmaps" data-id="${p.id}"><span class="ico">${ic('pin', 20)}</span><span class="grow"><b>Google Maps</b><small>A piedi, dalla partenza</small></span>${ic('chevR', 18, 2)}</button>
        <button type="button" class="opt tap tap-soft" data-r="20" data-act="rtApple" data-id="${p.id}"><span class="ico">${ic('pin', 20)}</span><span class="grow"><b>Apple Mappe</b><small>A piedi, dalla partenza</small></span>${ic('chevR', 18, 2)}</button></div>`)}
      ${has ? pbox('Scarica la traccia', `<div class="opts">
        <button type="button" class="opt tap tap-soft" data-r="20" data-act="rtKml" data-id="${p.id}"><span class="ico">${ic('mountain', 20)}</span><span class="grow"><b>Per Google Earth</b><small>File KML</small></span>${ic('down', 18, 2.2)}</button>
        <button type="button" class="opt tap tap-soft" data-r="20" data-act="rtGpx" data-id="${p.id}"><span class="ico">${ic('route', 20)}</span><span class="grow"><b>Per l'orologio o un'app</b><small>File GPX</small></span>${ic('down', 18, 2.2)}</button></div>`) : ''}` });
}
function routeOut(p, how) {
  const pts = ROUTES[p.id] || p.route || []; const a = pts[0]; const b = pts.at(-1);
  const q = (x) => `${x[0]},${x[1]}`; const name = p.title.replace(/[^\w\sàèéìòù'-]/gi, '').trim() || 'itinerario';
  if (how === 'rtGmaps') {
    const mid = pts.slice(1, -1).filter((_, k, arr) => k % Math.max(1, Math.ceil(arr.length / 8)) === 0).map(q).join('|');
    const url = a ? `https://www.google.com/maps/dir/?api=1&origin=${q(a)}&destination=${q(b)}${mid ? `&waypoints=${encodeURIComponent(mid)}` : ''}&travelmode=walking` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.place)}`;
    open(url, '_blank', 'noopener'); return;
  }
  if (how === 'rtApple') { open(a ? `https://maps.apple.com/?saddr=Posizione%20attuale&daddr=${q(a)}&dirflg=w` : `https://maps.apple.com/?q=${encodeURIComponent(p.place)}`, '_blank', 'noopener'); return; }
  const xml = how === 'rtGpx'
    ? `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="LIVnESS" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(p.title)}</name><trkseg>${pts.map(([la, lo]) => `<trkpt lat="${la}" lon="${lo}"></trkpt>`).join('')}</trkseg></trk></gpx>`
    : `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(p.title)}</name><Placemark><name>${esc(p.title)}</name><LineString><tessellate>1</tessellate><coordinates>${pts.map(([la, lo]) => `${lo},${la},0`).join(' ')}</coordinates></LineString></Placemark></Document></kml>`;
  const url = URL.createObjectURL(new Blob([xml], { type: how === 'rtGpx' ? 'application/gpx+xml' : 'application/vnd.google-earth.kml+xml' }));
  const link = document.createElement('a'); link.href = url; link.download = `${name}.${how === 'rtGpx' ? 'gpx' : 'kml'}`; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000); toast(how === 'rtGpx' ? 'Traccia GPX scaricata' : 'File per Google Earth scaricato');
}
// una traccia GPX (dall'orologio o da un'app): i punti, i km e il dislivello in salita
function parseGPX(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const pts = [...doc.querySelectorAll('trkpt, rtept')].map((n) => [Number(n.getAttribute('lat')), Number(n.getAttribute('lon')), Number(n.querySelector('ele')?.textContent)]).filter((q) => Number.isFinite(q[0]) && Number.isFinite(q[1]));
  if (pts.length < 2) return null;
  const R0 = 6371; const rad = (v) => (v * Math.PI) / 180; let km = 0; let up = 0;
  for (let k = 1; k < pts.length; k++) { const [a, b, e0] = pts[k - 1]; const [c, d, e1] = pts[k]; const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; km += 2 * R0 * Math.asin(Math.sqrt(h)); if (Number.isFinite(e0) && Number.isFinite(e1) && e1 > e0) up += e1 - e0; }
  const step = Math.max(1, Math.floor(pts.length / 200)); // al massimo 200 punti: bastano per disegnarla
  return { route: pts.filter((_, k) => k % step === 0 || k === pts.length - 1).map(([a, b]) => [a, b]), km, dplus: Math.round(up) };
}
// pubblicare uno spunto: un allenamento (da una tua scheda), un'esecuzione o un percorso
const PUBL = { allenamento: 'Allenamento', esecuzione: 'Esecuzione', percorso: 'Percorso' };
function sheetPublish() {
  ui.pub ||= { type: 'allenamento', title: '', text: '', sk: orderedSK()[0]?.id, steps: [], place: '', km: '', dplus: '', photo: null };
  ui.pub.steps ||= [];
  if (DET?.kind === 'pub') { renderDetail(); return; }
  if (DET) closeDetail();
  openDetail('pub', null);
  [80, 400].forEach((t) => setTimeout(() => refreshSegs($('#mreel')), t)); // il tipo già scelto si vede subito
  setTimeout(() => $('#pb-title')?.focus({ preventScroll: true }), 500);
}
// la pagina: la card colorata è l'anteprima dello spunto (il titolo si scrive dentro), poi il tipo, l'idea e il resto
function pubPage() {
  const P = ui.pub; const s2 = P.type === 'allenamento' ? sk(P.sk) : null; const c = P.c || (s2 ? s2.c : P.type === 'percorso' ? 1 : 4);
  const art = P.photo ? `<img class="mr-plate pb-photo" src="${P.photo}" alt="">`
    : P.type === 'percorso' ? `<span class="tc-art">${mapHTML({ route: P.route }, 200)}</span>`
      : `<span class="sk-ic big">${ic(P.type === 'allenamento' ? (SPORTS[s2?.sport] || SPORTS.altro).ic : 'video', 30, 1.7)}</span>`;
  const chips = P.type === 'allenamento' && s2 ? [skMeta(s2)] : P.type === 'percorso' && P.km ? [`${P.km} km`, P.dplus ? `${P.dplus} m di dislivello` : ''] : [];
  return `<article class="meal mr-card" data-r="32" style="--sc:${scol(c)};--mc:${scol(c)}"><div class="meal-in">
      <div class="meal-top"><span class="eyebrow">${PUBL[P.type]} · Tu</span></div>
      ${art}
      <textarea class="cr-name" id="pb-title" rows="2" maxlength="60" placeholder="${P.type === 'percorso' ? 'Come si chiama il percorso?' : P.type === 'esecuzione' ? 'Che esercizio?' : 'Come lo chiami?'}" aria-label="Titolo">${esc(P.title)}</textarea>
      ${chips.filter(Boolean).length ? `<div class="mr-chips">${chips.filter(Boolean).map((x) => `<span class="chip-time num">${esc(x)}</span>`).join('')}</div>` : ''}
      <label class="mc-add2 tap" data-r="18">${ic(P.type === 'esecuzione' ? 'video' : 'camera', 17, 2.2)}${P.photo ? 'Cambia la foto' : P.type === 'esecuzione' ? 'Aggiungi un video o una foto' : 'Aggiungi una foto'}<input type="file" accept="image/*,video/*" id="pb-file" hidden></label>
    </div></article>
    <div class="seg-w full">${segHTML('pubType', Object.values(PUBL), PUBL[P.type])}</div>
    ${P.photo ? '' : `<section class="mr-sec" data-r="28"><h3 class="title">Il colore della card</h3><div class="pb-cols">${Array.from({ length: SC_N }, (_, i) => i + 1).map((k) => `<button type="button" class="pb-col tap ${c === k ? 'on' : ''}" data-act="pbCol" data-v="${k}" style="--c:${scol(k)}" aria-pressed="${c === k}" aria-label="Colore ${k}">${c === k ? ic('check', 16, 2.8) : ''}</button>`).join('')}</div></section>`}
    <section class="mr-sec" data-r="28"><h3 class="title">L'idea</h3><textarea class="input pb-text" id="pb-text" rows="3" maxlength="400" placeholder="Per chi è, perché funziona" aria-label="L'idea">${esc(P.text)}</textarea></section>
    ${P.type === 'allenamento' ? `<section class="mr-sec" data-r="28"><h3 class="title">Da quale scheda</h3><div class="chips sm">${orderedSK().map((x) => `<button type="button" class="chip tap ${P.sk === x.id ? 'on' : ''}" data-act="pbSk" data-v="${x.id}" aria-pressed="${P.sk === x.id}">${esc(x.name)}</button>`).join('')}</div>
      ${s2 ? `<div class="xrows" style="margin-top:12px">${s2.items.map((x, k) => `<div class="xrow" data-r="20"><span class="n">${k + 1}</span><span class="grow"><b>${esc(x.name)}</b><small>${esc(itemQ(x, false))}</small></span></div>`).join('')}</div>` : ''}</section>` : ''}
    ${P.type === 'esecuzione' ? `<section class="mr-sec" data-r="28"><h3 class="title">Come si esegue</h3>
      ${P.steps.length ? `<ol class="steps">${P.steps.map((x, k) => `<li data-r="18"><span class="sn num">${k + 1}</span><span class="grow">${esc(x)}</span><button type="button" class="sub-x rm-x tap" data-act="pbStepDel" data-i="${k}" aria-label="Togli il punto">${ic('x', 15, 2)}</button></li>`).join('')}</ol>` : ''}
      <div class="cr-add" data-r="20" style="margin-top:${P.steps.length ? 8 : 0}px"><input id="pb-s" placeholder="${P.steps.length ? 'Il punto dopo' : 'Il primo punto chiave'}" autocomplete="off" aria-label="Punto chiave"><button type="button" class="ib tap" data-r="14" data-act="pbStep" aria-label="Aggiungi il punto">${ic('plus', 20, 2.2)}</button></div></section>` : ''}
    ${P.type === 'percorso' ? `<section class="mr-sec" data-r="28"><h3 class="title">Il percorso</h3>
      <div class="pbox-in"><input class="input" id="pb-place" maxlength="80" value="${esc(P.place)}" placeholder="Dove: partenza, zona" aria-label="Dove" autocomplete="off">
      <label class="opt tap tap-soft ${P.route ? 'on' : ''}" data-r="20"><span class="ico">${ic('route', 20)}</span><span class="grow"><b>${P.route ? 'Traccia caricata' : 'Carica la traccia (GPX)'}</b></span>${P.route ? ic('check', 20, 2.4) : ic('plus', 20, 2.2)}<input type="file" accept=".gpx,application/gpx+xml" id="pb-gpx" hidden></label>
      <div class="fields"><label class="fld" data-r="18"><span>Distanza (km)</span><input id="pb-km" inputmode="decimal" value="${esc(P.km)}" placeholder="–"></label><label class="fld" data-r="18"><span>Dislivello (m)</span><input id="pb-dplus" inputmode="numeric" value="${esc(P.dplus)}" placeholder="–"></label></div></div></section>` : ''}
`;
}
// ridisegna la pagina senza perdere lo scorrimento (e il selettore finisce il suo molleggio)
function pubRender() { readPub(); const el = $('#mreel'); const y = el.scrollTop; keepSegs(el, () => { el.innerHTML = `<div class="mr">${pubPage()}</div>`; }); sqScan(el); refreshSegs(el); el.scrollTop = y; detActions(); }
function readPub() { const P = ui.pub; if (!P) return; const v = (id) => $(`#${id}`)?.value ?? null; P.title = v('pb-title') ?? P.title; P.text = v('pb-text') ?? P.text; P.place = v('pb-place') ?? P.place; P.km = v('pb-km') ?? P.km; P.dplus = v('pb-dplus') ?? P.dplus; }
function doPublish() {
  readPub(); const P = ui.pub; const title = P.title.trim();
  if (!title) { toast(P.type === 'esecuzione' ? 'Che esercizio è? Scrivilo nel titolo' : 'Dagli un titolo'); $('#pb-title').focus(); return; }
  const base = { id: nid('tp'), type: P.type, title, text: P.text.trim() || 'Uno spunto da provare.', c: P.c || 1 + (PLA.mine.length % 6), stars: 0, photo: P.photo };
  let p;
  if (P.type === 'allenamento') { const s = sk(P.sk); if (!s) { toast('Scegli una scheda'); return; } p = { ...base, sport: s.sport, c: P.c || s.c, items: s.items.map((x) => [x.name, x.sets, x.reps, x.rest]) }; }
  else if (P.type === 'esecuzione') { p = { ...base, exercise: title, tips: P.steps.length ? [...P.steps] : kpOf({ name: title }) }; }
  else { const km = Number(String(P.km).replace(',', '.')); if (!P.place.trim() || !km) { toast('Scrivi dove e quanti km'); return; } p = { ...base, place: P.place.trim(), km, dplus: Number(P.dplus) || 0, route: P.route || null, dur: `${Math.round(km / 4 * 2) / 2} h`.replace('.', ','), sport: 'escursione', seed: Math.floor(Math.random() * 40) + 1, tips: [] }; }
  if (P.did) PLA.drafts = (PLA.drafts || []).filter((x) => x.did !== P.did);
  PLA.mine.unshift(p); savePLA(); ui.pub = null; DET = null; closeDetailQuiet(); nbPub(false);
  ui.ccat = ''; showPart('community'); renderCommunity(); setTimeout(() => toast('Pubblicato: ora gli altri possono prendere spunto'), 260);
}

// =============================================================================
// Fogli del menu: storico, schede archiviate, allenamento libero, nuova scheda
// =============================================================================
function sheetStorico() {
  openSheet({ title: 'Storico allenamenti', sub: `${ST.length} allenamenti`, body: `<div class="mr-sec" data-r="24" style="padding:6px 14px">${ST.map(histRow).join('') || '<p class="sub">Ancora niente.</p>'}</div>` });
}
function sheetArchive() {
  const arc = SK.filter((s) => s.archived);
  openSheet({ title: 'Schede archiviate', body: arc.map((s) => `<div class="opt" data-r="20"><span class="ico" style="background:${scol(s.c)};color:var(--ink)">${ic((SPORTS[s.sport] || SPORTS.altro).ic, 18, 2)}</span><span class="grow"><b>${esc(s.name)}</b><small>${skMeta(s)}</small></span><button type="button" data-r="20" class="btn sm tonal tap" data-act="unarchive" data-id="${s.id}">Ripristina</button></div>`).join('') || '<p class="sub" style="margin:0 2px">Nessuna scheda archiviata.</p>' });
}
function sheetFree() {
  ui.free ||= { sport: 'corsa' };
  const sp = Object.entries(SPORTS).filter(([, v]) => !v.gym);
  openSheet({ title: 'Allenamento libero',
    body: `${pbox('Che sport', `<div class="chips sm">${sp.map(([k, v]) => `<button type="button" class="chip tap ${ui.free.sport === k ? 'on' : ''}" data-act="freeSp" data-v="${k}" aria-pressed="${ui.free.sport === k}">${v.l}</button>`).join('')}</div>`)}
      ${ui.free.sport === 'altro' ? pbox('Che sport è', `<input class="input" id="free-name" maxlength="30" value="${esc(ui.free.name || '')}" placeholder="Es. Padel, Boxe, Pilates" autocomplete="off" aria-label="Nome dello sport">`) : ''}
      ${pbox('I numeri', fieldsHTML(ui.free.sport))}
      <button type="button" class="btn green block tap" data-r="20" data-act="freeSave">${ic('check', 18, 2.4)}Salva</button>` });
}
// i sei colori delle schede, da scegliere
const swatchesHTML = (cur, act) => `<div class="swatches">${Array.from({ length: SC_N }, (_, i) => i + 1).map((c) => `<button type="button" class="sw-c tap ${cur === c ? 'on' : ''}" style="--c:${scol(c)}" data-act="${act}" data-v="${c}" aria-pressed="${cur === c}" aria-label="Colore ${c}"></button>`).join('')}</div>`;
// LE SCHEDE PRONTE — chi scarica l'app e tocca «Nuova scheda» trova in cima un total body già costruito per il
// suo obiettivo (quello scelto entrando). Un tocco e diventa sua: poi la cambia come vuole.
const TPL_OBI = [['perdere', 'Perdere peso'], ['definire', 'Definirsi'], ['massa', 'Mettere massa'], ['mantenere', 'Mantenersi'], ['benessere', 'Stare meglio']];
const TPL = {
  perdere: { name: 'Total body · brucia', note: 'Circuito leggero, pause brevi: tanto movimento', c: 5, items: [
    it('Riscaldamento', 1, '8 minuti', '60"', { warm: true, steps: ['4 minuti di cyclette o camminata veloce', 'Mobilità: spalle, anche, caviglie', '10 squat a corpo libero'] }),
    it('Goblet squat', 3, '12–15', '45"'), it('Rematore con manubrio', 3, '12', '45"'), it('Affondi alternati', 3, '10 per gamba', '45"'),
    it('Spinte con manubri su panca', 3, '12', '45"'), it('Kettlebell swing', 3, '15', '45"'), it('Mountain climber', 3, '30 secondi', '30"'), it('Plank', 3, '30 secondi', '30"')] },
  definire: { name: 'Total body · tono', note: 'Ripetizioni medie, pause giuste: meno grasso, più tono', c: 7, items: [
    it('Riscaldamento', 1, '10 minuti', '60"', { warm: true, steps: ['5 minuti di vogatore leggero', 'Mobilità: spalle, anche, caviglie', '1 serie leggera di squat'] }),
    it('Squat con bilanciere', 4, '8–12', '90"'), it('Panca piana con manubri', 3, '10–12', '75"'), it('Lat machine', 3, '10–12', '75"'),
    it('Stacco rumeno con manubri', 3, '10–12', '75"'), it('Alzate laterali', 3, '12–15', '45"'), it('Hip thrust', 3, '12', '60"'), it('Crunch', 3, '15', '30"')] },
  massa: { name: 'Total body · forza', note: 'Pochi esercizi pesanti, pause lunghe: più forza e muscoli', c: 11, items: [
    it('Riscaldamento', 2, '10', '60"', { warm: true, steps: ['5 minuti di bici leggera', 'Mobilità: spalle e anche', 'Serie leggere del primo esercizio'] }),
    it('Squat con bilanciere', 4, '6–8', "2'30\""), it('Panca piana con bilanciere', 4, '6–8', "2'30\""), it('Rematore con bilanciere', 4, '6–8', "2'"),
    it('Military press con manubri', 3, '8–10', "2'"), it('Stacco rumeno con bilanciere', 3, '8', "2'"), it('Curl con manubri', 2, '10–12', '60"'), it('French press', 2, '10–12', '60"')] },
  mantenere: { name: 'Total body · forma', note: 'Equilibrato: forza, mobilità e un po\' di fiato', c: 9, items: [
    it('Riscaldamento', 1, '8 minuti', '60"', { warm: true, steps: ['4 minuti di camminata veloce', 'Mobilità: spalle, anche, caviglie'] }),
    it('Leg press', 3, '10–12', '90"'), it('Panca inclinata con manubri', 3, '10–12', '90"'), it('Pulley basso', 3, '10–12', '90"'),
    it('Affondi alternati', 2, '10 per gamba', '60"'), it('Face pull (leggero)', 2, '15', '60"'), it('Plank', 3, '40 secondi', '40"')] },
  benessere: { name: 'Total body · leggero', note: 'Dolce: muoversi bene, senza fretta', c: 8, items: [
    it('Riscaldamento', 1, '10 minuti', '60"', { warm: true, steps: ['5 minuti di camminata', 'Respiri lenti, spalle sciolte', 'Rotazioni di anche e caviglie'] }),
    it('Squat a corpo libero', 3, '12', '60"'), it('Ponte glutei', 3, '12', '60"'), it('Rematore con elastico', 3, '12', '60"'),
    it('Flessioni sulle ginocchia', 2, '8–10', '60"'), it('Bird dog', 2, '8 per lato', '45"'), it('Dead bug', 2, '8 per lato', '45"'), it('Stretching', 1, '5 minuti', 0)] },
};
const myObi = () => { const k = ACCOUNT?.obi; return TPL[k] ? k : 'mantenere'; };
// una riga per scheda pronta: quella del tuo obiettivo per prima
function tplRow(k) {
  const t = TPL[k]; const n = t.items.filter((x) => !x.warm).length;
  return `<button type="button" class="tpl tap tap-soft" data-r="20" data-act="nsTplView" data-k="${k}" style="--sc:${scol(t.c)}"><span class="tpl-i">${ic(k === myObi() ? 'sparkle' : 'dumbbell', 18, 2.2)}</span>
    <span class="grow"><small>${(() => { const l = TPL_OBI.find(([x]) => x === k)[1]; return k === myObi() ? `Per te · ${l.toLowerCase()}` : l; })()}</small><b>${esc(t.name)}</b><em>${n} esercizi · circa ${estMin({ items: t.items })} min</em></span>${ic('chevR', 18, 2)}</button>`;
}
// la scheda pronta come si vede prima di prenderla (gli id restano uguali, così si possono aprire gli esercizi)
const TPL_SK = {};
function tplSk(k) { const t = TPL[k]; return (TPL_SK[k] ||= { id: `tpl:${k}`, name: t.name, sport: 'palestra', c: t.c, note: t.note, items: t.items.map((x, i) => ({ ...x, id: `tpl-${k}-${i}` })), tasks: [] }); }
function sheetTpl() {
  const ks = [myObi(), ...TPL_OBI.map(([k]) => k).filter((k) => k !== myObi())];
  openSheet({ title: 'Schede suggerite', sub: 'Total body già pronte, una per obiettivo: poi la cambi come vuoi', back: 'nsTplBack', body: `<div class="tpl-list">${ks.map(tplRow).join('')}</div>` });
}
function sheetNew() {
  ui.nsk ||= { sport: 'palestra', c: 1 + (SK.length % SC_N) };
  openSheet({ title: 'Nuova scheda',
    body: `${pbox('Il nome', `<input class="input" id="ns-name" maxlength="40" placeholder="Es. Scheda C, Corsa lunga" aria-label="Nome della scheda" autocomplete="off">`)}
      ${pbox('Che sport?', `<div class="chips sm">${Object.entries(SPORTS).map(([k, v]) => `<button type="button" class="chip tap ${ui.nsk.sport === k ? 'on' : ''}" data-act="nsSp" data-v="${k}" aria-pressed="${ui.nsk.sport === k}">${v.l}</button>`).join('')}</div>`)}
      ${pbox('Il colore', swatchesHTML(ui.nsk.c, 'nsC'))}
      ${pbox('L\'icona', iconsHTML(ui.nsk.ic || SPORTS[ui.nsk.sport].ic, 'nsIc'))}
      <button type="button" class="btn green block tap" data-r="20" data-act="nsGo">${ic('plus', 18, 2.4)}Crea la scheda</button>
      <button type="button" class="btn tonal block tap" data-r="20" data-act="nsTplOpen">${ic('sparkle', 18, 2.2)}Schede suggerite</button>`,
  });
}
function notifRows() { return []; } // gli avvisi sono quelli comuni (ds.js): allenamento di oggi, messaggi, impegni, spesa
const refreshSegs = (root) => $$('.seg', root).forEach((seg) => { if (seg.id === 'dnav' || segBusy(seg)) return; const on = $$('button', seg).find((x) => x.getAttribute('aria-pressed') === 'true'); if (on) { on.classList.add('on'); $('.seg-ind', seg).classList.add('on'); liquid($('.seg-ind', seg), on, false); } });

// =============================================================================
// Tocchi
// =============================================================================
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const d = el.dataset; const s = DET?.kind === 'sk' ? sk(DET.id) : DET?.kind === 'tpl' ? tplSk(DET.id) : null;
  switch (d.act) {
    case 'part': if (DET) closeDetail(); showPart(d.v); break;
    case 'back': if (!DET && !LIVE_OPEN && part === 'community' && ui.ccat === 'top') { navBack(() => { ui.ccat = ''; renderCommunity(); }); break; } navBack(() => (LIVE_OPEN ? closeLiveV() : closeDetailV())); break;
    case 'saFold': ui.saOpen ||= {}; ui.saOpen[d.k] = !ui.saOpen[d.k]; toggleBlock(el); break;
    case 'toSchede': if (DET) closeDetail(); showPart('schede'); break;
    case 'weekDay': sheetWeekDay(Number(d.i)); break;
    case 'wkPick': WKD.tr = d.v; weekRedraw(); break;
    case 'wkAt': WKD.at = d.v; $$('[data-act="wkAt"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); { const inp = $('#wkd-at'); if (inp) inp.value = d.v.padStart(5, '0'); $('.wk-own')?.classList.remove('on'); } break;
    case 'wkSave': { const w = wkTpl(); const p = w[WKD.i]; const x = activeSK().find((y) => y.id === WKD.tr);
      w[WKD.i] = { ...p, tr: WKD.tr || null, at: WKD.tr ? WKD.at : undefined, fo: p.fo === 'lib' ? 'lib' : WKD.tr ? 'all' : 'rip' };
      weekAfter(x ? `${WD_L[WKD.i]}: ${x.name} alle ${WKD.at}` : `${WD_L[WKD.i]}: riposo`); break; }
    case 'wkSame': { CALW.same = !CALW.same; if (!CALW.same) CALW.W = [0, 1, 2, 3].map(() => CALW.A.map((p) => ({ ...p }))); saveCalW(); ui.wkN = wom(new Date()); if (DET) { const y = $('#mreel').scrollTop; renderDetail(); $('#mreel').scrollTop = y; } else { const y = scrollY; renderSchede(); scrollTo(0, y); } toast(CALW.same ? 'Tutte le settimane uguali' : 'Ora puoi cambiare ogni settimana del mese'); break; }
    case 'skFav': { const x = sk(d.id); x.fav = !x.fav; saveSK(); el.classList.toggle('on', x.fav); el.setAttribute('aria-pressed', String(x.fav)); if (x.fav && !reduce) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)', offset: 0.4 }, { transform: 'none' }], { duration: 600, easing: SPRING }); toast(x.fav ? `${x.name}: tra le preferite, la vedi subito` : `${x.name}: tolta dalle preferite`); if (ui.lf === 'fav') { const y = $('#mreel').scrollTop; renderDetail(); $('#mreel').scrollTop = y; } break; }
    case 'lf': { ui.lf = d.v; if (DET) { const el2 = $('#mreel'); const y = el2.scrollTop; renderDetail(); el2.scrollTop = y; } else { const y = scrollY; renderSchede(); scrollTo(0, y); } break; }
    case 'close': closeSheet(); break;
    case 'search': toggleSearch(); break;
    // la fila delle schede
    case 'skStep': deckGo(ui.skI + Number(d.d)); break;
    case 'openSk': openDetail('sk', d.id); break;
    case 'newSk': ui.nsk = null; sheetNew(); break;
    case 'nsC': ui.nsk.c = Number(d.v); $$('[data-act="nsC"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); break;
    case 'skC': { s.c = Number(d.v); saveSK(); const card = $('#mreel .sk-card'); card?.style.setProperty('--sc', scol(s.c)); $$('[data-act="skC"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); break; }
    case 'nsSp': ui.nsk.sport = d.v; $$('[data-act="nsSp"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); if (!ui.nsk.ic) $$('[data-act="nsIc"]').forEach((b) => { const on = b.dataset.v === SPORTS[d.v].ic; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); break;
    case 'nsIc': ui.nsk.ic = d.v; $$('[data-act="nsIc"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); break;
    case 'skIc': { s.ic = d.v; saveSK(); const big = $('#mreel .sk-ic.big'); if (big) big.innerHTML = ic(d.v, 30, 1.7); $$('[data-act="skIc"]').forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); break; }
    case 'tkAdd': { const v = $('#tk-new')?.value.trim(); if (!v) { $('#tk-new')?.focus(); break; } readTasks(s); const el2 = $('#mreel'); const y = el2.scrollTop; renderDetail(); el2.scrollTop = y; $('#tk-new')?.focus({ preventScroll: true }); toast(`${v}: aggiunto`); break; }
    case 'tkDel': { s.tasks = (s.tasks || []).filter(Boolean); s.tasks.splice(Number(d.k), 1); saveSK(); const el2 = $('#mreel'); const y = el2.scrollTop; renderDetail(); el2.scrollTop = y; break; }
    case 'nsTplOpen': sheetTpl(); break;
    case 'nsTplView': closeSheet(); setTimeout(() => openDetail('tpl', d.k), 220); break;
    case 'nsTplBack': sheetNew(); break;
    case 'nsTpl': { const t = TPL[d.k]; if (!t) break; const ns = { id: nid('s'), name: t.name, sport: 'palestra', c: t.c, note: t.note, items: t.items.map((x) => ({ ...JSON.parse(JSON.stringify(x)), id: nid('i') })), tasks: ['Borraccia e asciugamano'], fav: true };
      SK.push(ns); saveSK(); ui.skI = favSK().findIndex((x) => x.id === ns.id); closeSheet(); if (DET?.kind === 'tpl') { DET = { kind: 'sk', id: ns.id }; renderDetail(); $('#mreel').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } else setTimeout(() => openDetail('sk', ns.id), 260); toast('Aggiunta alle tue schede: ora puoi iniziarla'); break; }
    case 'nsGo': {
      const name = $('#ns-name').value.trim() || `Scheda ${String.fromCharCode(65 + SK.filter((x) => isGym(x)).length)}`;
      const ns = { id: nid('s'), name, sport: ui.nsk.sport, c: ui.nsk.c || 1 + (SK.length % 6), ...(ui.nsk.ic ? { ic: ui.nsk.ic } : {}), items: [], tasks: [], fav: true }; SK.push(ns); saveSK();
      ui.skI = favSK().findIndex((x) => x.id === ns.id); closeSheet(); setTimeout(() => openDetail('sk', ns.id, true), 260); break;
    }
    case 'menuMio': openTopMenu(el, [{ i: 'history', t: 'Storico allenamenti', s: `${ST.length} allenamenti`, act: 'storico' }, { i: 'video', t: 'I miei video', s: 'Le esecuzioni che hai registrato', act: 'videos' }, { i: 'pulse', t: 'Allenamento libero', s: 'Fatto fuori dalle schede', act: 'free' }, { i: 'archive', t: 'Schede archiviate', s: `${SK.filter((x) => x.archived).length}`, act: 'archived' }]); break;
    case 'storico': sheetStorico(); break;
    case 'videos': sheetVideos(); break;
    case 'mdOpen': sheetMedia(d.id); break;
    case 'mdSk': sheetMdSk(d.n); break;
    case 'mdEx': sheetMdEx(MD.sk, d.n); break;
    case 'mdBack': if (MD.one) { MD.one = null; sheetMdEx(MD.sk, MD.ex); } else sheetMdSk(MD.sk); mediaFill(); break;
    case 'mdSend': { const v = MEDIA.find((x) => x.id === d.id); if (!v || v.sent) break; v.sent = Date.now(); VDB.add(v).then(() => { proChatSay(d.n, `Ti ho mandato ${v.video ? 'un video' : 'una foto'}: ${v.name}, ${vDate(v.at)}. Mi dici se l'esecuzione va bene?`); closeSheet(); mediaFill(); toast(`Mandato a ${d.n}: lo vede nella vostra chat`); }); break; }
    case 'mdDel': VDB.del(d.id).then(() => { MD.one = null; MEDIA = MEDIA.filter((v) => v.id !== d.id); sheetMdEx(MD.sk, MD.ex); mediaFill(); toast('Eliminato'); }); break;
    case 'axNew': { const t = sk(ui.add.sk) || { id: ui.add.sk, sport: LIVE?.sport || 'palestra', items: [] }; closeSheet(); setTimeout(() => sheetEdit(t, null, true), 260); break; }
    case 'hist': sheetHist(d.id); break;
    case 'histDel': { const h = ST.find((x) => x.id === d.id); ST = ST.filter((x) => x !== h); saveST(); closeSheet(); toast(`${h.name} del ${h.d.toLowerCase()}: eliminato`); if (DET?.kind === 'sk') renderDetail(); break; }
    case 'archived': sheetArchive(); break;
    case 'free': ui.free = null; sheetFree(); break;
    case 'freeSp': { const f = readFields($('#sheet')); ui.free.name = $('#free-name')?.value ?? ui.free.name; ui.free.sport = d.v; if (d.v === 'altro') setTimeout(() => $('#free-name')?.focus(), 200); sheetFree(); Object.entries(f).forEach(([k, v]) => { const i = $(`[data-fld="${k}"]`); if (i && v != null) i.value = v; }); break; }
    case 'freeSave': { const f = readFields($('#sheet')); const own = ui.free.sport === 'altro' ? $('#free-name')?.value.trim() : ''; if (ui.free.sport === 'altro' && !own) { toast('Scrivi che sport è'); $('#free-name')?.focus(); return; } if (!f.min) { toast('Scrivi almeno quanto è durato'); return; } const sp = SPORTS[ui.free.sport]; ST.unshift({ id: nid('h'), d: 'Oggi', sk: null, name: own || `${sp.l} libera`, sport: ui.free.sport, c: 5, ...f, metri: f.metri || (f.vasche ? f.vasche * 25 : null) }); saveST(); closeSheet(); setTimeout(() => toast(`${sp.l}: salvata nello storico`), 260); break; }
    case 'unarchive': { sk(d.id).archived = false; saveSK(); renderMio(); sheetArchive(); toast('Scheda di nuovo nella fila'); break; }
    case 'resume': openLive(); break;
    // la scheda
    case 'edit': toggleEdit(); break;
    case 'editDone': toggleEdit(false); break;
    case 'menuSk': openTopMenu(el, [{ i: 'star', t: s.fav ? 'Togli dalle preferite' : 'Metti tra le preferite', s: 'Le preferite le vedi subito', act: 'skFavD' }, { i: 'share', t: 'Pubblica nella community', s: 'Come spunto per gli altri', act: 'skPub' }, { i: 'copy', t: 'Duplica', act: 'skDup' }, { i: 'archive', t: 'Archivia', s: 'La togli dalla fila', act: 'skArc' }, { i: 'trash', t: 'Elimina la scheda', act: 'skDel', danger: true }]); break;
    case 'skPub': ui.pub = { type: 'allenamento', title: s.name, text: '', sk: s.id, steps: [], place: '', km: '', dplus: '', photo: null }; closeDetail(); setTimeout(sheetPublish, 200); break;
    case 'pubMore': openTopMenu(el, [{ i: 'trash', t: 'Elimina la bozza', act: 'pubDrop', danger: true }]); break;
    case 'pubDrop': ui.pub = null; closeDetail(); toast('Bozza eliminata'); break;
    case 'pbStep': { readPub(); const v = $('#pb-s').value.trim(); if (!v) { $('#pb-s').focus(); break; } ui.pub.steps.push(v); pubRender(); setTimeout(() => $('#pb-s')?.focus({ preventScroll: true }), 30); break; }
    case 'pbStepDel': readPub(); ui.pub.steps.splice(Number(d.i), 1); pubRender(); break;
    case 'skFavD': s.fav = !s.fav; saveSK(); toast(s.fav ? `${s.name}: tra le preferite` : `${s.name}: tolta dalle preferite`); break;
    case 'skDup': { const c = JSON.parse(JSON.stringify(s)); c.id = nid('s'); c.name = `${s.name} (copia)`; c.items.forEach((x) => { x.id = nid('i'); }); SK.splice(SK.indexOf(s) + 1, 0, c); saveSK(); DET.id = c.id; renderDetail(); toast('Scheda duplicata'); break; }
    case 'skArc': s.archived = true; saveSK(); closeDetail(); toast(`${s.name}: archiviata`); break;
    case 'skDel': openSheet({ title: `Eliminare ${esc(s.name)}?`, sub: 'Lo storico degli allenamenti resta', body: `<button type="button" class="btn danger block tap" data-r="20" data-act="skDelGo">${ic('trash', 18, 2)}Elimina la scheda</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Annulla</button>` }); break;
    case 'skDelGo': { SK = SK.filter((x) => x !== s); saveSK(); closeSheet(); closeDetail(); toast('Scheda eliminata'); break; }
    case 'skTask': { TASKS.has(d.k) ? TASKS.delete(d.k) : TASKS.add(d.k); save('livness-all-task', [...TASKS]); const on = TASKS.has(d.k); const row = el.closest('.sub-i'); row.classList.toggle('done', on); const c = $('.check', row); if (on) popCheck(c); c.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); break; }
    case 'xInfo': { const y = s.items.find((x) => x.id === d.id); if (DET?.kind === 'tpl') sheetInfo(s, y); else if (y?.warm) sheetWarm(s, y); else if (y?.circ) sheetCirc(s, y); else sheetInfo(s, y); break; }
    case 'xEdit': { const y = s.items.find((x) => x.id === d.id); if (y?.warm) sheetWarm(s, y); else if (y?.circ) sheetCirc(s, y); else sheetEdit(s, y); break; }
    case 'xDel': { const x = s.items.find((y) => y.id === d.id); const row = el.closest('.xrow'); const done = () => { s.items = s.items.filter((y) => y !== x); saveSK(); const y = $('#mreel').scrollTop; renderDetail(); $('#mreel').scrollTop = y; toast(`${x.name}: tolto`); }; if (reduce) done(); else row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px)' }], { duration: 260, easing: 'ease-in' }).onfinish = done; break; }
    case 'xCirc': LIVE_ADD = false; sheetCirc(s); break;
    case 'xAdd': LIVE_ADD = false; if (isGym(s)) sheetAddGym(s); else sheetEdit(s, null, true); break;
    case 'axPick': case 'axOwn': { const t = sk(ui.add.sk); const name = d.act === 'axOwn' ? $('#ax-q').value.trim() : d.n; closeSheet(); setTimeout(() => sheetEdit(t, { name, sets: 3, reps: '10', rest: 90 }, true), 260); break; }
    case 'step': { const [min, max, st, fmt] = STEP[d.k]; const v = ui.add.v; if (v[d.k] == null) v[d.k] = min; v[d.k] = Math.max(min, Math.min(max, v[d.k] + Number(d.d) * st)); $(`#st-${d.k}`).textContent = fmt(v[d.k]); break; }
    case 'qK': { edRead(); const q = ui.add.q; q.k = d.v; q.n = ''; if (d.v === 'time') q.lim = null; q.u = d.v === 'dist' ? 'km' : d.v === 'time' ? (ui.add.gym ? 's' : 'min') : ''; edRedraw(); setTimeout(() => $('#ed-n')?.focus({ preventScroll: true }), 50); break; }
    case 'qU': edRead(); ui.add.q.u = d.v; edRedraw(); break;
    case 'qLim': edRead(); ui.add.q.lim = ui.add.q.lim ? null : { n: '', u: 's' }; edRedraw(); if (ui.add.q.lim) setTimeout(() => $('#ed-lim')?.focus({ preventScroll: true }), 50); break;
    case 'qLU': edRead(); ui.add.q.lim.u = d.v; edRedraw(); break;
    case 'edSave': {
      if (ui.add.live) { liveEditSave(); break; }
      const A = ui.add; const t = sk(A.sk) || { items: [], sport: LIVE?.sport }; const name = $('#ed-name').value.trim(); if (!name) { toast('Dagli un nome'); $('#ed-name').focus(); return; }
      edRead(); const reps = buildQ(A.q, isGym(t)) || (isGym(t) ? '10' : '1'); const kg = $('#ed-kg') ? Number($('#ed-kg').value.replace(',', '.')) || null : null;
      let x = A.id && t.items.find((y) => y.id === A.id); const isNew = !x;
      if (!x) { x = { id: nid('i') }; t.items.push(x); }
      const note = ($('#ed-note')?.value || '').trim(); Object.assign(x, { name, sets: A.v.sets, reps, rest: A.v.rest, note }); NOTES[name] = note; saveNotes();
      if (isGym(t) && !GROUP[name]) { ESERCIZI.push({ name, group: 'Creati da te' }); GROUP[name] = 'Creati da te'; save('livness-esercizi-miei', ESERCIZI.filter((e) => e.group === 'Creati da te')); }
      if (kg) { const arr = (KG[name] ||= []); if (arr.at(-1) !== kg) arr.push(kg); }
      saveSK(); closeSheet(); if (DET) renderDetail(); if (isNew && DET) setTimeout(() => $('#mreel').scrollTo({ top: $('#mreel').scrollHeight, behavior: reduce ? 'auto' : 'smooth' }), 100);
      toast(isNew ? `${name}: aggiunto` : 'Salvato');
      if (isNew && LIVE_ADD) { addToLive(x); }
      break;
    }
    // prima di iniziare
    case 'start': ui.start = null; sheetStart(d.id); break;
    case 'stDone': ui.start.done = d.v === '1'; refreshStart(); break;
    case 'stAll': ui.start.all = !ui.start.all; refreshStart(); break;
    case 'stGot': ui.start.got.has(d.id) ? ui.start.got.delete(d.id) : ui.start.got.add(d.id); refreshStart(); break;
    case 'stSave': saveDone(); break;
    case 'go': startLive(ui.start.id, ui.start.mood); break;
    case 'seg': {
      const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      $('.seg-ind', segEl).classList.add('on'); liquid($('.seg-ind', segEl), el);
      if (d.name === 'mood') { ui.start.mood = Number(d.v); setTimeout(refreshStart, 260); }
      if (d.name === 'feel' || d.name === 'energy') { LIVE.feel[d.name] = Number(d.v); saveLive(); }
      if (d.name === 'wkN') { ui.wkN = parseInt(d.v, 10) - 1; setTimeout(() => { if (DET) { const el2 = $('#mreel'); const y = el2.scrollTop; keepSegs(el2, () => renderDetail()); el2.scrollTop = y; } else { const y = scrollY; keepSegs($('#v-schede'), renderSchede); scrollTo(0, y); } }, 220); }
      if (d.name === 'pubType') { readPub(); ui.pub.type = { Allenamento: 'allenamento', Esecuzione: 'esecuzione', Percorso: 'percorso' }[d.v]; setTimeout(pubRender, 220); }
      break;
    }
    // in corso
    case 'lvMain': lvMain(); break;
    case 'focus': toggleFocus(); break;
    case 'fcSkip': lvHold('hLvSkip'); break;
    case 'tmDone': finishTimed(); break;
    case 'tmCancel': cancelTimed(); break;
    case 'lvSlot': moveLive(Number(d.k)); break;
    case 'tOpen': if ((ui.tS || 0) < 2) setTop((ui.tS || 0) + 1, 1); break;
    case 'tClose': setTop(0, -1); break;
    case 'swGo': { const w = (LIVE.sw ||= { acc: 0, run: null, laps: [] }); if (w.run) { w.acc += now() - w.run; w.run = null; } else w.run = now(); saveLive(); const b = $('#lv-top'); b.innerHTML = topHTML(); tick(); break; }
    case 'swLap': { const w = LIVE.sw; if (!w) break; if (w.run) w.laps.push(swMs()); else { LIVE.sw = { acc: 0, run: null, laps: [] }; } saveLive(); $('#lv-top').innerHTML = topHTML(); tick(); break; }
    case 'setTg': tickSet(Number(d.j)); break;
    case 'setAdd': { readSetInputs(); const x = curIt(); const l = x.sets.at(-1) || { kg: '', reps: '' }; x.sets.push({ kg: l.kg, reps: l.reps, done: false, lap: null, add: true }); x.t1 = null; saveLive(); syncCur(); break; }
    case 'setDel': { readSetInputs(); const x = curIt(); x.sets.splice(Number(d.j), 1); x.t1 = x.sets.length && x.sets.every(handled) ? now() : null; saveLive(); syncCur(); break; }
    case 'stepTg': { const x = curIt(); const st = x.steps[Number(d.j)]; st.done = !st.done; if (x.steps.every((y) => y.done)) x.t1 = now(); else x.t1 = null; saveLive(); syncCur(); if (st.done) popCheck($$('#lv-cur .wsteps .check')[Number(d.j)]); break; }
    case 'lvJump': readSetInputs(); goItem(Number(d.k), Number(d.k) > LIVE.i ? 1 : -1); break;
    case 'lvHow': { const t = sk(LIVE.sk); const x = t?.items.find((y) => y.id === curIt().id) || { name: curIt().name, reps: curIt().target, sets: curIt().sets.length, steps: curIt().steps.map((y) => y.t), warm: curIt().warm }; sheetInfo(t || { sport: LIVE.sport }, x); break; }
    case 'restAdd': { const r = LIVE.rest; if (!r) break; r.until += Number(d.d) * 1000; r.dur = Math.max(1000, r.dur + Number(d.d) * 1000); curIt().mark = r.until; $('#rest').classList.remove('over'); $('#restf').classList.remove('over'); saveLive(); renderRest(); break; }
    case 'restSkip': stopRest(); break;
    case 'lvList': sheetLvList(); break;
    case 'lvJumpS': { closeSheet(); readSetInputs(); const k = LIVE.items.findIndex((y) => y.id === d.id); if (k >= 0) setTimeout(() => goItem(k, k > LIVE.i ? 1 : -1), 200); break; }
    case 'menuLive': openTopMenu(el, [{ i: 'pencil', t: curIt().warm ? 'Modifica il riscaldamento' : curIt().kind === 'circ' ? 'Modifica il circuito' : "Modifica l'esercizio", s: curIt().warm ? 'Quanto dura e cosa fare' : 'Nome, serie, ripetizioni, pausa', act: 'lvEdit' }, { i: LIVE.paused ? 'play' : 'pause', t: LIVE.paused ? 'Riprendi' : 'Metti in pausa', s: 'Ferma il tempo', act: 'lvPause' }, { i: 'plus', t: LIVE.gym ? 'Aggiungi un esercizio' : 'Aggiungi un blocco', s: 'Solo per oggi', act: 'lvAdd' }, { i: 'trash', t: 'Elimina la sessione', act: 'lvDiscardAsk', danger: true }]); break;
    case 'lvPause': togglePause(); break;
    case 'ccTpl': { const T = CIRC_TPL.find((t) => t.k === d.k); const v = ui.add.v; Object.assign(v, { name: T.name, mode: T.mode, rounds: T.rounds, work: T.work, pause: T.pause, rest: T.rest, ex: T.ex.map((e) => (Array.isArray(e) ? { n: e[0], q: e[1] } : { n: e, q: '' })) }); const b = $('#cc-b'); b.innerHTML = circBody(); sqScan(b); break; }
    case 'ccMode': ccRead(); ui.add.v.mode = d.v; ccRedraw(); break;
    case 'ccDel': ccRead(); ui.add.v.ex.splice(Number(d.k), 1); ccRedraw(); break;
    case 'ccAdd': { const n = $('#cc-new').value.trim(); if (!n) { $('#cc-new').focus(); break; } ccRead(); ui.add.v.ex.push({ n, q: '' }); ccRedraw(); setTimeout(() => $('#cc-new')?.focus({ preventScroll: true }), 50); break; }
    case 'ccSug': ccRead(); ui.add.v.ex.push({ n: d.n, q: '' }); ccRedraw(); break;
    case 'ccSave': ccSave(); break;
    case 'wmAdd': { const t = $('#wm-new').value.trim(); if (!t) { $('#wm-new').focus(); break; } ui.add.v.steps.push(t); wmRedraw(); setTimeout(() => $('#wm-new')?.focus({ preventScroll: true }), 50); break; }
    case 'wmDel': ui.add.v.steps.splice(Number(d.k), 1); wmRedraw(); break;
    case 'wmSave': wmSave(); break;
    case 'wmQ': wmRead(); ui.add.v.wq = d.v; ui.add.v.n = d.v === 'time' ? '10' : '15'; if (d.v === 'time') ui.add.v.u = 'min'; wmRedraw(); break;
    case 'wmU': wmRead(); ui.add.v.u = d.v; wmRedraw(); break;
    case 'wmRm': { const t = sk(ui.add.sk); if (t) { t.items = t.items.filter((y) => y.id !== ui.add.id); saveSK(); } ui.add = null; closeSheet(); if (DET) renderDetail(); toast('Riscaldamento tolto'); break; }
    case 'xWarm': closeSheet(); setTimeout(() => warmOf(s), $('#sheet').classList.contains('on') ? 260 : 0); break;
    case 'axWarm': { const t = sk(ui.add.sk); closeSheet(); if (t) setTimeout(() => warmOf(t), 260); break; }
    case 'axCirc': { const t = sk(ui.add.sk) || { id: ui.add.sk, sport: LIVE?.sport || 'palestra', items: [] }; closeSheet(); setTimeout(() => sheetCirc(t), 260); break; }
    case 'lvEdit': { const x = curIt(); const t = sk(LIVE.sk) || { id: LIVE.sk, sport: LIVE.sport, items: [] };
      if (x.warm) { sheetWarm(t, { id: x.id, name: x.name, reps: x.target, steps: x.steps.map((o) => o.t) }, true); break; }
      if (x.kind === 'circ') { sheetCirc(t, { id: x.id, name: x.name, sets: x.sets.length, rest: x.rest, circ: x.circ }, true); break; }
      const kg0 = x.sets.find((o) => !handled(o))?.kg ?? x.sets[0]?.kg ?? '';
      sheetEdit(t, { id: x.id, name: x.name, sets: x.sets.length, reps: x.target, rest: x.rest, note: x.note }); ui.add.live = true; ui.add.keep = false; ui.add.v.kg = kg0; edRedraw(); break; }
    case 'edKeep': ui.add.keep = !ui.add.keep; el.classList.toggle('on', ui.add.keep); el.setAttribute('aria-checked', String(ui.add.keep)); break;
    case 'lvAdd': { LIVE_ADD = true; const t = sk(LIVE.sk) || { id: LIVE.sk, sport: LIVE.sport, items: [] }; if (isGym(t)) sheetAddGym(t); else sheetEdit(t, null, true); break; }
    case 'lvEndAsk': readSetInputs(); endAsk(); break;
    case 'lvFinish': finish(); break;
    case 'lvSave': saveLiveEnd(); break;
    case 'lvDiscardAsk': openSheet({ title: 'Eliminare la sessione?', sub: 'Non resta nello storico e non si può recuperare', body: `<button type="button" class="btn danger block tap" data-r="20" data-act="lvDiscard">${ic('trash', 18, 2)}Elimina la sessione</button><button type="button" data-r="20" class="btn ghost center tap" data-act="close">Annulla</button>` }); break;
    case 'lvDiscard': discardLive(); break;
    case 'menuEnd': openTopMenu(el, [{ i: 'trash', t: 'Elimina la sessione', act: 'lvDiscardAsk', danger: true }]); break;
    case 'shareLive': { const S2 = liveStats(); const text = `${LIVE.name}: ${S2.min} minuti${LIVE.gym ? `, ${S2.sets} serie` : ''} — da LIVnESS`; (navigator.share ? navigator.share({ title: LIVE.name, text }) : navigator.clipboard.writeText(text).then(() => toast('Copiato'))).catch(() => {}); break; }
    // community
    case 'ccat': ui.ccat = d.v; renderCommunity(); break;
    case 'loc': sheetLoc(); break;
    case 'locSet': ui.locD.n = d.v; $('#loc-q').value = ''; locUpd(); navigator.vibrate?.(6); break;
    case 'locRange': ui.locD.range = d.v; pickIn('[data-act="locRange"]', el); $('#lc-sum').innerHTML = locSum(); break;
    case 'locSave': LOC.n = ui.locD.n; LOC.range = ui.locD.range; saveLoc(); renderLoc(); closeSheet(); RENDER[part](); toast(`Itinerari vicino a ${LOC.n}`); break;
    case 'locGps': {
      if (!navigator.geolocation) { toast('Il telefono non dà la posizione: scegli il comune'); break; }
      toast('Cerco dove sei…');
      navigator.geolocation.getCurrentPosition((pos) => { const me = { la: pos.coords.latitude, lo: pos.coords.longitude }; const c = COMUNI.slice().sort((a, b) => kmBetween(me, a) - kmBetween(me, b))[0]; ui.locD.n = c.n; locUpd(); const list = COMUNI.slice().sort((a, b) => kmBetween(c, a) - kmBetween(c, b)).slice(0, 8); $('#loc-list').innerHTML = locChips(list); toast(`Sei vicino a ${c.n}: salva per usarlo`); }, () => toast('Posizione non disponibile: scegli il comune'), { timeout: 8000, maximumAge: 600000 });
      break;
    }
    case 'ccatTop': ui.ccat = 'top'; navPush(() => { if (ui.ccat === 'top') { ui.ccat = ''; renderCommunity(); } }); renderCommunity(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); break;
    case 'post': openDetail('post', d.id); break;
    case 'star': {
      const id = d.id || DET?.id; const on = !PLA.fav.includes(id);
      PLA.fav = on ? [...PLA.fav, id] : PLA.fav.filter((x) => x !== id); savePLA();
      if (DET) { renderDetail(); } if (el.closest('.tc-top')) { el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); if (on && !reduce) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)', offset: 0.4 }, { transform: 'none' }], { duration: 600, easing: SPRING }); }
      toast(on ? 'Nei preferiti: chi l\'ha pubblicato sale in classifica' : 'Tolto dai preferiti'); break;
    }
    case 'pcMore': { const id = d.id || DET.id; openTopMenu(el.closest('.tc-top') ? el : el, [{ i: 'share', t: 'Condividi', act: 'pShare', id }, { i: 'skip', t: 'Non mi interessa', s: 'Non lo vedi più', act: 'pHide' }, { i: 'flag', t: 'Segnala', s: 'Non è uno spunto o è inadatto', act: 'pFlag' }]); ui.menuPost = id; if (el.closest('.tc-top')) { const pk = $('#peek'); const r = el.getBoundingClientRect(); pk.style.top = `${r.bottom + 8}px`; pk.style.right = `${innerWidth - r.right}px`; } break; }
    case 'pShare': { const p = allPosts().find((x) => x.id === ui.menuPost); const text = `${p.title} — uno spunto su LIVnESS`; (navigator.share ? navigator.share({ title: p.title, text }) : navigator.clipboard.writeText(text).then(() => toast('Copiato'))).catch(() => {}); break; }
    case 'postArch': { const i = PLA.hide.indexOf(DET.id); if (i >= 0) PLA.hide.splice(i, 1); else PLA.hide.push(DET.id); savePLA(); detActions(); toast(i < 0 ? 'Archiviato: lo ritrovi negli archiviati' : 'Tornato nella community'); break; }
    case 'pHide': PLA.hide.push(ui.menuPost); savePLA(); if (DET) closeDetail(); else renderCommunity(); toast('Non lo vedrai più'); break;
    case 'pFlag': toast('Segnalato: grazie, lo controlliamo'); break;
    case 'take': takePost(allPosts().find((x) => x.id === d.id)); break;
    case 'route': sheetRoute(allPosts().find((x) => x.id === d.id)); break;
    case 'rtGmaps': case 'rtApple': case 'rtGpx': case 'rtKml': routeOut(allPosts().find((x) => x.id === d.id), d.act); break;
    case 'takeTo': { const t = sk(d.sk); const p = allPosts().find((x) => x.id === d.id); t.items.push({ id: nid('i'), name: p.exercise, sets: 3, reps: '8–10', rest: 90, tips: p.tips }); saveSK(); closeSheet(); toast(`${p.exercise}: aggiunto a ${t.name}`); break; }
    case 'publish': ui.pub = null; sheetPublish(); break;
    case 'pbSk': ui.pub.sk = d.v; pubRender(); break;
    case 'pbGo': doPublish(); break;
    case 'pbArch': { readPub(); PLA.drafts ||= []; const dr = { ...ui.pub, did: ui.pub.did || nid('bz'), at: Date.now() }; PLA.drafts = [dr, ...PLA.drafts.filter((x) => x.did !== dr.did)]; savePLA(); ui.pub = null; closeDetail(); ui.ccat = 'mine'; showPart('community'); toast('Archiviato: lo ritrovi in «Creati da me»'); break; }
    case 'draftOpen': { const dr = (PLA.drafts || []).find((x) => x.did === d.id); if (!dr) break; ui.pub = { ...dr }; sheetPublish(); break; }
    case 'pbCol': readPub(); ui.pub.c = Number(d.v); pubRender(); break;
    case 'unpublish': PLA.mine = PLA.mine.filter((p) => p.id !== d.id); savePLA(); closeDetail(); toast('Tolto dalla community'); break;
    default:
  }
});
// ---- IL CIRCUITO DAL VIVO -----------------------------------------------------------------------
const circRound = (x) => Math.min(x.sets.length, x.sets.filter(handled).length + 1);
function circCardHTML() {
  const x = curIt(); const L = LIVE; const c = x.circ; const r = circRound(x); const all = doneOf(x); const last = L.i === L.items.length - 1;
  const w0 = L.items.filter((y) => y.warm).length; const real = L.items.slice(0, L.i).filter((y) => !y.warm).length;
  const cur = c.ex[x.st]; const nx = c.ex[x.st + 1]; const run = x.run; const tempo = c.mode === 'tempo';
  const left = run ? Math.max(0, run.until - (L.paused || now())) : (tempo ? c.work * 1000 : 0);
  const label = all ? (last ? 'Termina' : 'Avanti') : tempo ? (run ? 'Ferma il giro' : x.st ? `Riprendi il giro ${r}` : `Avvia il giro ${r}`) : `${cur.n}: fatto`;
  return `<article class="meal lv-card circ-card" data-r="32" id="lv-card"><div class="meal-in">
      <div class="meal-top" style="justify-content:center"><span class="eyebrow" style="text-align:center">Circuito · ${L.gym ? 'esercizio' : 'blocco'} ${real + 1} di ${L.items.length - w0}</span></div>
      <h2 class="meal-name" style="text-align:center">${esc(x.name)}</h2>
      <div class="lv-chips"><span class="chip-time num">${all ? 'Fatto' : `Giro ${r} di ${x.sets.length}`}</span><span class="chip-time num">${tempo ? `${c.work}" / ${c.pause}"` : 'A ripetizioni'}</span></div>
      ${all ? '' : `<div class="cc-now" data-r="24"><small id="cc-ph">${run ? (run.ph === 'work' ? 'Lavoro' : 'Pausa · poi ' + esc(nx?.n || '')) : 'Adesso'}</small><b>${esc(cur.n)}</b>${tempo ? `<span class="cc-t num" id="cc-t">${mmss(left + 999)}</span><i class="cc-bar"><em id="cc-bar" style="transform:scaleX(${run ? left / ((run.ph === 'work' ? c.work : c.pause) * 1000) : 1})"></em></i>` : `<span class="cc-q">${esc(cur.q || '')}</span>`}${nx ? `<span class="cc-nx">Poi: ${esc(nx.n)}</span>` : '<span class="cc-nx">Ultimo del giro</span>'}</div>`}
      <div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="lvMain">${all ? '' : ic(tempo ? (run ? 'pause' : 'play') : 'check', 20, 2.4)}${label}${all && !last ? ic('chevR', 18, 2.4) : ''}</button>
        <button type="button" class="ib on-c tap" data-r="20" data-act="lvEdit" aria-label="Modifica il circuito">${ic('pencil', 20, 2)}</button></div>
    </div></article>
    <section class="sets cc-list" data-r="28"><div class="cc-rounds">${x.sets.map((o, k) => `<i class="${handled(o) ? 'ok' : k === r - 1 && !all ? 'cur' : ''}">${k + 1}</i>`).join('')}</div>
      ${c.ex.map((e, k) => `<div class="cc-row ${!all && k < x.st ? 'done' : ''} ${!all && k === x.st ? 'cur' : ''}"><span class="k">${k + 1}</span><span class="grow"><b>${esc(e.n)}</b><small>${tempo ? `${c.work} secondi` : esc(e.q || '')}</small></span>${!all && k < x.st ? `<span class="check sm on" aria-hidden="true">${checkSvg(13)}</span>` : ''}</div>`).join('')}</section>
    <textarea class="lv-note" data-lvnote rows="2" maxlength="300" placeholder="Una nota su questo circuito: resta anche le prossime volte" aria-label="Nota sul circuito">${esc(x.note || '')}</textarea>`;
}
// il tasto grande del circuito: a tempo avvia/ferma il giro; a ripetizioni segna l'esercizio e passa al dopo
function circMain() {
  const x = curIt(); const c = x.circ; if (!x.t0) x.t0 = now(); stopRest();
  if (c.mode === 'tempo') { if (x.run) { x.run = null; } else { x.run = { ph: 'work', until: now() + c.work * 1000 }; navigator.vibrate?.(20); } saveLive(); syncCur(); return; }
  circNext(x);
}
function circNext(x) {
  const c = x.circ; navigator.vibrate?.(10);
  if (x.st < c.ex.length - 1) { x.st += 1; if (x.run) x.run = c.pause ? { ph: 'pause', until: now() + c.pause * 1000 } : { ph: 'work', until: now() + c.work * 1000 }; saveLive(); syncCur(); return; }
  // fine del giro
  const o = x.sets.find((y) => !handled(y)); if (o) { o.done = true; o.lap = lapMs(x); } x.st = 0; x.run = null; x.mark = now(); navigator.vibrate?.([20, 40, 20]);
  if (x.sets.every(handled)) { x.t1 = now(); saveLive(); syncCur(); syncRoad(); toast(`${x.name}: finito`); if (LIVE.i < LIVE.items.length - 1) setTimeout(() => { if (doneOf(curIt())) goItem(LIVE.i + 1, 1); }, 1200); return; }
  if (x.rest) startRest(x.rest); saveLive(); syncCur(); syncRoad();
}
function tickCirc() {
  const x = curIt(); if (!x || x.kind !== 'circ' || !x.run || LIVE.paused) return; const c = x.circ; const left = x.run.until - now();
  if (left <= 0) {
    if (x.run.ph === 'work' && c.pause && x.st < c.ex.length - 1) { x.run = { ph: 'pause', until: now() + c.pause * 1000 }; navigator.vibrate?.(15); saveLive(); syncCur(); return; }
    if (x.run.ph === 'pause') { x.st += 1; x.run = { ph: 'work', until: now() + c.work * 1000 }; navigator.vibrate?.(25); saveLive(); syncCur(); return; }
    if (x.st < c.ex.length - 1) { x.st += 1; x.run = { ph: 'work', until: now() + c.work * 1000 }; saveLive(); syncCur(); return; }
    circNext(x); return;
  }
  const t = $('#cc-t'); if (t) t.textContent = mmss(left + 999);
  const b = $('#cc-bar'); if (b) b.style.transform = `scaleX(${left / ((x.run.ph === 'work' ? c.work : c.pause) * 1000)})`;
}
// ---- CREARE UN CIRCUITO: si parte da un modello (o da zero), poi giri, tempi ed esercizi -------------------
const CIRC_TPL = [
  { k: 'cardio', l: 'Cardio HIIT', name: 'Circuito cardio', mode: 'tempo', rounds: 4, work: 40, pause: 20, rest: 60, ex: ['Jumping jack', 'Burpee', 'Mountain climber', 'Corda', 'Skip alto'] },
  { k: 'tempo', l: 'Total body a tempo', name: 'Total body a tempo', mode: 'tempo', rounds: 3, work: 45, pause: 15, rest: 90, ex: ['Squat', 'Flessioni', 'Affondi alternati', 'Rematore con manubrio', 'Plank'] },
  { k: 'reps', l: 'Addome a ripetizioni', name: 'Circuito addome', mode: 'reps', rounds: 3, work: 40, pause: 15, rest: 60, ex: [['Crunch', '15'], ['Sollevamento gambe', '12'], ['Russian twist', '20'], ['Plank', '40 secondi']] },
  { k: 'forza', l: 'Forza a ripetizioni', name: 'Circuito forza', mode: 'reps', rounds: 4, work: 40, pause: 15, rest: 120, ex: [['Kettlebell swing', '15'], ['Goblet squat', '12'], ['Trazioni', '6'], ['Dip alle parallele', '10']] },
];
const CIRC_SUG = ['Jumping jack', 'Burpee', 'Mountain climber', 'Corda', 'Skip alto', 'Squat jump', 'Squat', 'Flessioni', 'Affondi alternati', 'Plank', 'Crunch', 'Kettlebell swing', 'Box jump', 'Vogatore', 'Bici', 'Tapis roulant'];
// ---- IL RISCALDAMENTO: quanto dura e cosa fare (una lista che si cambia), nella scheda o solo per oggi
// è un esercizio vero: a tempo (secondi o minuti) o a ripetizioni, quante serie, la pausa, e (se vuoi) cosa fare
function sheetWarm(s, x, live = false, isNew = false) {
  const r = String(x?.reps || '10 minuti'); const u = unitOf(r); const n = /\d+(?:[.,]\d+)?/.exec(r)?.[0] || '';
  ui.add = { warm: true, sk: s.id, id: x?.id || null, live, isNew, keep: false, v: { name: x?.name || 'Riscaldamento', wq: u || !n ? 'time' : 'reps', n: n || '10', u: u === 's' ? 's' : 'min', sets: x?.sets || 1, rest: x?.rest ?? 60, steps: [...(x?.steps || []).map((t) => (typeof t === 'string' ? t : t.t))] } };
  openSheet({ title: isNew ? 'Nuovo riscaldamento' : 'Il riscaldamento', sub: live ? 'Cambia quello di oggi, o anche quello della scheda' : `In ${esc(s.name)} · si fa per primo`, body: `<div id="wm-b">${warmBody()}</div>` });
}
function warmBody() {
  const A = ui.add; const v = A.v; const chip = (act, val, l, on) => `<button type="button" class="chip tap ${on ? 'on' : ''}" data-act="${act}" data-v="${val}" aria-pressed="${on}">${l}</button>`;
  return `${pbox('Il nome', `<input class="input" id="wm-name" value="${esc(v.name)}" maxlength="40" aria-label="Nome del riscaldamento" autocomplete="off">`)}
    ${pbox('Ogni serie', `<div class="chips sm q-k">${chip('wmQ', 'time', 'A tempo', v.wq === 'time')}${chip('wmQ', 'reps', 'Ripetizioni', v.wq === 'reps')}</div>
      <div class="q-row"><label class="fld" data-r="18"><span>${v.wq === 'time' ? 'Quanto tempo' : 'Ripetizioni'}</span><input id="wm-n" inputmode="decimal" value="${esc(v.n)}" maxlength="6" placeholder="${v.wq === 'time' ? '10' : '15'}" autocomplete="off"></label>
      ${v.wq === 'time' ? `<div class="chips sm q-u">${chip('wmU', 's', 'secondi', v.u === 's')}${chip('wmU', 'min', 'minuti', v.u === 'min')}</div>` : ''}</div>`)}
    ${pbox('Quante serie', stepperHTML('sets', 'Serie', '', v.sets, STEP.sets[3]))}
    ${pbox('Pausa', stepperHTML('rest', 'Dopo ogni serie', '', v.rest, STEP.rest[3]))}
    ${pbox(`Cosa fare${v.steps.length ? ` · ${v.steps.length}` : ''}`, `<div class="cc-ed">${v.steps.map((t, k) => `<div class="cc-er" data-r="16"><span class="k">${k + 1}</span><span class="grow"><b>${esc(t)}</b></span><button type="button" class="x rm-x tap" data-act="wmDel" data-k="${k}" aria-label="Togli">${ic('x', 16, 2.4)}</button></div>`).join('')}</div>
      <div class="sub-add"><input class="input" id="wm-new" maxlength="80" placeholder="Es. 5 minuti di bici leggera" autocomplete="off" enterkeyhint="done" aria-label="Un passo del riscaldamento"><button type="button" class="ib tap" data-r="14" data-act="wmAdd" aria-label="Aggiungi">${ic('plus', 20, 2.4)}</button></div>`, 'facoltativo')}
    ${A.live ? pbox('Dove vale', `<div class="q-lim" data-r="18"><span class="grow"><b>Anche nella scheda</b><small>Spento: cambia solo l'allenamento di oggi</small></span>${switchHTML(Boolean(A.keep), 'data-act="edKeep" aria-label="Salva anche nella scheda"')}</div>`) : ''}
    <button type="button" class="btn green block tap" data-r="20" data-act="wmSave">${ic('check', 18, 2.4)}${A.isNew ? 'Aggiungi in cima alla scheda' : 'Salva'}</button>
    ${!A.isNew && !A.live ? '<button type="button" class="btn danger block tap" data-r="20" data-act="wmRm">Togli il riscaldamento</button>' : ''}`;
}
function wmRead() { const v = ui.add.v; v.name = $('#wm-name')?.value ?? v.name; v.n = $('#wm-n')?.value ?? v.n; }
function wmRedraw() { wmRead(); const b = $('#wm-b'); if (b) { b.innerHTML = warmBody(); sqScan(b); } }
// il riscaldamento di una scheda: se c'è si apre, se non c'è se ne crea uno (va sempre in cima)
function warmOf(s) { const x = s.items.find((y) => y.warm); if (x) sheetWarm(s, x); else sheetWarm(s, null, false, true); }
function wmSave() {
  wmRead(); const A = ui.add; const v = A.v; v.name = (v.name || '').trim() || 'Riscaldamento';
  const n = String(v.n || '').trim().replace(',', '.'); if (!/^\d+(\.\d+)?$/.test(n) || Number(n) <= 0) { toast(v.wq === 'time' ? 'Scrivi quanto dura' : 'Scrivi quante ripetizioni'); $('#wm-n')?.focus(); return; }
  const reps = v.wq === 'time' ? `${num(n)} ${v.u === 's' ? 'secondi' : 'minuti'}` : num(n);
  const item = { name: v.name, sets: v.sets, reps, rest: v.rest, warm: true, steps: [...v.steps] };
  const inSk = () => { const t = sk(A.sk); if (!t) return; const y = A.id && t.items.find((z) => z.id === A.id);
    if (y) Object.assign(y, item); else t.items.unshift({ id: nid('i'), ...item }); saveSK(); };
  if (A.live) {
    const x = curIt(); const was = new Set(x.steps.filter((o) => o.done).map((o) => o.t));
    const nx = liveItem({ id: x.id, ...item }, LIVE.gym); nx.steps.forEach((o) => { o.done = was.has(o.t); }); nx.t0 = x.t0; nx.mark = x.mark;
    LIVE.items[LIVE.i] = nx; if (A.keep) inSk(); saveLive(); closeSheet(); syncCur(); toast(A.keep ? 'Salvato, anche nella scheda' : 'Cambiato per oggi');
  } else { inSk(); closeSheet(); if (DET) renderDetail(); toast(A.isNew ? 'Riscaldamento aggiunto in cima' : 'Riscaldamento salvato'); }
  ui.add = null;
}
STEP.rounds = [1, 10, 1, (v) => String(v)]; STEP.work = [10, 180, 5, (v) => `${v}"`]; STEP.pause = [0, 120, 5, (v) => (v ? `${v}"` : 'niente')];
function sheetCirc(s, x = null, live = false) {
  const c = x?.circ; ui.add = { circ: true, sk: s.id, id: x?.id || null, live, v: { name: x?.name || '', mode: c?.mode || 'tempo', sets: x?.sets ?? 3, rounds: x?.sets ?? 3, work: c?.work ?? 40, pause: c?.pause ?? 20, rest: x?.rest ?? 60, ex: c ? c.ex.map((e) => ({ ...e })) : [] } };
  openSheet({ title: x ? 'Modifica il circuito' : 'Nuovo circuito', sub: 'Più esercizi di fila, per qualche giro', body: `<div id="cc-b">${circBody()}</div>` });
}
function circBody() {
  const v = ui.add.v; const tempo = v.mode === 'tempo';
  return `${ui.add.id ? '' : pbox('Parti da un modello', `<div class="chips sm">${CIRC_TPL.map((t) => `<button type="button" class="chip tap" data-act="ccTpl" data-k="${t.k}">${t.l}</button>`).join('')}</div>`, 'facoltativo')}
    ${pbox('Il nome', `<input class="input" id="cc-name" value="${esc(v.name)}" maxlength="50" placeholder="Es. Circuito cardio" autocomplete="off" aria-label="Nome del circuito">`)}
    ${pbox('Come si fa', `<div class="chips sm">${[['tempo', 'A tempo'], ['reps', 'A ripetizioni']].map(([k, l]) => `<button type="button" class="chip tap ${v.mode === k ? 'on' : ''}" data-act="ccMode" data-v="${k}" aria-pressed="${v.mode === k}">${l}</button>`).join('')}</div>
      <p class="sub" style="margin:8px 2px 0">${tempo ? 'Ogni esercizio dura lo stesso tempo, poi una breve pausa: il circuito va avanti da solo.' : 'Ogni esercizio ha le sue ripetizioni: quando hai finito tocchi e passi al dopo.'}</p>`)}
    ${pbox('I giri', `${stepperHTML('rounds', 'Quanti giri', '', v.rounds, STEP.rounds[3])}${tempo ? `${stepperHTML('work', 'Lavoro', 'Per ogni esercizio', v.work, STEP.work[3])}${stepperHTML('pause', 'Pausa', 'Tra un esercizio e l\'altro', v.pause, STEP.pause[3])}` : ''}${stepperHTML('rest', 'Pausa tra i giri', '', v.rest, STEP.rest[3])}`)}
    ${pbox(`Gli esercizi · ${v.ex.length}`, `<div class="cc-ed">${v.ex.map((e, k) => `<div class="cc-er" data-r="16"><span class="k">${k + 1}</span><span class="grow"><b>${esc(e.n)}</b></span>${tempo ? '' : `<input class="input cc-q" data-k="${k}" value="${esc(e.q || '')}" placeholder="12" maxlength="16" aria-label="Ripetizioni di ${esc(e.n)}">`}<button type="button" class="x rm-x tap" data-act="ccDel" data-k="${k}" aria-label="Togli ${esc(e.n)}">${ic('x', 16, 2.4)}</button></div>`).join('') || '<p class="sub" style="margin:0 2px">Ancora nessuno: scrivilo qui sotto o tocca un suggerimento.</p>'}</div>
      <div class="sub-add"><input class="input" id="cc-new" maxlength="50" placeholder="Aggiungi un esercizio" autocomplete="off" enterkeyhint="done" aria-label="Nuovo esercizio del circuito"><button type="button" class="ib tap" data-r="14" data-act="ccAdd" aria-label="Aggiungi">${ic('plus', 20, 2.4)}</button></div>
      <div class="chips sm cc-sug">${CIRC_SUG.filter((n) => !v.ex.some((e) => e.n === n)).slice(0, 8).map((n) => `<button type="button" class="chip tap" data-act="ccSug" data-n="${esc(n)}">${ic('plus', 13, 2.4)}${esc(n)}</button>`).join('')}</div>`)}
    <button type="button" class="btn green block tap" data-r="20" data-act="ccSave">${ic('check', 18, 2.4)}${ui.add.id ? 'Salva' : 'Aggiungi alla scheda'}</button>`;
}
function ccRead() { const v = ui.add.v; v.name = $('#cc-name')?.value ?? v.name; $$('.cc-q').forEach((i) => { const e = v.ex[Number(i.dataset.k)]; if (e) e.q = i.value.trim(); }); }
function ccRedraw() { ccRead(); const b = $('#cc-b'); if (!b) return; b.innerHTML = circBody(); sqScan(b); }
function ccSave() {
  ccRead(); const A = ui.add; const v = A.v; const name = v.name.trim() || 'Circuito';
  if (v.ex.length < 2) { toast('Un circuito ha almeno due esercizi'); return; }
  const circ = { mode: v.mode, work: v.work, pause: v.pause, ex: v.ex.map((e) => ({ n: e.n, q: v.mode === 'reps' ? (e.q || '10') : '' })) };
  if (A.live) {
    const x = curIt(); x.name = name; x.rest = v.rest; x.circ = circ; x.st = Math.min(x.st, circ.ex.length - 1); x.run = null;
    const want = Math.max(v.rounds, x.sets.filter(handled).length); while (x.sets.length < want) x.sets.push({ kg: '', reps: '', done: false, lap: null }); while (x.sets.length > want) { const k = x.sets.map(handled).lastIndexOf(false); if (k < 0) break; x.sets.splice(k, 1); }
    x.target = `${x.sets.length} giri`; ui.add = null; saveLive(); closeSheet(); syncCur(); syncRoad(); toast('Circuito cambiato per oggi'); return;
  }
  const t = sk(A.sk); if (!t) return; let x = A.id && t.items.find((y) => y.id === A.id); const isNew = !x;
  if (!x) { x = { id: nid('i') }; t.items.push(x); }
  Object.assign(x, { name, sets: v.rounds, reps: `${v.rounds} giri`, rest: v.rest, circ }); saveSK(); ui.add = null; closeSheet(); if (DET) renderDetail();
  toast(isNew ? `${name}: aggiunto` : 'Salvato'); if (isNew && LIVE_ADD) addToLive(x);
}
// modificato durante l'allenamento: nome, serie (le fatte restano), ripetizioni, peso, pausa. Le statistiche
// della fine si calcolano dalle serie di oggi, quindi seguono la modifica. «Anche nella scheda»: cambia pure lì
function liveEditSave() {
  const A = ui.add; edRead(); const x = curIt(); const name = (A.v.name || '').trim(); if (!name) { toast('Dagli un nome'); return; }
  const reps = buildQ(A.q, LIVE.gym) || x.target; const kg = String(A.v.kg ?? '').replace(',', '.'); const kgN = kg === '' ? '' : Number(kg) || '';
  const lowOf = (r) => /^\d+/.exec(String(r))?.[0] || '';
  x.name = name; x.target = reps; x.rest = A.v.rest; x.note = (A.v.note || '').trim(); x.unit = x.kind === 'gym' ? unitOf(reps) : ''; x.timed = Boolean(x.unit);
  if (x.note) { NOTES[name] = x.note; saveNotes(); }
  const want = Math.max(A.v.sets, x.sets.filter(handled).length);
  while (x.sets.length < want) x.sets.push({ kg: x.kind === 'gym' && !x.unit ? kgN : '', reps: x.kind === 'gym' ? lowOf(reps) : '', done: false, lap: null, add: true });
  while (x.sets.length > want) { const k = x.sets.map(handled).lastIndexOf(false); if (k < 0) break; x.sets.splice(k, 1); }
  x.sets.forEach((o) => { if (!handled(o)) { if (x.kind === 'gym' && !x.unit) o.kg = kgN; if (x.kind === 'gym') o.reps = lowOf(reps); } });
  x.t1 = x.sets.length && x.sets.every(handled) ? (x.t1 || now()) : null;
  if (A.keep) { const t = sk(LIVE.sk); const y = t?.items.find((z) => z.id === x.id); if (y) { Object.assign(y, { name, sets: A.v.sets, reps, rest: A.v.rest, note: x.note }); saveSK(); } if (kgN) { const arr = (KG[name] ||= []); if (arr.at(-1) !== kgN) arr.push(kgN); } }
  ui.add = null; saveLive(); closeSheet(); syncCur(); renderRest(); toast(A.keep ? 'Salvato, anche nella scheda' : 'Cambiato per oggi');
}
// un esercizio aggiunto durante l'allenamento: entra subito dopo quello di adesso (solo per oggi)
let LIVE_ADD = false;
function addToLive(x) {
  LIVE_ADD = false; const t = sk(LIVE.sk); if (t) { t.items = t.items.filter((y) => y !== x); saveSK(); }
  LIVE.items.splice(LIVE.i + 1, 0, liveItem({ ...x, warm: false, added: true }, LIVE.gym));
  saveLive(); syncRoad(); syncCur(); toast(`${x.name}: aggiunto per oggi`);
}
// tenere aperto il menu dei tre puntini delle card: si chiude toccando fuori (ds.js)
document.addEventListener('input', (e) => {
  if (e.target.id === 'loc-q') { const v = e.target.value.trim().toLowerCase(); const list = (v ? COMUNI.filter((c) => c.n.toLowerCase().includes(v)) : COMUNI.slice().sort((a, b) => kmBetween(comune(LOC.n), a) - kmBetween(comune(LOC.n), b))).slice(0, 8); $('#loc-list').innerHTML = locChips(list) || '<p class="sub" style="margin:0">Nessun comune con questo nome.</p>'; }
  if (e.target.id === 'ds-q') { ui.q = e.target.value; clearTimeout(ui.qt); ui.qt = setTimeout(renderCommunity, 160); }
  if (e.target.id === 'ax-q') $('#ax-list').innerHTML = addList(sk(ui.add.sk) || { items: [] }, e.target.value.trim());
  if (e.target.matches?.('[data-lvnote]') && LIVE) { const x = curIt(); x.note = e.target.value; NOTES[x.name] = e.target.value; saveNotes(); saveLive(); }
  if (e.target.matches?.('[data-set]') && !(e.target.value === '' && e.target.dataset.old != null)) { const x = curIt(); const s = x.sets[Number(e.target.dataset.set)]; if (e.target.dataset.f === 'kg') s.kg = e.target.value === '' ? '' : Number(e.target.value.replace(',', '.')) || 0; else s.reps = e.target.value; saveLive(); }
  if (e.target.id === 'end-note' && LIVE) { LIVE.feel.note = e.target.value; saveLive(); }
  if (e.target.closest?.('#end-f') && LIVE) { LIVE.feel.f = readFields($('#end-f')); saveLive(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'tk-new') { e.preventDefault(); $('[data-act="tkAdd"]')?.click(); } });
// LA TASTIERA: un campo nella pagina della scheda non deve restare sotto la tastiera. Sotto si aggiunge
// spazio (così si può scorrere) e il campo viene portato a metà schermo
document.addEventListener('focusin', (e) => { const el = e.target; const mr = el.closest?.('#mreel'); if (!mr || !el.matches('input, textarea')) return; mr.classList.add('kb'); setTimeout(() => { const vh = window.visualViewport?.height || innerHeight; const y = el.getBoundingClientRect().top - vh * 0.3; if (Math.abs(y) > 8) mr.scrollBy({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }, 320); });
document.addEventListener('focusout', (e) => { const mr = e.target.closest?.('#mreel'); if (mr) setTimeout(() => { if (!mr.contains(document.activeElement)) mr.classList.remove('kb'); }, 120); });
// l'ora scritta a mano nel foglio di un giorno della settimana
document.addEventListener('input', (e) => { if (e.target.id !== 'wkd-at' || !WKD) return; const v = e.target.value.replace(/^0(\d)/, '$1'); if (!v) return; WKD.at = v; $$('[data-act="wkAt"]').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); $('.wk-own')?.classList.toggle('on', !WK_TIMES.includes(v)); });
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'sk-name') saveName();
  if (t.matches('[data-lvvideo]') && t.files?.[0]) {
    const f = t.files[0]; const x = curIt(); const v = { id: nid('v'), name: x.name, sid: LIVE.t0, sk: LIVE.name, at: Date.now(), video: f.type.startsWith('video'), blob: f };
    VDB.add(v).then(() => toast(`${v.video ? 'Video salvato' : 'Foto salvata'}: la ritrovi in Schede, «Foto e video»`)).catch(() => { (MYV[x.name] ||= []).push({ src: URL.createObjectURL(f), video: v.video }); toast('Salvato solo per oggi: lo rivedi in «Come si fa»'); });
    t.value = '';
  }
  if (t.id === 'pb-gpx' && t.files?.[0]) { readPub(); t.files[0].text().then((x) => { const g = parseGPX(x); if (!g) { toast('Il file non ha una traccia'); return; } Object.assign(ui.pub, { route: g.route, km: fmtN(g.km), dplus: String(g.dplus) }); pubRender(); }); }
  if (t.id === 'pb-file' && t.files?.[0]) { const rd = new FileReader(); rd.onload = () => { readPub(); ui.pub.photo = String(rd.result).startsWith('data:image') ? rd.result : null; if (!ui.pub.photo) toast('Video aggiunto'); pubRender(); }; rd.readAsDataURL(t.files[0]); }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'sk-name') { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && e.target.id === 'pb-s') { e.preventDefault(); $('[data-act="pbStep"]').click(); }
  if (e.key === 'Enter' && e.target.id === 'ns-name') { e.preventDefault(); $('[data-act="nsGo"]').click(); }
});
// la scheda «in corso» resta in ordine anche se cambi pagina o chiudi l'app
document.addEventListener('visibilitychange', () => { if (!document.hidden && LIVE?.stage === 'live') tick(); });

// tenendo premuta una scheda (davanti nel mazzo): modifica, archivia, elimina
const skHold = (el) => { const x = sk(el.dataset.sk); return x ? [{ i: 'star', t: x.fav ? 'Togli dalle preferite' : 'Metti tra le preferite', act: 'hSkFav', data: { id: x.id } }, { i: 'pencil', t: 'Modifica', act: 'hSkEdit', data: { id: x.id } }, { i: 'archive', t: 'Archivia', s: 'La togli dal mazzo', act: 'hSkArc', data: { id: x.id } }, { i: 'trash', t: 'Elimina la scheda', s: x.name, act: 'hSkDel', danger: true, data: { id: x.id } }] : null; };
holdMenu('#deck > .sk.front:not(.is-live)', skHold);
holdMenu('#mreel .lrow', skHold);
holdMenu('#v-schede .skp[data-sk], #v-schede .sk-r[data-sk]', skHold);
// tenendo premuto l'allenamento in corso: eliminarlo (o terminarlo)
holdMenu('#deck > .sk.front.is-live', () => (LIVE ? [{ i: 'flag', t: 'Termina', s: 'Vai a com\'è andata', act: 'hLiveEnd' }, { i: 'trash', t: 'Elimina la sessione', s: 'Non resta nello storico', act: 'hLiveDel', danger: true }] : null));
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act^="h"]'); if (!el) return; const id = el.dataset.id; const x = id && sk(id);
  switch (el.dataset.act) {
    case 'hSkEdit': openDetail('sk', id, true); break;
    case 'hSkFav': x.fav = !x.fav; saveSK(); if (DET?.kind === 'list') renderDetail(); else RENDER[part](); toast(x.fav ? `${x.name}: tra le preferite` : `${x.name}: tolta dalle preferite`); break;
    case 'hSkArc': x.archived = true; saveSK(); if (DET?.kind === 'list') renderDetail(); else RENDER[part](); toast(`${x.name}: archiviata`); break;
    case 'hSkDel': { const card = $(`#deck > .sk[data-sk="${id}"], #mreel .lrow[data-sk="${id}"], #v-schede [data-sk="${id}"]`); const go = () => { SK = SK.filter((y) => y !== x); saveSK(); if (DET?.kind === 'list') renderDetail(); else RENDER[part](); toast(`${x.name}: eliminata`); }; if (card && !reduce) card.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.85 }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = go; else go(); break; }
    case 'hLiveEnd': openLive(); setTimeout(endAsk, 300); break;
    case 'hLvSet': case 'hLvAll': case 'hLvSkip': case 'hLvUndo': case 'hLvMove': lvHold(el.dataset.act); break;
    case 'hLiveDel': { const name = LIVE.name; stopRest(); LIVE = null; saveLive(); renderMio(); toast(`${name}: sessione eliminata`); break; }
    default:
  }
});

// ---- durante l'allenamento -----------------------------------------------------------------
let DOWN_T = null; let SWALLOW = 0;
document.addEventListener('pointerdown', (e) => { DOWN_T = e.target; }, true);
// dopo uno scorrimento o un trascinamento il tocco non vale; mentre scegli il posto, toccare fuori annulla
document.addEventListener('click', (e) => {
  if (now() - SWALLOW < 400) { e.stopPropagation(); e.preventDefault(); return; }
  if (ui.reorder && !e.target.closest('#live .lv-road, #lv-card.moving')) { reorderOff(); e.stopPropagation(); e.preventDefault(); }
}, true);
// tenendo premuto il box colorato: fatto senza pausa, tutto fatto, salta, sposta
const lvHoldRows = () => {
  if (!LIVE || LIVE.stage !== 'live' || LIVE.tm || ui.reorder || DOWN_T?.closest?.('input, textarea, label')) return null;
  const x = curIt(); const j = x.sets.findIndex((o) => !handled(o)); const rows = [];
  if (!doneOf(x)) {
    if (j >= 0) rows.push({ i: 'timer', t: 'Senza pausa', s: 'La segni fatta e non parte la pausa', act: 'hLvSet' });
    if (x.sets.length) rows.push({ i: 'checks', t: 'Esercizio fatto', s: 'Tutte le serie, senza pausa', act: 'hLvAll' });
    rows.push({ i: 'skip', t: 'Salta l\'esercizio', s: 'Oggi non lo fai', act: 'hLvSkip', danger: true });
  } else rows.push({ i: 'undo', t: 'Rifallo', s: 'Torna da fare', act: 'hLvUndo' });
  if (LIVE.items.length > 1 && !ui.focus) rows.push({ i: 'grip', t: 'Sposta', s: 'Cambia il posto nella scheda', act: 'hLvMove' });
  return rows;
};
holdMenu('#lv-card', lvHoldRows);
// i tocchi sugli schermi pieni: la serie a tempo finita (dove vuoi → parte la pausa), la pausa finita (dove vuoi → si chiude)
document.addEventListener('click', (e) => {
  if (!LIVE || LIVE.stage !== 'live' || e.target.closest('button')) return;
  if (e.target.closest('#tmr.over')) { finishTimed(); return; }
  if (e.target.closest('#restf') && LIVE.rest) { stopRest(); return; }
});
// scorrere il box colorato a destra e a sinistra: l'esercizio prima e quello dopo. Il blocco segue il
// dito; lasciato oltre un terzo (o con uno strappo veloce) esce da quel lato ed entra il nuovo dall'altro
(function swipeCard() {
  let g = null;
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#lv-card') || e.target.closest('input, textarea') || !LIVE || LIVE.stage !== 'live' || ui.reorder || LIVE.tm) return;
    g = { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, on: false, dx: 0, el: $('#lv-cur') };
  });
  document.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x; const dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { g.on = true; g.x0 = dx; } else { if (Math.abs(dy) > 12) g = null; return; } }
    const L = LIVE; const d = dx - Math.sign(dx) * 10; const edge = (d > 0 && L.i === 0) || (d < 0 && L.i === L.items.length - 1);
    g.dx = edge ? d / 3.5 : d; g.el.style.transition = 'none'; g.el.style.transform = `translate3d(${g.dx}px,0,0)`;
  });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return; const t = g; g = null; if (!t.on) return; SWALLOW = now();
    const w = t.el.offsetWidth || 360; const v = t.dx / Math.max(1, now() - t.t);
    const dir = t.dx < -w / 3 || v < -0.6 ? 1 : t.dx > w / 3 || v > 0.6 ? -1 : 0; const k = LIVE.i + dir;
    if (dir && k >= 0 && k < LIVE.items.length) {
      if (reduce) { t.el.style.transform = ''; readSetInputs(); goItem(k, dir); return; }
      t.el.style.transition = 'transform .22s cubic-bezier(.4,0,1,1), opacity .22s'; t.el.style.transform = `translate3d(${-dir * w * 1.15}px,0,0)`; t.el.style.opacity = '0';
      navigator.vibrate?.(6);
      setTimeout(() => {
        readSetInputs(); t.el.style.transition = 'none'; t.el.style.transform = `translate3d(${dir * w * 0.6}px,0,0)`; t.el.style.opacity = '0';
        goItem(k, 0); void t.el.offsetWidth;
        t.el.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1), opacity .35s'; t.el.style.transform = ''; t.el.style.opacity = '';
        setTimeout(() => { t.el.style.transition = ''; }, 520);
      }, 200);
    } else { t.el.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; t.el.style.transform = ''; setTimeout(() => { t.el.style.transition = ''; }, 470); }
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
// spostare: con il box rimpicciolito, lo prendi e lo porti su un posto in alto
(function dragMove() {
  let drag = null;
  const place = (x, y) => {
    drag.g.style.left = `${x}px`; drag.g.style.top = `${y}px`;
    const b = document.elementFromPoint(x, y)?.closest?.('#live .lv-road.slots button');
    $$('#live .lv-road.slots button').forEach((z) => z.classList.toggle('hov', z === b));
    const k = b ? Number(b.dataset.k) : null; if (k !== drag.over) { drag.over = k; mvHint(k); if (k != null) navigator.vibrate?.(5); }
  };
  document.addEventListener('pointerdown', (e) => {
    if (!ui.reorder || !e.target.closest('#lv-card.moving')) return; e.preventDefault();
    const g = document.createElement('div'); g.className = 'lv-ghost'; g.style.setProperty('--sc', scol(LIVE.c)); g.textContent = curIt().name; document.body.appendChild(g);
    $('#lv-card').style.opacity = '.35'; drag = { g, over: null }; place(e.clientX, e.clientY);
  });
  document.addEventListener('pointermove', (e) => { if (drag) place(e.clientX, e.clientY); });
  const up = () => {
    if (!drag) return; const d = drag; drag = null; d.g.remove(); SWALLOW = now(); const c = $('#lv-card'); if (c) c.style.opacity = '';
    if (d.over != null) moveLive(d.over); else mvHint(null);
  };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
})();
// i chili e le ripetizioni: toccando il campo il numero di prima resta grigio (non si modifica);
// appena scrivi lo sostituisci. Se esce un numero strano, un avviso (solo un avviso)
document.addEventListener('focusin', (e) => {
  const i = e.target; if (!i.matches?.('#lv-cur [data-set]') || i.dataset.old != null) return;
  i.dataset.old = i.value; i.dataset.ph = i.placeholder; if (i.value !== '') i.placeholder = i.value; i.value = '';
});
document.addEventListener('focusout', (e) => {
  const i = e.target; if (!i.matches?.('#lv-cur [data-set]') || i.dataset.old == null) return;
  const old = i.dataset.old; delete i.dataset.old; i.placeholder = i.dataset.ph ?? i.placeholder;
  if (i.value === '') { i.value = old; return; }
  checkOdd(i, old);
});
function checkOdd(i, old) {
  const v = Number(String(i.value).replace(',', '.')); if (!v || !LIVE) return; const o = Number(String(old).replace(',', '.')) || 0; const x = curIt();
  const kg = i.dataset.f === 'kg';
  const odd = kg ? v > 300 || (o >= 5 && v > o * 2.5) : x.timed ? v > (x.unit === 'm' ? 30 : 600) : v > 50 || (o >= 3 && v > o * 4);
  i.closest('.cell')?.classList.toggle('odd', odd);
  if (odd) toast(kg ? `${fmtN(v)} kg: controlla, forse è un errore di battitura` : `${fmtN(v)} ${x.timed ? (x.unit === 'm' ? 'minuti' : 'secondi') : 'ripetizioni'}: controlla, forse è un errore di battitura`);
}

function goMain() { closeOverlays(); if (LIVE_OPEN) closeLive(); if (DET) closeDetail(); setTimeout(() => { showPart('mio'); history.replaceState(history.state, '', location.pathname + location.search); toTop(); }, 90); }

// =============================================================================
// Avvio
// =============================================================================
$$('[data-ic]').forEach((el) => el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic, 22)));
$('#b-back').innerHTML = ic('back', 22, 2);
const ARRIVAL = location.hash; // showPart lo cancella: lo tengo per l'arrivo da un altro punto dell'app
initTopBar();
renderLoc();
showPart(location.hash.slice(1), false);
if (LIVE?.stage === 'live') tickOn();
if (LIVE?.stage === 'end') openLive();
sqScan();
const placeSegs = () => liquid($('#dnav .seg-ind'), $('#dnav button.on'), false);
placeSegs();
addEventListener('resize', placeSegs);
document.addEventListener('follow', () => { if (part === 'community') renderCommunity(); });
let FROM_HOME = false; const goHome = () => { location.href = `home.html${location.search}`; };
// arrivando da un altro punto dell'app: un post (#post=t1) o l'avvio di una scheda (#start=corsa)
(() => { const m = /^#(post|start|go|scheda)=([\w-]+)/.exec(ARRIVAL); if (!m) return;
  if (m[1] === 'go' || m[1] === 'scheda') { FROM_HOME = true; history.replaceState(null, '', location.pathname + location.search); if (!sk(m[2])) return;
    if (m[1] === 'scheda') openDetail('sk', m[2], false, false); else if (LIVE?.stage === 'live') openLive(false); else countdown(() => { newLive(sk(m[2]), null); openLive(false); }); return; }
  if (m[1] === 'post') { showPart('community', false); if (allPosts().some((p) => p.id === m[2])) openDetail('post', m[2], false, false); }
  else { history.replaceState(null, '', location.pathname + location.search); if (sk(m[2])) setTimeout(() => { ui.start = null; sheetStart(m[2]); }, 350); } })();
if (ARRIVAL === '#settimana') showPart('schede', false);
if (ARRIVAL === '#nuova') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => { ui.nsk = null; sheetNew(); }, 400); }
document.fonts?.ready.then(() => { placeSegs(); sqScan(); });
