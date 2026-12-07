'use strict';
// =============================================================================
// Dati: la stessa giornata della Home (giovedì 10 dicembre, ore 13:00, giorno di
// riposo). Piatti, spesa, cambi e gusti vengono dal piano di Nik (versione 1.0).
// Per provare un'altra ora: dieta.html?ora=20
// =============================================================================
const q = new URLSearchParams(location.search);
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? f; } catch { return f; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const RECIPES = [{"id": "col-a","slot": "colazione","name": "Porridge con latte","kcal": 727,"prot": 28,"min": 4,"ing": ["90 g di fiocchi d'avena","300 ml di latte (parzialmente scremato o intero)","20 g di burro d'arachidi (un cucchiaio raso)","1 mela o pera (150 g), a pezzi","10 g di cioccolato fondente (un quadratino), cannella a piacere"],"how": "Avena e latte in una ciotola grande, 2 minuti al microonde, mescoli, poi un altro minuto. Aggiungi il resto.","why": "","note": "Versione notte: avena e latte freddi in un barattolo la sera, in frigo. Al mattino la mangi fredda o la scaldi un minuto.","fruit": false},{"id": "col-b","slot": "colazione","name": "Bowl di yogurt greco","kcal": 704,"prot": 38,"min": 2,"ing": ["250 g di yogurt greco bianco (0–2% di grassi; l'intero va bene)","80 g di fiocchi d'avena (crudi o tostati 2 minuti in padella)","1 banana (o un frutto di stagione)","15 g di noci (circa 3)","1 cucchiaino di miele"],"how": "","why": "La più veloce: 2 minuti.","note": "","fruit": false},{"id": "col-c","slot": "colazione","name": "Colazione salata","kcal": 701,"prot": 33,"min": 10,"ing": ["3 uova strapazzate o all'occhio, con un cucchiaino d'olio","100 g di pane","1 frutto","10 mandorle"],"how": "","why": "Per quando hai voglia di salato o nel weekend.","note": "","fruit": false},{"id": "pr-1","slot": "pranzo","name": "Pasta, ceci e broccoli","kcal": 1010,"prot": 44,"min": 20,"ing": ["150 g di pasta","1 barattolo di ceci (240 g sgocciolati)","200 g di broccoli","1 cucchiaio di olio extravergine (non si pesa)","Aglio e peperoncino","1 cucchiaio di parmigiano (10 g)"],"how": "Cimette di broccoli bollite con la pasta, gli ultimi 5 minuti. In padella aglio e olio, poi ceci sgocciolati 3 minuti, poi pasta e broccoli. Parmigiano.","why": "","note": "","fruit": true},{"id": "pr-2","slot": "pranzo","name": "Pasta con ragù di soia","kcal": 953,"prot": 50,"min": 10,"ing": ["170 g di pasta","1 porzione di ragù di soia (40 g di soia granulare pesata secca, 150 g di passata, 150 g di carota, sedano e cipolla)","1 cucchiaio di olio extravergine (non si pesa)","1 cucchiaio di parmigiano (10 g)"],"how": "Il ragù lo fai la domenica, 4 porzioni insieme. La mattina condisci la pasta con una porzione.","why": "","note": "","fruit": true},{"id": "pr-3","slot": "pranzo","name": "Pasta mista con lenticchie e zucca","kcal": 947,"prot": 44,"min": 20,"ing": ["100 g di pasta di lenticchie rosse","120 g di pasta normale","200 g di zucca a cubetti","1 cucchiaio di olio extravergine (non si pesa)","Rosmarino","1 cucchiaio di parmigiano (10 g)"],"how": "Zucca in padella con olio, un dito d'acqua e rosmarino, 12–15 minuti, poi la schiacci un po' per farne una crema. Le due paste cotte insieme: prima quella normale e 2–3 minuti dopo quella di lenticchie, che va scolata 1–2 minuti prima di quanto dice la confezione.","why": "","note": "Zucca fino a gennaio, poi spinaci o cavolo nero.","fruit": true},{"id": "pr-4","slot": "pranzo","name": "Pasta con cavolfiore, ceci e pangrattato","kcal": 1024,"prot": 42,"min": 20,"ing": ["150 g di pasta","1 barattolo di ceci","200 g di cavolfiore","15 g di pangrattato","1 cucchiaio di olio extravergine (non si pesa)","Aglio"],"how": "Cavolfiore bollito con la pasta. In padella pangrattato tostato con un filo d'olio fino a che diventa dorato, e lo tieni da parte. Aglio, olio, ceci e cavolfiore schiacciato, poi pasta. Pangrattato croccante sopra.","why": "","note": "","fruit": true},{"id": "pr-5","slot": "pranzo","name": "Riso con tofu saltato e verza","kcal": 950,"prot": 42,"min": 20,"ing": ["150 g di riso","200 g di tofu","200 g di verza a striscioline","1 cucchiaio di olio extravergine (non si pesa)","Salsa di soia, zenzero o aglio"],"how": "Tofu tamponato con carta, a cubetti, in padella con l'olio finché è dorato (8 minuti), poi la verza, poi 1–2 cucchiai di salsa di soia. Unisci il riso.","why": "","note": "","fruit": true},{"id": "pr-6","slot": "pranzo","name": "Insalata di pasta con ceci, finocchio e arancia","kcal": 1066,"prot": 42,"min": 15,"ing": ["150 g di pasta corta","1 barattolo di ceci","1 finocchio a fettine sottili","1 arancia a pezzi","1 cucchiaio di olio extravergine (non si pesa)","Sale e pepe","Parmigiano a scaglie"],"how": "","why": "La più buona da fredda.","note": "","fruit": true},{"id": "pr-7","slot": "pranzo","name": "Panino d'emergenza","kcal": 716,"prot": 37,"min": 10,"ing": ["150 g di pane","3 uova sode a fette oppure 3–4 cucchiai di hummus","Verdura cotta o cruda","Un filo d'olio"],"how": "","why": "","note": "Aggiungi un frutto e 10 mandorle per arrivare a circa 870 kcal.","fruit": true},{"id": "sp-herboxa","slot": "spuntino","name": "Herboxa in acqua","kcal": 373,"prot": 36,"min": 1,"ing": ["90 g di Herboxa Complete Food","400–500 ml di acqua"],"how": "La polvere già pesata dentro lo shaker asciutto, la borraccia d'acqua a parte. Aggiungi l'acqua e agiti per 20–30 secondi.","why": "","note": "Nei giorni di fame: in 250 ml di latte (488 kcal, 44 g di proteine).","fruit": false},{"id": "sp-herboxa-latte","slot": "spuntino","name": "Herboxa nel latte","kcal": 488,"prot": 44,"min": 1,"ing": ["90 g di Herboxa Complete Food","250 ml di latte"],"how": "","why": "Per i giorni di fame.","note": "","fruit": false},{"id": "ce-tofu","slot": "cena","name": "Tofu in padella, patate e pane","kcal": 884,"prot": 44,"min": 20,"ing": ["200 g di tofu","300 g di patate al microonde","50 g di pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "Patate: lavale, bucherellale, 7–9 minuti al microonde girandole a metà. Tofu croccante: tamponalo, a cubetti, in un cucchiaio di amido o pangrattato, in padella con l'olio 8–10 minuti. Alla fine un goccio di salsa di soia.","why": "","note": "","fruit": false},{"id": "ce-uova","slot": "cena","name": "Frittata di 4 uova, patate e pane","kcal": 939,"prot": 46,"min": 20,"ing": ["4 uova (frittata di verdure in padella)","300 g di patate al microonde","50 g di pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "","why": "","note": "","fruit": false},{"id": "ce-ceci","slot": "cena","name": "Ceci saltati con spinaci, due uova e pane","kcal": 919,"prot": 46,"min": 15,"ing": ["1 barattolo di ceci in padella con spezie","Spinaci","2 uova","80 g di pane","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "","why": "","note": "","fruit": false},{"id": "ce-fiocchi","slot": "cena","name": "Fiocchi di latte, uovo e pane","kcal": 851,"prot": 50,"min": 10,"ing": ["200 g di fiocchi di latte","1 uovo","120 g di pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "","why": "","note": "","fruit": false},{"id": "ce-dal","slot": "cena","name": "Dal di lenticchie rosse con riso","kcal": 818,"prot": 33,"min": 20,"ing": ["80 g di lenticchie rosse secche","80 g di riso","Curcuma, cumino, zenzero, un po' di passata","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "Lenticchie rosse con curcuma, cumino, zenzero e un po' di passata, 15 minuti, con il riso. Speziato e cremoso.","why": "","note": "","fruit": false},{"id": "ce-seitan","slot": "cena","name": "Seitan alla piastra, patate e pane","kcal": 804,"prot": 51,"min": 15,"ing": ["150 g di seitan alla piastra","300 g di patate al microonde","50 g di pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "","why": "","note": "Quando è in offerta.","fruit": false},{"id": "ce-stracchino","slot": "cena","name": "Stracchino e pane","kcal": 828,"prot": 35,"min": 5,"ing": ["100 g di stracchino","100 g di pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "","why": "","note": "Massimo 1–2 volte a settimana.","fruit": false},{"id": "ce-burger","slot": "cena","name": "Hamburger di legumi con patate o pane","kcal": 850,"prot": 30,"min": 15,"ing": ["2 hamburger di ceci o di lenticchie, dal freezer","Patate o pane","300 g di verdura di stagione","1 cucchiaio di olio extravergine (non si pesa)","1 frutto di stagione"],"how": "In padella con un filo d'olio, 4 minuti per lato.","why": "","note": "Valori \"circa\" nel piano.","fruit": false}];
// chi ha appena iniziato: niente piatti di un altro piano. Quattro piatti per pasto, semplici e mediterranei
if (NUOVO) RECIPES.splice(0, RECIPES.length, ...[{"id": "g-col-1", "slot": "colazione", "name": "Yogurt greco, frutta e miele", "kcal": 320, "prot": 20, "min": 3, "ing": ["170 g di yogurt greco", "1 frutto di stagione", "1 cucchiaino di miele", "15 g di frutta secca"], "how": "Lo yogurt in una ciotola, sopra la frutta a pezzi, il miele e la frutta secca.", "why": "", "note": "", "fruit": false}, {"id": "g-col-2", "slot": "colazione", "name": "Pane integrale, ricotta e marmellata", "kcal": 380, "prot": 16, "min": 4, "ing": ["70 g di pane integrale", "80 g di ricotta", "1 cucchiaio di marmellata", "1 caffè o un tè"], "how": "Tosti il pane, spalmi la ricotta e un velo di marmellata.", "why": "", "note": "", "fruit": false}, {"id": "g-col-3", "slot": "colazione", "name": "Latte, fette biscottate e frutta", "kcal": 350, "prot": 14, "min": 2, "ing": ["250 ml di latte", "4 fette biscottate integrali", "1 frutto"], "how": "", "why": "", "note": "", "fruit": false}, {"id": "g-col-4", "slot": "colazione", "name": "Porridge d'avena con frutta", "kcal": 400, "prot": 15, "min": 5, "ing": ["50 g di fiocchi d'avena", "250 ml di latte", "1 frutto", "cannella a piacere"], "how": "Avena e latte in un pentolino per 4-5 minuti, mescolando. Sopra la frutta.", "why": "", "note": "", "fruit": false}, {"id": "g-pr-1", "slot": "pranzo", "name": "Pasta al pomodoro e basilico", "kcal": 560, "prot": 20, "min": 15, "ing": ["90 g di pasta", "200 g di passata di pomodoro", "1 cucchiaio di olio extravergine", "10 g di parmigiano", "basilico"], "how": "Il sugo in padella con olio e basilico mentre cuoce la pasta. Scoli, mescoli, parmigiano sopra.", "why": "", "note": "", "fruit": false}, {"id": "g-pr-2", "slot": "pranzo", "name": "Riso con zucchine e gamberi", "kcal": 540, "prot": 28, "min": 20, "ing": ["80 g di riso", "150 g di gamberi", "1 zucchina", "1 cucchiaio di olio extravergine", "prezzemolo"], "how": "Zucchine e gamberi in padella con olio, poi il riso lessato. Prezzemolo alla fine.", "why": "", "note": "", "fruit": false}, {"id": "g-pr-3", "slot": "pranzo", "name": "Pasta e fagioli", "kcal": 590, "prot": 26, "min": 20, "ing": ["70 g di pasta corta", "1 barattolo di fagioli (240 g sgocciolati)", "100 g di passata", "1 cucchiaio di olio extravergine", "rosmarino"], "how": "Fagioli e passata in pentola con poca acqua, poi la pasta direttamente dentro.", "why": "", "note": "", "fruit": false}, {"id": "g-pr-4", "slot": "pranzo", "name": "Insalata di farro, pomodorini e mozzarella", "kcal": 560, "prot": 25, "min": 25, "ing": ["80 g di farro", "125 g di mozzarella", "150 g di pomodorini", "1 cucchiaio di olio extravergine", "basilico"], "how": "Il farro lessato e freddo, poi pomodorini, mozzarella a cubetti, olio e basilico.", "why": "", "note": "", "fruit": false}, {"id": "g-sp-1", "slot": "spuntino", "name": "Frutta di stagione e mandorle", "kcal": 220, "prot": 6, "min": 1, "ing": ["1 frutto di stagione", "20 g di mandorle"], "how": "", "why": "", "note": "", "fruit": false}, {"id": "g-sp-2", "slot": "spuntino", "name": "Yogurt bianco e noci", "kcal": 230, "prot": 12, "min": 1, "ing": ["150 g di yogurt bianco", "15 g di noci"], "how": "", "why": "", "note": "", "fruit": false}, {"id": "g-sp-3", "slot": "spuntino", "name": "Pane e pomodoro", "kcal": 210, "prot": 6, "min": 3, "ing": ["50 g di pane", "1 pomodoro", "1 cucchiaino di olio extravergine", "origano"], "how": "", "why": "", "note": "", "fruit": false}, {"id": "g-sp-4", "slot": "spuntino", "name": "Crackers integrali e parmigiano", "kcal": 230, "prot": 11, "min": 1, "ing": ["30 g di crackers integrali", "20 g di parmigiano"], "how": "", "why": "", "note": "", "fruit": false}, {"id": "g-ce-1", "slot": "cena", "name": "Pesce al forno, patate e insalata", "kcal": 520, "prot": 34, "min": 35, "ing": ["180 g di pesce bianco", "200 g di patate", "insalata", "1 cucchiaio di olio extravergine", "limone"], "how": "Pesce e patate a spicchi in teglia, 25-30 minuti a 200°. Insalata a parte.", "why": "", "note": "", "fruit": false}, {"id": "g-ce-2", "slot": "cena", "name": "Pollo alla griglia, verdure e pane", "kcal": 540, "prot": 40, "min": 20, "ing": ["150 g di petto di pollo", "250 g di verdure di stagione", "50 g di pane", "1 cucchiaio di olio extravergine"], "how": "Pollo sulla piastra ben calda, verdure in padella o al forno.", "why": "", "note": "", "fruit": false}, {"id": "g-ce-3", "slot": "cena", "name": "Frittata di verdure e pane", "kcal": 480, "prot": 26, "min": 15, "ing": ["3 uova", "200 g di verdure (zucchine, spinaci…)", "50 g di pane", "1 cucchiaino di olio extravergine"], "how": "Le verdure in padella, poi le uova sbattute sopra. Coperchio e fuoco basso.", "why": "", "note": "", "fruit": false}, {"id": "g-ce-4", "slot": "cena", "name": "Zuppa di legumi e crostini", "kcal": 500, "prot": 25, "min": 15, "ing": ["1 barattolo di legumi misti (240 g)", "150 g di passata o verdure", "50 g di pane per i crostini", "1 cucchiaio di olio extravergine"], "how": "I legumi con passata e un po' d'acqua per 10 minuti. Il pane tostato a parte.", "why": "", "note": "", "fruit": false}]);
const R = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const FOODS = [{"n":"Latte parzialmente scremato","g":"latticini","k":46,"p":3.3,"a":["latte"]},{"n":"Yogurt greco bianco","g":"latticini","k":70,"p":9.5,"a":["yogurt greco","yogurt"]},{"n":"Fiocchi d'avena","g":"cereali","k":372,"p":13,"a":["avena","fiocchi d'avena"]},{"n":"Burro d'arachidi","g":"grassi","k":590,"p":25,"a":["burro d'arachidi","burro di arachidi"]},{"n":"Fette biscottate","g":"cereali","k":410,"p":11,"pz":8,"a":["fette biscottate","fetta biscottata"]},{"n":"Miele","g":"grassi","k":304,"p":0.3,"a":["miele"]},{"n":"Cioccolato fondente","g":"grassi","k":550,"p":7,"a":["cioccolato"]},{"n":"Biscotti secchi","g":"cereali","k":440,"p":7,"pz":8,"a":["biscotti"]},{"n":"Cornetto","g":"cereali","k":410,"p":7,"pz":60,"a":["cornetto","brioche"]},{"n":"Pane","g":"cereali","k":270,"p":8.5,"pz":30,"a":["pane","fetta di pane"]},{"n":"Pangrattato","g":"cereali","k":395,"p":13,"a":["pangrattato"]},{"n":"Cracker","g":"cereali","k":430,"p":10,"pz":25,"a":["cracker"]},{"n":"Pasta","g":"cereali","k":360,"p":13,"a":["pasta","pasta corta","pasta normale"]},{"n":"Pasta di lenticchie rosse","g":"cereali","k":340,"p":25,"a":["pasta di lenticchie"]},{"n":"Riso","g":"cereali","k":360,"p":7,"a":["riso"]},{"n":"Patate","g":"cereali","k":77,"p":2,"a":["patate","patata"]},{"n":"Uova","g":"proteine","k":143,"p":12.6,"pz":55,"a":["uova","uovo"]},{"n":"Ceci in barattolo (sgocciolati)","g":"proteine","k":120,"p":7,"a":["ceci"]},{"n":"Lenticchie rosse secche","g":"proteine","k":340,"p":25,"a":["lenticchie rosse","lenticchie"]},{"n":"Soia granulare (secca)","g":"proteine","k":340,"p":50,"a":["soia granulare","ragù di soia"]},{"n":"Tofu","g":"proteine","k":120,"p":13,"a":["tofu"]},{"n":"Seitan","g":"proteine","k":140,"p":25,"a":["seitan"]},{"n":"Hummus","g":"proteine","k":170,"p":8,"a":["hummus"]},{"n":"Hamburger di legumi","g":"proteine","k":200,"p":8,"pz":100,"a":["hamburger di ceci","hamburger di lenticchie","hamburger"]},{"n":"Fiocchi di latte","g":"latticini","k":98,"p":11,"a":["fiocchi di latte"]},{"n":"Stracchino","g":"latticini","k":300,"p":18,"a":["stracchino"]},{"n":"Parmigiano","g":"latticini","k":392,"p":33,"a":["parmigiano","grana"]},{"n":"Mozzarella","g":"latticini","k":250,"p":18,"pz":125,"a":["mozzarella"]},{"n":"Ricotta","g":"latticini","k":150,"p":9,"a":["ricotta"]},{"n":"Petto di pollo","g":"proteine","k":110,"p":23,"a":["pollo"]},{"n":"Tonno al naturale","g":"proteine","k":103,"p":25,"a":["tonno"]},{"n":"Salmone","g":"proteine","k":200,"p":20,"a":["salmone"]},{"n":"Prosciutto crudo","g":"proteine","k":270,"p":26,"a":["prosciutto"]},{"n":"Bresaola","g":"proteine","k":150,"p":32,"a":["bresaola"]},{"n":"Noci","g":"grassi","k":654,"p":15,"pz":5,"a":["noci"]},{"n":"Mandorle","g":"grassi","k":600,"p":21,"pz":1.2,"a":["mandorle"]},{"n":"Olio extravergine","g":"grassi","k":899,"p":0,"a":["olio"]},{"n":"Mela","g":"frutta","k":52,"p":0.3,"pz":150,"a":["mela","pera","frutto"]},{"n":"Banana","g":"frutta","k":89,"p":1.1,"pz":120,"a":["banana"]},{"n":"Arancia","g":"frutta","k":47,"p":0.9,"pz":150,"a":["arancia"]},{"n":"Broccoli","g":"verdura","k":34,"p":2.8,"a":["broccoli"]},{"n":"Cavolfiore","g":"verdura","k":25,"p":2,"a":["cavolfiore"]},{"n":"Verza","g":"verdura","k":25,"p":2,"a":["verza"]},{"n":"Zucca","g":"verdura","k":26,"p":1,"a":["zucca"]},{"n":"Finocchio","g":"verdura","k":31,"p":1.2,"pz":250,"a":["finocchio"]},{"n":"Spinaci","g":"verdura","k":23,"p":2.9,"a":["spinaci"]},{"n":"Carota","g":"verdura","k":41,"p":0.9,"a":["carota","carote"]},{"n":"Passata di pomodoro","g":"verdura","k":30,"p":1.3,"a":["passata"]},{"n":"Verdura di stagione","g":"verdura","k":25,"p":1.5,"a":["verdura"]},{"n":"Pizza margherita","g":"fuori","k":270,"p":11,"pz":330,"a":["pizza"]},{"n":"Gelato","g":"fuori","k":200,"p":4,"a":["gelato"]},{"n":"Birra","g":"fuori","k":43,"p":0.5,"a":["birra"]},{"n":"Vino","g":"fuori","k":85,"p":0,"a":["vino"]},{"n":"Panino con prosciutto","g":"fuori","k":260,"p":13,"pz":150,"a":["panino"]},{"n":"Piadina con prosciutto e formaggio","g":"fuori","k":290,"p":13,"pz":200,"a":["piadina"]},{"n":"Kebab","g":"fuori","k":215,"p":12,"pz":350,"a":["kebab"]},{"n":"Hamburger da fast food","g":"fuori","k":250,"p":13,"pz":220,"a":["hamburger fast food","big mac"]},{"n":"Patatine fritte","g":"fuori","k":310,"p":3.4,"pz":110,"a":["patatine"]},{"n":"Sushi (pezzo)","g":"fuori","k":150,"p":6,"pz":30,"a":["sushi"]},{"n":"Barretta proteica","g":"fuori","k":360,"p":33,"pz":60,"a":["barretta"]},{"n":"Patatine in busta","g":"fuori","k":540,"p":6,"pz":30,"a":["chips"]},{"n":"Gallette di riso","g":"cereali","k":380,"p":8,"pz":8,"a":["gallette","galletta","gallette di mais"]},{"n":"Grissini","g":"cereali","k":410,"p":12,"pz":5,"a":["grissini"]},{"n":"Fette di pane integrale","g":"cereali","k":250,"p":10,"pz":30,"a":["pane integrale"]},{"n":"Yogurt alla frutta","g":"latticini","k":95,"p":3.5,"pz":125,"a":["yogurt alla frutta","yogurt fragola"]},{"n":"Succo di frutta","g":"fuori","k":50,"p":0.3,"pz":200,"a":["succo"]},{"n":"Brioche al cioccolato","g":"fuori","k":420,"p":7,"pz":50,"a":["merendina","brioche"]}];
const CAMBI = [{"code":"CE","label":"Cereali, pane e patate","base":"Pasta","grams":100,"by":"kcal","foods":[{"c":"CE-01","n":"Pasta","g":100,"k":360,"p":13},{"c":"CE-02","n":"Biscotti secchi","g":80,"k":352,"p":5.6},{"c":"CE-03","n":"Cornetto","g":90,"k":369,"p":6.3},{"c":"CE-04","n":"Cracker","g":85,"k":366,"p":8.5},{"c":"CE-05","n":"Fette biscottate","g":90,"k":369,"p":9.9},{"c":"CE-06","n":"Fette di pane integrale","g":145,"k":363,"p":14.5},{"c":"CE-07","n":"Fiocchi d'avena","g":95,"k":353,"p":12.4},{"c":"CE-08","n":"Gallette di riso","g":95,"k":361,"p":7.6},{"c":"CE-09","n":"Grissini","g":90,"k":369,"p":10.8},{"c":"CE-10","n":"Pane","g":135,"k":365,"p":11.5},{"c":"CE-11","n":"Pangrattato","g":90,"k":356,"p":11.7},{"c":"CE-12","n":"Pasta di lenticchie rosse","g":105,"k":357,"p":26.3},{"c":"CE-13","n":"Patate","g":470,"k":362,"p":9.4},{"c":"CE-14","n":"Riso","g":100,"k":360,"p":7}]},{"code":"PR","label":"Proteine: legumi, uova, carne, pesce","base":"Ceci in barattolo (sgocciolati)","grams":240,"by":"prot","foods":[{"c":"PR-01","n":"Ceci in barattolo (sgocciolati)","g":240,"k":288,"p":16.8},{"c":"PR-02","n":"Bresaola","g":55,"k":83,"p":17.6},{"c":"PR-03","n":"Hamburger di legumi","g":210,"k":420,"p":16.8},{"c":"PR-04","n":"Hummus","g":210,"k":357,"p":16.8},{"c":"PR-05","n":"Lenticchie rosse secche","g":65,"k":221,"p":16.3},{"c":"PR-06","n":"Petto di pollo","g":75,"k":83,"p":17.3},{"c":"PR-07","n":"Prosciutto crudo","g":65,"k":176,"p":16.9},{"c":"PR-08","n":"Salmone","g":85,"k":170,"p":17},{"c":"PR-09","n":"Seitan","g":65,"k":91,"p":16.3},{"c":"PR-10","n":"Soia granulare (secca)","g":35,"k":119,"p":17.5},{"c":"PR-11","n":"Tofu","g":130,"k":156,"p":16.9},{"c":"PR-12","n":"Tonno al naturale","g":65,"k":67,"p":16.3},{"c":"PR-13","n":"Uova","g":135,"k":193,"p":17}]},{"code":"LA","label":"Latte e latticini","base":"Yogurt greco bianco","grams":170,"by":"prot","foods":[{"c":"LA-01","n":"Yogurt greco bianco","g":170,"k":119,"p":16.2},{"c":"LA-02","n":"Fiocchi di latte","g":145,"k":142,"p":16},{"c":"LA-03","n":"Latte parzialmente scremato","g":490,"k":225,"p":16.2},{"c":"LA-04","n":"Mozzarella","g":90,"k":225,"p":16.2},{"c":"LA-05","n":"Parmigiano","g":50,"k":196,"p":16.5},{"c":"LA-06","n":"Ricotta","g":180,"k":270,"p":16.2},{"c":"LA-07","n":"Stracchino","g":90,"k":270,"p":16.2},{"c":"LA-08","n":"Yogurt alla frutta","g":460,"k":437,"p":16.1}]},{"code":"GR","label":"Grassi e frutta secca","base":"Olio extravergine","grams":10,"by":"kcal","foods":[{"c":"GR-01","n":"Olio extravergine","g":10,"k":90,"p":0},{"c":"GR-02","n":"Burro d'arachidi","g":15,"k":89,"p":3.8},{"c":"GR-03","n":"Cioccolato fondente","g":15,"k":83,"p":1.1},{"c":"GR-04","n":"Mandorle","g":15,"k":90,"p":3.2},{"c":"GR-05","n":"Miele","g":30,"k":91,"p":0.1},{"c":"GR-06","n":"Noci","g":15,"k":98,"p":2.3}]},{"code":"FR","label":"Frutta","base":"Mela","grams":150,"by":"kcal","foods":[{"c":"FR-01","n":"Mela","g":150,"k":78,"p":0.5},{"c":"FR-02","n":"Arancia","g":165,"k":78,"p":1.5},{"c":"FR-03","n":"Banana","g":90,"k":80,"p":1}]},{"code":"VE","label":"Verdura","base":"Verdura di stagione","grams":200,"by":"kcal","foods":[{"c":"VE-01","n":"Verdura di stagione","g":200,"k":50,"p":3},{"c":"VE-02","n":"Broccoli","g":145,"k":49,"p":4.1},{"c":"VE-03","n":"Carota","g":120,"k":49,"p":1.1},{"c":"VE-04","n":"Cavolfiore","g":200,"k":50,"p":4},{"c":"VE-05","n":"Finocchio","g":160,"k":50,"p":1.9},{"c":"VE-06","n":"Passata di pomodoro","g":165,"k":50,"p":2.1},{"c":"VE-07","n":"Spinaci","g":215,"k":49,"p":6.2},{"c":"VE-08","n":"Verza","g":200,"k":50,"p":4},{"c":"VE-09","n":"Zucca","g":190,"k":49,"p":1.9}]}];
const TIMES0 = { colazione: '7:15', pranzo: '12:00', spuntino: '16:00', cena: '19:00' };
// la settimana del piano (rotazione, settimana 1): 0 = lunedì. Lo spuntino è lo shake fino a metà dicembre.
const WEEK = {"0":{"colazione":"col-a","pranzo":"pr-2","cena":"ce-uova"},"1":{"colazione":"col-b","pranzo":"pr-1","cena":"ce-tofu"},"2":{"colazione":"col-a","pranzo":"pr-5","cena":"ce-fiocchi"},"3":{"colazione":"col-b","pranzo":"pr-6","cena":"ce-burger"},"4":{"colazione":"col-a","pranzo":"pr-2","cena":"ce-ceci"},"5":{"colazione":"col-c","pranzo":"pr-4","cena":"ce-seitan"},"6":{"colazione":"col-a","pranzo":"pr-1","cena":"ce-stracchino"}};
const WD = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
const WD3 = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']; // i giorni sono generici: il piano è una settimana tipo
const TODAY_WD = 3;
const WOVER = load('livness-settimana', {}); // i piatti cambiati negli altri giorni: { giorno: { pasto: piatto } }
const TIMES = load('livness-orari', {});
const S = {
  now: q.get('ora') ? Math.round(Number(q.get('ora')) * 60) : 13 * 60,
  day: 'giovedì',
  goal: { kcal: 3000, prot: 130 },
  meals: [
    { slot: 'colazione', kind: 'colazione', label: 'Colazione', dish: 'col-b', status: 'eaten' },
    { slot: 'pranzo', kind: 'pranzo', label: 'Pranzo', dish: 'pr-6', status: null },
    { slot: 'spuntino', kind: 'spuntino', img: 0, label: 'Spuntino', dish: 'sp-herboxa', status: null },
    { slot: 'cena', kind: 'cena', label: 'Cena', dish: 'ce-burger', status: null },
  ],
  ing: new Set(), // ingredienti spuntati: «pasto:numero»
  changes: [], // i cambi «ogni …»: { wd, slot, from, to }
  wd: TODAY_WD, // il giorno che stai guardando nella fila della settimana
  widgets: [{ key: 'foto', on: true }, { key: 'regole', on: false }, { key: 'obiettivi', on: false }],
};
// i widget (quali e in che ordine) restano anche riaprendo l'app
{ const sw = load('livness-dieta-widget', null); if (Array.isArray(sw) && sw.length) S.widgets = sw.filter((w) => ['regole', 'obiettivi', 'foto'].includes(w.key));
  // dal 2 dicembre le regole e gli obiettivi non ci sono di default: si aggiungono col + di «Modifica widget» (una volta sola)
  if (!load('livness-dieta-widget-v2', false)) { S.widgets.forEach((w) => { if (w.key !== 'foto') w.on = false; }); try { localStorage.setItem('livness-dieta-widget-v2', 'true'); localStorage.setItem('livness-dieta-widget', JSON.stringify(S.widgets)); } catch {} } }
function saveWidgets() { try { localStorage.setItem('livness-dieta-widget', JSON.stringify(S.widgets)); } catch {} }
// Chi ha appena iniziato non ha una dieta finché non la crea (VUOTA). Con la sua dieta (MIA_DIETA)
// pasti, orari e obiettivi vengono da lì; ogni giorno ha gli stessi piatti, poi li cambia lui.
const VUOTA = NUOVO && !MIA_DIETA;
const SLOT_N = { colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena' };
if (MIA_DIETA) {
  S.meals = MIA_DIETA.slots.map((x, n) => ({ slot: x.slot, kind: baseSlot(x.slot), img: baseSlot(x.slot) === 'spuntino' ? n : 0, label: SLOT_N[baseSlot(x.slot)], dish: x.dish, status: null }));
  MIA_DIETA.slots.forEach((x) => { TIMES0[x.slot] = x.time; });
  for (let d = 0; d < 7; d++) WEEK[d] = Object.fromEntries(MIA_DIETA.slots.map((x) => [x.slot, x.dish]));
  S.goal = { kcal: MIA_DIETA.kcal, prot: MIA_DIETA.prot };
} else if (VUOTA) S.meals = [];
if (MIA_DIETA || VUOTA) document.documentElement.classList.add('mia');
S.meals.forEach((m) => { m.time = TIMES[m.slot] || TIMES0[m.slot]; });
// lo stato dei pasti è lo stesso della Home (mangiato / saltato)
const DAYLOG = 'livness-giornata';
const dayStore = () => { try { return JSON.parse(localStorage.getItem(DAYLOG) || '{}'); } catch { return {}; } };
{ const d = dayStore(); S.meals.forEach((m) => { if (d.meals && m.slot in d.meals) m.status = d.meals[m.slot]; }); }
function saveDay() { try { const d = dayStore(); d.meals = Object.fromEntries(S.meals.filter((m) => !m.extra).map((m) => [m.slot, m.status])); localStorage.setItem(DAYLOG, JSON.stringify(d)); } catch {} }
const WIDGETS = {
  regole: { el: '#regole', label: 'Regole del giorno', sub: 'Le 5 regole del piano' },
  obiettivi: { el: '#obiettivi', label: 'Obiettivi del piano', sub: 'Calorie, proteine, acqua' },
  foto: { el: '#fotocal', label: 'Le foto dei piatti', sub: 'Un calendario con i piatti che hai fotografato' },
};
const GOALS = [
  { t: 'Calorie', s: '3.150 nei giorni di allenamento al mattino', v: '3.000 kcal' },
  { t: 'Proteine', s: 'Almeno 120 g', v: '130–150 g' },
  { t: 'Carboidrati', s: 'Il resto delle calorie', v: '400–450 g' },
  { t: 'Grassi', s: '', v: '70–90 g' },
  { t: 'Acqua', s: 'Solo acqua e tisane', v: '2–2,5 L' },
];
const SNACK_IMGS = ['spuntino_01_intreccio', 'spuntino_02_nastro', 'spuntino_03_avvolgente', 'spuntino_04_petali'];
const plateFor = (slot, i = 0) => { slot = baseSlot(slot); return `immagini/piatti/${slot === 'spuntino' ? SNACK_IMGS[i % 4] : slot}.png`; };
const plateSrc = (m) => plateFor(m.kind, m.img || 0);
const mealColor = (m) => `var(--m-${m.kind})`;
// 3.000 e 1.066 col punto delle migliaia (in italiano il browser lo mette solo da 10.000)
const fmtK = (n) => String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const SLOT_L = { colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena' };
const meal = (slot) => S.meals.find((m) => m.slot === slot);
const nextMeal = () => S.meals.find((m) => !m.status);
const dsh = (id) => R[id] || dishById(id);
const dish = (m) => dsh(m.dish);
const eaten = () => S.meals.filter((m) => m.status === 'eaten');
const checkSvg = (s = 16) => ic('check', s, 2.6);
let SUID = Date.now() % 100000;
// un numero che cambia conta fino al nuovo valore (non resta fermo e poi salta)
function countTo(el, to) {
  const from = Number(el.dataset.v || 0); el.dataset.v = to;
  if (reduce || from === to) { el.textContent = fmtK(to); return; }
  const t0 = performance.now(); const dur = 700;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - (1 - k) ** 3; el.textContent = fmtK(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// =============================================================================
// Le parti della Dieta: Dieta · Spesa · Piatti · Community (anche nell'indirizzo: #spesa…).
// Ogni parte ha le sue azioni rapide in alto; la campanella resta sempre.
// =============================================================================
const PARTS = ['dieta', 'spesa', 'piatti', 'community'];
let part = 'dieta';
const ui = { dview: 'piatti', rtab: 'ingr', mfOpen: null, craveOpen: false, sedit: null, q: { spesa: '', piatti: '', community: '' }, search: false, sview: 'areas', pcat: '', ccat: '', crave: null, voglia: null, unit: 'pz', where: '', iarea: 'altro' };
const TOP = {
  dieta: () => [{ ic: 'calendar', label: 'Calendario', act: 'topCal' }, { ic: 'more', label: 'Il tuo piano: gusti e orari', act: 'menuDieta' }],
  // al massimo tre tasti in alto (campanella compresa): «Aggiungi alla spesa» sta nei tre puntini, e si aggiunge anche dalla ricerca
  spesa: () => [{ ic: 'search', label: 'Cerca un alimento', act: 'search', on: ui.search }, { ic: 'more', label: 'Altro della spesa', act: 'menuSpesa' }],
  piatti: () => [{ ic: 'search', label: 'Cerca un piatto', act: 'search', on: ui.search }, { ic: 'plus', label: 'Crea un piatto', act: 'create' }],
  community: () => [{ ic: 'search', label: 'Cerca nella community', act: 'search', on: ui.search }, { ic: 'plus', label: 'Pubblica un tuo piatto', act: 'publish' }],
};
const PH = { spesa: 'Cerca un alimento da aggiungere', piatti: 'Cerca un piatto o un ingrediente', community: 'Cerca nella community' };
const RENDER = { dieta: () => (VUOTA ? renderVuota() : syncAll()), spesa: () => renderSpesa(), piatti: () => renderPiatti(), community: () => renderCommunity() };
// «indietro» in alto a sinistra (al posto del logo): con una pagina aperta sopra, o dentro la classifica della community
function topBackSync() { const top = part === 'community' && ui.ccat === 'top'; $('#b-back')?.classList.toggle('on', Boolean(DET) || top); document.documentElement.classList.toggle('top-back', top); }
function showPart(v, animate = true) {
  if (!PARTS.includes(v)) v = 'dieta';
  const from = part; part = v;
  if (from !== v) { ui.search = false; $('#dsearch').classList.remove('on'); }
  PARTS.forEach((k) => { $(`#v-${k}`).hidden = k !== v; });
  RENDER[v](); topBackSync();
  setTopActions(TOP[v](), animate && from !== v); nbPub(false);
  // il selettore: l'indicatore scivola dalla parte di prima alla nuova
  const btns = $$('#dnav button'); const on = btns.find((b) => b.dataset.v === v); const was = btns.find((b) => b.dataset.v === from);
  btns.forEach((b) => { b.classList.toggle('on', b === on); b.setAttribute('aria-selected', String(b === on)); });
  liquid($('#dnav .seg-ind'), on, animate && from !== v && !reduce && Boolean(was));
  if (animate && from !== v) {
    scrollTo({ top: 0 });
    const dir = PARTS.indexOf(v) > PARTS.indexOf(from) ? 1 : -1;
    if (!reduce) [...$(`#v-${v}`).children].slice(0, 8).forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }
  const want = v === 'dieta' ? '' : `#${v}`;
  if (location.hash !== want) history.replaceState(null, '', want || location.pathname + location.search);
}
// la lente: apre o chiude la ricerca della parte in cui sei
function toggleSearch(force) {
  ui.search = force ?? !ui.search;
  $('#dsearch').classList.toggle('on', ui.search);
  setTopActions(TOP[part](), false);
  const inp = $('#ds-q');
  if (ui.search) { inp.placeholder = PH[part]; inp.value = ui.q[part] || ''; setTimeout(() => inp.focus({ preventScroll: true }), 120); onSearch(); }
  else { inp.blur(); if (ui.q[part]) { ui.q[part] = ''; RENDER[part](); } $('#ds-res').innerHTML = ''; }
}
function onSearch() {
  const v = $('#ds-q').value; ui.q[part] = v;
  if (part === 'spesa') { $('#ds-res').innerHTML = sresHTML(v); sqScan($('#ds-res')); }
  else { clearTimeout(onSearch.t); onSearch.t = setTimeout(() => RENDER[part](), 160); }
}

// =============================================================================
// Dieta · il carburante di oggi e i pasti
// =============================================================================
let first = true;
function renderFuel() {
  $('#fbar').innerHTML = S.meals.map((m) => `<span class="fseg" data-slot="${m.slot}" style="--mc:${mealColor(m)};--k:${dish(m).kcal}"><i></i></span>`).join('');
  $('#f-goal').textContent = fmtK(S.goal.kcal);
}
function syncFuel() {
  const nx = nextMeal();
  S.meals.forEach((m, i) => {
    const seg = $(`.fseg[data-slot="${m.slot}"]`); if (!seg) return;
    seg.style.setProperty('--k', dish(m).kcal);
    seg.classList.toggle('next', Boolean(nx && nx.slot === m.slot));
    // all'apertura i pezzi si riempiono uno dopo l'altro
    setTimeout(() => seg.classList.toggle('on', m.status === 'eaten'), first ? 350 + i * 120 : 0);
  });
  const k = eaten().reduce((n, m) => n + dish(m).kcal, 0); const p = eaten().reduce((n, m) => n + dish(m).prot, 0);
  countTo($('#f-kcal'), k); countTo($('#p-v'), p);
  setTimeout(() => { $('#p-bar').style.transform = `scaleX(${Math.min(1, p / S.goal.prot)})`; }, first ? 500 : 0);
}
function renderMeals() {
  if (S.wd !== TODAY_WD) return;
  $('#dmeals').innerHTML = S.meals.map((m) => `<div class="dm-row"><button type="button" class="dmeal tap tap-soft" data-r="24" data-act="meal" data-slot="${m.slot}" style="--mc:${mealColor(m)}">
      <span class="pl"><img src="${plateSrc(m)}" alt="" width="56" height="56" draggable="false"><span class="st" aria-hidden="true"></span></span>
      <span class="tx"><small></small><b></b></span>
      <span class="kc"><span class="num"></span><small>kcal</small></span>
    </button>${m.extra ? '' : `<button type="button" class="dm-swap tap" data-act="pick" data-mode="swap" data-slot="${m.slot}" aria-label="Cambia ${m.label.toLowerCase()}">${ic('swap', 18, 2)}</button>`}</div>`).join('');
  sqScan($('#dmeals')); syncMeals();
}
function syncMeals() {
  const nx = nextMeal();
  $$('.dmeal[data-slot]').forEach((b) => {
    const m = meal(b.dataset.slot); if (!m) return; const r = dish(m);
    b.classList.toggle('eaten', m.status === 'eaten'); b.classList.toggle('skipped', m.status === 'skipped');
    b.classList.toggle('next', Boolean(nx && nx.slot === m.slot));
    $('.tx small', b).textContent = `${m.label} · ${m.time}`; $('.tx b', b).textContent = r.name; $('.kc .num', b).textContent = fmtK(r.kcal);
    $('.st', b).innerHTML = m.status === 'eaten' ? ic('check', 13, 2.8) : m.status === 'skipped' ? ic('x', 11, 2.6) : '';
    const st = m.status === 'eaten' ? 'mangiato' : m.status === 'skipped' ? 'saltato' : nx?.slot === m.slot ? 'il prossimo' : 'più tardi';
    b.setAttribute('aria-label', `${m.label} alle ${m.time}: ${r.name}, ${fmtK(r.kcal)} kcal, ${st}. Apri`);
  });
  if (S.wd === TODAY_WD) $('#dm-sub').textContent = `${eaten().length} di ${S.meals.length} mangiati`;
}
function rules() {
  const c = meal('colazione'); const sp = meal('spuntino'); const n = eaten().length;
  return [
    { t: 'Colazione grande', s: c.status === 'eaten' ? `${dish(c).name} · ${fmtK(dish(c).kcal)} kcal` : `Alle ${c.time}`, done: c.status === 'eaten' },
    { t: 'Una proteina in ogni pasto', s: n === S.meals.length ? 'In tutti i pasti di oggi' : `Fin qui sì · ${n} ${n === 1 ? 'pasto' : 'pasti'} su ${S.meals.length}`, done: n === S.meals.length },
    { t: 'Lo spuntino non si salta', s: sp.status === 'eaten' ? `${dish(sp).name} · fatto` : `Alle ${sp.time}: ${dish(sp).name}`, done: sp.status === 'eaten' },
    { t: 'Allenamento come da programma', s: 'Oggi è riposo: conta come fatto', done: true },
    { t: 'Peso nei giorni previsti', s: 'Oggi non serve: lunedì, mercoledì e venerdì', done: true },
  ];
}
function renderRules() {
  if (!$('#ru-list')) return;
  const list = rules(); const done = list.filter((x) => x.done).length;
  $('#ru-list').innerHTML = list.map((x) => `<div class="tile ${x.done ? 'done' : ''}" data-r="18"><div class="trow">
      <span class="row-t"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>
      <span class="check ro ${x.done ? 'on' : ''}" aria-label="${x.done ? 'Fatto' : 'Da fare'}">${checkSvg()}</span></div></div>`).join('');
  $('#ru-sub').textContent = done >= 3 ? `${done} di 5 · giornata riuscita` : `${done} di 5 · ne bastano 3`;
  setRing($('#ru-ring'), done / 5); sqScan($('#regole'));
}
function renderGoals() {
  $('#ob-list').innerHTML = `<div class="tile" data-r="18" style="padding-top:4px;padding-bottom:4px">${GOALS.map((g) => `<div class="kv"><span class="k"><b>${g.t}</b>${g.s ? `<small>${g.s}</small>` : ''}</span><span class="v">${g.v}</span></div>`).join('')}</div>`;
  sqScan($('#obiettivi'));
}
// l'acqua: la stessa della Home (un bicchiere = 250 ml), salvata sul telefono
const WATER_GOAL = 8;
let water = load('livness-acqua', 4);
const fmtL = (g) => String((g * 250) / 1000).replace('.', ',');
function renderWater() {
  if (!$('#d-water')) return;
  $('#d-water').innerHTML = `${glassSVG()}
    <div class="water-c"><span class="lbl">Acqua</span><span class="water-v num"><span id="w-v">${fmtL(water)}</span><small> di ${fmtL(WATER_GOAL)} L</small></span><span class="hint num" id="w-hint"></span></div>
    <div class="water-btns"><button type="button" class="ib plus tap" data-r="16" data-act="water" data-d="1" aria-label="Aggiungi un bicchiere (250 ml)">${ic('plus', 22, 2.2)}</button><button type="button" class="ib tap" data-r="16" data-act="water" data-d="-1" id="w-minus" aria-label="Togli un bicchiere">${ic('minus', 22, 2.2)}</button></div>`;
  sqScan($('#d-water')); W8.target = Math.min(1, water / WATER_GOAL); W8.level = reduce ? W8.target : 0; W8.slosh = 1.2; syncWater();
}
function syncWater() {
  $('#w-v').textContent = fmtL(water); $('#w-hint').textContent = `${water} ${water === 1 ? 'bicchiere' : 'bicchieri'} su ${WATER_GOAL}`;
  $('#w-minus').disabled = water <= 0; W8.target = Math.min(1, water / WATER_GOAL);
}
// gli ultimi 7 giorni: calorie e proteine (due grafici, ognuno con la sua scala e il suo obiettivo)
const K7 = [2640, 3060, 2380, 2990, 2760, 3080]; const P7 = [112, 136, 96, 131, 118, 134];
const D7 = ['Ven', 'Sab', 'Dom', 'Lun', 'Mar', 'Mer', 'Oggi'];
let TM = 'kcal';
function renderTrend() {
  const now = eaten().reduce((n, m) => n + (TM === 'kcal' ? dish(m).kcal : dish(m).prot), 0);
  const past = TM === 'kcal' ? K7 : P7; const goal = TM === 'kcal' ? S.goal.kcal : S.goal.prot; const unit = TM === 'kcal' ? 'kcal' : 'g';
  const avg = Math.round(past.reduce((a, b) => a + b, 0) / past.length); const hit = past.filter((v) => v >= goal * 0.95).length;
  $('#f-trend').innerHTML = `<div class="tr-tabs" role="group" aria-label="Che cosa vedere">${[['kcal', 'Calorie', 'flame'], ['prot', 'Proteine', 'bolt']].map(([v, l, i]) => `<button type="button" class="tap ${TM === v ? 'on' : ''}" data-act="tmet" data-v="${v}" style="--c:var(--c-${v})" aria-pressed="${TM === v}">${ic(i, 16, 2.2)}${l}</button>`).join('')}</div>
    <div class="tr-stat" style="--c:var(--c-${TM})"><span class="tr-n"><b class="num">${fmtK(avg)}</b> ${unit} al giorno</span><span class="tr-badge">${ic('target', 15, 2.2)}${hit} giorni su ${past.length} a segno</span></div>
    ${pillBars([...past, now], { goal, labels: D7, fmt: fmtK, today: D7.length - 1, color: `var(--c-${TM})`, unit })}`;
}
function syncAll() { syncFuel(); if (S.wd === TODAY_WD) syncMeals(); renderRules(); setRing($('#ob-ring'), eaten().reduce((n, m) => n + dish(m).kcal, 0) / S.goal.kcal); }

// =============================================================================
// La settimana: la fila dei giorni sopra i pasti. Oggi mostra i pasti di oggi (da
// segnare); un altro giorno mostra il suo menu del piano, da aprire e da cambiare
// (solo quel giorno oppure ogni settimana).
// =============================================================================
const dayTime = (wd, slot) => (TIMES[slot] ? TIMES[slot] : MIA_DIETA ? TIMES0[slot] : slot === 'colazione' && wd >= 5 ? 'quando vuoi' : slot === 'spuntino' && wd !== 3 ? '16:30' : TIMES0[slot]);
function dayPlan(wd) {
  if (wd === TODAY_WD) return S.meals;
  const ov = WOVER[wd] || {};
  return (MIA_DIETA ? MIA_DIETA.slots.map((x) => x.slot) : ['colazione', 'pranzo', 'spuntino', 'cena']).map((slot) => ({ slot, kind: slot, img: 0, label: SLOT_L[slot], time: dayTime(wd, slot),
    dish: ov[slot] || (slot === 'spuntino' && !MIA_DIETA ? 'sp-herboxa' : WEEK[wd][slot]), changed: Boolean(ov[slot]), status: null }));
}
function renderWeek() {
  $('#week').insertAdjacentHTML('beforeend', WD.map((d, i) => `<button type="button" role="tab" data-r="16" class="wday tap ${i === TODAY_WD ? 'today' : ''}" data-act="wd" data-wd="${i}" aria-label="${d}${i === TODAY_WD ? ', oggi' : ''}"><b>${WD3[i]}</b></button>`).join(''));
}
function syncWeek(animate = false) {
  $$('.wday').forEach((b) => { const on = Number(b.dataset.wd) === S.wd; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  const ind = $('.week-ind'); const on = $(`.wday[data-wd="${S.wd}"]`);
  // fila nascosta (Ingredienti, un'altra parte): niente misure; ci pensa l'osservatore quando ricompare
  if (!on || !on.offsetWidth) return;
  liquid(ind, on, animate && ind.offsetWidth > 0);
}
// quando la fila ricompare o cambia misura (Piatti dopo Ingredienti, Dieta dopo Spesa, rotazione, caratteri)
// il quadrato verde torna sotto il giorno scelto: mai un giorno «acceso» senza il suo verde
new ResizeObserver(() => syncWeek(false)).observe($('#week'));
function renderDay(dir = 0) {
  syncWeek(dir !== 0);
  $('#dm-add').hidden = S.wd !== TODAY_WD || ui.dview === 'ingr';
  if (S.wd === TODAY_WD) { $('#dm-t').textContent = 'I pasti di oggi'; renderMeals(); }
  else {
    const list = dayPlan(S.wd); const k = list.reduce((n, m) => n + dsh(m.dish).kcal, 0); const p = list.reduce((n, m) => n + dsh(m.dish).prot, 0);
    $('#dm-t').textContent = WD[S.wd];
    $('#dm-sub').textContent = `${fmtK(k)} kcal · ${p} g di proteine`;
    $('#dmeals').innerHTML = list.map((m) => `<div class="dm-row"><button type="button" class="dmeal tap tap-soft" data-r="22" data-act="dayMeal" data-wd="${S.wd}" data-wslot="${m.slot}" style="--mc:${mealColor(m)}">
        <span class="pl"><img src="${plateSrc(m)}" alt="" width="56" height="56" draggable="false"></span>
        <span class="tx"><small>${m.label} · ${m.time}</small><b>${esc(dsh(m.dish).name)}</b>${m.changed ? '<span class="tags"><span class="tag g">Cambiato</span></span>' : ''}</span>
        <span class="kc"><span class="num">${fmtK(dsh(m.dish).kcal)}</span><small>kcal</small></span></button><button type="button" class="dm-swap tap" data-act="pick" data-mode="swap" data-slot="${m.slot}" data-wd="${S.wd}" aria-label="Cambia ${m.label.toLowerCase()} di ${WD[S.wd].toLowerCase()}">${ic('swap', 18, 2)}</button></div>`).join('');
    sqScan($('#dmeals'));
  }
  if (dir && !reduce) [...$('#dmeals').children].forEach((c, i) => c.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
// il pasto di un altro giorno: come quello di oggi, senza «Mangiato»; le alternative lo cambiano
function dayDetail(wd, slot) {
  const list = dayPlan(wd); const m = list.find((x) => x.slot === slot); const r = dsh(m.dish);
  const i = list.indexOf(m); const next = list[i + 1];
  const alts = RECIPES.filter((x) => x.slot === baseSlot(slot) && x.id !== m.dish);
  return `<article class="meal mr-card" data-r="32" style="--mc:${mealColor(m)}"><div class="meal-in">
        <div class="meal-top"><span class="eyebrow">${WD[wd]} · ${m.label} · ${m.time}</span></div>
        ${plateImg(plateSrc(m))}<h2 class="meal-name">${esc(r.name)}</h2>${chipsHTML(r)}</div></article>${photoBox(`dish:${r.id}`)}
    ${r.why || r.note ? `<section class="mr-sec" data-r="28"><h3 class="title">Perché questo piatto</h3><p class="how">${esc([r.why, r.note].filter(Boolean).join(' '))}</p>
      ${m.changed ? `<button type="button" class="btn tonal block tap" data-r="18" data-act="unswapDay" data-wd="${wd}" data-slot="${slot}">${ic('undo', 18, 2)}Torna al piatto del piano</button>` : ''}</section>`
    : m.changed ? `<button type="button" class="btn tonal block tap" data-r="18" data-act="unswapDay" data-wd="${wd}" data-slot="${slot}">${ic('undo', 18, 2)}Torna al piatto del piano</button>` : ''}
    ${recipeSec(r, `day:${wd}:${slot}`)}
    ${alts.length ? `<section class="mr-sec" data-r="28"><h3 class="title">Cambia piatto</h3><p class="sub">Solo questa settimana, oppure ogni ${WD[wd].toLowerCase()}</p>
      <div class="alts">${alts.map((x) => { const dk = x.kcal - r.kcal; return `<button type="button" class="alt tap tap-soft" data-r="22" data-stroke data-act="swapDay" data-wd="${wd}" data-slot="${slot}" data-id="${x.id}"><img src="${plateSrc(m)}" alt="" width="44" height="44"><b>${esc(x.name)}</b><small>${fmtK(x.kcal)} kcal · ${x.prot} g <span class="d">· ${dk > 0 ? '+' : dk < 0 ? '−' : '±'}${fmtK(Math.abs(dk))}</span></small></button>`; }).join('')}</div></section>` : ''}
    `;
}
function sheetSwapDay(wd, slot, id) {
  const m = dayPlan(wd).find((x) => x.slot === slot); const x = R[id]; const day = WD[wd].toLowerCase();
  openSheet({ title: `Cambia ${m.label.toLowerCase()} di ${day}`, sub: `${x.name} al posto di ${dsh(m.dish).name}`,
    body: `${[{ v: 'una', t: 'Solo questa settimana', s: 'La settimana dopo torna il piatto del piano' }, { v: 'sempre', t: `Ogni ${day}`, s: 'Il piano cambia da questa settimana' }].map((o, k) => `<button type="button" class="opt tap tap-soft ${k ? '' : 'on'}" data-r="20" data-act="swapOpt" data-v="${o.v}" aria-pressed="${!k}"><span class="grow"><b>${o.t}</b><small>${o.s}</small></span><span class="radio"></span></button>`).join('')}
      <button type="button" class="btn green block tap" data-r="20" data-act="doSwapDay" data-wd="${wd}" data-slot="${slot}" data-id="${id}">Cambia piatto</button>` });
}
function applySwapDay(wd, slot, id, how) {
  const m = dayPlan(wd).find((x) => x.slot === slot); const from = WEEK[wd][slot] || 'sp-herboxa';
  (WOVER[wd] ||= {})[slot] = id; if (id === from) delete WOVER[wd][slot];
  S.changes = S.changes.filter((c) => !(c.wd === wd && c.slot === slot));
  if (how === 'sempre' && id !== from) S.changes.push({ wd, slot, from, to: id });
  save('livness-settimana', WOVER);
  renderDay();
  if (DET?.kind === 'day') { renderDetail(); const img = $('#mreel .mr-plate'); if (img && !reduce) img.animate([{ transform: 'rotate(-360deg) scale(.7)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: SPRING }); $('#mreel').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  return m;
}

// =============================================================================
// La pagina di dettaglio: un pasto di oggi, un piatto, un post della community.
// Si apre sopra (il piatto vola dalla lista), si torna con «Indietro».
// Pasto: card colorata (Mangiato, foto), perché, ingredienti con «Manca?», come si fa,
// alternative (solo oggi / ogni giovedì), il pasto dopo.
// =============================================================================
let DET = null; // { kind: 'meal'|'dish'|'post', id, src }
const mrState = (m) => { const nx = nextMeal(); return `${m.status === 'eaten' ? 'Mangiato' : m.status === 'skipped' ? 'Saltato' : nx && nx.slot === m.slot ? 'Prossimo' : 'Più tardi'} · ${m.label} · ${m.time}`; };
const chipsHTML = (r) => `<div class="mr-chips"><span class="chip-time num">${fmtK(r.kcal)} kcal</span><span class="chip-time num">${r.prot} g proteine</span>${r.min ? `<span class="chip-time num">${ic('clock', 14, 2)}${r.min} min</span>` : ''}</div>`;
const plateImg = (src, photo) => (photo ? `<span class="mr-photo mr-plate" style="background-image:url(${photo})"></span>` : `<img class="mr-plate" src="${src}" alt="" width="196" height="196" draggable="false">`);
function mealDetail(m) {
  const r = dish(m); const i = S.meals.indexOf(m); const next = S.meals[i + 1];
  const pct = Math.round((r.kcal / S.goal.kcal) * 100);
  const why = [r.why, `${fmtK(r.kcal)} kcal e ${r.prot} g di proteine: il ${pct}% della giornata, con la proteina che il piano chiede in ogni pasto.`, r.fruit ? 'Dopo, un frutto di stagione (contato a parte).' : '', r.note].filter(Boolean).join(' ');
  const alts = myDishes().filter((x) => x.slot === m.kind && x.id !== m.dish && !x.mine);
  const on = m.status === 'eaten';
  return `<article class="meal mr-card ${m.status === 'skipped' ? 'skipped' : ''}" data-r="32" style="--mc:${mealColor(m)}"><div class="meal-in">
        <div class="meal-top"><span class="eyebrow">${mrState(m)}</span></div>
        ${plateImg(plateSrc(m))}<h2 class="meal-name">${esc(r.name)}</h2>${chipsHTML(r)}
        <div class="meal-acts"><button type="button" class="btn ink tap ${on ? 'done' : ''}" data-r="20" data-act="eat" data-slot="${m.slot}" aria-pressed="${on}">${on ? ic('check', 20, 2.2) : ''}Mangiato</button>
</div></div></article>${photoBox(`meal:${m.slot}`, true)}
    <section class="mr-sec" data-r="28"><h3 class="title">Perché questo piatto</h3><p class="how">${esc(why)}</p>
      ${m.orig ? `<button type="button" class="btn tonal block tap" data-r="18" data-act="unswap" data-slot="${m.slot}">${ic('undo', 18, 2)}Torna al piatto del piano</button>` : ''}</section>
    ${recipeSec(r, `meal:${m.slot}`)}
    ${alts.length ? `<section class="mr-sec" data-r="28"><h3 class="title">Cambia piatto</h3><p class="sub">Stesso pasto, stesse regole del piano</p>
      <div class="alts">${alts.map((x) => { const dk = x.kcal - r.kcal; return `<button type="button" class="alt tap tap-soft" data-r="22" data-stroke data-act="swap" data-slot="${m.slot}" data-id="${x.id}"><img src="${plateSrc(m)}" alt="" width="44" height="44"><b>${esc(x.name)}</b><small>${fmtK(x.kcal)} kcal · ${x.prot} g <span class="d">· ${dk > 0 ? '+' : dk < 0 ? '−' : '±'}${fmtK(Math.abs(dk))}</span></small></button>`; }).join('')}</div></section>` : ''}
    `;
}
function dishDetail(r) {
  const m = meal(r.slot); const canEat = m && !m.status && m.dish !== r.id && !r.mine;
  return `<article class="meal mr-card" data-r="32" style="--mc:var(--m-${r.slot})"><div class="meal-in">
        <div class="meal-top"><span class="eyebrow">${SLOT_L[r.slot]}</span></div>
        ${plateImg(plateFor(r.slot))}<h2 class="meal-name">${esc(r.name)}</h2>${chipsHTML(r)}
        ${canEat ? `<div class="meal-acts"><button type="button" class="btn ink tap" data-r="20" data-act="eatToday" data-id="${r.id}">${ic('swap', 20, 2)}Mangialo oggi a ${m.label.toLowerCase()}</button></div>` : ''}
      </div></article>${photoBox(`dish:${r.id}`)}
    ${recipeSec(r, `dish:${r.id}`)}
    ${r.mine ? `<div class="det-acts"><button type="button" class="btn tonal block tap" data-r="20" data-act="publishFrom" data-id="${r.id}">${ic('chat', 18, 2)}Pubblica nella community</button><button type="button" class="btn danger block tap" data-r="20" data-act="delDish" data-id="${r.id}">${ic('trash', 18, 2)}Elimina il piatto</button></div>` : ''}`;
}
function postDetail(p) {
  const on = PL.saved.includes(p.id);
  return `<article class="meal mr-card" data-r="32" style="--mc:var(--m-${p.slot})">${matchOf(p) >= 0.75 ? `<span class="like-tag" title="Quasi tutti gli ingredienti sono già nel tuo piano: puoi farlo senza spesa in più">${ic('check', 14, 2.6)}Simile alla tua dieta · niente spesa in più</span>` : ''}<div class="meal-in">
        <div class="meal-top"><span class="eyebrow">${esc(p.author)} · ${SLOT_L[p.slot]}</span></div>
        ${plateImg(plateFor(p.slot, p.i || 0))}<h2 class="meal-name">${esc(p.name)}</h2>${chipsHTML(p)}<p class="saves num">${ic('star', 14, 2)} ${savesOf(p)} ${savesOf(p) === 1 ? 'salvataggio' : 'salvataggi'}${on ? ' · anche tu' : ''}</p>
      </div></article>
    ${recipeSec(p, `post:${p.id}`)}
    ${p.mine ? `<button type="button" class="btn danger block tap" data-r="20" data-act="unpublish" data-id="${p.id}">${ic('trash', 18, 2)}Togli dalla community</button>` : ''}`;
}
function detailHTML() {
  if (DET.kind === 'meal') return mealDetail(meal(DET.id));
  if (DET.kind === 'dish') return dishDetail(dishById(DET.id));
  if (DET.kind === 'day') return dayDetail(DET.wd, DET.id);
  if (DET.kind === 'create') return createPage();
  return postDetail(allPosts().find((p) => p.id === DET.id));
}
function renderDetail() { const el = $('#mreel'); el.innerHTML = `<div class="mr">${detailHTML()}</div>`; decorateCard(); sqScan(el); refreshSegs(el); detScroll(); if (DET) detActions(); }
// il piatto gira un po' mentre scorri la pagina
function detScroll() { const r = $('#mreel'); const img = $('.mr-plate', r); if (img && !img.dataset.spin && !reduce && img.tagName === 'IMG') img.style.transform = `rotate(${-r.scrollTop * 0.25}deg)`; }
// il piatto vola da un'immagine all'altra (lista ↔ dettaglio), con un giro su sé stesso
function fly(from, to, done) {
  const a = from?.getBoundingClientRect(); const b = to?.getBoundingClientRect();
  if (reduce || !a?.width || !b?.width || to.tagName !== 'IMG') { done?.(); return; }
  const f = document.createElement('img'); f.src = to.src; f.className = 'fly'; f.alt = '';
  Object.assign(f.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.appendChild(f); from.style.visibility = 'hidden'; to.style.visibility = 'hidden';
  const dx = b.left + b.width / 2 - (a.left + a.width / 2); const dy = b.top + b.height / 2 - (a.top + a.height / 2); const s = b.width / a.width;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(-360deg)` }], { duration: 720, easing: SPRING_SOFT, fill: 'forwards' })
    .onfinish = () => { from.style.visibility = ''; to.style.visibility = ''; f.remove(); done?.(); };
}
function openDetail(kind, id, src, wd, instant = false) {
  if (!instant) navPush(detBack);
  DET = { kind, id, src, wd }; ui.rtab = 'ingr'; ui.medit = false;
  const el = $('#mreel'); el.scrollTop = 0; renderDetail();
  el.classList.add('on'); document.documentElement.style.overflow = 'hidden';
  document.documentElement.classList.add('det-on'); $('#b-back').classList.add('on'); ui.rtab = 'ingr'; detActions();
  if (!instant) fly(src, $('.mr-plate', el));
  if (!reduce && !instant) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 120 + k * 70, easing: SPRING_SOFT, fill: 'backwards' }));
  setTimeout(() => $('#b-back').focus({ preventScroll: true }), 60);
}
// da un pasto al pasto dopo, dentro il dettaglio: la pagina scivola
function switchMeal(slot) {
  const el = $('#mreel'); DET = { kind: 'meal', id: slot, src: $(`.dmeal[data-slot="${slot}"] img`) };
  el.scrollTo({ top: 0, behavior: 'auto' }); renderDetail();
  if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
// indietro di un passo: dalla creazione si torna al piatto da cui eri partito, altrimenti si chiude
function detBack() {
  if (DET?.kind === 'create' && DET.back) { DET = DET.back; ui.cr = null; renderDetail(); $('#mreel').scrollTop = 0; return; }
  closeDetailV();
}
// chiusa dal codice: anche i suoi passi nella cronologia
function closeDetail() { if (!$('#mreel').classList.contains('on')) return; navDrop((f) => f === detBack); closeDetailV(); }
function closeDetailV() {
  const el = $('#mreel'); if (!el.classList.contains('on')) return;
  const from = $('.mr-plate', el); const to = DET.src && document.contains(DET.src) ? DET.src : null;
  RENDER[part](); el.classList.remove('on'); document.documentElement.style.overflow = ''; ui.pubAfter = false; ui.pubDish = null; nbPub(false);
  ui.medit = false; document.documentElement.classList.remove('det-on'); $('#b-back').classList.remove('on'); queueMicrotask(topBackSync); setTopActions(TOP[part](), false);
  const tb = to?.getBoundingClientRect();
  if (to && tb.bottom > 0 && tb.top < innerHeight) { from.style.transform = ''; fly(from, to); }
  DET = null;
}
// segnare un pasto: il piatto fa un saltello, e dopo un attimo arriva il pasto dopo
function toggleEat(slot) {
  const m = meal(slot); m.status = m.status === 'eaten' ? null : 'eaten'; saveDay();
  syncAll(); if (DET) renderDetail();
  if (m.status === 'eaten') {
    toast(`${m.label} segnato · buon appetito`);
    const img = $('#mreel .mr-plate');
    if (img && !reduce) { img.dataset.spin = '1'; img.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1) rotate(24deg)', offset: 0.4 }, { transform: 'none' }], { duration: 700, easing: SPRING }).onfinish = () => { delete img.dataset.spin; }; }
    const nx = S.meals[S.meals.indexOf(m) + 1];
    if (nx && DET?.kind === 'meal') setTimeout(() => { if (DET?.id === slot) switchMeal(nx.slot); }, 900);
  }
}
// cambiare piatto: solo oggi oppure ogni giovedì
function sheetSwap(slot, id) {
  const m = meal(slot); const x = dishById(id);
  openSheet({ title: `Cambia ${m.label.toLowerCase()}`, sub: `${x.name} al posto di ${dish(m).name}`,
    body: `${[{ v: 'oggi', t: 'Solo oggi', s: 'Domani torna il piatto del piano' }, { v: 'sempre', t: `Ogni ${S.day}`, s: 'Il piano cambia da oggi in poi' }].map((o, k) => `<button type="button" class="opt tap tap-soft ${k ? '' : 'on'}" data-r="20" data-act="swapOpt" data-v="${o.v}" aria-pressed="${!k}"><span class="grow"><b>${o.t}</b><small>${o.s}</small></span><span class="radio"></span></button>`).join('')}
      <button type="button" class="btn green block tap" data-r="20" data-act="doSwap" data-slot="${slot}" data-id="${id}">Cambia piatto</button>` });
}
function applySwap(m, id, how) {
  if (how === 'oggi' && !m.orig) m.orig = m.dish;
  if (how === 'sempre') { S.changes = S.changes.filter((c) => !(c.wd === TODAY_WD && c.slot === m.slot)); S.changes.push({ wd: TODAY_WD, slot: m.slot, from: m.orig || m.dish, to: id }); delete m.orig; }
  m.dish = id; [...S.ing].filter((k) => k.startsWith(`${m.slot}:`)).forEach((k) => S.ing.delete(k));
  renderFuel(); syncAll();
  if (DET?.kind !== 'meal' || DET.id !== m.slot) return;
  renderDetail();
  const el = $('#mreel'); const img = $('.mr-plate', el);
  if (!reduce) {
    img.dataset.spin = '1';
    img.animate([{ transform: 'rotate(-360deg) scale(.7)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: SPRING }).onfinish = () => { delete img.dataset.spin; };
    [...$('.mr', el).children].slice(1).forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: k * 60, easing: SPRING_SOFT, fill: 'backwards' }));
  }
  el.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}

// =============================================================================
// Alimenti (valori medi per 100 g): per cercare cosa comprare e stimare i piatti
// =============================================================================
const findFood = (t) => { const s = t.toLowerCase().trim(); return FOODS.find((f) => f.n.toLowerCase() === s) || FOODS.find((f) => f.a.some((a) => s.includes(a))) || FOODS.find((f) => s.includes(f.n.toLowerCase())); };
// «170 g di yogurt greco», «3 uova», «1 banana» → alimento e grammi
function parseIng(t) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(g|ml)?\b\s*(?:di\s+)?(.*)$/i.exec(t); if (!m) return null;
  const f = findFood(m[3] || t); if (!f) return null;
  const n = Number(m[1].replace(',', '.')); const g = m[2] ? n : (f.pz ? n * f.pz : null);
  return g ? { f, g } : null;
}
const numbersOf = (rows) => rows.reduce((a, r) => { const f = findFood(r.name); return f ? { kcal: a.kcal + (f.k * r.g) / 100, prot: a.prot + (f.p * r.g) / 100 } : a; }, { kcal: 0, prot: 0 });

// =============================================================================
// SPESA — i reparti (o i supermercati) sono sezioni come quelle della Home: l'anello
// dice quanto hai preso, e quando un reparto è finito si chiude e va in fondo. Gli
// alimenti sono riquadri: tocchi per metterli nel carrello, tieni premuto per
// modificarli, spostarli o toglierli. In alto: cerca, aggiungi, e il resto (reparti
// e supermercati, ricomincia, togli quelle prese). «Cosa manca» arriva dai piatti.
// =============================================================================
const AREAS0 = [['frutta', 'Frutta', 'leaf'], ['verdura', 'Verdura', 'leaf'], ['proteine', 'Carne, pesce e legumi', 'bowl'], ['latticini', 'Latticini e uova', 'cup'],
  ['cereali', 'Pane, pasta e cereali', 'plate'], ['dispensa', 'Dispensa', 'box'], ['integratori', 'Integratori', 'pill'], ['altro', 'Altro', 'list']];
const GROUP_AREA = { cereali: 'cereali', proteine: 'proteine', latticini: 'latticini', grassi: 'dispensa', frutta: 'frutta', verdura: 'verdura' };
const PLAN_LIST = [{"key": "avena", "name": "Fiocchi d'avena", "qty": "circa 550 g", "area": "cereali"}, {"key": "latte", "name": "Latte", "qty": "2 litri", "area": "latticini"}, {"key": "yogurt", "name": "Yogurt greco", "qty": "circa 600 g", "area": "latticini"}, {"key": "burro-arachidi", "name": "Burro d'arachidi", "qty": "circa 1/3 di barattolo", "area": "dispensa"}, {"key": "cioccolato", "name": "Cioccolato fondente", "qty": "40 g", "area": "dispensa"}, {"key": "frutta-secca", "name": "Noci e mandorle", "qty": "circa 100 g", "area": "dispensa"}, {"key": "miele", "name": "Miele", "qty": "–", "area": "dispensa"}, {"key": "uova", "name": "Uova", "qty": "12–15", "area": "latticini"}, {"key": "pasta", "name": "Pasta", "qty": "1–1,2 kg", "area": "cereali"}, {"key": "pasta-lenticchie", "name": "Pasta di lenticchie", "qty": "1 pacco da 250 g", "area": "cereali"}, {"key": "ceci", "name": "Ceci in barattolo", "qty": "3 barattoli", "area": "proteine"}, {"key": "soia", "name": "Soia granulare", "qty": "circa 160 g", "area": "proteine"}, {"key": "lenticchie", "name": "Lenticchie rosse secche", "qty": "80–160 g", "area": "proteine"}, {"key": "tofu", "name": "Tofu", "qty": "3 confezioni", "area": "proteine"}, {"key": "latticini", "name": "Fiocchi di latte / stracchino", "qty": "1–2 confezioni", "area": "latticini"}, {"key": "patate", "name": "Patate", "qty": "circa 1,5 kg", "area": "cereali"}, {"key": "pane", "name": "Pane", "qty": "0,7–1 kg", "area": "cereali"}, {"key": "riso", "name": "Riso", "qty": "circa 150 g", "area": "cereali"}, {"key": "verdure", "name": "Verdure di stagione (fresche e surgelate)", "qty": "circa 3,3 kg", "area": "verdura"}, {"key": "frutta", "name": "Frutta di stagione + banane", "qty": "circa 3,5 kg", "area": "frutta"}, {"key": "olio", "name": "Olio extravergine", "qty": "circa 210 ml", "area": "dispensa"}, {"key": "parmigiano", "name": "Parmigiano o grana", "qty": "circa 60 g", "area": "latticini"}, {"key": "dispensa", "name": "Passata, spezie, salsa di soia, pangrattato", "qty": "–", "area": "dispensa"}, {"key": "creatina", "name": "Creatina", "qty": "25–35 g", "area": "integratori"}];
const UNITS = [['pz', 'pezzi'], ['g', 'grammi'], ['kg', 'kg'], ['conf', 'confezioni'], ['l', 'litri']];
const SP = load('livness-spesa', null) || {
  areas: AREAS0.map(([k, l, i]) => ({ k, l, i })),
  shops: [], // i supermercati li crei tu (facoltativo)
  items: NUOVO ? [] : PLAN_LIST.map((x, i) => ({ id: `p${i}`, name: x.name, qty: x.qty === '–' ? '' : x.qty, area: x.area, shop: '', pref: '', done: ['pasta', 'miele', 'olio'].includes(x.key), plan: true })),
  miss: [],
};
const saveSP = () => save('livness-spesa', SP);
SP.low ||= [];
if (NUOVO) SP.items = SP.items.filter((i) => !i.plan); // gli alimenti d'esempio non restano in un account nuovo
// «Aggiunti»: la categoria (in cima) di quello che arriva dai piatti senza essere nella lista
function ensureAggiunti() { if (!SP.areas.some((a) => a.k === 'aggiunti')) SP.areas.unshift({ k: 'aggiunti', l: 'Aggiunti', i: 'plus' }); }
if (SP.items.some((i) => i.area === 'aggiunti')) ensureAggiunti();
const shopName = (k) => SP.shops.find((s) => s.k === k)?.l || '';
const sortRows = (rows) => rows.slice().sort((a, b) => Number(a.done) - Number(b.done));
const openGroups = {};
function stileHTML(it, g, { assign = false } = {}) {
  const sub = [it.qty, ui.sview !== 'shops' && it.shop ? shopName(it.shop) : '', it.pref].filter(Boolean).join(' · ');
  if (ui.sedit === '*' || ui.sedit === g) return `<div class="swipe" data-r="22" data-sid="${it.id}"><button type="button" class="sw-del" data-act="sDel" data-id="${it.id}" tabindex="-1">${ic('trash', 20, 2)}<span>Elimina</span></button>
    <div class="stile edit"><button type="button" class="s-x rm-x tap" data-act="sDel" data-id="${it.id}" aria-label="Togli ${esc(it.name)}">${ic('x', 15, 2.4)}</button>
    <button type="button" class="s-ed" data-act="sEditItem" data-id="${it.id}"><span class="row-t"><b>${esc(it.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="s-go">${ic('pencil', 16, 2)}</span></button></div></div>`;
  return `<div class="stile ${it.done ? 'done' : ''}" data-r="22" data-id="${it.id}"><button type="button" class="s-main" data-act="sTog" data-id="${it.id}" aria-pressed="${it.done}" aria-description="Tieni premuto per modificare">
    <span class="row-t"><b>${esc(it.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>
    ${assign ? `<button type="button" class="s-as tap" data-act="sAssign" data-id="${it.id}" aria-label="In che supermercato compri ${esc(it.name)}">${ic('cart', 16, 2)}${ic('plus', 12, 2.6)}</button>` : ''}
    <button type="button" class="check tap ${it.done ? 'on' : ''}" data-act="sTog" data-id="${it.id}" aria-pressed="${it.done}" aria-label="${esc(it.name)}">${checkSvg()}</button></div>`;
}
// una categoria: il pallino col suo colore, il nome, quante cose restano; a destra matita (modifica) e + (aggiungi qui)
function groupHTML(g) {
  const left = g.rows.filter((r) => !r.done).length; const ed = ui.sedit === g.key || ui.sedit === '*';
  const name = ed && g.manage ? `<button type="button" class="grow sg-name" ${g.manage}><h2 class="title">${esc(g.label)} ${ic('pencil', 14, 2)}</h2><p class="sub">Tocca per rinominare o eliminare</p></button>`
    : `<span class="grow"><h2 class="title">${esc(g.label)}</h2><p class="sub">${g.sub || (g.rows.length ? (left ? `${left} da prendere` : 'Tutto preso') : '')}</p></span>`;
  const btns = ui.sedit === g.key ? `<button type="button" data-r="20" class="btn green sm tap" data-act="sEdit" data-g="${g.key}">Fine</button>`
    : ed || g.noBtns ? '' : `${g.noEdit ? '' : `<button type="button" class="ib tap" data-r="14" data-act="sEdit" data-g="${g.key}" aria-label="Modifica ${esc(g.label)}">${ic('pencil', 17, 2)}</button>`}${g.add ? `<button type="button" class="ib add tap" data-r="14" ${g.add} aria-label="Aggiungi in ${esc(g.label)}">${ic('plus', 19, 2.4)}</button>` : ''}`;
  return `<section class="sgroup" data-r="30"><div class="sgroup-h">${kdot(g.k)}${name}${btns}</div>
    <div class="sgroup-b">${g.rows.length ? sortRows(g.rows).map((it) => (g.row ? g.row(it) : stileHTML(it, g.key, { assign: g.assign }))).join('') : `<p class="s-empty">${g.empty}</p>`}</div></section>`;
}
function renderSpesa() {
  const all = SP.items; const done = all.filter((i) => i.done).length; const left = all.length - done;
  let groups = [];
  if (ui.sview === 'areas') groups = SP.areas.map((a) => ({ key: `a-${a.k}`, k: KCAT[a.k] ? a.k : 'altro', label: a.l, sub: a.k === 'aggiunti' ? 'Dai piatti · tieni premuto per spostarli' : '', rows: all.filter((i) => (i.area || 'altro') === a.k), add: `data-act="sAddIn" data-area="${a.k}"`, manage: `data-act="sName" data-kind="area" data-k="${a.k}"`, empty: 'Ancora niente qui.' }))
    .filter((g) => g.rows.length || g.key.startsWith('a-mio') || ui.sedit === '*');
  if (ui.sview === 'areas' && !groups.length) groups = [{ key: 'vuoto', k: 'altro', label: 'Aggiungi alimenti', rows: [], add: 'data-act="sAddIn" data-area="altro"', noEdit: true, empty: 'La lista è vuota: tocca + per aggiungere il primo alimento. Poi li ritrovi qui, divisi per reparto.' }];
  else if (ui.sview === 'all') groups = [{ key: 'tutto', k: 'altro', label: 'Tutto insieme', rows: all.slice().sort((a, b) => a.name.localeCompare(b.name)), add: 'data-act="sAddIn" data-area="altro"', empty: 'La lista è vuota.' }];
  else groups = [...SP.shops.map((s2) => ({ key: `s-${s2.k}`, k: 'negozio', label: s2.l, rows: all.filter((i) => i.shop === s2.k), add: `data-act="sAddIn" data-shop="${s2.k}"`, manage: `data-act="sName" data-kind="shop" data-k="${s2.k}"`, empty: 'Ancora niente qui: dagli altri, tocca il carrello accanto a un alimento.' })),
    { key: 's-altri', k: 'altro', label: SP.shops.length ? 'Tutti gli altri' : 'Senza supermercato', rows: all.filter((i) => !i.shop), add: 'data-act="sAddIn" data-area="altro"', empty: 'Ogni cosa ha il suo supermercato.', assign: true }];
  const miss = SP.miss.length ? groupHTML({ key: 'manca', k: 'manca', label: 'Cosa manca', sub: 'Segnato dagli ingredienti dei piatti', noBtns: true,
    rows: SP.miss.map((n, i) => ({ id: `m${i}`, name: n, done: false })),
    row: (it) => `<div class="stile" data-r="22"><button type="button" class="s-main" data-act="sBought" data-n="${esc(it.name)}"><span class="row-t"><b>${esc(it.name)}</b><small>Tocca quando l'hai comprato</small></span></button><button type="button" class="check tap" data-act="sBought" data-n="${esc(it.name)}" aria-label="${esc(it.name)}: comprato">${checkSvg()}</button></div>` }) : '';
  const low = SP.low.length ? groupHTML({ key: 'finire', k: 'finire', label: 'Sta per finire', sub: 'Segnato dagli ingredienti dei piatti', noBtns: true,
    rows: SP.low.map((n, i) => ({ id: `l${i}`, name: n, done: false })),
    row: (it) => `<div class="stile" data-r="22"><button type="button" class="s-main" data-act="sLowBought" data-n="${esc(it.name)}"><span class="row-t"><b>${esc(it.name)}</b><small>Sta per finire · tocca quando l'hai ricomprato</small></span></button><button type="button" class="check tap" data-act="sLowBought" data-n="${esc(it.name)}" aria-label="${esc(it.name)}: ricomprato">${checkSvg()}</button></div>` }) : '';
  keepSegs($('#v-spesa'), () => { $('#v-spesa').innerHTML = `
    <section class="fuel shero" data-r="30"><span class="eyebrow">Spesa della settimana</span>
      <div class="fuel-k"><span class="fuel-n">${done}</span><small>di ${all.length} nel carrello</small></div>
      <span class="bar"><i style="transform:scaleX(${all.length ? done / all.length : 0})"></i></span>
      <p class="sub">${left ? `Ti ${left === 1 ? 'manca' : 'mancano'} ${left} ${left === 1 ? 'cosa' : 'cose'} · circa 42–45 € a settimana` : 'Tutto preso!'}</p></section>
    <div class="seg-w full" style="margin-top:14px">${segHTML('sview', ['Tutto', 'Reparto', 'Supermercato'], { areas: 'Reparto', all: 'Tutto', shops: 'Supermercato' }[ui.sview])}</div>
    ${ui.sedit === '*' ? `<div class="s-editbar" data-r="20">${ic('pencil', 18, 2)}<span>Tocca un alimento o un nome per cambiarlo</span><button type="button" data-r="20" class="btn green sm tap" data-act="sEdit" data-g="*">Fine</button></div>` : ''}
    ${ui.sview === 'shops' && !SP.shops.length ? `<button type="button" class="sg-cta tap tap-soft" data-r="30" data-act="sName" data-kind="shop">${kdot('negozio', 46)}<span class="grow"><b>Dividi la spesa per supermercato</b><small>Facoltativo · crea il primo, poi sposta gli alimenti col carrello</small></span><span class="ib add" data-r="14">${ic('plus', 19, 2.4)}</span></button>` : ''}
    ${miss}${low}${groups.map(groupHTML).join('')}`; });
  refreshSegs($('#v-spesa')); sqScan($('#v-spesa'));
}
// rinomina o elimina un reparto o un supermercato (dalla matita della sua sezione); oppure creane uno nuovo
function sheetName(kind, k = '') {
  const list = kind === 'area' ? SP.areas : SP.shops; const cur = list.find((x) => x.k === k);
  const n = cur ? SP.items.filter((i) => (kind === 'area' ? i.area : i.shop) === k).length : 0;
  openSheet({ title: cur ? (kind === 'area' ? 'Il reparto' : 'Il supermercato') : kind === 'area' ? 'Nuovo reparto' : 'Nuovo supermercato',
    sub: cur ? '' : kind === 'area' ? 'Poi lo scegli quando aggiungi qualcosa' : 'Poi ci sposti gli alimenti, col carrello',
    body: `<input class="input" id="nm-v" maxlength="30" value="${esc(cur?.l || '')}" placeholder="${kind === 'area' ? 'Es. Surgelati, Casa, Bevande' : 'Es. Esselunga, Lidl, il mercato'}" autocomplete="off">
      <button type="button" class="btn green block tap" data-r="20" data-act="nmSave" data-kind="${kind}" data-k="${k}">${ic('check', 18, 2.2)}${cur ? 'Salva il nome' : kind === 'area' ? 'Crea il reparto' : 'Crea il supermercato'}</button>
      ${cur ? `<button type="button" class="btn danger block tap" data-r="20" data-act="placeDel" data-kind="${kind}" data-k="${k}">${ic('trash', 18, 2)}Elimina ${kind === 'area' ? 'il reparto' : 'il supermercato'}</button>
        <p class="sub" style="text-align:center">${kind === 'area' ? (n ? `${n === 1 ? 'La cosa dentro va' : `Le ${n} cose dentro vanno`} in «Altro»` : 'È vuoto') : n ? `${n === 1 ? 'La cosa dentro resta' : `Le ${n} cose dentro restano`} nella lista, tra gli altri` : 'È vuoto'}</p>` : ''}`,
    onOpen: () => setTimeout(() => $('#nm-v')?.focus(), 350) });
}
const refreshSegs = (root) => $$('.seg', root).forEach((seg) => { if (seg.id === 'dnav' || segBusy(seg)) return; const on = $$('button', seg).find((x) => x.getAttribute('aria-pressed') === 'true'); if (on) { on.classList.add('on'); $('.seg-ind', seg).classList.add('on'); liquid($('.seg-ind', seg), on, false); } });
const foodHits = (q) => FOODS.filter((f) => f.g !== 'fuori' && (f.n.toLowerCase().includes(q) || f.a.some((a) => a.includes(q)))).slice(0, 6);
function sresHTML(raw) {
  const q = raw.trim().toLowerCase(); if (q.length < 2) return '';
  const have = new Set(SP.items.map((i) => i.name.toLowerCase()));
  return `<div class="sres" data-r="22">${foodHits(q).map((f) => { const inL = have.has(f.n.toLowerCase());
    return `<div class="sres-r"><span class="grow"><b>${esc(f.n)}</b><small>${f.k} kcal · ${String(f.p).replace('.', ',')} g di proteine per 100 g</small></span>
      ${inL ? '<span class="tag g">In lista</span>' : `<button type="button" data-r="20" class="btn green sm tap" data-act="sAddFood" data-n="${esc(f.n)}" data-area="${GROUP_AREA[f.g] || 'altro'}">${ic('plus', 15, 2.4)}Aggiungi</button>`}</div>`; }).join('')}
    ${have.has(q) ? '' : `<div class="sres-r"><span class="grow"><b>«${esc(raw.trim())}»</b><small>Non c'è? Aggiungilo così</small></span><button type="button" data-r="20" class="btn tonal sm tap" data-act="sAddFood" data-n="${esc(raw.trim())}" data-area="altro">${ic('plus', 15, 2.4)}Aggiungi</button></div>`}</div>`;
}
function sToggle(id) {
  const it = SP.items.find((i) => i.id === id); it.done = !it.done;
  // spuntato qui: sparisce anche da «Cosa manca» (stesso alimento, anche scritto un po' diverso)
  if (it.done) { const n = it.name.toLowerCase(); SP.miss = SP.miss.filter((m) => { const x = m.toLowerCase(); return !(x.includes(n) || n.includes(x) || x.split(' ')[0] === n.split(' ')[0]); }); }
  saveSP(); flipSpesa(id, it.done);
}
// ridisegna la spesa e fa scivolare ogni riquadro dalla posizione di prima a quella nuova
function flipSpesa(id, down) {
  const before = {}; $$('#v-spesa .stile[data-id]').forEach((el) => { before[el.dataset.id] = el.getBoundingClientRect().top; });
  const y = scrollY; renderSpesa(); scrollTo(0, y);
  const c = $(`#v-spesa .stile[data-id="${id}"] .check`); if (c && down) popCheck(c);
  if (reduce) return;
  $$('#v-spesa .stile[data-id]').forEach((el) => {
    const t0 = before[el.dataset.id]; if (t0 == null) return; const dy = t0 - el.getBoundingClientRect().top; if (Math.abs(dy) < 1) return;
    const me = el.dataset.id === id;
    el.animate([{ transform: `translateY(${dy}px)`, ...(me ? { zIndex: 2 } : {}) }, { transform: 'none' }], me && !down
      ? { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' } // risale piano, si vede che torna al suo posto
      : { duration: me ? 420 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
}
function sheetItem({ id = null, area = 'altro', shop = '', name = '' } = {}) {
  const it = id ? SP.items.find((i) => i.id === id) : null;
  const m = /^([\d.,]+)\s*(\w+)?/.exec(it?.qty || '');
  ui.unit = it?.unit || (m && UNITS.some(([k]) => k === m[2]) ? m[2] : 'pz'); ui.where = it ? it.shop : shop; ui.iarea = it?.area || area;
  const chips = (id2, act, list, cur) => `<div class="chips sm" id="${id2}">${list.map(([k, l]) => `<button type="button" class="chip tap ${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${esc(l)}</button>`).join('')}</div>`;
  openSheet({ title: it ? 'Modifica' : 'Aggiungi alla spesa', sub: it ? esc(it.name) : 'Cosa ti serve?',
    body: `${pbox('Cosa', `<input class="input" id="si-n" maxlength="50" placeholder="Es. avocado" value="${esc(it?.name || name)}" autocomplete="off" aria-label="Cosa">`)}
      ${pbox('In che reparto', chips('si-area', 'siArea', SP.areas.map((a) => [a.k, a.l]), ui.iarea))}
      ${pbox('Quanto', `<div class="qty"><input class="input" id="si-q" inputmode="decimal" placeholder="1" value="${esc(it?.n ?? (m ? m[1] : ''))}" aria-label="Quantità">${chips('si-u', 'siUnit', UNITS, ui.unit)}</div>`)}
      ${pbox('Dove lo compri', `${chips('si-w', 'siWhere', [['', 'Ovunque'], ...SP.shops.map((s) => [s.k, s.l])], ui.where)}
        <input class="input" id="si-new" maxlength="30" placeholder="${SP.shops.length ? 'Oppure un supermercato nuovo' : 'Es. Esselunga, Lidl, il mercato'}" autocomplete="off" aria-label="Un supermercato nuovo">`, 'facoltativo')}
      ${pbox('Una preferenza', `<input class="input" id="si-p" maxlength="50" placeholder="Es. maturo, bio, la tua marca" value="${esc(it?.pref || '')}" autocomplete="off" aria-label="Una preferenza">`, 'facoltativo')}
      <button type="button" class="btn green block tap" data-r="20" data-act="siSave" data-id="${id || ''}">${ic('check', 18, 2.2)}${it ? 'Salva' : 'Aggiungi alla spesa'}</button>`,
    onOpen: () => { if (!it && !name) setTimeout(() => $('#si-n')?.focus(), 350); } });
}
function addShop(l) {
  const old = SP.shops.find((s) => s.l.toLowerCase() === l.toLowerCase()); if (old) return old.k;
  const k = `sh${++SUID}`; SP.shops.push({ k, l }); return k;
}
function siSave(id) {
  const name = $('#si-n').value.trim(); if (!name) { $('#si-n').focus(); toast('Scrivi cosa ti serve'); return; }
  const n = $('#si-q').value.trim(); const one = n === '1';
  const UL = { pz: one ? 'pezzo' : 'pezzi', g: 'g', kg: 'kg', conf: one ? 'confezione' : 'confezioni', l: one ? 'litro' : 'litri' };
  let shop = ui.where; const nw = $('#si-new').value.trim(); if (nw) shop = addShop(nw);
  const data = { name: name.charAt(0).toUpperCase() + name.slice(1), n, unit: ui.unit, qty: n ? `${n} ${UL[ui.unit]}` : '', area: ui.iarea, shop, pref: $('#si-p').value.trim() };
  if (id) Object.assign(SP.items.find((i) => i.id === id), data); else SP.items.push({ id: `u${++SUID}`, done: false, ...data });
  saveSP(); closeSheet(); toast(id ? 'Salvato' : `${data.name}: nella spesa`); setTimeout(renderSpesa, 200);
}
function sDelete(id) {
  const it = SP.items.find((i) => i.id === id); const el = $(`.swipe[data-sid="${id}"]`) || $(`.stile[data-id="${id}"]`);
  const done = () => { SP.items = SP.items.filter((i) => i.id !== id); saveSP(); renderSpesa(); toast(`${it.name}: tolto dalla spesa`); };
  if (el && !reduce) el.animate([{ opacity: 1, height: `${el.offsetHeight}px`, transform: getComputedStyle(el).transform === 'none' ? 'none' : getComputedStyle(el).transform }, { opacity: 0, height: '0px', marginTop: '-8px', transform: 'translateX(-40px)' }], { duration: 320, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = done; else done();
}
// trascinare da destra verso sinistra un alimento (in modifica): si scopre «Elimina»; se vai fino in fondo, si elimina
(function swipeDel() {
  let st = null;
  document.addEventListener('pointerdown', (e) => { const sw = e.target.closest('.swipe'); if (!sw || e.button) return; const row = $('.stile, .dmeal', sw); st = { sw, row, x: e.clientX, y: e.clientY, base: sw.classList.contains('open') ? -96 : 0, moved: false }; });
  document.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { st.moved = true; st.row.style.transition = 'none'; }
    if (!st.moved) return;
    const x = Math.min(0, st.base + dx); st.row.style.transform = `translateX(${x}px)`; st.sw.classList.toggle('far', x < -st.sw.offsetWidth * 0.55);
  });
  const end = (e) => {
    if (!st) return; const s2 = st; st = null; if (!s2.moved) return;
    const x = Math.min(0, s2.base + (e.clientX - s2.x)); s2.row.style.transition = ''; e.preventDefault();
    document.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    if (x < -s2.sw.offsetWidth * 0.55) {
      const sw = s2.sw; const go = () => (sw.dataset.did ? dishDelete(sw.dataset.did) : sDelete(sw.dataset.sid));
      if (reduce || !sw.dataset.did) { s2.row.style.transform = `translateX(${-sw.offsetWidth}px)`; setTimeout(go, reduce ? 0 : 200); return; }
      // il piatto esce del tutto a sinistra, poi lo spazio si chiude: la lista sale piano, senza scatti
      s2.row.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${-sw.offsetWidth - 20}px)` }], { duration: 260, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => {
        const h = sw.offsetHeight; const gap = parseFloat(getComputedStyle(sw.parentElement).rowGap) || 0; sw.style.overflow = 'hidden';
        sw.animate([{ height: `${h}px`, marginBottom: '0px', opacity: 1 }, { height: '0px', marginBottom: `${-gap}px`, opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = go;
      };
      return;
    }
    const open = x < -48; s2.sw.classList.toggle('open', open); s2.row.style.transform = open ? 'translateX(-96px)' : '';
    $$('.swipe.open').forEach((o) => { if (o !== s2.sw) { o.classList.remove('open'); $('.stile', o).style.transform = ''; } });
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
function sheetPlaces(tab = ui.ptab || 'area') {
  ui.ptab = tab;
  const row = (kind, x) => `<div class="rrow" data-r="20" data-row="${x.k}"><span class="handle" role="button" aria-label="Trascina per spostare ${esc(x.l)}">${ic('grip', 20, 2)}</span>
      ${kdot(kind === 'area' ? (KCAT[x.k] ? x.k : 'altro') : 'negozio', 34)}
      <input class="input" style="height:44px;background:var(--s3)" value="${esc(x.l)}" data-place="${kind}" data-k="${x.k}" maxlength="30" aria-label="Nome">
      <button type="button" class="sub-x rm-x tap" data-act="placeDel" data-kind="${kind}" data-k="${x.k}" aria-label="Elimina ${esc(x.l)}">${ic('x', 15, 2)}</button></div>`;
  const add = (kind, ph) => `<div class="sub-add"><input class="input" id="pl-${kind}" maxlength="30" placeholder="${ph}" autocomplete="off"><button type="button" class="ib tap" data-r="14" data-act="placeAdd" data-kind="${kind}" aria-label="Crea">${ic('plus', 20, 2.2)}</button></div>`;
  const isA = tab === 'area';
  openSheet({ title: 'Reparti e supermercati', sub: isA ? 'Nell\'ordine in cui giri per il negozio' : 'Facoltativi: per dividere la spesa',
    body: `<div class="seg-w full">${segHTML('ptab', ['Reparti', 'Supermercati'], isA ? 'Reparti' : 'Supermercati')}</div>
      ${isA ? `<div class="rlist" id="pl-areas" style="margin-top:6px">${SP.areas.map((a) => row('area', a)).join('')}</div>${add('area', 'Nuovo reparto, es. Surgelati')}`
      : `<div class="rlist" id="pl-shops" style="margin-top:6px">${SP.shops.map((x) => row('shop', x)).join('') || '<p class="sub" style="margin:4px 2px">Ancora nessun supermercato: crea il primo qui sotto.</p>'}</div>${add('shop', 'Nuovo supermercato, es. Esselunga')}`}`,
    onOpen: () => {
      if (isA) dragList($('#pl-areas'), (rows) => { SP.areas = rows.map((r) => SP.areas.find((a) => a.k === r.dataset.row)); saveSP(); renderSpesa(); });
      else if (SP.shops.length) dragList($('#pl-shops'), (rows) => { SP.shops = rows.map((r) => SP.shops.find((x) => x.k === r.dataset.row)); saveSP(); renderSpesa(); });
    } });
}
function sheetAssign(id) {
  const it = SP.items.find((i) => i.id === id);
  openSheet({ title: 'Dove lo compri?', sub: `«${esc(it.name)}»`,
    body: `${[['', 'Ovunque'], ...SP.shops.map((s) => [s.k, s.l])].map(([k, l]) => `<button type="button" class="opt tap tap-soft ${it.shop === k ? 'on' : ''}" data-r="20" data-act="asTo" data-id="${id}" data-k="${k}" aria-pressed="${it.shop === k}"><span class="grow"><b>${esc(l)}</b></span><span class="radio"></span></button>`).join('')}
      <div class="sub-add"><input class="input" id="as-new" maxlength="30" placeholder="Oppure un supermercato nuovo" autocomplete="off"><button type="button" class="ib tap" data-r="14" data-act="asNew" data-id="${id}" aria-label="Crea e sposta qui">${ic('plus', 20, 2.2)}</button></div>` });
}
function menuSpesa() {
  const done = SP.items.filter((i) => i.done).length;
  const rows = [{ i: 'plus', t: 'Aggiungi alla spesa', s: 'Quanto, reparto, dove, una preferenza', act: 'sAddM' }, { i: 'list', t: 'Reparti e supermercati', s: 'Crea, rinomina, riordina', act: 'places' },
    { i: 'undo', t: 'Ricomincia', s: done ? `Toglie le ${done} spunte: la lista resta, si riparte da capo` : 'Non c\'è niente di spuntato', act: 'sReset', off: !done }];
  openTopMenu($('#acts-ctx [data-act="menuSpesa"]'), rows);
}
// «Manca?»: dagli ingredienti di un piatto alla spesa
function toggleMiss(name) { const i = SP.miss.indexOf(name); if (i >= 0) SP.miss.splice(i, 1); else SP.miss.push(name); saveSP(); return i < 0; }

// tenendo premuto un alimento (come il 3D touch di «Mangiato»): modifica, sposta, togli
let hold = null; let swallowClick = false; let peekId = null;
document.addEventListener('pointerdown', (e) => {
  swallowClick = false;
  const b = e.target.closest('.stile[data-id]:not(.edit)'); if (!b || e.button || e.target.closest('.check, .s-as')) return;
  b.classList.add('holding');
  hold = { b, x: e.clientX, y: e.clientY, t: setTimeout(() => { swallowClick = true; b.classList.remove('holding'); navigator.vibrate?.(12); hold = null; openPeek(b); }, 480) };
});
const dropHold = () => { if (hold) { clearTimeout(hold.t); hold.b.classList.remove('holding'); hold = null; } };
document.addEventListener('pointermove', (e) => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) dropHold(); });
['pointerup', 'pointercancel', 'scroll'].forEach((ev) => addEventListener(ev, dropHold, { passive: true }));
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.stile')) e.preventDefault(); });
document.addEventListener('click', (e) => { if (swallowClick && e.target.closest('.stile')) { swallowClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
function openPeek(btn) {
  const it = SP.items.find((i) => i.id === btn.dataset.id); peekId = it.id; const pk = $('#peek'); pk.classList.remove('drop'); pk.style.right = '';
  const lowOn = isLow(it.name);
  pk.innerHTML = `<button type="button" role="menuitem" data-act="pkLow">${ic('clock', 20)}<span><b>${lowOn ? 'Non sta più per finire' : 'Sta per finire'}</b><small>${lowOn ? 'Lo togli dall\'avviso' : 'Te lo ricordano le ricette'}</small></span></button>
    <button type="button" role="menuitem" data-act="pkArea">${ic('list', 20)}<span><b>Sposta in un reparto</b><small>${esc(SP.areas.find((a) => a.k === (it.area || 'altro'))?.l || 'Altro')}</small></span></button>
    <button type="button" role="menuitem" data-act="pkEdit">${ic('pencil', 20)}<span><b>Modifica</b><small>Quanto, reparto, preferenza</small></span></button>
    <button type="button" role="menuitem" data-act="pkMove">${ic('cart', 20)}<span><b>Dove lo compri</b><small>${it.shop ? shopName(it.shop) : 'Ovunque'}</small></span></button>
    <button type="button" role="menuitem" class="danger" data-act="pkDel">${ic('trash', 20)}<span><b>Togli dalla lista</b><small>${esc(it.name)}</small></span></button>`;
  const r = btn.getBoundingClientRect();
  pk.style.left = `${Math.min(r.left + 8, innerWidth - 252)}px`;
  const ph = pk.offsetHeight || 330; pk.style.top = `${r.bottom + ph + 20 < innerHeight ? r.bottom + 8 : Math.max(12, r.top - ph - 8)}px`;
  $('#peek-scrim').classList.add('on'); pk.classList.add('on'); requestAnimationFrame(() => sqScan(pk));
}
// sposta un alimento in un altro reparto (es. dagli «Aggiunti» alla Verdura)
function sheetArea(id) {
  const it = SP.items.find((i) => i.id === id); if (!it) return;
  openSheet({ title: 'Sposta in un reparto', sub: esc(it.name),
    body: SP.areas.filter((a) => a.k !== 'aggiunti').map((a) => { const on = (it.area || 'altro') === a.k; return `<button type="button" class="opt tap tap-soft ${on ? 'on' : ''}" data-r="20" data-act="toArea" data-id="${id}" data-k="${a.k}" aria-pressed="${on}"><span class="grow"><b>${esc(a.l)}</b>${it.from === a.k ? '<small>Consigliato</small>' : ''}</span><span class="radio"></span></button>`; }).join('') });
}
function closePeek() { $('#peek').classList.remove('on'); $('#peek-scrim').classList.remove('on'); }

// =============================================================================
// PIATTI — al centro la card colorata «Cosa mangio a pranzo?» (come il pasto in Home):
// scegli il pasto (la card prende il suo colore) e che voglia hai, e arrivano i più
// semplici. Sotto, i tuoi piatti in fila (quelli del piano e quelli creati da te).
// =============================================================================
const SLOT_Q = { colazione: 'Cosa mangiamo a colazione?', pranzo: 'Cosa mangiamo a pranzo?', spuntino: 'Cosa mangiamo per spuntino?', cena: 'Cosa mangiamo a cena?' };
const CRAVE_SUB = 'Dimmi che voglia hai: ti propongo i più semplici';
const slotNow = () => { const h = S.now / 60; return h < 10.5 ? 'colazione' : h < 15 ? 'pranzo' : h < 17.5 ? 'spuntino' : 'cena'; };
const PL = load('livness-piatti', null) || { mine: [], saved: [], posts: [], fav: [] };
PL.fav ||= [];
const savePL = () => save('livness-piatti', PL);
// i piatti che hai eliminato (anche quelli già pronti) non tornano
const HIDD = new Set((() => { try { return JSON.parse(localStorage.getItem('livness-piatti-tolti') || '[]'); } catch { return []; } })());
const myDishes = () => [...PL.mine.map((r) => ({ ...r, mine: true })), ...RECIPES].filter((r) => !HIDD.has(r.id));
function dishDelete(id) {
  const mine = PL.mine.find((x) => x.id === id); const name = (mine || R[id])?.name || 'Piatto';
  if (mine) { PL.mine = PL.mine.filter((x) => x.id !== id); PL.posts = PL.posts.filter((p) => p.from !== id); savePL(); }
  else { HIDD.add(id); try { localStorage.setItem('livness-piatti-tolti', JSON.stringify([...HIDD])); } catch {} }
  renderPiatti(); toast(`${name}: eliminato`);
}
const dishById = (id) => myDishes().find((r) => r.id === id);
const VOGLIE = [['leggero', 'Leggero'], ['saziante', 'Che sazia'], ['proteico', 'Proteico'], ['dolce', 'Dolce'], ['caldo', 'Caldo'], ['veloce', 'Veloce']];
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
function voglia(d, v, pool) {
  const t = `${d.name} ${(d.ing || []).join(' ')}`.toLowerCase();
  if (v === 'leggero') return d.kcal <= median(pool.map((x) => x.kcal)) || /insalat|verdur|zuppa/.test(t);
  if (v === 'saziante') return d.kcal >= median(pool.map((x) => x.kcal));
  if (v === 'proteico') return d.prot / d.kcal >= median(pool.map((x) => x.prot / x.kcal));
  if (v === 'dolce') return /frutt|banana|mela|miele|yogurt|cioccol|mirtill/.test(t);
  if (v === 'caldo') return /pasta|riso|padella|uova|frittata|ragù|ceci|lenticch|patate/.test(t);
  if (v === 'veloce') return (d.min || 10) <= 10;
  return true;
}
const simple = (a, b) => ((a.min || 5) + (a.ing?.length || 3) * 2) - ((b.min || 5) + (b.ing?.length || 3) * 2);
const dishRow = (r, i = 0) => `<button type="button" class="dmeal tap tap-soft" data-r="24" data-act="dish" data-id="${r.id}" style="--mc:var(--m-${r.slot})">
    <span class="pl"${(MEDIA[`dish:${r.id}`] || [])[0] ? ` style="background:url(${MEDIA[`dish:${r.id}`][0].src}) center/cover;border-radius:50%"` : ''}>${(MEDIA[`dish:${r.id}`] || [])[0] ? '' : `<img src="${plateFor(r.slot, i)}" alt="" width="56" height="56" draggable="false">`}</span>
    <span class="tx"><small>${SLOT_L[r.slot]}${r.min ? ` · ${r.min} min` : ''}</small><b>${esc(r.name)}</b>${r.mine ? `<span class="tags">${PL.posts.some((p) => p.from === r.id) ? '<span class="tag g">Pubblicato</span>' : '<span class="tag">Non pubblicato</span>'}</span>` : ''}</span>
    <span class="kc"><span class="num">${fmtK(r.kcal)}</span><small>kcal</small></span></button>`;
function craveHTML() {
  const slot = baseSlot(ui.crave || nextMeal()?.slot || slotNow()); const v = ui.voglia;
  const pool = myDishes().filter((r) => r.slot === slot);
  const res = v ? pool.filter((d) => voglia(d, v, pool)).sort(simple).slice(0, 8) : [];
  return `<div class="meal-in"><div class="crave-top"><img src="${plateFor(slot)}" alt="" width="56" height="56"><span class="grow"><h2 class="crave-t">${SLOT_Q[slot]}</h2><small>${CRAVE_SUB}</small></span><button type="button" class="chev-c up tap" data-act="craveClose" aria-label="Richiudi">${ic('chevD', 18, 2.2)}</button></div>
    <div class="seg-w full" style="margin-top:16px">${segHTML('crave', ['Colazione', 'Pranzo', 'Spuntino', 'Cena'], SLOT_L[slot])}</div>
    <div class="crave-chips">${VOGLIE.map(([k, l]) => `<button type="button" class="tap ${v === k ? 'on' : ''}" data-act="voglia" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>
    <div class="crave-out">${craveOut(slot, v)}</div></div>`;
}
function craveOut(slot, v) {
  slot = baseSlot(slot); const pool = myDishes().filter((r) => r.slot === slot);
  const res = v ? pool.filter((d) => voglia(d, v, pool)).sort(simple).slice(0, 8) : [];
  return v ? (res.length ? `<div class="crave-res">${res.map((d, i) => `<button type="button" class="cr tap tap-soft" data-r="20" data-act="dish" data-id="${d.id}"><img src="${plateFor(d.slot, i)}" alt="" width="40" height="40"><b>${esc(d.name)}</b><small>${fmtK(d.kcal)} kcal · ${d.prot} g${d.min ? ` · ${d.min} min` : ''}</small></button>`).join('')}</div>` : '<p class="hint">Niente con questa voglia: prova un\'altra.</p>') : '';
}
// la fila delle categorie (foto) non torna all'inizio a ogni scelta: riparte da dov'era
// e porta al centro la categoria scelta, scivolando
const catsKeep = (root) => $(`${root} .cats`)?.scrollLeft ?? null;
function catsRestore(root, x) {
  const row = $(`${root} .cats`); if (!row) return;
  if (x != null) row.scrollLeft = x;
  const on = $('.cat.on', row); if (!on || x == null) return;
  const to = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  row.scrollTo({ left: Math.max(0, to), behavior: reduce ? 'auto' : 'smooth' });
}
function renderPiatti() {
  const keep = catsKeep('#v-piatti');
  const all = myDishes(); const q = (ui.q.piatti || '').trim().toLowerCase();
  const cat = PCATS2.find(([k]) => k === ui.pcat) || PCATS2[0];
  const list = all.filter((r) => cat[3](r) && (!q || `${r.name} ${(r.ing || []).join(' ')}`.toLowerCase().includes(q)));
  const empty = ui.pcat === 'creati' && !q
    ? `<div class="pempty" data-r="26"><b>Ancora nessun piatto tuo</b><p>Lo componi dai gruppi del pasto, con le grammature giuste per te.</p><button type="button" class="btn green tap" data-r="20" data-act="create">${ic('plus', 18, 2.2)}Crea un piatto</button></div>`
    : ui.pcat === 'preferiti' && !q ? emptyHTML({ t: 'Ancora nessun preferito', p: 'Apri un piatto e tocca la stellina in alto: lo ritrovi qui.' })
      : emptyHTML(q ? { t: 'Nessun piatto trovato', p: `Niente con «${esc(ui.q.piatti.trim())}». Prova con un'altra parola.` } : { t: 'Qui non c\'è ancora niente', p: 'I piatti di questa categoria compariranno qui.' });
  const slot = baseSlot(ui.crave || nextMeal()?.slot || slotNow());
  $('#v-piatti').innerHTML = `${catCards(PCATS2, all, ui.pcat, 'pCat')}
    ${q ? '' : `<article class="meal crave ${ui.craveOpen ? 'open' : ''}" data-r="32" id="crave" style="--mc:var(--m-${slot})">${ui.craveOpen ? craveHTML() : craveClosed()}</article>`}
    <div class="dsec-h"><h2 class="title">${ui.pcat ? cat[1] : q ? 'Risultati' : 'I tuoi piatti'}</h2><span class="n">${list.length}</span></div>
    <div class="dmeals">${list.length ? list.map((r, i) => sw3HTML(r.id, dishRow(r, i), [{ act: 'dishFav', i: 'star', t: (PL.fav || []).includes(r.id) ? 'Togli' : 'Preferito', cls: 'fav', on: (PL.fav || []).includes(r.id) }, { act: 'dishArch', i: 'archive', t: notArch(r) ? 'Archivia' : 'Riporta', cls: 'arc' }, { act: 'dishDel', i: 'trash', t: 'Elimina', cls: 'del' }])).join('') : empty}</div>`;
  sqScan($('#v-piatti')); refreshSegs($('#v-piatti')); catsRestore('#v-piatti', keep);
}
function refreshCrave(slotChanged) {
  const c = $('#crave'); if (!c) return;
  const slot = ui.crave || nextMeal()?.slot || slotNow();
  if (slotChanged) {
    // il colore scivola da solo (transizione della card); cambiano solo titolo e piatto
    c.style.setProperty('--mc', `var(--m-${slot})`);
    $('.crave-t', c).textContent = SLOT_Q[slot];
    const img = $('.crave-top img', c); if (img) img.src = plateFor(slot);
  }
  $$('.crave-chips button', c).forEach((b) => { const on = b.dataset.v === ui.voglia; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const out = $('.crave-out', c); const h0 = out.offsetHeight;
  out.innerHTML = craveOut(slot, ui.voglia); sqScan(out);
  const h1 = out.offsetHeight;
  if (!reduce && h0 !== h1) out.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  if (!reduce && out.firstElementChild) out.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
// «Hai fame?»: chiusa è una riga; aperta mostra pasto, voglie e proposte (si allarga con la molla)
function toggleCrave(open) {
  const c = $('#crave'); const h0 = c.offsetHeight; ui.craveOpen = open;
  c.classList.toggle('open', open); c.innerHTML = open ? craveHTML() : craveClosed(); sqScan(c); refreshSegs(c);
  const h1 = c.offsetHeight; if (!reduce) { c.style.overflow = 'hidden'; c.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 640, easing: SPRING }).onfinish = () => { c.style.overflow = ''; }; }
  if (open && !reduce) [...$('.meal-in', c).children].forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 50, easing: SPRING_SOFT, fill: 'backwards' }));
}
function sheetCreate(editId = null) {
  const r = editId ? PL.mine.find((x) => x.id === editId) : null;
  ui.cr = r ? { id: r.id, slot: r.slot, name: r.name, how: r.how, rows: (r.rows || []).map((x) => ({ ...x })) } : (ui.cr && !ui.cr.id ? ui.cr : { slot: slotNow(), rows: [] });
  openSheet({ title: r ? 'Modifica il piatto' : 'Crea un piatto', sub: 'Gli alimenti uno per uno, con i grammi', body: createBody(), onOpen: () => { if (!r) setTimeout(() => $('#cr-n')?.focus(), 350); } });
  refreshSegs($('#sheet'));
}
function createBody() {
  const t = numbersOf(ui.cr.rows);
  return `<div id="cr-b"><div class="seg-w full">${segHTML('crSlot', ['Colazione', 'Pranzo', 'Spuntino', 'Cena'], SLOT_L[ui.cr.slot])}</div>
    ${pbox('Come si chiama', `<input class="input" id="cr-n" maxlength="60" placeholder="Es. Pasta con ragù di lenticchie" value="${esc(ui.cr.name || '')}" autocomplete="off" aria-label="Nome del piatto">`)}
    <p class="f-lab">Il tuo piatto</p>${ui.cr.rows.length ? `<div class="ingts">${ui.cr.rows.map((x, i) => `<div class="ingt" data-r="20"><span class="ingt-main">${kdot(kOfName(x.name))}<span class="ingt-t"><b>${esc(x.name)}</b><small>${x.g} g</small></span></span><button type="button" class="sub-x rm-x tap" data-act="crDel" data-i="${i}" aria-label="Togli ${esc(x.name)}">${ic('x', 15, 2)}</button></div>`).join('')}</div>
      <div class="tot"><span><b>${fmtK(t.kcal)}</b> kcal</span><span><b>${Math.round(t.prot)}</b> g di proteine</span></div>` : '<p class="sub" style="margin:0 2px">Scegli dai gruppi qui sotto: uno alla volta, con i grammi giusti per te.</p>'}
    <p class="f-lab">Cosa ci puoi mettere <small>· i gruppi del ${SLOT_L[ui.cr.slot].toLowerCase()}</small></p><div class="pgs">${pokeBody()}</div>
    ${pbox('Come si fa', `<textarea class="input" id="cr-h" rows="3" placeholder="Un passo per riga" aria-label="Come si fa">${esc(ui.cr.how || '')}</textarea>`, 'facoltativo')}
    <button type="button" class="btn green block tap" data-r="20" data-act="crSave" ${ui.cr.rows.length ? '' : 'disabled'}>${ic('check', 18, 2.2)}${ui.cr.id ? 'Salva le modifiche' : 'Salva nei miei piatti'}</button></div>`;
}
function refreshCreate(openG) { ui.cr.name = $('#cr-n')?.value ?? ui.cr.name; ui.cr.how = $('#cr-h')?.value ?? ui.cr.how; const sh = $('#sheet'); const y = sh.scrollTop; $('#cr-b').outerHTML = createBody(); $('#cr-b').style.animation = 'none'; sqScan(sh); refreshSegs(sh); sh.scrollTop = y;
  const b = openG && $('.pg.open .pg-b'); if (b && !reduce) { const h = b.offsetHeight; b.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 520, easing: SPRING_SOFT }); [...b.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + k * 18, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); } }

// =============================================================================
// COMMUNITY — un post è una card colorata come il pasto della Home: il piatto, chi
// l'ha fatto, il nome, i numeri, la stellina per salvarlo. Prima quelli simili alla
// tua dieta, poi i più salvati. Si pubblicano solo i piatti creati da te.
// =============================================================================
const SEED = [{"id": "c-1", "author": "Martina R.", "name": "Bowl di yogurt greco, mirtilli e granola", "ing": ["170 g di yogurt greco", "80 g di mirtilli", "30 g di fiocchi d'avena", "10 g di miele"], "how": "Yogurt nella ciotola. Sopra i mirtilli e l'avena. Un filo di miele.", "min": 3, "slot": "colazione", "saves": 128}, {"id": "c-2", "author": "Luca P.", "name": "Pasta integrale con ragù di lenticchie", "ing": ["90 g di pasta integrale", "120 g di lenticchie", "150 g di passata di pomodoro", "10 g di olio extravergine"], "how": "Lenticchie in padella con la passata per 10 minuti. Pasta al dente. Olio a crudo.", "min": 15, "slot": "pranzo", "saves": 342}, {"id": "c-3", "author": "Sofia B.", "name": "Frittata al forno con spinaci", "ing": ["3 uova", "150 g di spinaci", "10 g di parmigiano"], "how": "Sbatti le uova con il parmigiano. Unisci gli spinaci. 20 minuti in forno a 180°.", "min": 25, "slot": "cena", "saves": 87}, {"id": "c-4", "author": "Andrea C.", "name": "Toast di pane integrale, avocado e uovo", "ing": ["60 g di pane integrale", "50 g di avocado", "1 uovo"], "how": "Tosta il pane. Schiaccia l'avocado con sale e limone. Sopra l'uovo in camicia.", "min": 8, "slot": "colazione", "saves": 211}, {"id": "c-5", "author": "Giorgia T.", "name": "Salmone, riso basmati e zucchine", "ing": ["150 g di salmone", "80 g di riso", "200 g di zucchine", "10 g di olio extravergine"], "how": "Riso bollito. Salmone in padella 4 minuti per lato. Zucchine a rondelle saltate.", "min": 20, "slot": "cena", "saves": 156}, {"id": "c-6", "author": "Paolo M.", "name": "Shake banana e burro d'arachidi", "ing": ["250 ml di latte", "1 banana", "10 g di burro d'arachidi"], "how": "Tutto nel frullatore per 30 secondi.", "min": 2, "slot": "spuntino", "saves": 95}, {"id": "c-7", "author": "Elisa F.", "name": "Insalata di ceci, pomodorini e feta", "ing": ["150 g di ceci", "150 g di pomodorini", "40 g di feta", "10 g di olio extravergine"], "how": "Sciacqua i ceci. Taglia i pomodorini. Unisci la feta sbriciolata e condisci.", "min": 5, "slot": "pranzo", "saves": 64}];
// (i chip dei gruppi nel «Crea un piatto»: bordo e fondo che si vedono)
const PLAN_FOODS = new Set(RECIPES.flatMap((r) => r.ing.map((t) => findFood(t)?.n)).filter(Boolean));
const withNumbers = (p) => { if (p.kcal != null && p.foods) return p; const rows = p.ing.map(parseIng).filter(Boolean); return { ...p, kcal: p.kcal ?? Math.round(rows.reduce((a, x) => a + (x.f.k * x.g) / 100, 0)), prot: p.prot ?? Math.round(rows.reduce((a, x) => a + (x.f.p * x.g) / 100, 0)), foods: rows.map((x) => x.f.n) }; };
const allPosts = () => [...PL.posts.map((p) => ({ ...p, mine: true, author: 'Tu' })), ...(NUOVO ? [] : SEED)].map(withNumbers);
const matchOf = (p) => { const f = p.foods || []; return f.length ? f.filter((x) => PLAN_FOODS.has(x)).length / f.length : 0; };
const savesOf = (p) => (p.saves || 0) + (PL.saved.includes(p.id) ? 1 : 0);
function renderCommunity() {
  const keep = catsKeep('#v-community');
  // prima chi segui, poi i simili alla tua dieta, poi i più salvati
  const all = allPosts().sort((a, b) => (isFollowing(b.author) - isFollowing(a.author)) || (matchOf(b) >= 0.75) - (matchOf(a) >= 0.75) || savesOf(b) - savesOf(a));
  const q = (ui.q.community || '').trim().toLowerCase(); const cat = CCATS2.find(([k]) => k === ui.ccat) || CCATS2[0];
  const top = ui.ccat === 'top';
  let others = all.filter((p) => (ui.ccat === 'pubblicati' || !p.mine) && (ui.carch ? (PL.hidden || []).includes(p.id) : !(PL.hidden || []).includes(p.id)) && (ui.carch || top || cat[3](p)) && (!q || `${p.name} ${p.ing.join(' ')} ${p.author}`.toLowerCase().includes(q)));
  if (top) others = others.sort((a, b) => wkOf(b) - wkOf(a)).slice(0, 10);
  const best = all.filter((p) => !p.mine && !(PL.hidden || []).includes(p.id)).sort((a, b) => wkOf(b) - wkOf(a)).slice(0, 3);
  const mine = all.filter((p) => p.mine);
  $('#v-community').innerHTML = `${catCards(CCATS2, all, ui.ccat, 'cCat')}
    ${!ui.ccat && !q && best.length ? fanHTML(best.map((p) => { const m = mediaOf(`post:${p.id}`)[0]; return { c: `var(--m-${p.slot})`, inner: m && m.t !== 'video' ? `<img src="${m.src}" alt="" style="object-fit:cover">` : `<img src="${plateFor(p.slot)}" alt="">` }; }), 'cTop') : ''}
    ${q ? peopleResHTML(ui.q.community) : ''}
    ${ui.ccat === 'pubblicati' && !q ? (() => { const free = PL.mine.filter((r) => !PL.posts.some((p) => p.from === r.id)); return free.length ? `<div class="dsec-h"><h2 class="title">Archiviati</h2><span class="n">${free.length}</span></div><div class="opts drafts">${free.map((r) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="pubPickOpen" data-id="${r.id}"><span class="ico" style="background:var(--m-${baseSlot(r.slot)});color:var(--ink)">${ic('leaf', 18, 2)}</span><span class="grow"><b>${esc(r.name)}</b><small>${SLOT_L[r.slot]} · non pubblicato</small></span>${ic('chevR', 16, 2.2)}</button>`).join('')}</div>` : ''; })() : ''}
    ${top ? '<div class="top-h"><h2 class="title">Le migliori della settimana</h2></div>' : ''}
    <div class="dsec-h" ${top ? 'style="display:none"' : ''}><h2 class="title">${top ? 'Le migliori della settimana' : ui.ccat === 'pubblicati' ? 'Pubblicati' : ui.ccat ? cat[1] : q ? 'Risultati' : 'Consigliati per te'}</h2>${(others.length) ? `<span class="n">${others.length}</span>` : ''}</div>
    <div class="feed">${others.map((p, i) => postCard(p, i, top ? i + 1 : 0)).join('') || emptyHTML(q ? { t: 'Nessun piatto trovato', p: `Niente con «${esc(String(q))}». Prova con un'altra parola.` }
      : ui.ccat === 'pubblicati' ? { t: 'Non hai ancora pubblicato niente', p: 'I piatti che condividi con la community li ritrovi qui, con le stelline di chi li prova.', btn: `<button type="button" class="btn green tap" data-r="20" data-act="publish">${ic('plus', 18, 2.2)}Pubblica un piatto</button>` }
        : ui.ccat === 'salvati' ? { t: 'Ancora nessun preferito', p: 'Tocca la stellina sui piatti che ti piacciono: li ritrovi qui.' }
          : top ? { t: 'La classifica è ancora vuota', p: 'Si riempie con i piatti più apprezzati della settimana.' }
            : ui.ccat ? { t: `Ancora niente per ${esc(cat[1].toLowerCase())}`, p: 'Quando qualcuno ne pubblica uno, lo trovi qui.' }
              : { t: 'Qui è ancora tutto tranquillo', p: 'Quando la community pubblica piatti che fanno per te, li trovi qui. Intanto puoi pubblicare il primo tu.' })}</div>`;
  sqScan($('#v-community')); watchCards(); catsRestore('#v-community', keep); topBackSync();
}
function sheetPublish(fromId = null) {
  const mine = PL.mine;
  if (!mine.length) { ui.pubAfter = true; openCreate(); return; }
  ui.pub = fromId || ui.pub || mine[0].id;
  openSheet({ title: 'Pubblica un tuo piatto', sub: 'Lo vedono tutti e compare nel tuo Profilo',
    body: `${mine.map((r) => `<button type="button" class="opt tap tap-soft ${ui.pub === r.id ? 'on' : ''}" data-r="20" data-act="pubPick" data-id="${r.id}" aria-pressed="${ui.pub === r.id}"><span class="grow"><b>${esc(r.name)}</b><small>${SLOT_L[r.slot]} · ${fmtK(r.kcal)} kcal · ${r.prot} g</small></span><span class="radio"></span></button>`).join('')}
      <label class="opt tap tap-soft" data-r="20" style="position:relative"><span class="ico">${ic('camera', 20)}</span><span class="grow"><b id="pub-ph">Una foto o un video</b><small>Facoltativo · scatta o scegli</small></span><input type="file" accept="image/*,video/*" id="pub-file" style="position:absolute;inset:0;opacity:0"></label>
      <button type="button" class="btn green block tap" data-r="20" data-act="doPublish">${ic('check', 18, 2.2)}Pubblica</button>` });
}

// =============================================================================
// Il tuo piano (dai tre puntini della Dieta): tabella dei cambi, gusti, orari dei pasti
// =============================================================================
function menuDieta() {
  const rows = [{ i: 'star', t: 'I tuoi gusti', s: 'Mi piace, con misura, esclusi', act: 'gusti' }, { i: 'clock', t: 'Orari dei pasti', s: 'Quelli del piano, cambiabili', act: 'orari' }];
  openTopMenu($('#acts-ctx [data-act="menuDieta"]'), rows);
}
function cambiBody(q = '') {
  const s = q.trim().toLowerCase();
  const groups = CAMBI.map((g) => ({ ...g, foods: g.foods.filter((f) => !s || f.n.toLowerCase().includes(s) || f.c.toLowerCase().includes(s)) })).filter((g) => g.foods.length);
  const named = (id) => dishById(id)?.name || id;
  return `${groups.map((g) => `<div class="cg" data-r="22"><h3>${g.code} · ${esc(g.label)}</h3><p>Ogni riga vale come ${esc(g.base.toLowerCase())} ${g.grams} g${g.by === 'prot' ? ' (per le proteine)' : ''}</p>
      ${g.foods.map((f) => `<div class="cg-r"><span class="c">${f.c}</span><span class="grow">${esc(f.n)}</span><span class="v">${f.g} g${f.k ? ` · ${fmtK(f.k)} kcal` : ''}</span></div>`).join('')}</div>`).join('') || '<p class="sub">Nessun alimento trovato.</p>'}
    ${s ? '' : `<p class="f-lab" style="margin-top:12px">I tuoi cambi</p>${S.changes.length ? S.changes.map((c) => `<div class="opt" data-r="20"><span class="grow"><b>${esc(named(c.to))}</b><small>al posto di ${esc(named(c.from))} · ogni ${WD[c.wd].toLowerCase()}</small></span><button type="button" class="sub-x rm-x tap" data-act="undoChange" data-wd="${c.wd}" data-slot="${c.slot}" aria-label="Annulla questo cambio">${ic('x', 15, 2)}</button></div>`).join('') : '<p class="sub" style="margin:0 2px">Si attivano dalla pagina di un pasto, con «Ogni …»: anche dagli altri giorni della settimana.</p>'}`}`;
}
// gusti: mi piace (più spesso), con misura (al massimo a settimana), esclusi (mai)
const LEVELS = { like: ['Mi piace', 'Più spesso nelle proposte'], limit: ['Con misura', 'Con un limite a settimana'], exclude: ['Esclusi', 'Mai nelle proposte'] };
const GUSTI = load('livness-gusti', null) || [{"food": "maiale", "level": "exclude", "note": "Allergia"}, {"food": "carne", "level": "exclude", "note": "Verso il vegetariano (pollo solo occasionale)"}, {"food": "formaggi stagionati", "level": "exclude", "note": "Parmigiano escluso: 1 cucchiaio al giorno va bene"}, {"food": "bevande vegetali", "level": "exclude", "note": "Non ti piacciono, spesso hanno olio di girasole"}, {"food": "yogurt vegetali", "level": "exclude"}, {"food": "stracchino", "level": "limit", "max": 2}, {"food": "crescenza", "level": "limit", "max": 2}, {"food": "fiocchi di latte", "level": "limit", "max": 2}, {"food": "petto di pollo", "level": "limit", "note": "Occasionale"}, {"food": "seitan", "level": "limit", "note": "Solo quando è in offerta"}, {"food": "ceci", "level": "like"}, {"food": "uova", "level": "like"}, {"food": "yogurt greco", "level": "like"}, {"food": "tofu", "level": "like"}];
const saveGusti = () => save('livness-gusti', GUSTI);
function sheetGusti() {
  openSheet({ title: 'I tuoi gusti', sub: 'Tocca un alimento per cambiarlo',
    body: Object.entries(LEVELS).map(([lv, [l, s]]) => { const rows = GUSTI.filter((g) => g.level === lv).sort((a, b) => a.food.localeCompare(b.food));
      return pbox(l, `<div class="chips sm">${rows.map((g) => `<button type="button" class="chip tap" data-act="gusto" data-f="${esc(g.food)}">${esc(g.food.charAt(0).toUpperCase() + g.food.slice(1))}${g.max ? `<span class="n">max ${g.max}</span>` : ''}</button>`).join('')}
        <button type="button" class="chip on tap" data-act="gustoAdd" data-lv="${lv}">${ic('plus', 15, 2.4)} Aggiungi</button></div>`, s.toLowerCase()); }).join('') });
}
function sheetGusto(food) {
  const g = GUSTI.find((x) => x.food === food);
  openSheet({ title: food.charAt(0).toUpperCase() + food.slice(1), sub: g.note || '',
    body: `${Object.entries(LEVELS).map(([lv, [l, s]]) => `<button type="button" class="opt tap tap-soft ${g.level === lv ? 'on' : ''}" data-r="20" data-act="gustoLv" data-f="${esc(food)}" data-v="${lv}" aria-pressed="${g.level === lv}"><span class="grow"><b>${l}</b><small>${s}</small></span><span class="radio"></span></button>`).join('')}
      ${g.level === 'limit' ? pbox('Al massimo a settimana', `<div class="seg-w full">${segHTML('gMax', ['Libero', '1', '2', '3', '4'], g.max ? String(g.max) : 'Libero')}</div>`) : ''}
      <button type="button" class="btn danger block tap" data-r="20" data-act="gustoDel" data-f="${esc(food)}">${ic('trash', 18, 2)}Togli dai gusti</button>
      <button type="button" data-r="20" class="btn ghost tap" data-act="gusti" style="margin:4px auto 0">Torna ai gusti</button>` });
  ui.gFood = food; refreshSegs($('#sheet'));
}
function sheetGustoAdd(lv) {
  openSheet({ title: `Aggiungi a «${LEVELS[lv][0]}»`, sub: LEVELS[lv][1],
    body: `<input class="input" id="g-new" maxlength="40" placeholder="Es. tofu, cicoria, funghi" autocomplete="off"><button type="button" class="btn green block tap" data-r="20" data-act="gustoSave" data-lv="${lv}">${ic('check', 18, 2.2)}Aggiungi</button>`,
    onOpen: () => setTimeout(() => $('#g-new')?.focus(), 350) });
}
function sheetOrari() {
  openSheet({ title: 'Orari dei pasti', sub: 'Valgono per tutti i giorni',
    body: `${S.meals.map((m) => `<label class="orario" data-r="20"><img src="${plateSrc(m)}" alt=""><span class="grow"><b>${m.label}</b><small>${TIMES[m.slot] ? `Nel piano: ${TIMES0[m.slot]}` : 'Come nel piano'}</small></span><input type="time" data-orario="${m.slot}" value="${m.time.padStart(5, '0')}" step="300" aria-label="Ora di ${m.label.toLowerCase()}"></label>`).join('')}
      <button type="button" class="btn green block tap" data-r="20" data-act="orariSave">${ic('check', 18, 2.2)}Salva gli orari</button>
      ${Object.keys(TIMES).length ? '<button type="button" class="btn tonal block tap" data-r="20" data-act="orariReset">Torna agli orari del piano</button>' : ''}` });
}

// gli avvisi della Dieta (il foglio è in ds.js)
function notifRows() {
  const nx = nextMeal(); const left = SP.items.filter((x) => !x.done).length;
  return [nx && { id: `pasto:${nx.label}`, cat: 'Pasti', v: new Date().toDateString(), i: 'plate', t: `Prossimo pasto: ${nx.label}`, s: `${dish(nx).name} · alle ${nx.time}`, go: 'dieta.html' }, left && { id: 'spesa:lista', cat: 'Spesa', v: 'lista', i: 'cart', t: `${left} ${left === 1 ? 'cosa' : 'cose'} da comprare`, s: 'Lista della spesa', go: 'dieta.html#spesa' }];
}
// LE FOTO DEI PIATTI — un calendario come quello dello slancio: ogni giorno in cui hai fotografato un pasto mostra la
// foto (e quante sono); i mesi sono card che scorrono di lato. Toccando un giorno vedi tutte le foto di quel giorno.
const FC_MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function fotoByDay() { const by = {}; Object.entries(MEDIA).forEach(([k, arr]) => { if (!k.startsWith('meal:')) return; (arr || []).forEach((m, mi) => { if (m?.t === 'img' && m.d) (by[m.d] ||= []).push({ ...m, slot: m.slot || k.slice(5), mk: k, mi }); }); }); return by; }
// il widget: le foto di OGGI (i pasti fotografati in giornata) e il tasto per aprire il calendario
function renderFotoCal() {
  const box = $('#fc-list'); if (!box) return; const by = fotoByDay(); const tk = ymd(new Date()); const oggi = by[tk] || [];
  const tot = Object.values(by).flat().length;
  $('#fc-sub').textContent = oggi.length ? `${oggi.length} ${oggi.length === 1 ? 'foto' : 'foto'} oggi` : tot ? 'Oggi ancora nessuna foto' : 'Fotografa un pasto e lo ritrovi qui';
  box.innerHTML = `${oggi.length ? `<div class="fc-last">${oggi.map((m) => `<button type="button" class="fc-th tap" data-r="16" data-act="fcDay" data-k="${tk}" style="background-image:url(${m.src})" aria-label="${esc(SLOT_N[baseSlot(m.slot)] || 'Pasto')} di oggi"><i>${esc(SLOT_N[baseSlot(m.slot)] || 'Pasto')}</i></button>`).join('')}</div>`
    : '<p class="sub" style="margin:0 2px">Oggi ancora nessuna foto: nella Home, sul pasto, tocca la fotocamera.</p>'}
    <button type="button" class="btn tonal block tap" data-r="20" data-act="fcCal">${ic('calendar', 18, 2)}Il calendario delle foto</button>`;
  sqScan(box);
}
// la tendina: i mesi sono un mazzo di card, come le schede in Allenamento. Davanti il mese di adesso, dietro sbucano
// quelli prima; trascini la card a sinistra (o tocchi ‹ ›) e passi al mese prima, a destra torni a quello dopo
let FCI = 0;
function sheetFcCal() {
  const by = fotoByDay(); const t = new Date(); const tk = ymd(t); const days = Object.keys(by).sort(); const first = days[0] ? new Date(`${days[0]}T12:00:00`) : t;
  const months = []; for (let d = new Date(t.getFullYear(), t.getMonth(), 1, 12); d >= new Date(first.getFullYear(), first.getMonth(), 1, 12) || months.length < 3; d.setMonth(d.getMonth() - 1)) months.push(new Date(d));
  FCI = 0; const tot = Object.values(by).flat().length;
  openSheet({ title: 'Le foto dei piatti', sub: tot ? `${tot} foto · tocca un giorno per vederle` : 'Ancora nessuna foto',
    body: `<div class="fdeck" id="fdeck">${months.map((m) => { const y = m.getFullYear(); const mo = m.getMonth(); const n = new Date(y, mo + 1, 0).getDate(); const pad = (new Date(y, mo, 1).getDay() + 6) % 7;
      const nm = Array.from({ length: n }, (_, i) => by[ymd(new Date(y, mo, i + 1, 12))]?.length || 0).reduce((a, c) => a + c, 0);
      return `<div class="fc-m" data-r="28" data-lab="${FC_MESI[mo].replace(/^./, (c) => c.toUpperCase())} ${y}"><p class="fc-mh"><b>${FC_MESI[mo].replace(/^./, (c) => c.toUpperCase())} ${y}</b><small>${nm ? `${nm} foto` : 'nessuna foto'}</small></p>
        <div class="stk-g">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((w) => `<span class="stk-w">${w}</span>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({ length: n }, (_, i) => { const k = ymd(new Date(y, mo, i + 1, 12)); const ph = by[k];
          return ph ? `<button type="button" class="stk-d fc-d tap" data-act="fcDay" data-k="${k}" style="background-image:url(${ph.at(-1).src})" aria-label="${i + 1} ${FC_MESI[mo]}: ${ph.length} foto"><b>${i + 1}</b>${ph.length > 1 ? `<i>${ph.length}</i>` : ''}</button>`
            : `<span class="stk-d ${k === tk ? 'today' : ''} ${k > tk ? 'fut' : ''}"><b>${i + 1}</b></span>`; }).join('')}</div></div>`; }).join('')}</div>
      <div class="deck-ctl"><button type="button" class="ib tap" data-r="16" data-act="fcStep" data-d="1" aria-label="Il mese prima">${ic('back', 18, 2.2)}</button><span id="fc-n"></span><button type="button" class="ib tap" data-r="16" data-act="fcStep" data-d="-1" aria-label="Il mese dopo">${ic('chevR', 18, 2.2)}</button></div>`,
    onOpen: (sh) => { requestAnimationFrame(() => { fcLayout(true); fcDrag($('#fdeck', sh)); }); } });
}
function fcLayout(first = false) {
  const deck = $('#fdeck'); if (!deck) return; const cards = $$('.fc-m', deck); const n = cards.length; FCI = Math.max(0, Math.min(n - 1, FCI));
  deck.style.height = `${Math.max(...cards.map((c) => c.offsetHeight)) + 34}px`;
  cards.forEach((c, k) => { const d = k - FCI; const b = Math.min(Math.max(d, 0), 2);
    if (first) c.style.transition = 'none';
    c.style.transform = d < 0 ? 'translateX(118%) rotate(9deg)' : d === 0 ? 'none' : `translateY(${b * 15}px) scale(${1 - b * 0.05})`;
    c.style.opacity = d < 0 || d > 2 ? '0' : d === 2 ? '.55' : '1'; c.style.zIndex = String(60 - Math.abs(d)); c.inert = d !== 0; c.classList.toggle('front', d === 0); });
  if (first) { void deck.offsetWidth; cards.forEach((c) => { c.style.transition = ''; }); }
  const t = $('#fc-n'); if (t) t.textContent = cards[FCI].dataset.lab;
  $$('[data-act="fcStep"]').forEach((bt) => { bt.disabled = (bt.dataset.d === '1' && FCI >= n - 1) || (bt.dataset.d === '-1' && FCI <= 0); });
}
function fcGo(k) { const n = $$('#fdeck .fc-m').length; if (k < 0 || k >= n || k === FCI) { fcLayout(); return; } FCI = k; fcLayout(); navigator.vibrate?.(6);
  const f = $('#fdeck .fc-m.front'); if (f && !reduce) f.animate([{ translate: '0 0' }, { translate: '0 -12px', offset: 0.35 }, { translate: '0 3px', offset: 0.7 }, { translate: '0 0' }], { duration: 650, delay: 100, easing: 'cubic-bezier(.3,.7,.4,1)' }); }
// trascinare il mese davanti: a sinistra il mese prima, a destra quello dopo (come il mazzo delle schede)
function fcDrag(deck) {
  if (!deck) return; let st = null;
  deck.addEventListener('pointerdown', (e) => { const c = e.target.closest('.fc-m.front'); if (!c || e.button) return; st = { x: e.clientX, y: e.clientY, c, moved: false, t: performance.now(), dx: 0 }; });
  deck.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { st.moved = true; st.c.setPointerCapture(e.pointerId); st.c.style.transition = 'none'; } else if (Math.abs(dy) > 10) { st = null; return; } else return; }
    st.dx = dx; st.c.style.transform = `translateX(${dx}px) rotate(${dx * 0.035}deg)`;
  });
  const end = () => {
    if (!st) return; const s2 = st; st = null; if (!s2.moved) return; s2.c.style.transition = ''; const v = s2.dx / Math.max(1, performance.now() - s2.t);
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 350);
    if (s2.dx < -70 || v < -0.6) fcGo(FCI + 1); else if (s2.dx > 70 || v > 0.6) fcGo(FCI - 1); else fcLayout();
  };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
}
function sheetFcDay(k) {
  const ph = fotoByDay()[k] || []; const d = new Date(`${k}T12:00:00`);
  openSheet({ title: `${['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][d.getDay()]} ${d.getDate()} ${FC_MESI[d.getMonth()]}`, sub: `${ph.length} ${ph.length === 1 ? 'foto' : 'foto'} dei tuoi pasti`,
    body: ph.length ? `<div class="fc-ph">${ph.map((m) => `<figure><img src="${m.src}" alt=""><figcaption>${esc(SLOT_N[baseSlot(m.slot)] || 'Pasto')}</figcaption>
      <span class="fc-acts"><label class="ib sm tap" data-r="12" aria-label="Rifai la foto">${ic('camera', 15, 2.2)}<input type="file" accept="image/*" capture="environment" data-fcredo="${m.mk}|${m.mi}|${k}" hidden></label><button type="button" class="ib sm tap" data-r="12" data-act="fcDel" data-mk="${m.mk}" data-mi="${m.mi}" data-k="${k}" aria-label="Elimina la foto">${ic('trash', 15, 2.2)}</button></span></figure>`).join('')}</div>` : '<p class="sub" style="margin:0 2px">Nessuna foto rimasta in questo giorno.</p>' });
}
// una foto del calendario: eliminata o rifatta (la nuova resta nello stesso giorno e nello stesso pasto)
function fcDel(mk, mi, k) { const arr = MEDIA[mk] || []; arr.splice(mi, 1); if (!arr.length) delete MEDIA[mk]; delete FOTO[mk]; save('livness-foto', FOTO); saveMedia(); toast('Foto eliminata'); sheetFcDay(k); renderFotoCal(); RENDER[part]?.(); }
document.addEventListener('change', async (e) => {
  const t = e.target; if (!t.matches?.('[data-fcredo]') || !t.files?.[0]) return; const [mk, mi, k] = t.dataset.fcredo.split('|');
  const src = await readImage(t.files[0]); if (!src) { toast('Questa foto non si apre'); return; } const old = MEDIA[mk]?.[Number(mi)]; if (!old) return;
  MEDIA[mk][Number(mi)] = { ...old, src }; try { saveMedia(); } catch { toast('Il telefono è pieno: foto non salvata'); return; } toast('Foto rifatta'); sheetFcDay(k); renderFotoCal(); RENDER[part]?.();
});
function applyWidgets() {
  const box = $('#dw');
  if (!S.widgets.some((w) => w.key === 'foto')) S.widgets.push({ key: 'foto', on: true });
  S.widgets.forEach((w) => { const el = $(WIDGETS[w.key].el); if (!el) return; el.dataset.w = w.key; box.appendChild(el); el.hidden = !w.on; });
  renderFotoCal();
}
// «Modifica widget»: come in Home e nel Profilo. Le sezioni tremano, si spostano tenendole premute, il «−» le toglie,
// in alto il + per rimetterle e la spunta; in fondo «Fine»
let wEdit = false;
function setWEdit(on) {
  wEdit = on; wEditOn($('#dw'), on);
  $('#edit-w').outerHTML = on ? `<button type="button" class="btn green block tap w-done" data-r="20" data-act="wDone" id="edit-w">${ic('check', 18, 2.4)}Fine</button>`
    : `<button type="button" class="btn ghost edit-w tap" data-act="editW" id="edit-w"><span class="ic">${ic('grid', 18, 1.9)}</span>Modifica widget</button>`;
  sqScan($('#edit-w').parentElement); setTopActions(on ? [{ ic: 'plus', label: 'Aggiungi un widget', act: 'wAdd' }, { ic: 'check', label: 'Fine', act: 'wDone' }] : TOP[part](), true);
  if (on) { $$('#dw > [data-w]:not(.closed)').forEach((b) => { const f = $('[data-fold]', b); if (f) toggleBlock(f); }); $('#dw').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  toast(on ? 'Tieni premuta una sezione e spostala' : 'Widget salvati');
}
function sheetWAdd() {
  const off = S.widgets.filter((w) => !w.on);
  openSheet({ title: 'Aggiungi un widget', body: off.length ? off.map((w) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="wShow" data-w="${w.key}"><span class="grow"><b>${WIDGETS[w.key].label}</b><small>${WIDGETS[w.key].sub}</small></span>${ic('plus', 20, 2.2)}</button>`).join('') : '<p class="sub" style="margin:0 2px">Ci sono già tutti.</p>' });
}

// =============================================================================
// Categorie degli alimenti: un colore e un'icona per ognuna (pallino colorato).
// Valgono per i reparti della spesa, gli ingredienti dei piatti e i gruppi di «Crea un piatto».
// =============================================================================
const KCAT = { frutta: ['Frutta', 'apple'], verdura: ['Verdura', 'leaf'], proteine: ['Proteine', 'plate'], latticini: ['Latticini', 'cup'], cereali: ['Cereali', 'bowl'],
  grassi: ['Grassi', 'drop'], dispensa: ['Dispensa', 'box'], integratori: ['Integratori', 'pill'], altro: ['Altro', 'list'], manca: ['Cosa manca', 'bolt'], finire: ['Sta per finire', 'clock'], aggiunti: ['Aggiunti', 'plus'], negozio: ['Supermercato', 'cart'] };
const kdot = (k, size = 40) => `<span class="kdot" style="--k:var(--k-${KCAT[k] ? k : 'altro'});width:${size}px;height:${size}px">${ic((KCAT[k] || KCAT.altro)[1], Math.round(size * 0.45), 2)}</span>`;
const kOfName = (n) => { const f = findFood(n); return !f || f.g === 'fuori' ? 'altro' : f.g; };

// =============================================================================
// Ingredienti: ognuno nel suo riquadro, con il pallino della sua categoria, il nome, la
// quantità sotto e «Manca?» a lato (lo mette nella spesa). Si tocca quando è pronto.
// =============================================================================
const ING = {"col-a":[{"n":"Fiocchi d'avena","q":"90 g","note":"","g":"cereali"},{"n":"Latte","q":"300 ml","note":"parzialmente scremato o intero","g":"latticini"},{"n":"Burro d'arachidi","q":"20 g","note":"un cucchiaio raso","g":"grassi"},{"n":"Mela o pera","q":"1","note":"150 g · a pezzi","g":"frutta"},{"n":"Cioccolato fondente","q":"10 g","note":"un quadratino · cannella a piacere","g":"grassi"}],"col-b":[{"n":"Yogurt greco bianco","q":"250 g","note":"0–2% di grassi; l'intero va bene","g":"latticini"},{"n":"Fiocchi d'avena","q":"80 g","note":"crudi o tostati 2 minuti in padella","g":"cereali"},{"n":"Banana","q":"1","note":"o un frutto di stagione","g":"frutta"},{"n":"Noci","q":"15 g","note":"circa 3","g":"grassi"},{"n":"Miele","q":"1 cucchiaino","note":"","g":"grassi"}],"col-c":[{"n":"Uova strapazzate o all'occhio","q":"3","note":"con un cucchiaino d'olio","g":"proteine"},{"n":"Pane","q":"100 g","note":"","g":"cereali"},{"n":"Frutto","q":"1","note":"","g":"frutta"},{"n":"Mandorle","q":"10","note":"","g":"grassi"}],"pr-1":[{"n":"Pasta","q":"150 g","note":"","g":"cereali"},{"n":"Ceci","q":"1 barattolo","note":"240 g sgocciolati","g":"proteine"},{"n":"Broccoli","q":"200 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Aglio e peperoncino","q":"","note":"","g":""},{"n":"Parmigiano","q":"1 cucchiaio","note":"10 g","g":"latticini"}],"pr-2":[{"n":"Pasta","q":"170 g","note":"","g":"cereali"},{"n":"Ragù di soia","q":"1 porzione","note":"40 g di soia granulare pesata secca, 150 g di passata, 150 g di carota, sedano e cipolla","g":"proteine"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Parmigiano","q":"1 cucchiaio","note":"10 g","g":"latticini"}],"pr-3":[{"n":"Pasta di lenticchie rosse","q":"100 g","note":"","g":"cereali"},{"n":"Pasta normale","q":"120 g","note":"","g":"cereali"},{"n":"Zucca a cubetti","q":"200 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Rosmarino","q":"","note":"","g":""},{"n":"Parmigiano","q":"1 cucchiaio","note":"10 g","g":"latticini"}],"pr-4":[{"n":"Pasta","q":"150 g","note":"","g":"cereali"},{"n":"Ceci","q":"1 barattolo","note":"","g":"proteine"},{"n":"Cavolfiore","q":"200 g","note":"","g":"verdura"},{"n":"Pangrattato","q":"15 g","note":"","g":"cereali"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Aglio","q":"","note":"","g":""}],"pr-5":[{"n":"Riso","q":"150 g","note":"","g":"cereali"},{"n":"Tofu","q":"200 g","note":"","g":"proteine"},{"n":"Verza a striscioline","q":"200 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Salsa di soia","q":"","note":"zenzero o aglio","g":""}],"pr-6":[{"n":"Pasta corta","q":"150 g","note":"","g":"cereali"},{"n":"Ceci","q":"1 barattolo","note":"","g":"proteine"},{"n":"Finocchio a fettine sottili","q":"1","note":"","g":"verdura"},{"n":"Arancia a pezzi","q":"1","note":"","g":"frutta"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Sale e pepe","q":"","note":"","g":""},{"n":"Parmigiano a scaglie","q":"","note":"","g":"latticini"}],"pr-7":[{"n":"Pane","q":"150 g","note":"","g":"cereali"},{"n":"Uova sode a fette oppure 3–4 cucchiai di hummus","q":"3","note":"","g":"proteine"},{"n":"Verdura cotta o cruda","q":"","note":"","g":"verdura"},{"n":"Olio","q":"un filo","note":"","g":"grassi"}],"sp-herboxa":[{"n":"Herboxa Complete Food","q":"90 g","note":"","g":""},{"n":"Acqua","q":"400–500 ml","note":"","g":""}],"sp-herboxa-latte":[{"n":"Herboxa Complete Food","q":"90 g","note":"","g":""},{"n":"Latte","q":"250 ml","note":"","g":"latticini"}],"sp-panino":[{"n":"Pane","q":"80 g","note":"","g":"cereali"},{"n":"Burro d'arachidi","q":"20 g","note":"","g":"grassi"},{"n":"Banana","q":"1","note":"","g":"frutta"}],"sp-yogurt":[{"n":"Yogurt greco","q":"200 g","note":"","g":"latticini"},{"n":"Noci","q":"30 g","note":"","g":"grassi"},{"n":"Frutto","q":"1","note":"","g":"frutta"}],"sp-shake":[{"n":"Latte","q":"300 ml","note":"","g":"latticini"},{"n":"Avena","q":"50 g","note":"","g":"cereali"},{"n":"Burro d'arachidi","q":"20 g","note":"","g":"grassi"},{"n":"Banana","q":"1","note":"","g":"frutta"},{"n":"Frullati","q":"","note":"","g":""}],"ce-tofu":[{"n":"Tofu","q":"200 g","note":"","g":"proteine"},{"n":"Patate al microonde","q":"300 g","note":"","g":"cereali"},{"n":"Pane","q":"50 g","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-uova":[{"n":"Uova","q":"4","note":"frittata di verdure in padella","g":"proteine"},{"n":"Patate al microonde","q":"300 g","note":"","g":"cereali"},{"n":"Pane","q":"50 g","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-ceci":[{"n":"Ceci in padella con spezie","q":"1 barattolo","note":"","g":"proteine"},{"n":"Spinaci","q":"","note":"","g":"verdura"},{"n":"Uova","q":"2","note":"","g":"proteine"},{"n":"Pane","q":"80 g","note":"","g":"cereali"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-fiocchi":[{"n":"Fiocchi di latte","q":"200 g","note":"","g":"latticini"},{"n":"Uovo","q":"1","note":"","g":"proteine"},{"n":"Pane","q":"120 g","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-dal":[{"n":"Lenticchie rosse secche","q":"80 g","note":"","g":"proteine"},{"n":"Riso","q":"80 g","note":"","g":"cereali"},{"n":"Curcuma","q":"","note":"cumino, zenzero, un po' di passata","g":""},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-seitan":[{"n":"Seitan alla piastra","q":"150 g","note":"","g":"proteine"},{"n":"Patate al microonde","q":"300 g","note":"","g":"cereali"},{"n":"Pane","q":"50 g","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-stracchino":[{"n":"Stracchino","q":"100 g","note":"","g":"latticini"},{"n":"Pane","q":"100 g","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}],"ce-burger":[{"n":"Hamburger di ceci o di lenticchie","q":"2","note":"dal freezer","g":"proteine"},{"n":"Patate o pane","q":"","note":"","g":"cereali"},{"n":"Verdura di stagione","q":"300 g","note":"","g":"verdura"},{"n":"Olio extravergine","q":"1 cucchiaio","note":"non si pesa","g":"grassi"},{"n":"Frutto di stagione","q":"1","note":"","g":"frutta"}]};
const capF = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function ingOf(r) {
  if (r.rows) return r.rows.map((x) => ({ n: x.n || x.name, q: x.q || (x.g ? `${x.g} g` : ''), note: x.note || '', g: x.k || kOfName(x.n || x.name) }));
  if (ING[r.id]) return ING[r.id].map((x) => ({ ...x, g: x.g || 'altro' }));
  return (r.ing || []).map((t) => { const m = /^\s*(\d+(?:[.,]\d+)?\s*(?:g|ml|kg)?)\s*(?:di\s+)?(.*)$/i.exec(t); const n = capF(m ? m[2] : t); return { n, q: m ? m[1].replace(/\s+/g, ' ') : '', note: '', g: kOfName(n) }; });
}
// =============================================================================
// GLI INGREDIENTI E LA SPESA — accanto a ogni ingrediente un cerchio:
//   ✓ verde   = è nella lista della spesa ed è barrato (l'hai preso: c'è)
//   ? giallo  = è nella lista ma non barrato (lo devi ancora prendere) — solo informativo, non lo metti tu
//   ✕ rosso   = manca: è in «Cosa manca» nella spesa
//   vuoto     = non sappiamo
// Toccando: vuoto o ? → manca (rosso); manca → c'è (verde, e si barra da solo nella lista); c'è → manca…
// Tenendo premuto un ingrediente: «Sta per finire» (una categoria a parte nella spesa).
// =============================================================================
SP.low ||= [];
const normN = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const sameFood = (a0, b0) => { const a = normN(a0); const b = normN(b0); if (!a || !b) return false; if (a === b) return true; if (a.length > 3 && b.length > 3 && (a.includes(b) || b.includes(a))) return true; const f = findFood(a0)?.n; return Boolean(f && findFood(b0)?.n === f); };
const listItemOf = (n) => SP.items.find((i) => sameFood(i.name, n));
function pantryOf(n) {
  if (SP.miss.some((m) => sameFood(m, n))) return 'no';
  const it = listItemOf(n); if (it) return it.done ? 'ok' : 'q';
  return '';
}
const isLow = (n) => SP.low.some((m) => sameFood(m, n));
function pantrySet(n, to) {
  const it = listItemOf(n); const g = kOfName(n);
  if (to === 'no') { if (it) SP.items = SP.items.filter((x) => x !== it); if (!SP.miss.some((m) => sameFood(m, n))) SP.miss.push(n); }
  else { SP.miss = SP.miss.filter((m) => !sameFood(m, n)); if (it) it.done = true; else { ensureAggiunti(); SP.items.push({ id: `u${++SUID}`, name: n, qty: '', area: 'aggiunti', shop: '', pref: '', done: true, from: GROUP_AREA[g] || 'altro' }); } }
  saveSP();
}
const PT_IC = { ok: ['check', 'C\'è'], q: ['', 'Nella lista, da prendere'], no: ['x', 'Manca'], '': ['', 'Non lo sappiamo: tocca per segnare'] };
const ptagHTML = (n) => { const st = pantryOf(n); return `<button type="button" class="ptag ${st || 'none'} tap" data-act="panT" data-n="${esc(n)}" aria-label="${esc(n)}: ${PT_IC[st][1]}">${st === 'ok' ? ic('check', 15, 2.8) : st === 'no' ? ic('x', 14, 2.8) : st === 'q' ? '<b>?</b>' : ''}</button>`; };
function ingTiles(r) {
  return `<div class="ingts">${ingOf(r).map((x) => `<div class="ingt" data-r="20" data-ing="${esc(x.n)}"><span class="ingt-main">${kdot(x.g)}
      <span class="ingt-t"><b>${esc(x.n)}</b>${x.q || x.note ? `<small>${esc([x.q, x.note].filter(Boolean).join(' · '))}</small>` : ''}${isLow(x.n) ? `<em class="low">${ic('clock', 11, 2.4)}Sta per finire</em>` : ''}</span></span>
      ${ptagHTML(x.n)}</div>`).join('')}</div>`;
}
// la ricetta: una card con due schede, Ingredienti e Preparazione (i passi uno per riquadro, numerati)
function recipeSec(r, key) {
  const n = ingOf(r).length; const tab = ui.rtab || 'ingr';
  const steps = (r.how || '').split(/(?<=\.)\s+(?=[A-ZÀ-Ú])/).filter(Boolean);
  const nMiss = ingOf(r).filter((x) => SP.miss.includes(x.n)).length;
  const body = tab === 'how'
    ? `${steps.length ? `<ol class="steps">${steps.map((t, i) => `<li data-r="18"><span class="sn num">${i + 1}</span><span>${esc(t)}</span></li>`).join('')}</ol>` : '<p class="how">Si mette insieme al momento: non serve cucinare.</p>'}
      ${r.note ? `<p class="tip" data-r="18">${ic('bolt', 16, 2)}<span>${esc(r.note)}</span></p>` : ''}`
    : ingTiles(r);
  return `<section class="mr-sec recipe" data-r="28"><div class="seg-w full">${segHTML('rtab', [`Ingredienti · ${n}`, `Preparazione${r.min ? ` · ${r.min}'` : ''}`], tab === 'how' ? `Preparazione${r.min ? ` · ${r.min}'` : ''}` : `Ingredienti · ${n}`)}</div><div class="recipe-b">${body}</div></section>`;
}

// =============================================================================
// Foto e video di un piatto: la prima prende il posto del colore e del piatto finto
// nella card (con una sfumatura scura sotto, per leggere nome e numeri); i video stanno
// davanti alle foto. Se sono più di una: anteprime in basso, e scorrendo di lato una passa
// davanti all'altra. In alto a destra si apre a tutto schermo. Con la matita (modifica):
// aggiungi, cambia, elimina; eliminata l'ultima torna il colore col suo piatto.
// Le foto restano sul telefono (rimpicciolite); i video per ora valgono finché l'app è aperta.
// =============================================================================
const FOTO = load('livness-foto', {}); // vecchie foto singole: diventano la prima foto della galleria
const MEDIA = load('livness-media', {});
Object.entries(FOTO).forEach(([k, src]) => { if (!MEDIA[k]) MEDIA[k] = [{ t: 'img', src }]; });
const VIDEO = {}; // i video di questa sessione
const mediaOf = (key) => [...(VIDEO[key] || []), ...(MEDIA[key] || [])];
const saveMedia = () => save('livness-media', MEDIA);
const mIdx = {}; // quale foto stai guardando, per ogni piatto
function photoBox() { return ''; }
function readImage(file) {
  return new Promise((ok) => { const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = () => ok(null); img.src = url; });
}
async function addMedia(files, key, replaceAt = null) {
  const first = !mediaOf(key).length;
  for (const f of [...files]) {
    if (f.type.startsWith('video/')) { const v = { t: 'video', src: URL.createObjectURL(f) }; VIDEO[key] ||= []; VIDEO[key].push(v); continue; }
    const src = await readImage(f); if (!src) continue; MEDIA[key] ||= []; MEDIA[key].push(key.startsWith('meal:') ? { t: 'img', src, d: calToday(), slot: key.slice(5) } : { t: 'img', src });
  }
  if (replaceAt != null) { delMedia(key, replaceAt, true); }
  try { saveMedia(); } catch {}
  mIdx[key] = 0;
  if (key.startsWith('meal:') && first) { const m = meal(key.slice(5)); if (m.status !== 'eaten') toggleEat(m.slot); toast('Foto salvata · +10 punti'); } else toast(replaceAt != null ? 'Cambiata' : 'Aggiunta al piatto');
  refreshMediaSheet(); fullRender(); RENDER[part]();
}
function delMedia(key, i, quiet) {
  const vids = VIDEO[key] || [];
  if (i < vids.length) vids.splice(i, 1); else (MEDIA[key] || []).splice(i - vids.length, 1);
  if (MEDIA[key] && !MEDIA[key].length) delete MEDIA[key];
  delete FOTO[key]; save('livness-foto', FOTO); saveMedia();
  mIdx[key] = Math.max(0, Math.min(i, mediaOf(key).length - 1));
  if (!quiet) { toast(mediaOf(key).length ? 'Eliminata' : 'Eliminata: torna il piatto disegnato'); renderDetail(); RENDER[part](); }
}
const detKey = () => (DET.kind === 'create' ? ui.cr.mkey : DET.kind === 'meal' ? `meal:${DET.id}` : DET.kind === 'post' ? `post:${DET.id}` : `dish:${detDishId()}`);
// la card del dettaglio con le foto: si veste dopo essere stata disegnata
function openViewer() {
  const key = detKey(); const list = mediaOf(key); let i = mIdx[key] || 0;
  let v = $('#viewer'); if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="viewer" id="viewer" role="dialog" aria-modal="true" aria-label="Foto e video"></div>'); v = $('#viewer'); }
  const draw = () => { v.innerHTML = `<button type="button" class="vw-x tap" data-act="vClose" aria-label="Chiudi">${ic('x', 20, 2.2)}</button>
    <div class="vw-m">${list[i].t === 'video' ? `<video src="${list[i].src}" controls autoplay playsinline></video>` : `<img src="${list[i].src}" alt="">`}</div>
    ${list.length > 1 ? `<div class="vw-n num">${i + 1} di ${list.length}</div>` : ''}`; };
  draw(); v.classList.add('on'); v.dataset.n = list.length;
  v.onpointerdown = (e) => { v._x = e.clientX; };
  v.onpointerup = (e) => { const dx = e.clientX - (v._x ?? e.clientX); if (Math.abs(dx) > 50 && list.length > 1) { i = (i + (dx < 0 ? 1 : -1) + list.length) % list.length; mIdx[key] = i; draw(); } };
}
// condividere il piatto: il menu del telefono, oppure il testo copiato
async function sharePlate() {
  const r = DET.kind === 'post' ? allPosts().find((p) => p.id === DET.id) : (R[detDishId()] || dishById(detDishId()));
  const text = `${r.name} · ${fmtK(r.kcal)} kcal, ${r.prot} g di proteine${r.min ? `, ${r.min} minuti` : ''} — da LIVnESS`;
  try { if (navigator.share) { await navigator.share({ title: r.name, text }); return; } await navigator.clipboard.writeText(text); toast('Copiato: incollalo dove vuoi'); }
  catch { toast('Condivisione annullata'); }
}

// =============================================================================
// I piatti del piano si possono modificare: la tua versione vale ovunque (e si torna a quella del piano)
// =============================================================================
const EDITS = load('livness-modifiche', {});
const ORIG = {};
function applyEdits() { Object.entries(EDITS).forEach(([id, e]) => { if (!R[id]) return; ORIG[id] ||= { ...R[id] }; Object.assign(R[id], ORIG[id], e, { edited: true }); }); }
function sheetEditPlan(id) {
  const r = R[id]; ui.ep = { id, rows: ingOf(r).map((x) => ({ ...x })) };
  openSheet({ title: 'Modifica il piatto', sub: 'Piatto del piano: la tua versione vale ovunque', body: editPlanBody() });
}
function editPlanBody() {
  const r = R[ui.ep.id];
  return `<div id="ep-b">${pbox('Come si chiama', `<input class="input" id="ep-n" maxlength="60" value="${esc(ui.ep.name ?? r.name)}" aria-label="Nome del piatto">`)}
    <p class="f-lab">Ingredienti</p><div class="ingts">${ui.ep.rows.map((x, i) => `<div class="ingt" data-r="20"><span class="ingt-main">${kdot(x.g)}<span class="ingt-t"><input class="input" value="${esc(x.n)}" data-ep="${i}" data-f="n" aria-label="Ingrediente"><input class="input q" value="${esc(x.q)}" data-ep="${i}" data-f="q" placeholder="Quanto" aria-label="Quantità"></span></span>
      <button type="button" class="sub-x rm-x tap" data-act="epDel" data-i="${i}" aria-label="Togli ${esc(x.n)}">${ic('x', 15, 2)}</button></div>`).join('')}</div>
    <div class="ing-add" style="margin-top:8px"><input class="input" id="ep-f" list="foods" placeholder="Aggiungi un ingrediente" autocomplete="off"><input class="input g" id="ep-q" placeholder="g" aria-label="Quantità"><button type="button" class="ib tap" data-r="14" data-act="epAdd" aria-label="Aggiungi">${ic('plus', 20, 2.2)}</button></div>
    ${pbox('Come si fa', `<textarea class="input" id="ep-h" rows="4" aria-label="Come si fa">${esc(ui.ep.how ?? r.how ?? '')}</textarea>`)}
    <p class="sub" style="margin:4px 2px">Calorie e proteine restano quelle del piano: chiedi al nutrizionista se cambi molto.</p>
    <button type="button" class="btn green block tap" data-r="20" data-act="epSave">${ic('check', 18, 2.2)}Salva le modifiche</button>
    ${r.edited ? `<button type="button" class="btn tonal block tap" data-r="20" data-act="epReset">${ic('undo', 18, 2)}Torna al piatto del piano</button>` : ''}
    <datalist id="foods">${FOODS.filter((f) => f.g !== 'fuori').map((f) => `<option value="${esc(f.n)}">`).join('')}</datalist></div>`;
}
const epKeep = () => { ui.ep.name = $('#ep-n')?.value ?? ui.ep.name; ui.ep.how = $('#ep-h')?.value ?? ui.ep.how; $$('[data-ep]').forEach((i) => { ui.ep.rows[Number(i.dataset.ep)][i.dataset.f] = i.value; }); };
function refreshEP() { epKeep(); const sh = $('#sheet'); const y = sh.scrollTop; $('#ep-b').outerHTML = editPlanBody(); $('#ep-b').style.animation = 'none'; sqScan(sh); sh.scrollTop = y; }

// =============================================================================
// Il dettaglio: in alto, accanto alla campanella, «Modifica» e «Preferiti»
// =============================================================================
const favOf = () => (DET.kind === 'post' ? PL.saved.includes(DET.id) : (PL.fav || []).includes(detDishId()));
function detDishId() { if (DET.kind === 'meal') return meal(DET.id).dish; if (DET.kind === 'day') return dayPlan(DET.wd).find((x) => x.slot === DET.id).dish; return DET.id; }
function detActions() {
  // creando o modificando un piatto: accanto alla campanella «Salva» (largo due posti: il box resta uguale)
  // creando o modificando un piatto: campanella, spunta (salva), tre puntini (elimina)
  // creando un piatto: in alto al centro «Salva e archivia» (resta tra i tuoi piatti, senza pubblicarlo), in basso nella
  // barra «Pubblica» (lo salva e lo mette nella community). Modificando un piatto del piano resta solo «Salva».
  // «Pubblica» nel piatto solo se ci sei arrivato dalla community (piatto già esistente da pubblicare)
  if (DET.kind === 'dish') { const r = PL.mine.find((x) => x.id === DET.id); nbPub(Boolean(r) && ui.pubDish === r.id && !PL.posts.some((p) => p.from === r.id), 'dishPub', 'Pubblica'); }
  // creando un piatto DALLA COMMUNITY: in basso «Pubblica», in alto «Salva e archivia». Creandolo nei PIATTI non si
  // pubblica niente: in basso «Salva» (resta nei tuoi piatti), in alto le foto e gli altri comandi.
  const fromComm = DET.kind === 'create' && Boolean(ui.pubAfter) && !ui.cr?.plan;
  if (DET.kind === 'create') nbPub(true, fromComm ? 'crPub' : 'crSave', fromComm ? 'Pubblica' : 'Salva');
  if (DET.kind === 'create') { setTopActions([fromComm ? { ic: 'archive', label: 'Salva e archivia: resta tra i tuoi piatti, senza pubblicarlo', act: 'crArch' } : { ic: 'camera', label: 'Foto e video', act: 'mManage' }, { ic: 'more', label: 'Altro: elimina', act: 'crMore' }], false); return; }
  if (DET.kind === 'post') { setTopActions([{ ic: 'star', label: favOf() ? 'Togli dai salvati' : 'Salva', act: 'detFav', on: favOf() }, { ic: 'archive', label: (PL.hidden || []).includes(DET.id) ? 'Togli dalle archiviate' : 'Archivia', act: 'detArch', on: (PL.hidden || []).includes(DET.id) }], false); return; }
  setTopActions([{ ic: 'camera', label: 'Foto e video', act: 'mManage' }, { ic: 'more', label: 'Altro: preferiti, modifica, condividi', act: 'detMore' }], false);
}
// =============================================================================
// Dieta · i pasti in una sezione: Piatti (il menu del giorno, con la settimana) oppure
// Ingredienti (cosa puoi mettere in ogni pasto, gruppo per gruppo)
// =============================================================================
const MEALFOODS = {"pre":{"rule":"Appena sveglio, solo nei giorni di palestra al mattino","groups":[{"label":"Da bere","foods":[["Caffè","1 tazzina"],["Latte","200 ml"]]},{"label":"Da mangiare (uno)","foods":[["Fette biscottate","2"],["Yogurt greco","80 g","3–4 cucchiai"],["Pane","1 fetta"]]},{"label":"Per insaporire","foods":[["Miele","1 cucchiaino"],["Burro d'arachidi","un velo"]]}],"note":"Mai zucchero da solo a stomaco vuoto"},"colazione":{"rule":"Uno per gruppo · caffè compreso","groups":[{"label":"Cereali","foods":[["Fiocchi d'avena","80–90 g"],["Pane","100 g"]]},{"label":"Latte, yogurt o uova","foods":[["Latte","300 ml","parzialmente scremato o intero"],["Yogurt greco bianco","250 g","0–2% di grassi, l'intero va bene"],["Uova","3","con un cucchiaino d'olio"]]},{"label":"Frutta secca","foods":[["Burro d'arachidi","20 g","un cucchiaio raso"],["Noci","15 g","circa 3"],["Mandorle","10"]]},{"label":"Frutta","foods":[["Mela o pera","150 g"],["Banana","1"],["Un frutto di stagione","1"]]},{"label":"In più","foods":[["Cioccolato fondente","10 g","un quadratino"],["Miele","1 cucchiaino"],["Cannella","a piacere"],["Caffè","1 tazzina"]]}]},"pranzo":{"rule":"Carboidrato + proteina + verdura + olio · poi un frutto","groups":[{"label":"Carboidrato","foods":[["Pasta","150–170 g"],["Riso","150 g"],["Pasta di lenticchie + pasta","100 g + 120 g","2–3 volte a settimana"],["Pane","150 g","per il panino"]]},{"label":"Proteina","foods":[["Ceci","1 barattolo","240 g sgocciolati"],["Soia granulare","40 g","pesata secca"],["Tofu","200 g"],["Uova sode","3"],["Hummus","3–4 cucchiai","nel panino"]]},{"label":"Verdura di stagione","foods":[["Broccoli, cavolfiore, verza, zucca, finocchio, spinaci, cavolo nero","150–200 g"]]},{"label":"Condimenti","foods":[["Olio extravergine","1 cucchiaio","non si pesa"],["Parmigiano","10 g","un cucchiaio"],["Spezie ed erbe","libere"]]},{"label":"Dopo pranzo","foods":[["Un frutto di stagione","1"]]}]},"spuntino":{"rule":"Uno dei pronti, oppure uno per gruppo","groups":[{"label":"Pronto","foods":[["Herboxa Complete Food","90 g","in acqua, o in 250 ml di latte nei giorni di fame"]]},{"label":"Base","foods":[["Pane","80 g"],["Yogurt greco","200 g"],["Latte","300 ml","con 50 g d'avena, frullato"]]},{"label":"Frutta secca","foods":[["Burro d'arachidi","20 g"],["Noci","30 g"],["Frutta secca","una manciata"]]},{"label":"Frutta","foods":[["Banana","1"],["Un frutto di stagione","1"]]}],"note":"Mai gallette di riso o zucchero da soli"},"cena":{"rule":"Verdura + una proteina + un carboidrato + olio · poi un frutto","groups":[{"label":"Verdura di stagione","foods":[["Spinaci, verza, broccoli, cavolfiore, finocchio…","300 g"]]},{"label":"Proteina","foods":[["Tofu","200 g"],["Uova","4","in frittata"],["Ceci + uova","1 barattolo + 2"],["Fiocchi di latte + uovo","200 g + 1","1–2 volte a settimana"],["Lenticchie rosse","80 g","secche, nel dal"],["Seitan","150 g","quando è in offerta"],["Hamburger di ceci o lenticchie","2","dal freezer"],["Stracchino","100 g","massimo 1–2 volte a settimana"]]},{"label":"Carboidrato","foods":[["Patate + pane","300 g + 50 g"],["Pane","80–120 g"],["Riso","80 g","col dal"]]},{"label":"Condimenti","foods":[["Olio extravergine","1 cucchiaio","non si pesa"],["Spezie ed erbe","libere"]]},{"label":"Dopo cena","foods":[["Un frutto di stagione","1"]]}]}};
function renderPasti(dir = 0) {
  const ingr = ui.dview === 'ingr';
  // Piatti (il menu) o Ingredienti (cosa ci puoi mettere): due icone, non due parole larghe
  keepSegs($('#pasti-seg'), () => { $('#pasti-seg').innerHTML = `<div class="seg ico-seg" role="group" data-seg="dview" aria-label="Vedi i piatti o gli ingredienti"><span class="seg-ind" aria-hidden="true"></span>${[['Piatti', 'plate'], ['Ingredienti', 'list']].map(([v, i]) => `<button type="button" class="tap" data-act="seg" data-name="dview" data-v="${v}" aria-pressed="${(v === 'Ingredienti') === ingr}" aria-label="${v}" title="${v}">${ic(i, 20, 2)}</button>`).join('')}</div>`; });
  $('#week').hidden = ingr;
  if (ingr) {
    $('#dm-t').textContent = 'I tuoi pasti'; $('#dm-sub').textContent = 'Cosa puoi mettere in ogni pasto';
    $('#dmeals').innerHTML = ['colazione', 'pranzo', 'spuntino', 'cena'].map((slot) => { const M = MEALFOODS[slot]; const open = ui.mfOpen === slot;
      return `<div class="mf ${open ? 'open' : ''}" data-r="24"><button type="button" class="mf-h" data-act="mfOpen" data-slot="${slot}" aria-expanded="${open}">
          <img src="${plateFor(slot)}" alt="" width="48" height="48"><span class="grow"><b>${SLOT_L[slot]}</b><small>${esc(M.rule)}</small></span><span class="chev">${ic('chevD', 18, 2)}</span></button>
        ${open ? `<div class="mf-b">${M.groups.map((g) => `<p class="f-lab">${esc(g.label)}</p>${g.foods.map(([n, qq, note]) => `<div class="mf-r"><span class="grow"><b>${esc(n)}</b>${note ? `<small>${esc(note)}</small>` : ''}</span><span class="q">${esc(qq)}</span></div>`).join('')}`).join('')}
          ${M.note ? `<p class="tip" data-r="18">${ic('x', 15, 2.4)}<span>${esc(M.note)}</span></p>` : ''}</div>` : ''}</div>`; }).join('');
    sqScan($('#pasti')); refreshSegs($('#pasti'));
  } else { renderDay(dir); refreshSegs($('#pasti')); }
  $('#dm-add').hidden = ingr || S.wd !== TODAY_WD;
}

// =============================================================================
// Piatti: le categorie grandi in alto (con la foto), «Hai fame?» richiudibile
// =============================================================================
// gli archiviati (scorrendo il piatto: Archivia) stanno solo nella loro categoria, in fondo
const notArch = (r) => !(PL.arch || []).includes(r.id);
const PCATS2 = [['', 'Tutti', 'tutti', notArch], ['creati', 'Creati da me', 'creati', (r) => notArch(r) && r.mine], ['preferiti', 'Preferiti', 'salvati', (r) => notArch(r) && (PL.fav || []).includes(r.id)],
  ['colazione', 'Colazione', 'colazione', (r) => notArch(r) && r.slot === 'colazione'], ['pranzo', 'Pranzo', 'pranzo', (r) => notArch(r) && r.slot === 'pranzo'], ['spuntino', 'Spuntini', 'spuntini', (r) => notArch(r) && r.slot === 'spuntino'], ['cena', 'Cena', 'cena', (r) => notArch(r) && r.slot === 'cena'],
  ['archiviati', 'Archiviati', 'creati', (r) => !notArch(r)]];
const CCATS2 = [['', 'Per te', 'community', () => true], ['pubblicati', 'Creati da me', 'creati', (p) => p.mine], ['salvati', 'Preferiti', 'salvati', (p) => PL.saved.includes(p.id)], ['colazione', 'Colazione', 'colazione', (p) => p.slot === 'colazione'],
  ['pranzo', 'Pranzo', 'pranzo', (p) => p.slot === 'pranzo'], ['spuntino', 'Spuntini', 'spuntini', (p) => p.slot === 'spuntino'], ['cena', 'Cena', 'cena', (p) => p.slot === 'cena']];
const catCards = (cats, list, cur, act) => `<div class="cats">${cats.map(([k, l, img, f]) => `<button type="button" class="cat tap tap-soft ${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}"><span class="ph" data-r="26"><span class="im" data-r="23" style="background-image:url('immagini/categorie/${img}.jpg')"></span></span><span class="cat-t"><b>${l}</b><small class="num">${list.filter(f).length}</small></span></button>`).join('')}</div>`;
function craveClosed() {
  const slot = ui.crave || nextMeal()?.slot || slotNow();
  return `<button type="button" class="crave-h" data-act="craveOpen" aria-expanded="false"><img src="${plateFor(slot)}" alt="" width="56" height="56">
    <span class="grow"><b>${SLOT_Q[slot]}</b><small>${CRAVE_SUB}</small></span><span class="chev-c">${ic('chevD', 18, 2.2)}</span></button>`;
}

// =============================================================================
// Crea un piatto: i gruppi del pasto (come nel piano). Ogni gruppo si apre e mostra cosa ci
// puoi mettere, già con i grammi giusti per te; quando un gruppo è pieno diventa grigio.
// =============================================================================
const POKE = {"colazione":[{"key":"cereali","label":"Cereali, pane e patate","max":1,"foods":[{"n":"Pasta","g":85},{"n":"Biscotti secchi","g":65},{"n":"Cornetto","g":75},{"n":"Cracker","g":70},{"n":"Fette biscottate","g":75},{"n":"Fette di pane integrale","g":120},{"n":"Fiocchi d'avena","g":80},{"n":"Gallette di riso","g":80},{"n":"Grissini","g":75},{"n":"Pane","g":115},{"n":"Pangrattato","g":75},{"n":"Pasta di lenticchie rosse","g":90},{"n":"Patate","g":395},{"n":"Riso","g":85}]},{"key":"latticini","label":"Latte e latticini","max":1,"foods":[{"n":"Yogurt greco bianco","g":250},{"n":"Fiocchi di latte","g":215},{"n":"Latte parzialmente scremato","g":720},{"n":"Mozzarella","g":130},{"n":"Parmigiano","g":75},{"n":"Ricotta","g":265},{"n":"Stracchino","g":130},{"n":"Yogurt alla frutta","g":675}]},{"key":"grassi","label":"Grassi e frutta secca","max":2,"foods":[{"n":"Olio extravergine","g":5},{"n":"Burro d'arachidi","g":10},{"n":"Cioccolato fondente","g":10},{"n":"Mandorle","g":10},{"n":"Miele","g":20},{"n":"Noci","g":10}]},{"key":"frutta","label":"Frutta","max":1,"foods":[{"n":"Mela","g":200},{"n":"Arancia","g":220},{"n":"Banana","g":120}]},{"key":"verdura","label":"Verdura","max":1,"foods":[{"n":"Verdura di stagione","g":200},{"n":"Broccoli","g":145},{"n":"Carota","g":120},{"n":"Cavolfiore","g":200},{"n":"Finocchio","g":160},{"n":"Passata di pomodoro","g":165},{"n":"Spinaci","g":215},{"n":"Verza","g":200},{"n":"Zucca","g":190}]}],"pranzo":[{"key":"cereali","label":"Cereali, pane e patate","max":1,"foods":[{"n":"Pasta","g":150},{"n":"Biscotti secchi","g":120},{"n":"Cornetto","g":135},{"n":"Cracker","g":130},{"n":"Fette biscottate","g":135},{"n":"Fette di pane integrale","g":220},{"n":"Fiocchi d'avena","g":145},{"n":"Gallette di riso","g":145},{"n":"Grissini","g":135},{"n":"Pane","g":205},{"n":"Pangrattato","g":135},{"n":"Pasta di lenticchie rosse","g":160},{"n":"Patate","g":705},{"n":"Riso","g":150}]},{"key":"proteine","label":"Proteine: legumi, uova, carne, pesce","max":1,"foods":[{"n":"Ceci in barattolo (sgocciolati)","g":240},{"n":"Bresaola","g":55},{"n":"Hamburger di legumi","g":210},{"n":"Hummus","g":210},{"n":"Lenticchie rosse secche","g":65},{"n":"Petto di pollo","g":75},{"n":"Prosciutto crudo","g":65},{"n":"Salmone","g":85},{"n":"Seitan","g":65},{"n":"Soia granulare (secca)","g":35},{"n":"Tofu","g":130},{"n":"Tonno al naturale","g":65},{"n":"Uova","g":135}]},{"key":"latticini","label":"Latte e latticini","max":1,"foods":[{"n":"Yogurt greco bianco","g":170},{"n":"Fiocchi di latte","g":145},{"n":"Latte parzialmente scremato","g":490},{"n":"Mozzarella","g":90},{"n":"Parmigiano","g":50},{"n":"Ricotta","g":180},{"n":"Stracchino","g":90},{"n":"Yogurt alla frutta","g":460}]},{"key":"grassi","label":"Grassi e frutta secca","max":1,"foods":[{"n":"Olio extravergine","g":10},{"n":"Burro d'arachidi","g":15},{"n":"Cioccolato fondente","g":15},{"n":"Mandorle","g":15},{"n":"Miele","g":30},{"n":"Noci","g":15}]},{"key":"frutta","label":"Frutta","max":1,"foods":[{"n":"Mela","g":135},{"n":"Arancia","g":150},{"n":"Banana","g":80}]},{"key":"verdura","label":"Verdura","max":1,"foods":[{"n":"Verdura di stagione","g":315},{"n":"Broccoli","g":225},{"n":"Carota","g":190},{"n":"Cavolfiore","g":315},{"n":"Finocchio","g":250},{"n":"Passata di pomodoro","g":260},{"n":"Spinaci","g":335},{"n":"Verza","g":315},{"n":"Zucca","g":295}]}],"spuntino":[{"key":"latticini","label":"Latte e latticini","max":1,"foods":[{"n":"Yogurt greco bianco","g":200},{"n":"Fiocchi di latte","g":170},{"n":"Latte parzialmente scremato","g":575},{"n":"Mozzarella","g":105},{"n":"Parmigiano","g":60},{"n":"Ricotta","g":210},{"n":"Stracchino","g":105},{"n":"Yogurt alla frutta","g":540}]},{"key":"grassi","label":"Grassi e frutta secca","max":1,"foods":[{"n":"Olio extravergine","g":20},{"n":"Burro d'arachidi","g":30},{"n":"Cioccolato fondente","g":30},{"n":"Mandorle","g":30},{"n":"Miele","g":60},{"n":"Noci","g":30}]},{"key":"frutta","label":"Frutta","max":1,"foods":[{"n":"Mela","g":150},{"n":"Arancia","g":165},{"n":"Banana","g":90}]}],"cena":[{"key":"cereali","label":"Cereali, pane e patate","max":1,"foods":[{"n":"Pasta","g":100},{"n":"Biscotti secchi","g":80},{"n":"Cornetto","g":90},{"n":"Cracker","g":85},{"n":"Fette biscottate","g":90},{"n":"Fette di pane integrale","g":145},{"n":"Fiocchi d'avena","g":95},{"n":"Gallette di riso","g":95},{"n":"Grissini","g":90},{"n":"Pane","g":135},{"n":"Pangrattato","g":90},{"n":"Pasta di lenticchie rosse","g":105},{"n":"Patate","g":470},{"n":"Riso","g":100}]},{"key":"proteine","label":"Proteine: legumi, uova, carne, pesce","max":1,"foods":[{"n":"Ceci in barattolo (sgocciolati)","g":230},{"n":"Bresaola","g":50},{"n":"Hamburger di legumi","g":200},{"n":"Hummus","g":200},{"n":"Lenticchie rosse secche","g":60},{"n":"Petto di pollo","g":70},{"n":"Prosciutto crudo","g":60},{"n":"Salmone","g":80},{"n":"Seitan","g":60},{"n":"Soia granulare (secca)","g":35},{"n":"Tofu","g":125},{"n":"Tonno al naturale","g":60},{"n":"Uova","g":130}]},{"key":"grassi","label":"Grassi e frutta secca","max":1,"foods":[{"n":"Olio extravergine","g":10},{"n":"Burro d'arachidi","g":15},{"n":"Cioccolato fondente","g":15},{"n":"Mandorle","g":15},{"n":"Miele","g":30},{"n":"Noci","g":15}]},{"key":"frutta","label":"Frutta","max":1,"foods":[{"n":"Mela","g":150},{"n":"Arancia","g":165},{"n":"Banana","g":90}]},{"key":"verdura","label":"Verdura","max":1,"foods":[{"n":"Verdura di stagione","g":300},{"n":"Broccoli","g":220},{"n":"Carota","g":180},{"n":"Cavolfiore","g":300},{"n":"Finocchio","g":240},{"n":"Passata di pomodoro","g":250},{"n":"Spinaci","g":325},{"n":"Verza","g":300},{"n":"Zucca","g":285}]}]};
const GKEY = { 'Cereali, pane e patate': 'cereali', 'Proteine: legumi, uova, carne, pesce': 'proteine', 'Latte e latticini': 'latticini', 'Grassi e frutta secca': 'grassi', Frutta: 'frutta', Verdura: 'verdura' };
function pokeBody() {
  const groups = POKE[ui.cr.slot] || [];
  return groups.map((g) => { const k = GKEY[g.label] || g.key; const picked = ui.cr.rows.filter((r) => g.foods.some((f) => f.n === r.name)).length; const full = picked >= g.max; const open = ui.cr.open === g.label;
    return `<div class="pg ${open ? 'open' : ''}" data-r="22"><button type="button" class="pg-h" data-act="crG" data-g="${esc(g.label)}" aria-expanded="${open}">${kdot(k, 40)}<span class="grow"><b>${esc(g.label)}</b><small class="num">${picked ? `${picked} ${picked === 1 ? 'scelto' : 'scelti'}` : `Nel piano: ${g.max}`}</small></span><span class="chev">${ic('chevD', 18, 2)}</span></button>
      ${open ? `<div class="pg-b chips sm">${g.foods.map((f) => { const on = ui.cr.rows.some((r) => r.name === f.n); return `<button type="button" class="chip tap ${on ? 'on' : ''}" data-act="crPick" data-n="${esc(f.n)}" data-g="${f.g}" aria-pressed="${on}" aria-label="${on ? `Togli ${esc(f.n)}` : `Aggiungi ${esc(f.n)}`}">${esc(f.n)}<span class="n">${f.g} g</span>${on ? `<span class="cx">${ic('x', 12, 2.6)}</span>` : ''}</button>`; }).join('')}</div>` : ''}</div>`; }).join('');
}

// i tocchi delle parti rifatte: ritorna true se il tocco è suo
function onP5(el, d) {
  const segPick = () => { const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); liquid($('.seg-ind', segEl), el); };
  switch (d.act) {
    case 'seg':
      if (d.name === 'dview') { segPick(); ui.dview = d.v === 'Ingredienti' ? 'ingr' : 'piatti'; setTimeout(() => renderPasti(d.v === 'Ingredienti' ? 1 : -1), 220); return true; }
      if (d.name === 'rtab') { segPick(); ui.rtab = d.v.startsWith('Prep') ? 'how' : 'ingr'; setTimeout(() => { const old = $('#mreel .recipe'); if (!old) return; const tmp = document.createElement('div'); tmp.innerHTML = detailHTML(); const nw = $('.recipe', tmp); const body = $('.recipe-b', nw); $('.recipe-b', old).replaceWith(body); sqScan(old); if (!reduce) body.animate([{ opacity: 0, transform: `translateX(${ui.rtab === 'how' ? 18 : -18}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); }, 200); return true; }
      if (d.name === 'ptab') { segPick(); setTimeout(() => sheetPlaces(d.v === 'Reparti' ? 'area' : 'shop'), 120); return true; }
      if (d.name === 'pkSrc') { segPick(); ui.pk.src = d.v.startsWith('Creati') ? 'mine' : 'plan'; ui.pk.pick = null; setTimeout(refreshPick, 120); return true; }
      if (d.name === 'sview') { segPick(); ui.sview = { Reparto: 'areas', Tutto: 'all', Supermercato: 'shops' }[d.v]; ui.sedit = null; setTimeout(renderSpesa, 240); return true; }
      if (d.name === 'crSlot') { segPick(); ui.cr.slot = Object.keys(SLOT_L).find((k) => SLOT_L[k] === d.v); ui.cr.open = null; setTimeout(refreshCreate, 200); return true; }
      return false;
    case 'mfOpen': ui.mfOpen = ui.mfOpen === d.slot ? null : d.slot; renderPasti(); return true;
    case 'tick': {
      if (IDONE.has(d.k)) IDONE.delete(d.k); else IDONE.add(d.k);
      const on = IDONE.has(d.k); const t = el.closest('.ingt'); t.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on));
      $('.kdot', el).outerHTML = on ? `<span class="kdot ok" style="width:40px;height:40px">${ic('check', 18, 3)}</span>` : kdot(d.g || 'altro');
      if (on && !reduce) $('.kdot', el).animate([{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 500, easing: SPRING });
      return true;
    }
    case 'panT': { const cur = pantryOf(d.n); const to = cur === 'no' ? 'ok' : 'no'; pantrySet(d.n, to); const y = $('#mreel').scrollTop; renderDetail(); $('#mreel').scrollTop = y; const t2 = $(`#mreel .ptag[data-n="${CSS.escape(d.n)}"]`); if (t2 && !reduce) t2.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)', offset: 0.5 }, { transform: 'none' }], { duration: 500, easing: SPRING }); navigator.vibrate?.(8); toast(to === 'no' ? `${d.n}: in «Cosa manca» nella spesa` : `${d.n}: c'è, barrato nella lista`); return true; }
    case 'mRecipe': { const id = detDishId(); if (dishById(id)?.mine) sheetCreate(id); else sheetEditPlan(id); return true; }
    case 'mOpen': openViewer(); return true;
    case 'vClose': $('#viewer').classList.remove('on'); $$('#viewer video').forEach((v) => v.pause()); return true;
    case 'detShare': sharePlate(); return true;
    case 'detArch': { PL.hidden ||= []; const i = PL.hidden.indexOf(DET.id); if (i >= 0) PL.hidden.splice(i, 1); else PL.hidden.push(DET.id); savePL(); detActions(); toast(i < 0 ? 'Archiviato: lo ritrovi nelle archiviate' : 'Tornato nella community'); renderCommunity(); return true; }
    case 'detFav': {
      if (DET.kind === 'post') { const i = PL.saved.indexOf(DET.id); if (i >= 0) PL.saved.splice(i, 1); else PL.saved.push(DET.id); toast(i < 0 ? 'Nei tuoi preferiti' : 'Tolto dai preferiti'); }
      else { const id = detDishId(); const i = PL.fav.indexOf(id); if (i >= 0) PL.fav.splice(i, 1); else PL.fav.push(id); toast(i < 0 ? 'Nei tuoi preferiti' : 'Tolto dai preferiti'); }
      savePL(); detActions(); if (DET.kind === 'post') renderDetail();
      const b = $('#acts-ctx [data-act="detFav"] svg'); if (b && favOf() && !reduce) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)', offset: 0.4 }, { transform: 'none' }], { duration: 600, easing: SPRING });
      return true;
    }
    case 'epDel': epKeep(); ui.ep.rows.splice(Number(d.i), 1); refreshEP(); return true;
    case 'epAdd': { epKeep(); const n = $('#ep-f').value.trim(); if (!n) { $('#ep-f').focus(); return true; } const qq = $('#ep-q').value.trim(); ui.ep.rows.push({ n: findFood(n)?.n || capF(n), q: /^\d+$/.test(qq) ? `${qq} g` : qq, note: '', g: kOfName(n) }); refreshEP(); return true; }
    case 'epSave': { epKeep(); const id = ui.ep.id; EDITS[id] = { name: ui.ep.name || R[id].name, how: ui.ep.how, rows: ui.ep.rows.map((x) => ({ n: x.n, q: x.q, note: x.note, k: x.g })) }; save('livness-modifiche', EDITS); applyEdits(); closeSheet(); renderDetail(); RENDER[part](); toast('Piatto modificato: vale ovunque'); return true; }
    case 'epReset': { const id = ui.ep.id; delete EDITS[id]; save('livness-modifiche', EDITS); Object.assign(R[id], ORIG[id]); delete R[id].rows; delete R[id].edited; closeSheet(); renderDetail(); RENDER[part](); toast('Di nuovo il piatto del piano'); return true; }
    case 'sTog': sToggle(d.id); return true;
    case 'sDel': sDelete(d.id); return true;
    case 'sEditItem': sheetItem({ id: d.id }); return true;
    case 'sAssign': sheetAssign(d.id); return true; // il carrello: solo i supermercati, per spostarlo in un tocco
    case 'ptab': sheetPlaces(d.v); return true;
    case 'sEdit': ui.sedit = ui.sedit === d.g ? null : d.g; renderSpesa(); return true;
    case 'sAddIn': sheetItem({ area: d.area || 'altro', shop: d.shop || '' }); return true;
    case 'sName': reopen(() => sheetName(d.kind, d.k || '')); return true;
    case 'nmSave': {
      const l = $('#nm-v').value.trim(); if (!l) { $('#nm-v').focus(); return true; }
      if (d.kind === 'area') { const cur = SP.areas.find((a) => a.k === d.k); if (cur) cur.l = l; else SP.areas.push({ k: `mio${++SUID}`, l, i: 'list' }); }
      else { const cur = SP.shops.find((x) => x.k === d.k); if (cur) cur.l = l; else { addShop(l); ui.sview = 'shops'; } }
      saveSP(); closeSheet(); toast(d.k ? 'Nome salvato' : `«${l}» creato`); setTimeout(renderSpesa, 200); return true;
    }
    case 'placeDel': {
      if (el.closest('.rrow')) return false; // dalla scheda «Reparti e supermercati»: ci pensa il tocco di sempre
      if (d.kind === 'area') { const n = SP.items.filter((i) => i.area === d.k).length; SP.areas = SP.areas.filter((a) => a.k !== d.k); SP.items.forEach((i) => { if (i.area === d.k) i.area = 'altro'; }); if (!SP.areas.some((a) => a.k === 'altro')) SP.areas.push({ k: 'altro', l: 'Altro', i: 'list' }); toast(n ? `Reparto eliminato: ${n} ${n === 1 ? 'cosa va' : 'cose vanno'} in «Altro»` : 'Reparto eliminato'); }
      else { SP.shops = SP.shops.filter((x) => x.k !== d.k); SP.items.forEach((i) => { if (i.shop === d.k) i.shop = ''; }); toast('Supermercato eliminato: le sue cose restano nella lista'); }
      saveSP(); closeSheet(); ui.sedit = null; setTimeout(renderSpesa, 200); return true;
    }
    case 'craveOpen': toggleCrave(true); return true;
    case 'craveClose': toggleCrave(false); return true;
    case 'pCat': ui.pcat = d.v; renderPiatti(); return true;
    case 'cCat': ui.ccat = d.v; renderCommunity(); return true;
    case 'cTop': ui.ccat = 'top'; navPush(() => { if (ui.ccat === 'top') { ui.ccat = ''; renderCommunity(); } }); renderCommunity(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return true;
    case 'crG': ui.cr.name = $('#cr-n')?.value ?? ui.cr.name; ui.cr.how = $('#cr-h')?.value ?? ui.cr.how; ui.cr.open = ui.cr.open === d.g ? null : d.g; refreshCreate(Boolean(ui.cr.open)); return true;
    case 'crPick': { const i = ui.cr.rows.findIndex((r) => r.name === d.n); if (i >= 0) ui.cr.rows.splice(i, 1); else ui.cr.rows.push({ name: d.n, g: Number(d.g) }); refreshCreate(); return true; }
    default: return false;
  }
}

// =============================================================================
// Foto e video: si gestiscono da una griglia (tasto in alto). Tocchi una foto e diventa
// la copertina; la x la elimina; il + ne aggiunge. Niente scritte, niente campi a vista.
// =============================================================================
function mediaGrid(key) {
  const list = mediaOf(key);
  return `<div class="mgrid" id="mgrid">${list.map((m, k) => `<div class="mtile ${k === 0 ? 'cover' : ''}" data-r="22">
      <button type="button" class="mt-main" data-r="${k === 0 ? 19 : 22}" data-act="mCover" data-i="${k}" aria-label="${k === 0 ? 'Copertina' : 'Usa come copertina'}">${m.t === 'video' ? `<video src="${m.src}" muted playsinline preload="metadata"></video><span class="mth-v">${ic('play', 18, 2)}</span>` : `<img src="${m.src}" alt="">`}</button>
      ${k === 0 ? '<span class="mt-badge">Copertina</span>' : ''}
      <button type="button" class="mt-x tap" data-act="mDel2" data-i="${k}" aria-label="Elimina">${ic('x', 15, 2.4)}</button></div>`).join('')}
    <label class="mtile add tap" data-r="22">${ic('plus', 26, 2)}<span>Foto o video</span><input type="file" accept="image/*,video/*" multiple data-madd="${key}" hidden></label></div>`;
}
function sheetMedia() {
  const key = detKey();
  openSheet({ title: 'Foto e video', sub: mediaOf(key).length ? 'Tocca una foto per farla copertina' : '', body: `${mediaGrid(key)}<button type="button" class="btn green block tap" data-r="20" data-act="close">Fatto</button>` });
}
const refreshMediaSheet = () => { const g = $('#mgrid'); if (!g || !$('#sheet').classList.contains('on')) return; g.outerHTML = mediaGrid(detKey()); $('#mgrid').style.animation = 'none'; sqScan($('#sheet')); };
// la copertina: la foto scelta va in testa (i video restano davanti alle foto)
function mediaCover(key, i) {
  const vids = VIDEO[key] || [];
  if (i < vids.length) { const [x] = vids.splice(i, 1); vids.unshift(x); } else { const arr = MEDIA[key] || []; const [x] = arr.splice(i - vids.length, 1); arr.unshift(x); saveMedia(); }
  mIdx[key] = 0;
}

// =============================================================================
// Crea un piatto: una pagina intera, fatta come l'anteprima del piatto. In alto la card
// (il piatto disegnato col colore del pasto, oppure la tua foto o il tuo video); il nome si
// scrive lì dentro. Sotto: gli ingredienti (aggiungi quelli che vuoi, con i grammi), le idee
// dal tuo piano (i gruppi del pasto), i passi. La stessa pagina modifica un tuo piatto o un
// piatto del piano (la tua versione vale ovunque).
// =============================================================================
const gOf = (q) => { const m = /(\d+(?:[.,]\d+)?)\s*g\b/.exec(q || ''); return m ? Number(m[1].replace(',', '.')) : null; };
function openCreate(id = null, slot0 = null) {
  const mine = id && PL.mine.find((x) => x.id === id); const plan = id && !mine ? R[id] : null;
  if (!id) { delete MEDIA['new:draft']; delete VIDEO['new:draft']; }
  const base = mine || plan;
  ui.cr = base ? { id, plan: Boolean(plan), slot: base.slot, when: base.when, time: base.time, name: base.name, steps: (base.how || '').split(/(?<=\.)\s+(?=[A-ZÀ-Ú])|\n+/).map((x) => x.trim()).filter(Boolean),
    rows: ingOf(base).map((x) => ({ name: x.n, g: gOf(x.q), q: x.q })), mkey: `dish:${id}` }
    : { slot: slot0 || nextMeal()?.slot || slotNow(), name: '', steps: [], rows: [], mkey: 'new:draft' };
  if (DET) { navPush(detBack); DET = { kind: 'create', back: DET }; const el = $('#mreel'); el.scrollTop = 0; renderDetail(); if (!reduce) [...$('.mr', el).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); }
  else openDetail('create', null, null);
  if (!id) setTimeout(() => $('#cr-n')?.focus({ preventScroll: true }), 500);
}
const crQty = (x) => (x.g ? `${x.g} g` : x.q || '');
function createPage() {
  const cr = ui.cr; const withG = cr.rows.filter((x) => x.g && findFood(x.name)); const t = numbersOf(withG);
  const kcal = cr.plan ? R[cr.id].kcal : Math.round(t.kcal); const prot = cr.plan ? R[cr.id].prot : Math.round(t.prot);
  return `<article class="meal mr-card cr-card" data-r="32" style="--mc:var(--m-${cr.slot})"><div class="meal-in">
      <div class="meal-top"><span class="eyebrow">${SLOT_L[cr.slot]}</span></div>
      ${plateImg(plateFor(cr.slot))}
      <textarea class="cr-name" id="cr-n" rows="2" maxlength="60" placeholder="Come si chiama?" aria-label="Nome del piatto">${esc(cr.name || '')}</textarea>
      <div class="mr-chips" id="cr-chips"><span class="chip-time num">${fmtK(kcal)} kcal</span><span class="chip-time num">${prot} g proteine</span></div></div></article>
    <div class="seg-w full">${segHTML('crSlot', ['Colazione', 'Pranzo', 'Spuntino', 'Cena'], SLOT_L[cr.slot])}</div>
    ${cr.slot === 'spuntino' ? `<section class="mr-sec" data-r="28"><h3 class="title">Che spuntino è?</h3>${whenChips('crWhen', cr.when || 'pm', cr.time)}</section>` : ''}
    <section class="mr-sec" data-r="28"><h3 class="title">Ingredienti</h3>
      <div class="ingts">${cr.rows.map((x, i) => `<div class="ingt" data-r="20"><span class="ingt-main">${kdot(kOfName(x.name))}<span class="ingt-t"><b>${esc(x.name)}</b>${x.g == null && x.q ? `<small>${esc(x.q)}</small>` : ''}</span></span>
        ${x.g != null ? `<label class="gin" data-r="14"><input inputmode="numeric" value="${x.g}" data-crg="${i}" aria-label="Grammi di ${esc(x.name)}"><span>g</span></label>` : ''}
        <button type="button" class="sub-x rm-x tap" data-act="crDel" data-i="${i}" aria-label="Togli ${esc(x.name)}">${ic('x', 15, 2)}</button></div>`).join('')}</div>
      <div class="cr-add" data-r="20"><input id="cr-f" list="foods" placeholder="Ingrediente" autocomplete="off" aria-label="Ingrediente"><label class="gin" data-r="14"><input id="cr-g" inputmode="numeric" placeholder="0" aria-label="Grammi"><span>g</span></label><button type="button" class="ib tap" data-r="14" data-act="crAdd" aria-label="Aggiungi">${ic('plus', 20, 2.4)}</button></div></section>
    ${cr.plan ? '' : `<section class="mr-sec" data-r="28"><h3 class="title">Idee dal tuo piano</h3><div class="pgs">${pokeBody()}</div></section>`}
    <section class="mr-sec" data-r="28"><h3 class="title">Come si fa</h3>
      ${cr.steps.length ? `<ol class="steps">${cr.steps.map((x, i) => `<li data-r="18"><span class="sn num">${i + 1}</span><span class="grow">${esc(x)}</span><button type="button" class="sub-x rm-x tap" data-act="crStepDel" data-i="${i}" aria-label="Togli il passo ${i + 1}">${ic('x', 14, 2)}</button></li>`).join('')}</ol>` : ''}
      <div class="cr-add" data-r="20" style="margin-top:${cr.steps.length ? 8 : 0}px"><input id="cr-s" placeholder="${cr.steps.length ? 'Il passo dopo' : 'Il primo passo'}" autocomplete="off" aria-label="Passo"><button type="button" class="ib tap" data-r="14" data-act="crStep" aria-label="Aggiungi il passo">${ic('plus', 20, 2.4)}</button></div></section>
    ${cr.plan && R[cr.id].edited ? `<button type="button" class="btn tonal block tap" data-r="20" data-act="epReset2">${ic('undo', 18, 2)}Torna al piatto del piano</button>` : ''}
    <datalist id="foods">${FOODS.filter((f) => f.g !== 'fuori').map((f) => `<option value="${esc(f.n)}">`).join('')}</datalist>`;
}
// ridisegna la pagina senza perdere lo scorrimento (e senza rifare le entrate)
function crRender(anchorG = null) {
  const el = $('#mreel'); const y = el.scrollTop; const mr = $('.mr', el); const card = mr && $('.mr-card', mr);
  const ancSel = anchorG ? `.pg-h[data-g="${CSS.escape(anchorG)}"]` : '.pg.open .pg-h'; const a0 = mr && $(ancSel, mr)?.getBoundingClientRect().top;
  if (!card || DET?.kind !== 'create') { renderDetail(); el.scrollTop = y; return; }
  const tmp = document.createElement('div'); tmp.innerHTML = detailHTML(); const nc = $('.mr-card', tmp);
  card.style.setProperty('--mc', `var(--m-${ui.cr.slot})`);
  $('.eyebrow', card).textContent = $('.eyebrow', nc).textContent;
  $('#cr-chips', card).innerHTML = $('#cr-chips', nc).innerHTML;
  const pl = $('.mr-plate', card); if (pl && pl.tagName === 'IMG') pl.src = plateFor(ui.cr.slot);
  keepSegs(mr, () => { [...mr.children].slice(1).forEach((c) => c.remove()); [...tmp.children].slice(1).forEach((c) => mr.appendChild(c)); });
  sqScan(mr); refreshSegs(mr); el.scrollTop = y;
  const a1 = $(ancSel, mr)?.getBoundingClientRect().top; if (a0 != null && a1 != null) el.scrollTop += a1 - a0;
}
// quando cambiano le foto la card va ridisegnata (con la foto al posto del piatto)
function fullRender() { const el = $('#mreel'); const y = el.scrollTop; renderDetail(); el.scrollTop = y; }
function crSave() {
  const cr = ui.cr; const name = ($('#cr-n')?.value || cr.name || '').trim();
  if (!name) { $('#cr-n').focus(); toast('Dagli un nome'); return; }
  if (!cr.rows.length) { $('#cr-f').focus(); toast('Aggiungi almeno un ingrediente'); return; }
  const how = cr.steps.join(' ');
  if (cr.plan) {
    EDITS[cr.id] = { name, how, rows: cr.rows.map((x) => ({ n: x.name, q: crQty(x), k: kOfName(x.name) })) }; save('livness-modifiche', EDITS); applyEdits();
    toast('Piatto modificato: vale ovunque'); DET = { kind: 'dish', id: cr.id }; ui.cr = null; crRender(); RENDER[part](); return;
  }
  const t = numbersOf(cr.rows.filter((x) => x.g && findFood(x.name)));
  if (cr.slot === 'spuntino') cr.time = $('#crWhen-t')?.value || cr.time;
  const data = { slot: cr.slot, when: cr.slot === 'spuntino' ? (cr.when || 'pm') : undefined, time: cr.slot === 'spuntino' && cr.when === 'ora' ? cr.time : undefined, name, kcal: Math.round(t.kcal), prot: Math.round(t.prot), min: null, ing: cr.rows.map((x) => `${crQty(x)} ${x.name.toLowerCase()}`.trim()), how, rows: cr.rows.map((x) => ({ name: x.name, g: x.g, q: x.q })) };
  let id = cr.id;
  if (id) { Object.assign(PL.mine.find((x) => x.id === id), data); PL.posts.forEach((p) => { if (p.from === id) Object.assign(p, { name, kcal: data.kcal, prot: data.prot, ing: data.ing, how: data.how || p.how }); }); }
  else { id = `my${++SUID}`; PL.mine.unshift({ id, ...data }); if (MEDIA['new:draft']) { MEDIA[`dish:${id}`] = MEDIA['new:draft']; delete MEDIA['new:draft']; saveMedia(); } if (VIDEO['new:draft']) { VIDEO[`dish:${id}`] = VIDEO['new:draft']; delete VIDEO['new:draft']; } }
  savePL(); toast(cr.id ? 'Piatto salvato' : `«${name}» nei tuoi piatti`); ui.cr = null;
  if (ui.pubNow && !cr.id) { ui.pubNow = false; ui.pub = id; setTimeout(() => { const b = document.createElement('button'); b.type = 'button'; b.dataset.act = 'doPublish'; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }, 120); }
  ui.pubAfter = false; nbPub(false);
  DET = { kind: 'dish', id, src: null }; crRender(); ui.pcat = 'creati'; if (part === 'piatti') renderPiatti();
}
function onP7(el, d) {
  switch (d.act) {
    case 'detMore': {
      const fav = favOf(); const rows = [{ i: 'star', t: fav ? 'Togli dai preferiti' : 'Salva nei preferiti', act: 'detFav' }];
      if (DET.kind !== 'post') rows.push({ i: 'pencil', t: 'Modifica il piatto', act: 'mRecipe' });
      rows.push({ i: 'share', t: 'Condividi', act: 'detShare' });
      if (DET.kind === 'meal' && meal(DET.id)?.extra) rows.push({ i: 'trash', t: 'Togli da oggi', s: 'Era un piatto in più', act: 'mRemove', danger: true });
      openTopMenu(el, rows); return true;
    }
    case 'mManage': sheetMedia(); return true;
    case 'stack': { const st = el.closest('.mc-stack'); if (!st.classList.contains('open')) { st.classList.add('open'); return true; } st.classList.remove('open'); goMedia(Number(d.i)); return true; }
    case 'pcMore': { ui.pcId = d.id; openTopMenu(el, [{ i: 'share', t: 'Condividi', act: 'pcShare' }, { i: 'flag', t: 'Segnala', act: 'pcFlag' }, { i: 'x', t: 'Non mi interessa', act: 'pcHide' }]); return true; }
    case 'pcShare': { const p = allPosts().find((x) => x.id === ui.pcId); const text = `${p.name} · ${fmtK(p.kcal)} kcal, ${p.prot} g di proteine — da LIVnESS`; (navigator.share ? navigator.share({ title: p.name, text }) : navigator.clipboard.writeText(text).then(() => toast('Copiato: incollalo dove vuoi'))).catch(() => {}); return true; }
    case 'pcFlag': toast('Segnalato: lo controlliamo noi'); return true;
    case 'pcHide': { PL.hidden ||= []; PL.hidden.push(ui.pcId); savePL(); const c = $(`.pcard4 [data-id="${ui.pcId}"]`)?.closest('.pcard4'); const done = () => renderCommunity(); if (c && !reduce) c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = done; else done(); toast('Non lo vedrai più'); return true; }
    case 'mCover': if (Number(d.i) === 0) return true; mediaCover(detKey(), Number(d.i)); refreshMediaSheet(); crOrDetail(); toast('Nuova copertina'); return true;
    case 'mDel2': delMedia(detKey(), Number(d.i), true); refreshMediaSheet(); crOrDetail(); toast(mediaOf(detKey()).length ? 'Eliminata' : 'Eliminata: torna il piatto disegnato'); return true;
    case 'create': closeSheet(); openCreate(); return true;
    case 'mRecipe': closeTopMenu(); openCreate(d.id || detDishId()); return true;
    case 'crAdd': {
      const name = $('#cr-f').value.trim(); const g = Number(($('#cr-g').value || '').replace(',', '.'));
      if (!name) { $('#cr-f').focus(); return true; }
      ui.cr.name = $('#cr-n').value; ui.cr.rows.push({ name: findFood(name)?.n || capF(name), g: g || null, q: '' });
      crRender(); setTimeout(() => $('#cr-f')?.focus({ preventScroll: true }), 30); return true;
    }
    case 'crDel': ui.cr.name = $('#cr-n').value; ui.cr.rows.splice(Number(d.i), 1); crRender(); return true;
    case 'crPick': { ui.cr.name = $('#cr-n').value; const i = ui.cr.rows.findIndex((r) => r.name === d.n); if (i >= 0) ui.cr.rows.splice(i, 1); else ui.cr.rows.push({ name: d.n, g: Number(d.g), q: '' }); crRender(); return true; }
    case 'crG': ui.cr.name = $('#cr-n').value; ui.cr.open = ui.cr.open === d.g ? null : d.g; crRender(d.g); { const b = ui.cr.open && $('#mreel .pg.open .pg-b'); if (b && !reduce) [...b.children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: k * 16, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); } return true;
    case 'crStep': { const v = $('#cr-s').value.trim(); if (!v) { $('#cr-s').focus(); return true; } ui.cr.name = $('#cr-n').value; ui.cr.steps.push(v.endsWith('.') ? v : `${v}.`); crRender(); setTimeout(() => $('#cr-s')?.focus({ preventScroll: true }), 30); return true; }
    case 'crStepDel': ui.cr.name = $('#cr-n').value; ui.cr.steps.splice(Number(d.i), 1); crRender(); return true;
    case 'crSave': crSave(); return true;
    case 'crArch': { const nw = !ui.cr?.id; crSave(); if (!ui.cr) toast(nw ? 'Salvato e archiviato nei tuoi piatti: lo pubblichi quando vuoi' : 'Salvato'); return true; }
    case 'crPub': ui.pubNow = true; crSave(); if (ui.pubNow) ui.pubNow = false; return true;
    case 'crMore': {
      const cr = ui.cr; const rows = cr.plan
        ? [{ i: 'undo', t: 'Torna al piatto del piano', s: 'Via le tue modifiche', act: 'crReset', off: !R[cr.id].edited }]
        : [{ i: 'trash', t: cr.id ? 'Elimina il piatto' : 'Elimina la bozza', s: cr.id ? 'Sparisce anche dalla community' : 'Non lo salvi', act: 'crDelete', danger: true }];
      openTopMenu(el, rows); return true;
    }
    case 'crReset': return onP7($('[data-act="epReset2"]') || el, { act: 'epReset2' });
    case 'crDelete': {
      const id = ui.cr.id;
      if (id) { PL.mine = PL.mine.filter((x) => x.id !== id); const gone = PL.posts.filter((p) => p.from === id).map((p) => p.id); PL.posts = PL.posts.filter((p) => p.from !== id); savePL();
        delete MEDIA[`dish:${id}`]; delete VIDEO[`dish:${id}`]; gone.forEach((p) => delete MEDIA[`post:${p}`]); saveMedia(); toast('Piatto eliminato'); }
      else { delete MEDIA['new:draft']; delete VIDEO['new:draft']; toast('Bozza eliminata'); }
      ui.cr = null; DET.src = null; closeDetail(); return true;
    }
    case 'epReset2': { const id = ui.cr.id; delete EDITS[id]; save('livness-modifiche', EDITS); Object.assign(R[id], ORIG[id]); delete R[id].rows; delete R[id].edited; ui.cr = null; DET = { kind: 'dish', id }; crRender(); RENDER[part](); toast('Di nuovo il piatto del piano'); return true; }
    case 'seg': if (d.name === 'crSlot' && DET?.kind === 'create') { const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); liquid($('.seg-ind', segEl), el);
      ui.cr.name = $('#cr-n').value; ui.cr.slot = Object.keys(SLOT_L).find((k) => SLOT_L[k] === d.v); ui.cr.open = null; setTimeout(crRender, 220); return true; }
      return false;
    default: return false;
  }
}
const crOrDetail = () => { if (DET) fullRender(); RENDER[part](); };

// =============================================================================
// Community: card lunghe. In alto la foto o il video in grande (o il piatto disegnato sul suo
// colore); sotto, le informazioni salgono e si posano mentre la card entra nello schermo.
// =============================================================================
const pcIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); pcIO.unobserve(e.target); } }), { threshold: 0.25 }) : null;
const watchCards = () => $$('#v-community .pcard4').forEach((c) => { if (pcIO && !reduce) pcIO.observe(c); else c.classList.add('in'); });

// la card con le foto: le scritte in basso a sinistra; a destra le foto raccolte in una pila
// (una sopra l'altra). Toccando la pila si apre e le vedi tutte; scorrendo la foto col dito
// si passa alla successiva (la segue il dito) e la pila si aggiorna.
function decorateCard() {
  const card = $('#mreel .mr-card'); if (!card) return;
  const key = detKey(); const list = mediaOf(key);
  if (DET.kind === 'create') { if (list.length) card.insertAdjacentHTML('afterbegin', `<button type="button" class="mc-add tap" data-act="mManage">${ic('pencil', 16, 2.2)}Modifica</button>`); else $('.meal-in', card).insertAdjacentHTML('beforeend', `<button type="button" class="mc-add2 tap" data-r="18" data-act="mManage">${ic('camera', 18, 2.2)}Aggiungi foto o video</button>`); }
  if (!list.length) return;
  const i = Math.min(mIdx[key] || 0, list.length - 1);
  card.classList.add('has-media'); $('.mr-plate', card)?.remove();
  const thumb = (m) => (m.t === 'video' ? `<video src="${m.src}" muted playsinline preload="metadata"></video><span class="mth-v">${ic('play', 12, 2.4)}</span>` : `<img src="${m.src}" alt="">`);
  card.insertAdjacentHTML('afterbegin', `<div class="mc-media" data-key="${key}">${list.map((m, k) => `<div class="mm ${k === i ? 'on' : ''}" data-i="${k}">${m.t === 'video' ? `<video src="${m.src}" muted loop playsinline ${k === i ? 'autoplay' : ''}></video>` : `<img src="${m.src}" alt="" draggable="false">`}</div>`).join('')}</div>
    <div class="mc-shade"></div>${DET.kind === 'create' ? '' : `<button type="button" class="mc-open tap" data-act="mOpen" aria-label="Apri a tutto schermo">${ic('expand', 18, 2.2)}</button>`}`);
  if (list.length > 1) {
    card.classList.add('has-stack');
    card.insertAdjacentHTML('beforeend', `<div class="mc-stack" aria-label="${list.length} foto e video">${list.map((m, k) => `<button type="button" class="sk" data-r="14" data-stroke data-act="stack" data-i="${k}" aria-label="${m.t === 'video' ? 'Video' : 'Foto'} ${k + 1}">${thumb(m)}</button>`).join('')}<span class="sk-n num">${list.length}</span></div>`);
    syncStack(); placeStack();
  }
  sqScan(card);
}
// la pila: quella che stai guardando in cima, le altre dietro un po' ruotate
function syncStack() {
  const box = $('#mreel .mc-media'); const st = $('#mreel .mc-stack'); if (!box || !st) return;
  const key = box.dataset.key; const n = mediaOf(key).length; const cur = Math.min(mIdx[key] || 0, n - 1);
  $$('.sk', st).forEach((b) => { const k = (Number(b.dataset.i) - cur + n) % n; b.style.setProperty('--k', k); b.style.setProperty('--i', k); b.classList.toggle('on', k === 0); });
}
// la pila sta sopra il tasto «Mangiato» (se c'è), in basso a destra
function placeStack() {
  const card = $('#mreel .mr-card'); if (!card) return; const st = $('.mc-stack', card); if (!st) return;
  const acts = $('.meal-acts', card); const cb = card.getBoundingClientRect();
  st.style.bottom = `${acts ? cb.bottom - acts.getBoundingClientRect().top + 14 : 22}px`;
}
// passare a un'altra foto: la nuova entra di lato e passa davanti, la vecchia si ritira dietro (anche col dito)
function slideTo(to, dir, fromDx = 0) {
  const box = $('#mreel .mc-media'); if (!box) return; const key = box.dataset.key; const n = mediaOf(key).length;
  const from = Math.min(mIdx[key] || 0, n - 1); to = (to + n) % n; if (to === from) return;
  mIdx[key] = to; const w = box.offsetWidth;
  const a = $(`.mm[data-i="${from}"]`, box); const b = $(`.mm[data-i="${to}"]`, box);
  $$('.mm', box).forEach((x) => { if (x !== a && x !== b) { x.classList.remove('on', 'behind'); x.style.transform = ''; x.style.filter = ''; } });
  a.classList.remove('on'); a.classList.add('behind'); b.classList.add('on');
  $$('video', box).forEach((v) => v.pause()); $('video', b)?.play().catch(() => {});
  const p0 = Math.min(1, Math.abs(fromDx) / w); const dur = Math.round(460 - p0 * 160);
  const done = () => { a.classList.remove('behind'); a.style.transform = ''; a.style.filter = ''; b.style.transform = ''; b.style.boxShadow = ''; };
  if (reduce) { done(); syncStack(); return; }
  b.style.boxShadow = `${-dir * 12}px 0 30px rgba(0, 0, 0, .35)`;
  b.animate([{ transform: `translateX(${dir * (w - Math.abs(fromDx))}px)` }, { transform: 'none' }], { duration: dur, easing: 'cubic-bezier(.22,.8,.24,1)' });
  a.animate([{ transform: `translateX(${-dir * Math.abs(fromDx) * 0.3}px)`, filter: `brightness(${1 - p0 * 0.35})` }, { transform: `translateX(${-dir * w * 0.3}px)`, filter: 'brightness(.65)' }], { duration: dur, easing: 'cubic-bezier(.22,.8,.24,1)' }).onfinish = done;
  syncStack();
}
const goMedia = (to) => { const key = $('#mreel .mc-media')?.dataset.key; if (!key) return; const cur = mIdx[key] || 0; slideTo(to, to > cur ? 1 : -1); };
// il dito: la foto lo segue; la successiva arriva da dietro il bordo; lasciando, si completa o torna
(function mediaDrag() {
  let st = null;
  document.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('#mreel .mr-card.has-media'); if (!card || e.target.closest('button, label, input, textarea')) return;
    const box = $('.mc-media', card); const key = box.dataset.key; const n = mediaOf(key).length; if (n < 2) return;
    st = { box, key, n, x: e.clientX, y: e.clientY, moved: false, cur: mIdx[key] || 0 };
  });
  document.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x; const dy = e.clientY - st.y;
    if (!st.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) st.moved = true;
    if (!st.moved) return;
    const w = st.box.offsetWidth; const dir = dx < 0 ? 1 : -1; const nb = (st.cur + dir + st.n) % st.n; const p = Math.min(1, Math.abs(dx) / w);
    const a = $(`.mm[data-i="${st.cur}"]`, st.box); const b = $(`.mm[data-i="${nb}"]`, st.box);
    $$('.mm', st.box).forEach((x) => { if (x !== a && x !== b) { x.classList.remove('behind'); x.style.transform = ''; } });
    b.classList.add('behind'); b.style.zIndex = 3; b.style.transform = `translateX(${dir * (w - Math.abs(dx))}px)`; b.style.boxShadow = `${-dir * 12}px 0 30px rgba(0, 0, 0, .35)`;
    a.style.transform = `translateX(${dx * 0.3}px)`; a.style.filter = `brightness(${1 - p * 0.35})`; st.nb = nb; st.b = b; st.a = a; st.dir = dir; st.dx = dx;
  });
  const end = () => {
    if (!st) return; const s2 = st; st = null; if (!s2.moved || !s2.b) return;
    s2.b.style.zIndex = ''; const w = s2.box.offsetWidth;
    if (Math.abs(s2.dx) > w * 0.22) { s2.b.style.transform = ''; s2.a.style.transform = ''; s2.a.style.filter = ''; slideTo(s2.nb, s2.dir, s2.dx); }
    else if (!reduce) {
      s2.b.animate([{ transform: `translateX(${s2.dir * (w - Math.abs(s2.dx))}px)` }, { transform: `translateX(${s2.dir * w}px)` }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { s2.b.classList.remove('behind'); s2.b.style.transform = ''; s2.b.style.boxShadow = ''; };
      s2.a.animate([{ transform: s2.a.style.transform, filter: s2.a.style.filter }, { transform: 'none', filter: 'brightness(1)' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); s2.a.style.transform = ''; s2.a.style.filter = '';
    } else { s2.b.classList.remove('behind'); s2.b.style.transform = ''; s2.a.style.transform = ''; s2.a.style.filter = ''; }
    document.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();

// la community: card lunghe, la foto (o il piatto disegnato) in grande, una sfumatura e sopra le scritte.
// In alto a destra: Preferiti e i tre puntini (condividi, segnala, non mi interessa)
// i preferiti ricevuti questa settimana (la classifica riparte ogni lunedì)
const wkOf = (p) => (p.wk ?? Math.round((p.saves || 0) * 0.2 + (p.id.charCodeAt(p.id.length - 1) % 9))) + (PL.saved.includes(p.id) ? 1 : 0);
const postCard = (p, i = 0, rank = 0) => { const on = PL.saved.includes(p.id); const m = mediaOf(`post:${p.id}`)[0];
  return `<article class="pcard4" data-r="30" style="--mc:var(--m-${p.slot})"><button type="button" class="open" data-act="post" data-id="${p.id}" aria-label="${esc(p.name)}, di ${esc(p.author)}">
      <span class="pc-media">${m ? (m.t === 'video' ? `<video src="${m.src}" muted loop playsinline autoplay></video>` : `<img class="pc-ph" src="${m.src}" alt="">`) : `<img class="pc-plate" src="${plateFor(p.slot, i)}" alt="">`}</span>
      <span class="pc-shade"></span>
      <span class="pc-info">${rank ? `<span class="pc-rank num">${rank}° della settimana</span>` : ''}<span class="pc-who"><small>${SLOT_L[p.slot]}</small></span>
        <b>${esc(p.name)}</b><span class="pc-num num">${fmtK(p.kcal)} kcal · ${p.prot} g · ${p.min} min${p.mine ? '' : ` · ${ic('star', 12, 2.4)} ${savesOf(p)}`}</span>${matchOf(p) >= 0.75 ? '<span class="pc-like">Simile alla tua dieta</span>' : ''}</span></button>
    ${p.mine ? `<span class="pc-author" data-r="18"><span class="pc-av">T</span>Tu</span>` : `<button type="button" class="pc-author tap" data-r="18" data-act="person" data-n="${esc(p.author)}"><span class="pc-av">${esc(p.author.charAt(0))}</span>${esc(p.author)}</button>`}
    ${p.mine ? '' : `<div class="pc-top glassish" data-r="18"><button type="button" class="tap ${on ? 'on' : ''}" data-act="star" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Togli dai preferiti' : 'Salva nei preferiti'}">${ic('star', 20, 2)}</button><button type="button" class="tap" data-act="pcMore" data-id="${p.id}" aria-label="Altro">${ic('more', 20)}</button></div>`}</article>`; };

// =============================================================================
// Cambiare o aggiungere un piatto (come nel prototipo): una scelta sola, dai piatti della
// dieta o da quelli creati da te; tocchi il piatto, poi «Solo oggi» / «Ogni giovedì» per
// cambiarlo, oppure «quando» per aggiungerlo a oggi. In fondo «Crea un nuovo piatto».
// =============================================================================
// gli spuntini che mangi più spesso (dallo storico): in cima alla scelta, senza cercare
const SNACKS_X = [
  { id: 'sx-yogurt', slot: 'spuntino', name: 'Yogurt greco, noci e banana', kcal: 443, prot: 25, min: 2, ing: ['200 g di yogurt greco', '30 g di noci', '1 banana'], how: '', why: '', note: '', fruit: false },
  { id: 'sx-pane', slot: 'spuntino', name: "Pane e burro d'arachidi, con una banana", kcal: 441, prot: 13, min: 2, ing: ['80 g di pane', "20 g di burro d'arachidi", '1 banana'], how: '', why: '', note: '', fruit: false },
  { id: 'sx-frullato', slot: 'spuntino', name: 'Frullato di latte, avena e banana', kcal: 431, prot: 18, min: 3, ing: ['300 ml di latte', "50 g di fiocchi d'avena", '1 banana'], how: 'Tutto nel frullatore per 30 secondi.', why: '', note: '', fruit: false },
];
if (NUOVO) SNACKS_X.length = 0;
SNACKS_X.forEach((r) => { R[r.id] = r; });
const SNACK_TIMES = { 'sp-herboxa': 31, 'sx-yogurt': 9, 'sp-herboxa-latte': 6, 'sx-pane': 4, 'sx-frullato': 2 };
const fold = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// tutto quello che si può mangiare come spuntino: prima gli spuntini, poi anche un pranzo o una cena
function snackPool() {
  const seen = new Set(); const out = [];
  [...PL.mine.map((r) => ({ ...r, mine: true })), ...SNACKS_X, ...RECIPES].forEach((r) => { if (!seen.has(r.id)) { seen.add(r.id); out.push(r); } });
  return out;
}
// gli spuntini: ce ne può essere uno a ogni ora. I momenti soliti, oppure un'ora precisa («ora»)
const WHEN = [['am', 'Metà mattina', '10:30'], ['pm', 'Dopo pranzo', '14:30'], ['mer', 'Merenda', '16:30'], ['pre', 'Prima di cena', '17:30'], ['sera', 'Dopo cena', '21:30']];
const whenNow = () => { const h = S.now / 60; return h < 12 ? 'am' : h < 15.5 ? 'pm' : h < 17 ? 'mer' : h < 19 ? 'pre' : 'sera'; };
const nowHM = () => `${String(Math.floor(S.now / 60)).padStart(2, '0')}:${String(S.now % 60).padStart(2, '0')}`;
// il momento scelto → [etichetta, ora]
const whenOf = (k, t) => { if (k === 'ora') { const v = (t || nowHM()).replace(/^0(\d)/, '$1'); return [`Spuntino delle ${v}`, v]; } const w = WHEN.find((x) => x[0] === k) || WHEN[1]; return [w[1], w[2]]; };
// la scelta del momento: i chip dei momenti soliti e «Un'altra ora» con l'orologio nella stessa riga
const whenChips = (act, cur, time) => `<div class="chips sm" id="${act}-c">${WHEN.map(([k, l, t]) => `<button type="button" class="chip tap ${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${l}<span class="n">${t}</span></button>`).join('')}
    <button type="button" class="chip tap ${cur === 'ora' ? 'on' : ''}" data-act="${act}" data-v="ora" aria-pressed="${cur === 'ora'}">${ic('clock', 14, 2.2)} Un'altra ora</button></div>
  ${cur === 'ora' ? `<label class="when-t" data-r="16"><span>Alle</span><input type="time" id="${act}-t" value="${time || nowHM()}" step="300" aria-label="Ora dello spuntino"></label>` : ''}`;
function sheetPick() {
  const p = ui.pk;
  if (p.mode === 'add') { sheetSnack(); return; }
  const wd = p.wd ?? TODAY_WD; const isToday = wd === TODAY_WD;
  const m = dayPlan(wd).find((x) => x.slot === p.slot); const cur = m.dish;
  const ok = (r) => r.slot === m.kind && r.id !== cur;
  const plan = RECIPES.filter(ok); const mine = PL.mine.filter(ok); const list = p.src === 'mine' ? mine : plan;
  const d0 = dsh(cur).kcal;
  const foot = !p.pick ? '' : `<div class="pk-foot"><button type="button" class="btn green block tap" data-r="20" data-act="pkSwap" data-v="una">${isToday ? 'Solo oggi' : 'Solo questa settimana'}</button><button type="button" class="btn tonal block tap" data-r="20" data-act="pkSwap" data-v="sempre">Ogni ${WD[wd].toLowerCase()}</button></div>`;
  openSheet({ title: `Cambia ${m.label.toLowerCase()}${isToday ? '' : ` di ${WD[wd].toLowerCase()}`}`,
    sub: `Al posto di «${esc(dsh(cur).name)}»`,
    body: `<div class="seg-w full" id="pk-src">${segHTML('pkSrc', [`Della dieta · ${plan.length}`, `Creati da me · ${mine.length}`], p.src === 'mine' ? `Creati da me · ${mine.length}` : `Della dieta · ${plan.length}`)}</div>
      <div class="pk-list" id="pk-list">${list.map((r) => pickRow(r, d0)).join('') || `<p class="sub" style="margin:4px 2px">${p.src === 'mine' ? 'Non hai ancora creato piatti per questo pasto.' : 'Nessun altro piatto per questo pasto.'}</p>`}</div>
      <div id="pk-foot">${foot}</div>
      <button type="button" data-r="20" class="btn ghost tap" data-act="pkCreate" style="margin:6px auto 0">${ic('plus', 16, 2)}Crea un nuovo piatto</button>` });
}
// una riga della scelta: il piatto, i numeri e (se serve) di che pasto è o quante volte l'hai mangiato
function pickRow(r, d0 = null, extra = '') {
  const on = ui.pk.pick === r.id; const dk = d0 != null ? r.kcal - d0 : null;
  return `<button type="button" class="opt pk-o tap tap-soft ${on ? 'on' : ''}" data-r="20" data-act="pkPick" data-id="${r.id}" aria-pressed="${on}"><img class="pk-pl" src="${plateFor(r.slot)}" alt="" width="44" height="44">
    <span class="grow"><b>${esc(r.name)}</b><small class="num">${extra}${fmtK(r.kcal)} kcal · ${r.prot} g${dk != null && Math.abs(dk) > 30 ? ` · ${dk > 0 ? '+' : '−'}${fmtK(Math.abs(dk))}` : ''}</small></span><span class="radio"></span></button>`;
}
// «Aggiungi uno spuntino»: due pranzi o due cene in un giorno non capitano, uno spuntino in più sì.
// Una sola ricerca; senza scrivere nulla, i più mangiati. Cercando escono anche pranzi e cene
// (se hai fatto merenda con un piatto da pranzo, entra come spuntino). In fondo: crealo.
function snackList() {
  const p = ui.pk; const q = fold((p.q || '').trim());
  if (!q) {
    const top = Object.entries(SNACK_TIMES).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => [dsh(id), n]).filter(([r]) => r);
    return `<p class="f-lab">I più mangiati</p>${top.map(([r, n]) => pickRow(r, null, `${n} volte · `)).join('')}`;
  }
  const hit = snackPool().filter((r) => fold(`${r.name} ${(r.ing || []).join(' ')}`).includes(q))
    .sort((a, b) => (b.slot === 'spuntino') - (a.slot === 'spuntino') || (SNACK_TIMES[b.id] || 0) - (SNACK_TIMES[a.id] || 0));
  if (!hit.length) return `<p class="pk-none">Nessun piatto con «${esc(p.q.trim())}». Crealo tu: due righe e lo ritrovi qui.</p>`;
  return hit.slice(0, 12).map((r) => pickRow(r, null, (r.mine ? 'Creato da te · ' : '') + (r.slot === 'spuntino' ? '' : `${SLOT_L[r.slot]} · `))).join('');
}
function snackFoot() {
  const p = ui.pk; if (!p.pick) return '';
  return `${pbox('Che spuntino è?', whenChips('pkWhen', p.when, p.time))}
    <button type="button" class="btn green block tap" data-r="20" data-act="pkAdd">${ic('plus', 18, 2.4)}Aggiungi ${p.when === 'ora' ? `alle ${whenOf('ora', p.time)[1]}` : whenOf(p.when)[0].toLowerCase()}</button>`;
}
function sheetSnack() {
  openSheet({ title: 'Aggiungi uno spuntino', sub: 'Cercalo, scegli tra i soliti oppure crealo',
    body: `<label class="search pk-search">${ic('search', 18, 2)}<input class="input" type="search" id="pk-q" value="${esc(ui.pk.q || '')}" placeholder="Cerca, anche un pranzo o una cena" autocomplete="off" enterkeyhint="search" aria-label="Cerca uno spuntino"></label>
      <div class="pk-list" id="pk-list">${snackList()}</div>
      <div id="pk-foot">${snackFoot()}</div>
      <button type="button" data-r="20" class="btn ghost tap" data-act="pkCreate" style="margin:6px auto 0">${ic('plus', 16, 2)}Crea uno spuntino</button>` });
}
// scrivendo: cambia solo l'elenco (il campo non perde il cursore)
function refreshSnackList() { $('#pk-list').innerHTML = snackList(); $('#pk-foot').innerHTML = snackFoot(); sqScan($('#pk-list')); sqScan($('#pk-foot')); }
// ridisegna la scelta sul posto (senza ripartire l'entrata del foglio)
function refreshPick() { const sh = $('#sheet'); const y = sh.scrollTop; const t = $('#sheet-t').textContent; sheetPick(); $$('.sheet-b > *', sh).forEach((x) => { x.style.animation = 'none'; }); sh.scrollTop = y; }
function addToday(id, when, t) {
  const r = dsh(id); const [label, time] = whenOf(when, t);
  const snacks = S.meals.filter((x) => x.kind === 'spuntino').length;
  const m = { slot: `x${++SUID}`, kind: 'spuntino', img: snacks, label, time, dish: id, status: toMin(time) <= S.now ? 'eaten' : null, extra: true };
  const i = S.meals.findIndex((o) => toMin(o.time) > toMin(time)); S.meals.splice(i < 0 ? S.meals.length : i, 0, m);
  renderFuel(); renderMeals(); syncAll();
  const row = $(`.dmeal[data-slot="${m.slot}"]`)?.closest('.dm-row');
  if (row && !reduce) row.animate([{ opacity: 0, transform: 'translateY(-10px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING_SOFT });
  toast(`${r.name}: ${when === 'ora' ? 'spuntino' : label.toLowerCase()} alle ${time}`);
}
function onPick(el, d) {
  switch (d.act) {
    case 'pick': ui.pk = { mode: d.mode, slot: d.slot, wd: d.wd != null ? Number(d.wd) : TODAY_WD, src: 'plan', pick: null, when: whenNow(), q: '' }; sheetPick(); return true;
    case 'pkSrc': ui.pk.src = d.v; ui.pk.pick = null; refreshPick(); return true;
    case 'pkPick': ui.pk.pick = ui.pk.pick === d.id ? null : d.id; if (ui.pk.mode === 'add') refreshSnackList(); else refreshPick(); if (ui.pk.pick) setTimeout(() => $('#pk-foot')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), 60); return true;
    case 'crWhen': { ui.cr.time = $('#crWhen-t')?.value || ui.cr.time; ui.cr.when = d.v; crRender(); if (d.v === 'ora') setTimeout(() => $('#crWhen-t')?.focus(), 80); return true; }
    case 'pkWhen': ui.pk.time = $('#pkWhen-t')?.value || ui.pk.time; if (d.v === 'ora') setTimeout(() => $('#pkWhen-t')?.focus(), 80); ui.pk.when = d.v; if (ui.pk.mode === 'add') refreshSnackList(); else refreshPick(); return true;
    case 'pkSwap': {
      const p = ui.pk; const x = dsh(p.pick); closeSheet();
      setTimeout(() => {
        if (p.wd === TODAY_WD) { applySwap(meal(p.slot), p.pick, d.v === 'sempre' ? 'sempre' : 'oggi'); renderMeals(); syncAll(); toast(d.v === 'sempre' ? `Ogni ${S.day}: ${x.name}` : `${SLOT_L[p.slot]} di oggi: ${x.name}`); }
        else { applySwapDay(p.wd, p.slot, p.pick, d.v); toast(d.v === 'sempre' ? `Ogni ${WD[p.wd].toLowerCase()}: ${x.name}` : `${WD[p.wd]} di questa settimana: ${x.name}`); }
      }, 260);
      return true;
    }
    case 'pkAdd': { const p = ui.pk; p.time = $('#pkWhen-t')?.value || p.time; closeSheet(); setTimeout(() => addToday(p.pick, p.when, p.time), 260); return true; }
    case 'pkCreate': { const sn = ui.pk?.mode === 'add'; closeSheet(); setTimeout(() => openCreate(null, sn ? 'spuntino' : null), 260); return true; }
    case 'mRemove': { const m = meal(DET.id); closeTopMenu(); S.meals.splice(S.meals.indexOf(m), 1); DET.src = null; closeDetail(); renderFuel(); renderMeals(); syncAll(); toast(`${m.label}: tolto da oggi`); return true; }
    default: return false;
  }
}

// =============================================================================
// Tocchi
// =============================================================================
// se c'è già un foglio aperto si chiude, e il nuovo arriva quando l'altro è sceso
const reopen = (fn) => { const was = $('#sheet').classList.contains('on'); closeSheet(); setTimeout(fn, was ? 280 : 0); };
const pick = (el, sel) => $$(sel).forEach((c) => { const on = c === el; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
document.addEventListener('click', (e) => {
  const fold = e.target.closest('[data-fold]');
  if (fold) { const k = fold.dataset.fold; toggleBlock(fold); if (k.startsWith('sg-')) openGroups[k.slice(3)] = !$(`#${k}`).classList.contains('closed'); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const d = el.dataset;
  if (onPick(el, d)) return;
  if (onP7(el, d)) return;
  if (onP5(el, d)) return;
  switch (d.act) {
    case 'part': showPart(d.v); break;
    case 'fcDay': sheetFcDay(d.k); break;
    case 'fcDel': fcDel(d.mk, Number(d.mi), d.k); break;
    case 'fcCal': sheetFcCal(); break;
    case 'fcStep': fcGo(FCI + Number(d.d)); break;
    case 'search': toggleSearch(); break;
    case 'seg': {
      const segEl = el.closest('.seg'); $$('button', segEl).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      liquid($('.seg-ind', segEl), el);
      if (d.name === 'sview') { ui.sview = { Reparti: 'areas', Tutto: 'all', Supermercati: 'shops' }[d.v]; setTimeout(renderSpesa, 260); }
      if (d.name === 'crave') { ui.crave = Object.keys(SLOT_L).find((k) => SLOT_L[k] === d.v); refreshCrave(true); }
      if (d.name === 'crSlot') ui.cr.slot = Object.keys(SLOT_L).find((k) => SLOT_L[k] === d.v);
      if (d.name === 'gMax') { const g = GUSTI.find((x) => x.food === ui.gFood); g.max = d.v === 'Libero' ? null : Number(d.v); saveGusti(); }
      break;
    }
    // dieta
    case 'meal': openDetail('meal', d.slot, $('img', el)); break;
    case 'wd': { const wd = Number(d.wd); if (wd === S.wd) break; const dir = wd > S.wd ? 1 : -1; S.wd = wd; renderDay(dir); break; }
    case 'dayMeal': openDetail('day', d.wslot, $('img', el), Number(d.wd)); break;
    case 'swapDay': sheetSwapDay(Number(d.wd), d.slot, d.id); break;
    case 'doSwapDay': { const how = $('[data-act="swapOpt"].on')?.dataset.v || 'una'; const wd = Number(d.wd); closeSheet();
      setTimeout(() => { applySwapDay(wd, d.slot, d.id, how); toast(how === 'sempre' ? `Ogni ${WD[wd].toLowerCase()}: ${R[d.id].name}` : `${WD[wd]} di questa settimana: ${R[d.id].name}`); }, 260); break; }
    case 'unswapDay': { const wd = Number(d.wd); applySwapDay(wd, d.slot, WEEK[wd][d.slot] || 'sp-herboxa', 'una'); toast('Di nuovo il piatto del piano'); break; }
    case 'back': if (!DET && part === 'community' && ui.ccat === 'top') { navBack(() => { ui.ccat = ''; renderCommunity(); }); break; } navBack(closeDetailV); break;
    case 'eat': toggleEat(d.slot); break;
    case 'ing': {
      if (S.ing.has(d.k)) S.ing.delete(d.k); else S.ing.add(d.k);
      const on = S.ing.has(d.k); const c = $('.check', el);
      el.setAttribute('aria-pressed', String(on)); el.parentElement.classList.toggle('done', on); c.classList.toggle('on', on); if (on) popCheck(c);
      break;
    }
    case 'swap': sheetSwap(d.slot, d.id); break;
    case 'swapOpt': pick(el, '[data-act="swapOpt"]'); break;
    case 'doSwap': {
      const how = $('[data-act="swapOpt"].on')?.dataset.v || 'oggi'; const m = meal(d.slot); const x = dishById(d.id);
      closeSheet(); setTimeout(() => { applySwap(m, d.id, how); toast(how === 'oggi' ? `${m.label} di oggi: ${x.name}` : `Ogni ${S.day}: ${x.name}`); }, 260);
      break;
    }
    case 'unswap': { const m = meal(d.slot); const id = m.orig; delete m.orig; applySwap(m, id, 'oggi'); delete m.orig; renderDetail(); toast(`${m.label}: di nuovo il piatto del piano`); break; }
    case 'menuDieta': menuDieta(); break;
    case 'undoChange': { const wd = Number(d.wd); S.changes = S.changes.filter((c) => !(c.wd === wd && c.slot === d.slot)); if (wd !== TODAY_WD && WOVER[wd]) { delete WOVER[wd][d.slot]; save('livness-settimana', WOVER); renderDay(); } $('#cb-b').innerHTML = cambiBody($('#cb-q').value); toast(`Cambio annullato: ${WD[wd].toLowerCase()} torna come nel piano`); break; }
    case 'gusti': reopen(sheetGusti); break;
    case 'gusto': reopen(() => sheetGusto(d.f)); break;
    case 'gustoLv': { const g = GUSTI.find((x) => x.food === d.f); g.level = d.v; if (d.v !== 'limit') delete g.max; saveGusti(); reopen(() => sheetGusto(d.f)); break; }
    case 'gustoDel': GUSTI.splice(GUSTI.findIndex((x) => x.food === d.f), 1); saveGusti(); toast(`${d.f}: tolto dai gusti`); reopen(sheetGusti); break;
    case 'gustoAdd': reopen(() => sheetGustoAdd(d.lv)); break;
    case 'gustoSave': { const f = $('#g-new').value.trim().toLowerCase(); if (!f) { $('#g-new').focus(); break; } const old = GUSTI.find((x) => x.food === f); if (old) old.level = d.lv; else GUSTI.push({ food: f, level: d.lv }); saveGusti(); toast(`${f}: in «${LEVELS[d.lv][0]}»`); reopen(sheetGusti); break; }
    case 'orari': reopen(sheetOrari); break;
    case 'orariSave': {
      $$('[data-orario]').forEach((inp) => { const v = inp.value.replace(/^0(\d)/, '$1'); const k = inp.dataset.orario; if (v && v !== TIMES0[k]) TIMES[k] = v; else delete TIMES[k]; });
      save('livness-orari', TIMES); S.meals.forEach((m) => { m.time = TIMES[m.slot] || TIMES0[m.slot]; }); closeSheet(); syncAll(); toast('Orari salvati'); break;
    }
    case 'orariReset': Object.keys(TIMES).forEach((k) => delete TIMES[k]); save('livness-orari', TIMES); S.meals.forEach((m) => { m.time = TIMES0[m.slot]; }); closeSheet(); syncAll(); toast('Orari del piano'); break;
    case 'editW': setWEdit(true); break;
    case 'wDone': setWEdit(false); break;
    case 'wAdd': sheetWAdd(); break;
    case 'wHide': { const w = S.widgets.find((x) => x.key === d.w); w.on = false; saveWidgets(); wRemove(el.parentElement.closest('[data-w]')); toast(`${WIDGETS[d.w].label}: tolto · lo rimetti col +`); break; }
    case 'wShow': { const w = S.widgets.find((x) => x.key === d.w); w.on = true; saveWidgets(); closeSheet(); const sec = $(WIDGETS[d.w].el); if (sec) setTimeout(() => wReveal(sec), 280); wEditOn($('#dw'), wEdit); toast(`${WIDGETS[d.w].label}: aggiunto`); break; }
    // spesa
    case 'sTog': sToggle(d.id, el); break;
    case 'sBought': { toggleMiss(d.n); toast(`${d.n}: preso`); renderSpesa(); break; }
    case 'sLowBought': { SP.low = SP.low.filter((m) => m !== d.n); saveSP(); toast(`${d.n}: ricomprato`); renderSpesa(); break; }
    case 'sAddM': reopen(() => sheetItem({ area: 'altro' })); break;
    case 'menuSpesa': menuSpesa(); break;
    case 'places': reopen(sheetPlaces); break;
    case 'sReset': SP.items.forEach((i) => { i.done = false; }); saveSP(); closeSheet(); Object.keys(openGroups).forEach((k) => delete openGroups[k]); renderSpesa(); toast('Spunte tolte: si ricomincia'); break;
    case 'sAddFood': {
      const nm = d.n.charAt(0).toUpperCase() + d.n.slice(1);
      if (SP.items.some((i) => i.name.toLowerCase() === nm.toLowerCase())) { toast(`${nm}: è già nella lista`); break; }
      SP.items.push({ id: `u${++SUID}`, name: nm, qty: '', area: d.area, shop: '', pref: '', done: false }); saveSP();
      toast(`${nm}: nella spesa`); $('#ds-q').value = ''; ui.q.spesa = ''; $('#ds-res').innerHTML = ''; renderSpesa(); break;
    }
    case 'siArea': ui.iarea = d.v; pick(el, '#si-area .chip'); break;
    case 'siUnit': ui.unit = d.v; pick(el, '#si-u .chip'); break;
    case 'siWhere': ui.where = d.v; pick(el, '#si-w .chip'); break;
    case 'siSave': siSave(d.id || null); break;
    case 'pkEdit': closePeek(); setTimeout(() => sheetItem({ id: peekId }), 150); break;
    case 'pkLow': { closePeek(); const it = SP.items.find((i) => i.id === peekId); if (!it) break; const on = isLow(it.name); SP.low = on ? SP.low.filter((m) => !sameFood(m, it.name)) : [...SP.low, it.name]; saveSP(); renderSpesa(); toast(on ? `${it.name}: non sta più per finire` : `${it.name}: sta per finire, te lo ricordano le ricette`); break; }
    case 'pkArea': closePeek(); setTimeout(() => sheetArea(peekId), 150); break;
    case 'toArea': { const it = SP.items.find((i) => i.id === d.id); if (!it) break; it.area = d.k; delete it.from; if (!SP.items.some((i) => i.area === 'aggiunti')) SP.areas = SP.areas.filter((a) => a.k !== 'aggiunti'); saveSP(); closeSheet(); renderSpesa(); toast(`${it.name}: in «${SP.areas.find((a) => a.k === d.k)?.l}»`); break; }
    case 'pkMove': closePeek(); setTimeout(() => sheetAssign(peekId), 150); break;
    case 'pkDel': closePeek(); setTimeout(() => sDelete(peekId), 150); break;
    case 'asTo': { SP.items.find((i) => i.id === d.id).shop = d.k; saveSP(); closeSheet(); toast(d.k ? `Si compra da ${shopName(d.k)}` : 'Si compra ovunque'); setTimeout(renderSpesa, 200); break; }
    case 'asNew': { const l = $('#as-new').value.trim(); if (!l) { $('#as-new').focus(); break; } const k = addShop(l); SP.items.find((i) => i.id === d.id).shop = k; saveSP(); closeSheet(); toast(`Si compra da ${l}`); setTimeout(renderSpesa, 200); break; }
    case 'placeAdd': {
      const inp = $(`#pl-${d.kind}`); const l = inp.value.trim(); if (!l) { inp.focus(); break; }
      if (d.kind === 'area') SP.areas.push({ k: `mio${++SUID}`, l, i: 'list' }); else addShop(l);
      saveSP(); renderSpesa(); toast(`«${l}» creato`); reopen(sheetPlaces); break;
    }
    case 'placeDel': {
      if (d.kind === 'area') { const n = SP.items.filter((i) => i.area === d.k).length; SP.areas = SP.areas.filter((a) => a.k !== d.k); SP.items.forEach((i) => { if (i.area === d.k) i.area = 'altro'; }); toast(n ? `Reparto eliminato: ${n} ${n === 1 ? 'cosa va' : 'cose vanno'} in «Altro»` : 'Reparto eliminato'); }
      else { SP.shops = SP.shops.filter((s) => s.k !== d.k); SP.items.forEach((i) => { if (i.shop === d.k) i.shop = ''; }); toast('Supermercato eliminato: le sue cose restano nella lista'); }
      if (!SP.areas.some((a) => a.k === 'altro')) SP.areas.push({ k: 'altro', l: 'Altro', i: 'list' });
      saveSP(); renderSpesa(); el.closest('.rrow').remove(); break;
    }
    // piatti
    case 'pCat': ui.pcat = d.v; renderPiatti(); break;
    case 'voglia': ui.voglia = ui.voglia === d.v ? null : d.v; refreshCrave(false); break;
    case 'dish': closeSheet(); openDetail('dish', d.id, $('img', el)); break;
    case 'eatToday': { const r = dishById(d.id); const m = meal(r.slot); closeDetail(); setTimeout(() => { applySwap(m, d.id, 'oggi'); showPart('dieta'); toast(`${m.label} di oggi: ${r.name}`); }, 250); break; }
    case 'create': reopen(() => sheetCreate()); break;
    case 'crAdd': {
      const name = $('#cr-f').value.trim(); const g = Number($('#cr-g').value.replace(',', '.'));
      if (!name) { $('#cr-f').focus(); break; } if (!g) { $('#cr-g').focus(); toast('Quanti grammi?'); break; }
      ui.cr.rows.push({ name: findFood(name)?.n || name, g }); refreshCreate(); $('#cr-f')?.focus(); break;
    }
    case 'crDel': ui.cr.rows.splice(Number(d.i), 1); refreshCreate(); break;
    case 'crSave': {
      const name = $('#cr-n').value.trim(); if (!name) { $('#cr-n').focus(); toast('Dagli un nome'); break; }
      const t = numbersOf(ui.cr.rows);
      const data = { slot: ui.cr.slot, name, kcal: Math.round(t.kcal), prot: Math.round(t.prot), min: null, ing: ui.cr.rows.map((x) => `${x.g} g di ${x.name.toLowerCase()}`), how: $('#cr-h').value.trim(), rows: ui.cr.rows };
      if (ui.cr.id) { Object.assign(PL.mine.find((x) => x.id === ui.cr.id), data); PL.posts.forEach((p) => { if (p.from === ui.cr.id) Object.assign(p, { name, kcal: data.kcal, prot: data.prot, ing: data.ing, how: data.how || p.how }); }); }
      else PL.mine.unshift({ id: `my${++SUID}`, ...data });
      savePL(); const edited = Boolean(ui.cr.id); ui.cr = null; closeSheet(); toast(edited ? 'Piatto salvato' : `«${name}» nei tuoi piatti`);
      if (DET) renderDetail(); else { ui.pcat = 'creati'; setTimeout(() => (part === 'piatti' ? renderPiatti() : showPart('piatti')), 250); }
      break;
    }
    case 'delDish': PL.mine = PL.mine.filter((r) => r.id !== d.id); PL.posts = PL.posts.filter((p) => p.from !== d.id); savePL(); closeDetail(); toast('Piatto eliminato'); break;
    case 'publishFrom': sheetPublish(d.id); break;
    // community
    case 'cCat': ui.ccat = d.v; renderCommunity(); break;
    case 'post': openDetail('post', d.id, $('.pl', el) || $('img', el)); break;
    case 'star': {
      const i = PL.saved.indexOf(d.id); if (i >= 0) PL.saved.splice(i, 1); else PL.saved.push(d.id); savePL();
      const on = i < 0; toast(on ? 'Nei tuoi preferiti' : 'Tolto dai preferiti');
      if (DET) { renderDetail(); break; }
      const svg = $('svg', el); el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); const sp = $('span', el); if (sp) sp.textContent = savesOf(allPosts().find((p) => p.id === d.id));
      if (on && !reduce) svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)', offset: 0.4 }, { transform: 'none' }], { duration: 600, easing: SPRING });
      if (ui.ccat === 'salvati') setTimeout(renderCommunity, 600);
      break;
    }
    case 'publish': { const free = PL.mine.filter((r) => !PL.posts.some((p) => p.from === r.id));
      if (!free.length) { ui.pubAfter = true; openCreate(); break; }
      openSheet({ title: 'Pubblica un piatto', body: `<div class="opts"><button type="button" class="opt tap tap-soft" data-r="20" data-act="pubNew"><span class="ico">${ic('plus', 20, 2.2)}</span><span class="grow"><b>Un piatto nuovo</b><small>Lo componi adesso, poi lo pubblichi</small></span>${ic('chevR', 16, 2.2)}</button>
        <button type="button" class="opt tap tap-soft" data-r="20" data-act="pubOld"><span class="ico">${ic('leaf', 20, 2)}</span><span class="grow"><b>Un piatto che hai già</b><small>${free.length === 1 ? 'Uno dei tuoi piatti, non ancora pubblicato' : `${free.length} tuoi piatti non ancora pubblicati`}</small></span>${ic('chevR', 16, 2.2)}</button></div>` }); break; }
    case 'pubNew': closeSheet(); ui.pubAfter = true; setTimeout(() => openCreate(), 250); break;
    case 'pubOld': { const free = PL.mine.filter((r) => !PL.posts.some((p) => p.from === r.id)); openSheet({ title: 'Quale piatto?', sub: 'Entri nel piatto: aggiungi foto o video, poi Pubblica', body: `<div class="opts">${free.map((r) => `<button type="button" class="opt tap tap-soft" data-r="20" data-act="pubPickOpen" data-id="${r.id}"><span class="grow"><b>${esc(r.name)}</b><small>${SLOT_L[r.slot]} · ${fmtK(r.kcal)} kcal</small></span>${ic('chevR', 16, 2.2)}</button>`).join('')}</div>` }); break; }
    case 'pubPickOpen': ui.pubDish = d.id; if ($('#sheet').classList.contains('on')) { closeSheet(); setTimeout(() => openDetail('dish', d.id), 250); } else openDetail('dish', d.id); break;
    case 'dishPub': ui.pub = DET.id; { const b = document.createElement('button'); b.type = 'button'; b.dataset.act = 'doPublish'; b.hidden = true; document.body.appendChild(b); setTimeout(() => { b.click(); b.remove(); }, 0); } break;
    case 'pubPick': ui.pub = d.id; pick(el, '[data-act="pubPick"]'); break;
    case 'doPublish': {
      const r = PL.mine.find((x) => x.id === ui.pub); if (!r) break;
      if (PL.posts.some((p) => p.from === r.id)) { toast('Questo piatto è già nella community'); break; }
      const pid = `post${SUID + 1}`; if (MEDIA[`dish:${r.id}`]) { MEDIA[`post:${pid}`] = MEDIA[`dish:${r.id}`].slice(); saveMedia(); } if (VIDEO[`dish:${r.id}`]) VIDEO[`post:${pid}`] = VIDEO[`dish:${r.id}`].slice();
      PL.posts.unshift({ id: `post${++SUID}`, from: r.id, slot: r.slot, name: r.name, kcal: r.kcal, prot: r.prot, min: r.min || 10, ing: r.ing, how: r.how || 'Come preferisci.', photo: ui.pubPhoto || null, saves: 0 });
      ui.pubPhoto = null; savePL(); closeSheet(); if (DET) closeDetail(); toast('Pubblicato nella community'); setTimeout(() => showPart('community'), 260); break;
    }
    case 'unpublish': PL.posts = PL.posts.filter((p) => p.id !== d.id); savePL(); closeDetail(); toast('Tolto dalla community'); break;
    case 'close': closeSheet(); break;
    case 'fuelTrend': {
      const box = $('#f-trend'); const open = box.hidden; const h0 = box.hidden ? 0 : box.offsetHeight;
      if (open) { renderTrend(); box.hidden = false; } el.classList.toggle('on', open); el.setAttribute('aria-expanded', String(open));
      const h1 = open ? box.offsetHeight : 0; if (!open) { box.style.overflow = 'hidden'; }
      if (reduce) { box.hidden = !open; break; }
      box.animate([{ height: `${h0}px`, opacity: open ? 0 : 1 }, { height: `${h1}px`, opacity: open ? 1 : 0 }], { duration: open ? 620 : 380, easing: open ? SPRING_SOFT : 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { if (!open) box.hidden = true; box.style.overflow = ''; };
      break;
    }
    case 'tmet': if (TM === el.dataset.v) break; TM = el.dataset.v; renderTrend(); break;
    case 'water': { const b = water; water = Math.max(0, Math.min(WATER_GOAL + 4, water + Number(d.d))); if (water !== b) { W8.slosh = Math.min(1.6, W8.slosh + 1); if (water > b) bubbles(); save('livness-acqua', water); } syncWater(); break; }
    default:
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'cr-n' && ui.cr) ui.cr.name = e.target.value;
  if (e.target.id === 'ds-q') onSearch();
  if (e.target.id === 'pk-q' && ui.pk) { ui.pk.q = e.target.value; refreshSnackList(); }
  if (e.target.id === 'cb-q') $('#cb-b').innerHTML = cambiBody(e.target.value);
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.matches('[data-crg]') && ui.cr) { ui.cr.rows[Number(t.dataset.crg)].g = Number(t.value.replace(',', '.')) || null; crRender(); }
  if (t.matches('[data-place]')) { const l = t.value.trim(); if (!l) return; const list = t.dataset.place === 'area' ? SP.areas : SP.shops; list.find((x) => x.k === t.dataset.k).l = l; saveSP(); renderSpesa(); toast('Nome salvato'); }
  if (t.id === 'pub-file' && t.files?.[0]) { const rd = new FileReader(); rd.onload = () => { ui.pubPhoto = String(rd.result).startsWith('data:image') ? rd.result : null; $('#pub-ph').textContent = ui.pubPhoto ? 'Foto aggiunta' : 'Video aggiunto'; }; rd.readAsDataURL(t.files[0]); }
  if (t.matches('[data-madd]') && t.files?.length) addMedia(t.files, t.dataset.madd);
  if (t.matches('[data-mchg]') && t.files?.length) addMedia([t.files[0]], t.dataset.mchg, Number(t.dataset.i));
  if (t.matches('[data-photo]') && t.files?.[0]) { const m = meal(t.dataset.photo); if (m.status !== 'eaten') toggleEat(m.slot); toast('Foto salvata · +10 punti'); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('#peek').classList.contains('on')) closePeek(); else if ($('#sheet').classList.contains('on')) closeSheet(); else if (DET) closeDetail(); else if (ui.search) toggleSearch(false); }
  if (e.key === 'Enter' && (e.target.id === 'cr-g' || e.target.id === 'cr-f')) { e.preventDefault(); $('[data-act="crAdd"]').click(); }
  if (e.key === 'Enter' && e.target.id === 'cr-s') { e.preventDefault(); $('[data-act="crStep"]').click(); }
  if (e.key === 'Enter' && ['ds-q', 'cb-q'].includes(e.target.id)) { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && e.target.id === 'g-new') { e.preventDefault(); $('[data-act="gustoSave"]').click(); }
});
$('#peek-scrim').addEventListener('click', closePeek);
let dr = 0;
$('#mreel').addEventListener('scroll', () => { cancelAnimationFrame(dr); dr = requestAnimationFrame(detScroll); }, { passive: true });
addEventListener('hashchange', () => showPart(location.hash.slice(1)));
document.addEventListener('click', (e) => { if (!e.target.closest('.mc-stack')) $$('.mc-stack.open').forEach((x) => x.classList.remove('open')); }, true);
addEventListener('resize', () => placeStack());

// tenendo premuto un ingrediente (in qualsiasi piatto): «Sta per finire», nella spesa in una categoria a parte
holdMenu('#mreel .ingt[data-ing]', (el) => { const n = el.dataset.ing; const on = isLow(n); return [{ i: 'clock', t: on ? 'Non sta più per finire' : 'Sta per finire', s: on ? 'Lo togli dalla spesa' : 'Va nella spesa, in «Sta per finire»', act: 'hLow', data: { n } }]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hLow"]'); if (!el) return; const n = el.dataset.n; const on = isLow(n);
  SP.low = on ? SP.low.filter((m) => !sameFood(m, n)) : [...SP.low, n]; saveSP();
  const y = $('#mreel').scrollTop; renderDetail(); $('#mreel').scrollTop = y; toast(on ? `${n}: tolto da «Sta per finire»` : `${n}: in «Sta per finire» nella spesa`);
});
// tenendo premuto un piatto creato da te (Piatti): modificalo o eliminalo
holdMenu('#v-piatti .dmeal[data-act="dish"]', (el) => { const id = el.dataset.id; const r = PL.mine.find((x) => x.id === id); const any = r || R[id]; return any ? [...(r ? [{ i: 'pencil', t: 'Modifica', act: 'hDishEdit', data: { id } }] : []), { i: 'trash', t: 'Elimina il piatto', s: any.name, act: 'hDishDel', danger: true, data: { id } }] : null; });
// i tre tasti che escono scorrendo un piatto: Preferito, Archivia, Elimina
document.addEventListener('click', (e) => {
  const el = e.target.closest('#v-piatti .sw3-a'); if (!el) return; e.stopPropagation(); const id = el.dataset.k; const r = dishById(id) || R[id];
  if (el.dataset.act === 'dishDel') { sw3Done(id, true, () => dishDelete(id)); return; }
  if (el.dataset.act === 'dishFav') { PL.fav ||= []; const on = PL.fav.includes(id); PL.fav = on ? PL.fav.filter((x) => x !== id) : [...PL.fav, id]; savePL(); sw3Done(id, ui.pcat === 'preferiti' && on, renderPiatti); toast(on ? 'Tolto dai preferiti' : `${r?.name || 'Piatto'}: nei preferiti`); return; }
  if (el.dataset.act === 'dishArch') { PL.arch ||= []; const on = PL.arch.includes(id); PL.arch = on ? PL.arch.filter((x) => x !== id) : [...PL.arch, id]; savePL(); sw3Done(id, true, renderPiatti); toast(on ? 'Riportato tra i tuoi piatti' : 'Archiviato: lo ritrovi in «Archiviati»'); }
}, true);
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="hDishEdit"], #peek [data-act="hDishDel"]'); if (!el) return; const id = el.dataset.id;
  if (el.dataset.act === 'hDishEdit') { openCreate(id); return; }
  const r = PL.mine.find((x) => x.id === id); const row = $(`#v-piatti .dmeal[data-id="${id}"]`);
  const go = () => { PL.mine = PL.mine.filter((x) => x.id !== id); PL.posts = PL.posts.filter((p) => p.from !== id); savePL(); renderPiatti(); toast(`${r.name}: eliminato`); };
  if (row && !reduce) row.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = go; else go();
});

// =============================================================================
// LA DIETA VUOTA — chi ha appena iniziato. Tre passi per crearla: i pasti e gli orari,
// l'obiettivo (te lo suggeriamo, lo decidi tu), i piatti (i consigliati in cima).
// =============================================================================
const DV_SLOTS = [['colazione', 'cup'], ['pranzo', 'bowl'], ['spuntino', 'apple'], ['cena', 'plate']];
const DIR_L = { perdere: 'perdere peso', definire: 'definirti', massa: 'mettere massa', mantenere: 'mantenerti in forma', benessere: 'stare meglio' };
function renderVuota() {
  const dir = DIR_L[ACCOUNT?.obi];
  $('#v-dieta').innerHTML = `<section class="dvw rise" style="--d:2" data-r="30">
      <div class="dv-day" aria-hidden="true"><span class="dv-line"></span>${DV_SLOTS.map(([k, i], n) => `<span class="dv-slot" style="--x:${[0, 36, 68, 100][n]}%;--c:var(--m-${k})"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="25"/></svg><span>${ic(i, 19, 1.9)}</span></span>`).join('')}</div>
      <h2 class="dv-t">La tua dieta è tutta da costruire.</h2>
      <p class="sub dv-s">Scegli i pasti e gli orari, il tuo obiettivo e i piatti. Ti suggeriamo da dove partire: le scelte sono tue.</p>
      <button type="button" class="btn green block tap" data-r="20" data-act="dvCrea">${ic('plus', 18, 2.4)}Crea la tua dieta</button>
    </section>
    ${dir ? `<div class="dv-dir rise" style="--d:3" data-r="24"><span class="pi">${ic('target', 19, 2)}</span><span class="grow"><b>La tua direzione: ${dir}</b><small>Ne teniamo conto nei suggerimenti</small></span></div>` : ''}
    <div class="dv-more rise" style="--d:4">
      <button type="button" class="dv-tile tap" data-r="26" data-act="part" data-v="piatti" style="--c:var(--m-pranzo)"><span class="pi">${ic('bowl', 22, 2)}</span><b>I piatti</b><small>Ricette con calorie e proteine</small></button>
      <button type="button" class="dv-tile tap" data-r="26" data-act="dvPro" style="--c:var(--m-cena)"><span class="pi">${ic('users', 22, 2)}</span><b>Un nutrizionista</b><small>Ti prepara il piano e ti segue</small></button>
    </div>`;
  sqScan($('#v-dieta'));
}
// i tre passi, in una finestra dal basso che cambia contenuto
const DV = { on: { colazione: true, pranzo: true, spuntino: true, cena: true }, time: { colazione: '7:30', pranzo: '13:00', spuntino: '16:30', cena: '20:00' }, extra: [], sug: null, kcal: 0, prot: 0, dish: {} };
const SHARE = { colazione: 0.25, pranzo: 0.35, spuntino: 0.1, cena: 0.3 };
// i pasti scelti, in ordine d'orario (con gli spuntini in più)
const dvAll = () => [...DV_SLOTS.map(([k]) => k), ...DV.extra];
const dvSlots = () => dvAll().filter((k) => DV.on[k]).sort((a, b) => DV.time[a].padStart(5, '0').localeCompare(DV.time[b].padStart(5, '0')));
const dvIcon = (k) => DV_SLOTS.find(([x]) => x === baseSlot(k))[1];
function dvRowHTML(k) {
  const extra = DV.extra.includes(k); const lbl = SLOT_N[baseSlot(k)];
  return `<div class="opt dv-row ${DV.on[k] ? 'on' : ''} ${extra ? 'extra' : ''}" data-r="20">${extra
    ? `<span class="dv-tg"><span class="ico" style="color:var(--m-spuntino)">${ic('apple', 20)}</span><b>${lbl}</b></span><button type="button" class="dv-del tap" data-act="dvSnackDel" data-k="${k}" aria-label="Togli questo spuntino">${ic('x', 15, 2.6)}</button>`
    : `<button type="button" class="dv-tg tap" data-act="dvOn" data-k="${k}" aria-pressed="${DV.on[k]}"><span class="check sm ${DV.on[k] ? 'on' : ''}">${checkSvg(13)}</span><span class="ico" style="color:var(--m-${k})">${ic(dvIcon(k), 20)}</span><b>${lbl}</b></button>`}
    <input type="time" class="time-in" data-k="${k}" value="${DV.time[k].padStart(5, '0')}" step="300" aria-label="Ora: ${lbl}"></div>`;
}
function dvStep1() {
  openSheet({ title: 'I tuoi pasti', sub: 'Passo 1 di 3 · quali fai di solito, e a che ora',
    body: `<div id="dv-rows">${dvSlotsAllHTML()}</div>
      ${DV.on.spuntino + DV.extra.length < 3 ? `<button type="button" class="btn ghost tap dv-add" data-r="20" data-act="dvSnackAdd">${ic('plus', 16, 2.4)}Aggiungi uno spuntino</button>` : ''}
      <p class="sub" style="margin:10px 4px 0">Tocca l'orario per cambiarlo. Gli spuntini li puoi avere fino a tre.</p>
      <button type="button" class="btn green block tap" data-r="20" data-act="dvGo" data-n="2">Avanti</button>` });
}
// i pasti nel primo passo, in ordine d'orario
const dvSlotsAllHTML = () => dvAll().slice().sort((a, b) => DV.time[a].padStart(5, '0').localeCompare(DV.time[b].padStart(5, '0'))).map(dvRowHTML).join('');
const dvReadTimes = () => $$('#sheet .time-in[data-k]').forEach((x) => { if (x.value) DV.time[x.dataset.k] = x.value.replace(/^0(\d)/, '$1'); });
function dvStep2() {
  if (!DV.sug) { DV.sug = suggerimento(); DV.kcal = DV.sug.kcal; DV.prot = DV.sug.prot; }
  const a = ACCOUNT || {}; const why = [a.age && `${a.age} anni`, a.alt && `${a.alt} cm`, a.peso && `${String(a.peso).replace('.', ',')} kg`, { poco: 'ti muovi poco', unpo: 'ti muovi un po\'', abb: 'ti muovi abbastanza', tanto: 'ti muovi tanto' }[a.rit], DIR_L[a.obi] && `direzione: ${DIR_L[a.obi]}`].filter(Boolean).join(' · ');
  openSheet({ title: 'Il tuo obiettivo', sub: 'Passo 2 di 3 · te lo suggeriamo, lo decidi tu',
    body: `<div class="dv-goal" data-r="24"><span class="eyebrow">Calorie al giorno</span>
        <div class="dv-num"><button type="button" class="ib tap" data-r="16" data-act="dvK" data-d="-50" aria-label="Meno 50">${ic('minus', 20, 2.2)}</button><b class="num" id="dv-k">${fmtK(DV.kcal)}</b><button type="button" class="ib tap" data-r="16" data-act="dvK" data-d="50" aria-label="Più 50">${ic('plus', 20, 2.2)}</button></div>
        <small id="dv-kn">${DV.kcal === DV.sug.kcal ? 'Il nostro suggerimento' : `Suggerite: ${fmtK(DV.sug.kcal)}`}</small></div>
      <div class="dv-goal" data-r="24"><span class="eyebrow">Proteine al giorno</span>
        <div class="dv-num"><button type="button" class="ib tap" data-r="16" data-act="dvP" data-d="-5" aria-label="Meno 5">${ic('minus', 20, 2.2)}</button><b class="num" id="dv-p">${DV.prot} g</b><button type="button" class="ib tap" data-r="16" data-act="dvP" data-d="5" aria-label="Più 5">${ic('plus', 20, 2.2)}</button></div>
        <small id="dv-pn">${DV.prot === DV.sug.prot ? 'Il nostro suggerimento' : `Suggerite: ${DV.sug.prot} g`}</small></div>
      <p class="sub dv-why">${why ? `Calcolato su: ${esc(why)}.` : ''} È un punto di partenza: lo cambi quando vuoi. Con un nutrizionista lo decidete insieme.</p>
      <button type="button" class="btn green block tap" data-r="20" data-act="dvGo" data-n="3">Avanti</button>` });
}
function dvChoices(slot) {
  const b = baseSlot(slot); const nSn = dvSlots().filter((k) => baseSlot(k) === 'spuntino').length || 1;
  const want = DV.kcal * SHARE[b] / (b === 'spuntino' ? nSn : 1);
  return myDishes().filter((r) => r.slot === b).sort((x, y) => Math.abs(x.kcal - want) - Math.abs(y.kcal - want));
}
function dvStep3() {
  dvSlots().forEach((k) => { if (!DV.dish[k]) DV.dish[k] = dvChoices(k)[0]?.id; });
  openSheet({ title: 'I tuoi piatti', sub: 'Passo 3 di 3 · uno per pasto, poi li cambi giorno per giorno',
    body: `<div class="dvb-list">${dvSlots().map((k) => dvBoxHTML(k)).join('')}</div>
      <p class="dv-tot" id="dv-tot"></p>
      <button type="button" class="btn green block tap" data-r="20" data-act="dvSave">${ic('check', 18, 2.4)}Crea la dieta</button>` });
  dvTot();
}
// un box per pasto: chiuso mostra il piatto scelto; aperto, tutti i piatti di quel pasto (i tuoi in cima) e «Crea un piatto»
function dvBoxHTML(k) {
  const b = baseSlot(k); const ch = dvChoices(k); const sel = dsh(DV.dish[k]); const open = ui.dvOpen === k;
  const list = [...ch.filter((r) => r.mine), ...ch.filter((r) => !r.mine)];
  return `<section class="dvb ${open ? 'open' : ''}" data-r="24" style="--c:var(--m-${b})"><button type="button" class="dvb-h tap" data-act="dvBox" data-k="${k}" aria-expanded="${open}"><img src="${plateFor(b)}" alt="" width="44" height="44"><span class="grow"><small>${SLOT_N[b]} · ${DV.time[k]}</small><b>${sel ? esc(sel.name) : 'Scegli un piatto'}</b></span><span class="chev">${ic('chevD', 18, 2)}</span></button>
    ${open ? `<div class="dvb-b">${list.map((r) => `<button type="button" class="opt tap tap-soft ${DV.dish[k] === r.id ? 'on' : ''}" data-r="20" data-act="dvDish" data-k="${k}" data-id="${r.id}" aria-pressed="${DV.dish[k] === r.id}"><span class="grow"><b>${esc(r.name)}</b><small>${r.mine ? 'Creato da te · ' : ''}${fmtK(r.kcal)} kcal · ${r.prot} g di proteine${r.id === ch.find((x) => !x.mine)?.id ? ' · consigliato' : ''}</small></span><span class="radio"></span></button>`).join('') || '<p class="sub" style="margin:4px">Nessun piatto per questo pasto.</p>'}
      <button type="button" class="btn ghost tap dvb-new" data-r="20" data-act="dvNew" data-k="${b}">${ic('plus', 16, 2.4)}Crea un piatto</button></div>` : ''}</section>`;
}
function dvTot() { const k = dvSlots().reduce((n, s2) => n + (dsh(DV.dish[s2])?.kcal || 0), 0); const el = $('#dv-tot'); if (el) el.innerHTML = `In tutto <b>${fmtK(k)} kcal</b> su ${fmtK(DV.kcal)} che hai scelto`; }
function dvSave() {
  const slots = dvSlots().map((k) => ({ slot: k, time: DV.time[k], dish: DV.dish[k], name: dsh(DV.dish[k]).name, kcal: dsh(DV.dish[k]).kcal, prot: dsh(DV.dish[k]).prot }));
  try { localStorage.setItem('livness-dieta-mia', JSON.stringify({ slots, kcal: DV.kcal, prot: DV.prot, acqua: (DV.sug || suggerimento()).acqua, creata: new Date().toISOString().slice(0, 10) })); sessionStorage.setItem('livness-toast', 'La tua dieta è pronta'); } catch {}
  closeSheet(); setTimeout(() => location.reload(), 280);
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act^="dv"]'); if (!el) return; const d = el.dataset;
  switch (d.act) {
    case 'dvCrea': dvStep1(); break;
    case 'dvPro': toast('Dal Profilo: «Collega un professionista»'); break;
    case 'dvSnackAdd': {
      dvReadTimes();
      if (DV.on.spuntino + DV.extra.length >= 3) { toast('Al massimo tre spuntini'); break; }
      if (!DV.on.spuntino) { DV.on.spuntino = true; } else { const k = ['spuntino2', 'spuntino3'].find((x) => !DV.extra.includes(x)); DV.extra.push(k); DV.on[k] = true; DV.time[k] = DV.extra.length === 1 ? '10:30' : '22:00'; }
      dvStep1(); break;
    }
    case 'dvSnackDel': { dvReadTimes(); DV.extra = DV.extra.filter((x) => x !== d.k); delete DV.on[d.k]; delete DV.dish[d.k]; dvStep1(); break; }
    case 'dvOn': { const k = d.k; if (DV.on[k] && dvSlots().length === 1) { toast('Almeno un pasto'); break; } DV.on[k] = !DV.on[k]; const row = el.closest('.dv-row'); row.classList.toggle('on', DV.on[k]); $('.check', el).classList.toggle('on', DV.on[k]); el.setAttribute('aria-pressed', String(DV.on[k])); break; }
    case 'dvGo': $$('#sheet .time-in[data-k]').forEach((t) => { if (t.value) DV.time[t.dataset.k] = t.value.replace(/^0(\d)/, '$1'); }); reopen(d.n === '2' ? dvStep2 : dvStep3); break;
    case 'dvK': DV.kcal = Math.max(1200, Math.min(5000, DV.kcal + Number(d.d))); $('#dv-k').textContent = fmtK(DV.kcal); $('#dv-kn').textContent = DV.kcal === DV.sug.kcal ? 'Il nostro suggerimento' : `Suggerite: ${fmtK(DV.sug.kcal)}`; Object.keys(DV.dish).forEach((k) => delete DV.dish[k]); break;
    case 'dvP': DV.prot = Math.max(40, Math.min(300, DV.prot + Number(d.d))); $('#dv-p').textContent = `${DV.prot} g`; $('#dv-pn').textContent = DV.prot === DV.sug.prot ? 'Il nostro suggerimento' : `Suggerite: ${DV.sug.prot} g`; break;
    case 'dvDish': { DV.dish[d.k] = d.id; ui.dvOpen = null; const y = $('#sheet').scrollTop; $('#sheet .dvb-list').innerHTML = dvSlots().map(dvBoxHTML).join(''); sqScan($('#sheet')); $('#sheet').scrollTop = y; dvTot(); break; }
    case 'dvBox': { ui.dvOpen = ui.dvOpen === d.k ? null : d.k; const y = $('#sheet').scrollTop; $('#sheet .dvb-list').innerHTML = dvSlots().map(dvBoxHTML).join(''); sqScan($('#sheet')); $('#sheet').scrollTop = y; break; }
    case 'dvNew': closeSheet(); toast('Crea il piatto: poi riapri «Crea la tua dieta», le scelte restano'); setTimeout(() => openCreate(null, d.k), 300); break;
    case 'dvSave': dvSave(); break;
    default: break;
  }
});

function goMain() { closeOverlays(); closeDetail(); setTimeout(() => { showPart('dieta'); history.replaceState(history.state, '', location.pathname + location.search); toTop(); }, 90); }

// =============================================================================
// Avvio
// =============================================================================
$$('[data-ic]').forEach((el) => el.insertAdjacentHTML('afterbegin', el.classList.contains('chev') ? ic(el.dataset.ic, 18, 2) : el.classList.contains('ic') ? ic(el.dataset.ic, 18, 1.9) : ic(el.dataset.ic, 22)));
$('#b-back').innerHTML = ic('back', 22, 2);
$('#mr-back').innerHTML = ic('back', 22, 2);
$('#ru-ring').innerHTML = ringHTML('checks');
$('#ob-ring').innerHTML = ringHTML('target');
if (MIA_DIETA) {
  // la dieta è dell'utente: niente regole del nutrizionista, gli obiettivi sono i suoi, nessuno storico finto
  $('#regole')?.remove(); S.widgets = S.widgets.filter((w) => w.key !== 'regole');
  GOALS.splice(0, GOALS.length, { t: 'Calorie', s: 'Le hai scelte tu, partendo dal nostro suggerimento', v: `${fmtK(MIA_DIETA.kcal)} kcal` }, { t: 'Proteine', s: '', v: `${MIA_DIETA.prot} g` }, { t: 'Acqua', s: 'Più o meno', v: `${String(MIA_DIETA.acqua).replace('.', ',')} L` });
  $('#fuel-t').nextElementSibling.textContent = 'Oggi'; $('.fuel-ch').hidden = true;
  $('#obiettivi .block-h .title').textContent = 'I tuoi obiettivi'; $('#obiettivi .block-h .sub').textContent = 'Li hai scelti tu · li cambi quando vuoi';
  $('#p-v').parentElement.lastChild.textContent = ` di ${MIA_DIETA.prot} g`;
}
renderFotoCal();
// TENENDO PREMUTA LA TESTATA DI UNA SEZIONE (come nella Home e nel Profilo): tenerla sempre aperta o chiusa di default,
// toglierla dalla pagina. Le scelte restano («livness-dieta-aperti»).
const DOPEN = load('livness-dieta-aperti', {});
const DSEC = { pasti: 'I pasti di oggi', regole: 'Regole del giorno', obiettivi: 'Obiettivi del piano', fotocal: 'Le foto dei piatti' };
Object.entries(DOPEN).forEach(([id, on]) => { const b = $(`#${id}`); if (b && on && b.classList.contains('closed')) { b.classList.remove('closed'); $('.block-h', b)?.setAttribute('aria-expanded', 'true'); } });
holdMenu('#v-dieta .block > .block-h', (h) => { const b = h.closest('.block'); const id = b?.id; if (!DSEC[id]) return null; const w = Object.entries(WIDGETS).find(([, x]) => x.el === `#${id}`)?.[0];
  return [DOPEN[id] ? { i: 'chevD', t: 'Chiudi di default', s: 'Si apre quando lo tocchi', act: 'dPin', data: { id } } : { i: 'checks', t: 'Tieni sempre aperto', s: 'Anche le prossime volte', act: 'dPin', data: { id } },
    ...(w ? [{ i: 'minus', t: 'Togli dalla pagina', s: 'La rimetti con «Modifica widget»', act: 'dHide', data: { w } }] : [])]; });
document.addEventListener('click', (e) => {
  const el = e.target.closest('#peek [data-act="dPin"], #peek [data-act="dHide"]'); if (!el) return;
  if (el.dataset.act === 'dPin') { const id = el.dataset.id; DOPEN[id] = !DOPEN[id]; save('livness-dieta-aperti', DOPEN); const b = $(`#${id}`); if (DOPEN[id] === b.classList.contains('closed')) toggleBlock($('.block-h', b)); toast(DOPEN[id] ? `${DSEC[id]}: sempre aperta` : `${DSEC[id]}: chiusa di default`); return; }
  const w = S.widgets.find((x) => x.key === el.dataset.w); if (!w) return; w.on = false; saveWidgets(); wRemove($(WIDGETS[w.key].el)); toast(`${WIDGETS[w.key].label}: tolto · lo rimetti con «Modifica widget»`);
});
applyWidgets();
wDrag($('#dw'), (order) => { S.widgets = order.map((k) => S.widgets.find((w) => w.key === k)).concat(S.widgets.filter((w) => !order.includes(w.key))); saveWidgets(); });
if (VUOTA) renderVuota();
else { renderWeek(); renderFuel(); renderPasti(); renderRules(); renderGoals(); applyEdits(); syncAll(); }
first = false;
try { const t = sessionStorage.getItem('livness-toast'); if (t) { sessionStorage.removeItem('livness-toast'); setTimeout(() => toast(t), 600); } } catch {}
sqScan();
initTopBar();
// arrivando dalla Home con un pasto (#pasto=pranzo): si apre la sua pagina
const fromMeal = (/^#pasto=(\w+)/.exec(location.hash) || [])[1];
// un post aperto da un altro punto dell'app (il profilo di qualcuno): #post=c-2
const fromPost = (/^#post=([\w-]+)/.exec(location.hash) || [])[1];
if (fromPost) { history.replaceState(null, '', location.pathname + location.search + '#community'); setTimeout(() => { if (allPosts().some((p) => p.id === fromPost)) openDetail('post', fromPost, null, undefined, true); }, 200); }
document.addEventListener('follow', () => { if (part === 'community') renderCommunity(); });
showPart(fromMeal ? 'dieta' : location.hash.slice(1), false);
renderWater();
// arrivati dalla Home: «indietro» dal pasto riporta alla Home
if (fromMeal && meal(fromMeal)) { const el = $('#mreel'); el.style.transition = 'none'; openDetail('meal', fromMeal, null, undefined, true); requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); }
const placeSegs = () => { liquid($('#dnav .seg-ind'), $('#dnav button.on'), false); syncWeek(); };
placeSegs();
addEventListener('resize', placeSegs);
document.fonts?.ready.then(() => { placeSegs(); sqScan(); });
