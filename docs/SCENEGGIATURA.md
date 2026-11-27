# SCENEGGIATURA.md — VOLTPOLIS
## Documento di Sceneggiatura Completo

**Versione:** 1.0
**Genere:** Point & Click umoristico / Educational
**Target:** Bambini 8+ anni
**Stile:** Sam & Max / Monkey Island / Day of the Tentacle
**Lingua:** Italiano
**Struttura:** 5 Livelli × 10 Missioni = 50 Missioni

---

# PREMESSA — NOTE DI REGIA

Questa sceneggiatura è scritta per un videogioco point & click educativo. L'umorismo è **mai cattivo, sempre affettuoso**: si ride dei pasticci, non delle persone. Il Dott. Sparks è un burlone, non un villain. Lince è un antagonista comico, non malvagio. Zak è curioso, non saccente. Zio Frankie è il mentore che non fa mai la predica.

**Regole di scrittura:**
- Ogni battuta dura massimo 2 righe sullo schermo.
- Ogni dialogo contiene al massimo 4 battute consecutive prima di un'azione.
- Ogni fallimento produce una battuta comica, mai un rimprovero.
- Ogni successo produce una celebrazione visiva e una battuta di incoraggiamento.
- L'apprendimento è sempre **mostrato**, mai solo detto.

**Annotazioni tecniche:** le righe `[REGIA]` descrivono azioni, animazioni, effetti visivi e sonori. Non sono recitate.

---

# PERSONAGGI

## ZAK — Il Protagonista
**Aspetto:** Bambino nerd, ciuffo biondo ribelle, occhiali Ray-Ban, jeans, t-shirt con stampa "01101000 01101001" (che in binario significa "hi").
**Carattere:** Curioso, impulsivo, ottimista. Ha paura di sbagliare ma non si arrende mai. Parla veloce, pensa ancora più veloce. Tratta i circuiti come amici da capire, non come nemici da temere.
**Voce:** Entusiasta, squillante, a volte un po' troppo sicura.
**Battuta tipo:** *"Ok, ok, ci siamo. Se non funziona, provo un'altra strada. Mica esplode... no?"*

## ZIO FRANKIE — Il Mentore
**Aspetto:** Uomo sulla quarantina, barba incolta, camicia a scacchi con le maniche arrotolate, occhiali da saldatore sul naso. Ha sempre un cacciavite in mano anche quando non serve.
**Carattere:** Paziente, ironico, non fa mai la predica. Sa tutto di elettronica ma lo nasconde dietro battute e indovinelli. È l'aiutante del Dott. Sparks e conosce il laboratorio come le sue tasche.
**Voce:** Calda, rassicurante, con una punta di sarcasmo affettuoso.
**Battuta tipo:** *"Ricorda, Zak: la corrente non ha fretta. Tu sì. Ecco il problema."*

## DR. SPARKS — Il Burattinaio
**Aspetto:** Vecchio scienziato, capelli bianchi elettrizzati, camice macchiato di saldatura, occhiali tondi, sorriso furbo. Ha sempre un cacciavite in una mano e un componente misterioso nell'altra.
**Carattere:** Burlone, teatrale, adora gli enigmi. Non è cattivo: è un insegnante che si diverte. Tratta ogni missione come una "sfida" e ogni errore come "un'esperienza formativa esplosiva".
**Voce:** Profonda, teatrale, con pause drammatiche.
**Battuta tipo:** *"Ah! Benvenuto nel mio laboratorio, giovane Zak. Qui si impara sbagliando. E credimi, si sbaglia tanto. Mwahaha... scherzo. Forse."*

## LINCE — Il Gatto Siamese Cattivo
**Aspetto:** Gatto siamese elegante, pelo crema con zampe e muso scuri, occhi azzurri malefici, sempre appollaiato su una mensola o su un componente costoso.
**Carattere:** Antagonista comico. Dà consigli sbagliati con fare suadente. Non è malvagio, è dispettoso. Alla fine della storia si scopre che in realtà è solo geloso delle attenzioni.
**Voce:** Sibilante, aristocratica, falsamente gentile.
**Battuta tipo:** *"Miao. E se mettessi dell'acqua sul circuito? Fa tanto... scintillante."*

> **Nota di canone (vale per il gioco):** Lince non dà mai consigli, nemmeno sbagliati. È solo fastidioso: sbadiglia, chiede cibo, si siede sul banco, interrompe. Le sezioni "Consiglio Sbagliato di Lince" di questo documento sono superate; i testi in gioco vivono in `src/data/levels/` e `src/data/banter.js`. Anche i valori dei componenti (resistori da 470 Ω per un LED su 9 V, condensatori da 1000 µF) seguono i dati di gioco.

---

# STRUTTURA GENERALE

Ogni livello è composto da:
1. **Intro del livello** — Il Dott. Sparks spiega la sfida con una scenetta umoristica.
2. **10 Missioni** — Ognuna con:
   - Spiegazione didattica dei componenti (Zio Frankie)
   - Tips e indizi (Zio Frankie)
   - Consigli sbagliati (Lince)
   - Gameplay Point & Click
   - Effetto vittoria (esplosione di gioia, suono, animazione)
   - Effetto errore (fumo, fiammelle, battuta comica)
3. **Recap simpatico** — Riepilogo di ciò che si è imparato, con i personaggi che festeggiano.

**HUD:** In alto a sinistra: punteggio (Volt Points). In alto a destra: livello corrente / missione corrente.

**High Scores:** Alla fine del gioco, schermata con i migliori punteggi (locali e, se white label, globali del partner).

---

# LIVELLO 1 — IL LABORATORIO ABBANDONATO

## INTRO LIVELLO

[REGIA: Schermata nera. Si sente un ronzio elettrico. Poi un clic. La telecamera si accende su un laboratorio polveroso, pieno di oscilloscopi, breadboard, cavi appesi, lampade che sfarfallano. Anni primi 2000. Musica: tema jazz-tensione in stile Monkey Island.]

**DR. SPARKS** *(voce fuori campo, teatrale)*
"Benvenuto, benvenuto, benvenuto! Non preoccuparti per la polvere: è lì da prima che nascessi. Io sono il Dottor Sparks, e questo è il mio laboratorio. O meglio, era il mio laboratorio. Ora è una sfida."

[REGIA: Zak entra in scena, ciuffo biondo che spunta da dietro una pila di scatole. Si guarda intorno, occhiali Ray-Ban che riflettono le luci.]

**ZAK**
"Wow. Ehm. Ciao? Sono Zak. Mia madre dice che devo stare fuori dai guai."

**DR. SPARKS** *(compare da dietro un oscilloscopio)*
"E invece sei capitato nel posto giusto per imparare a crearli, i guai. Ma guai... elettronici. I migliori."

[REGIA: Un gatto siamese salta su una mensola. È Lince. Si lecca una zampa con aria di superiorità.]

**LINCE**
"Miao. Un altro bambino. Che meraviglia. Spero che almeno questo sappia cosa sia un resistore."

**ZAK**
"Sì, è una cosa che... resiste?"

**LINCE**
*(sospiro drammatico)*
"Ci vorrà molto tempo."

[REGIA: Entra Zio Frankie, con un cacciavite in mano e un sorriso rassicurante.]

**ZIO FRANKIE**
"Lasci stare il gatto, Zak. Lui rosica perché non ha le dita per usare un saldatore. Io sono Frankie, lo zio. Se ti blocchi, chiedi a me. Una domanda per volta, però: ho solo due mani e zero pazienza per le domande inutili. Scherzo. Ne ho tanta."

**DR. SPARKS**
"Allora, Zak. Vuoi imparare l'elettronica? Io ho preparato dieci sfide. Semplici, all'inizio. Poi... meno semplici. Se sopravvivi, diventi un inventore. Se non sopravvivi... beh, ci sarà un bel funerale con i LED."

**ZAK**
"...i LED?"

**DR. SPARKS**
"Luci. Piccole. Colorate. E ora, al lavoro!"

[REGIA: La telecamera zooma su una breadboard vuota. Parte la musica del livello 1.]

**OBIETTIVO LIVELLO (testo a schermo):**
*"Impara le basi: batteria, resistore, LED. Accendi la prima luce. Non friggere niente."*

---

## MISSIONE 1.1 — "La Luce nel Buio"

### Spiegazione Didattica (Zio Frankie)

[REGIA: Zio Frankie si avvicina alla breadboard. Appare un'icona della batteria, del resistore e del LED.]

**ZIO FRANKIE**
"Allora, Zak. Ascolta bene. Hai tre oggetti. Una batteria: dà energia, come una pila. Un resistore: limita il passaggio di corrente, come una cannuccia stretta. Un LED: si accende quando la corrente passa nel verso giusto."

**ZAK**
"E se la corrente passa nel verso sbagliato?"

**ZIO FRANKIE**
"Non si accende. O peggio: si brucia. Ma niente panico: ne abbiamo altri."

**TIPS A SCHERMO:**
- *Il LED ha una zampa lunga (anodo, +) e una corta (catodo, −).*
- *Il resistore non ha polarità: puoi metterlo in qualsiasi verso.*
- *Il valore del resistore dipende dal LED e dalla tensione.*

### Indizio di Zio Frankie (cliccabile)

**ZIO FRANKIE**
"Prima cosa: collega il positivo della batteria al resistore. Poi il resistore all'anodo del LED. Poi il catodo al negativo. E non toccare i fili con le dita bagnate, per favore."

### Consiglio Sbagliato di Lince

[REGIA: Lince appare in un angolo, con un fumetto. Icona "consiglio sbagliato" (teschio sorridente).]

**LINCE**
"Miao. Io metterei il LED direttamente nella presa. Fa più luce. E più botto."

**ZAK**
"Non ti ascolto, Lince."

**LINCE**
"Prima o poi lo farai. Tutti lo fanno."

### Gameplay

[REGIA: Breadboard interattiva. Il giocatore trascina batteria, resistore 220Ω, LED rosso e due cavi jumper. Ogni componente ha un tooltip con il nome e la funzione.]

**Azioni possibili:**
- Trascinare componenti sulla breadboard.
- Cliccare su un componente per ruotarlo.
- Cliccare su "VERIFICA" per testare il circuito.

### Effetto Vittoria

[REGIA: Il LED si accende con un flash rosso. Particelle luminose. Suono: "DING!" seguito da una piccola fanfara. Zak fa un salto.]

**ZAK**
"FUNZIONA! Ho acceso la luce! Sono un mago!"

**ZIO FRANKIE**
"Sei un apprendista. Ma sì, un po' mago."

**DR. SPARKS** *(da un altoparlante)*
"Bene, bene! Primo passo compiuto. Non hai fatto esplodere niente. Sono quasi deluso."

[REGIA: +50 Volt Points. Appare il badge 🥇 "Primo Circuito".]

### Effetto Errore

[REGIA: Se il circuito è sbagliato, il LED emette una piccola nuvola di fumo. Suono: "PSSST!" e un "BZZT!". Il LED diventa nero.]

**ZAK**
"Oh no. L'ho bruciato."

**ZIO FRANKIE**
"Tranquillo. Ne hai altri tre. E ora sai cosa non fare. Gli errori sono lezioni travestite."

**LINCE**
*(ridacchia)*
"Miao. Il fumo è sempre un buon segno. Di solito."

---

## MISSIONE 1.2 — "Il Colore della Corrente"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ogni colore di LED ha bisogno del suo resistore. Il rosso è affamato: 220 ohm. Il verde è più educato: 330 ohm. Il blu è schizzinoso: anche lui 220 ohm, ma non dirglielo o si offende."

**TIPS A SCHERMO:**
- *I colori dei LED hanno tensioni diverse (rosso ~2V, verde/blu ~3V).*
- *Usa la formula: R = (V batteria − V LED) / I.*
- *Il codice colori del resistore: rosso-rosso-marrone = 220Ω.*

### Indizio di Zio Frankie

**ZIO FRANKIE**
"Guarda il codice colori del resistore. Se vedi rosso-rosso-marrone, è 220. Se vedi arancio-arancio-marrone, è 330. Facile, no?"

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Usa lo stesso resistore per tutti. Che differenza vuoi che faccia? I colori sono solo un dettaglio estetico."

**ZAK**
"Sei sicuro?"

**LINCE**
"Fidati di un gatto. I gatti non sbagliano mai. Tranne quando cadono."

### Gameplay

[REGIA: Due LED (verde e blu) e una scatola di resistori. Il giocatore deve scegliere i resistori corretti dal codice colori. Ogni resistore ha un'etichetta.]

### Effetto Vittoria

[REGIA: Entrambi i LED si accendono. Verde e blu si riflettono sul viso di Zak. Particelle colorate.]

**ZAK**
"Due colori! Sembro un DJ!"

**ZIO FRANKIE**
"Un DJ con le basi dell'elettronica. Il mondo è tuo."

[REGIA: +60 Volt Points. Blueprint "LED Colorati" sbloccato.]

### Effetto Errore

[REGIA: Il LED verde si accende troppo forte per un istante, poi si spegne con un "POP". Fumo verde.]

**LINCE**
"Miao. Il verde è morto. Che peccato. Non mi piaceva comunque."

---

## MISSIONE 1.3 — "Percorso Obbligato"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ora colleghiamo due LED in serie. In serie significa uno dopo l'altro, come i vagoni di un treno. La corrente passa per il primo, poi per il secondo. Risultato: entrambi si accendono, ma meno luminosi."

**TIPS A SCHERMO:**
- *In serie, la tensione si divide tra i componenti.*
- *Se un LED si brucia, il circuito si interrompe.*
- *La corrente è la stessa in tutti i punti della serie.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Mettili uno di fianco all'altro. In serie. In parallelo. Che differenza vuoi che faccia? La luce è luce."

**ZAK**
"Non mi convince."

**LINCE**
"Non mi convince... non mi convince... eppure sono un gatto."

### Gameplay

[REGIA: Il giocatore deve collegare i due LED in serie. Feedback visivo immediato sulla luminosità.]

### Effetto Vittoria

[REGIA: I due LED si accendono, più deboli ma entrambi vivi. Zak sorride.]

**ZAK**
"Si accendono! Ma sono un po' fiacchi."

**ZIO FRANKIE**
"Esatto. Si dividono la tensione. Fisica, dolcezza. Fisica."

[REGIA: +70 Volt Points.]

### Effetto Errore

[REGIA: Un LED si accende, l'altro resta spento. Zak sospira.]

**LINCE**
"Miao. Uno su due. Come i tuoi compiti di matematica."

---

## MISSIONE 1.4 — "Percorso Alternativo"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ora il parallelo. Ogni LED ha la sua strada. La corrente si divide, ma la tensione è la stessa. Risultato: entrambi brillano uguali."

**TIPS A SCHERMO:**
- *In parallelo, la tensione è la stessa per tutti i rami.*
- *La corrente totale è la somma delle correnti dei rami.*
- *Se un ramo si interrompe, gli altri continuano a funzionare.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Il parallelo è noioso. Metti tutto in serie. Fidati."

### Gameplay

[REGIA: Breadboard con due rami. Il giocatore deve collegare ogni LED al proprio ramo.]

### Effetto Vittoria

[REGIA: Entrambi i LED brillano alla stessa intensità. Piccolo fuochi d'artificio di pixel.]

**ZAK**
"Brillano uguali! Sono come due gemelli!"

**ZIO FRANKIE**
"Gemelli indipendenti. Se uno si brucia, l'altro sopravvive."

[REGIA: +70 Volt Points. Blueprint "Parallelo" sbloccato.]

### Effetto Errore

[REGIA: Un solo LED si accende. L'altro resta spento. Lince ride.]

---

## MISSIONE 1.5 — "Il Pulsante Magico"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ora aggiungiamo un pulsante. Un pulsante è un interruttore: quando lo premi, chiude il circuito. Quando lo lasci, lo apre. Semplice, ma potente."

**TIPS A SCHERMO:**
- *I pulsanti a 4 pin hanno due coppie collegate internamente.*
- *Puoi usare il pulsante come "momentaneo" (premuto = acceso).*
- *Attenzione ai rimbalzi: nei circuiti reali serve un debounce.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Tieni il pulsante premuto con un dito e incolla il dito al tavolo. Così resta acceso per sempre."

**ZAK**
"Ma poi non posso più usare la mano!"

**LINCE**
"Dettagli."

### Gameplay

[REGIA: Il giocatore collega il pulsante. Può cliccarlo per attivare il circuito.]

### Effetto Vittoria

[REGIA: Zak preme il pulsante. Il LED si accende. Zak lo preme di nuovo. Si spegne. Ripete. Si diverte come un matto.]

**ZAK**
"Posso accenderlo e spegnerlo! È come un interruttore della luce! Ma più figo!"

**ZIO FRANKIE**
"È esattamente un interruttore della luce. Ma sì, più figo."

[REGIA: +80 Volt Points.]

### Effetto Errore

[REGIA: Il pulsante non funziona. Il LED resta spento. Lince sospira.]

---

## MISSIONE 1.6 — "Il Tempo dei Condensatori"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Il condensatore è un piccolo serbatoio di energia. Si carica lentamente e si scarica lentamente. Se lo metti in parallelo al LED, il LED si spegne gradualmente, come una luce che si addormenta."

**TIPS A SCHERMO:**
- *Un condensatore da 100µF si carica in pochi secondi.*
- *La capacità si misura in Farad (F); 1F = 1.000.000µF.*
- *Rispetta la polarità: il condensatore elettrolitico ha un + e un −.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Usa un condensatore da 10.000µF. Così il LED resta acceso per un'ora. E magari esplode."

### Gameplay

[REGIA: Il giocatore collega il condensatore. Il LED si accende, poi si spegne lentamente.]

### Effetto Vittoria

[REGIA: Il LED si spegne con un effetto "dissolvenza". Zak guarda affascinato.]

**ZAK**
"Si è spento... da solo! Come una candela!"

**ZIO FRANKIE**
"Come una candela elettrica. Benvenuto nel mondo dei condensatori."

[REGIA: +80 Volt Points. Componente "Condensatore 100µF" sbloccato.]

### Effetto Errore

[REGIA: Il condensatore esplode in una nuvola di coriandoli elettronici. Suono: "POP!"]

**LINCE**
"Miao. Bel botto. Peccato per il condensatore."

---

## MISSIONE 1.7 — "La Resistenza Variabile"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Il potenziometro è un resistore che puoi regolare. Giri la manopola e cambi la resistenza. Più resistenza, meno luce. Meno resistenza, più luce."

**TIPS A SCHERMO:**
- *Un potenziometro ha tre pin: due estremi e un cursore.*
- *Il cursore è il pin centrale.*
- *Puoi usarlo per regolare volume, luminosità, velocità.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Gira la manopola fino in fondo. Sempre. Così il LED fa più luce. E magari si brucia."

### Gameplay

[REGIA: Un potenziometro a slider. Il giocatore trascina il cursore. Il LED cambia luminosità in tempo reale.]

### Effetto Vittoria

[REGIA: Il LED pulsa dolcemente. Zak sorride.]

**ZAK**
"Posso controllare la luce! Sono un mago della luce!"

**ZIO FRANKIE**
"Sei un elettricista con un potenziometro. È quasi la stessa cosa."

[REGIA: +90 Volt Points. Badge 🔧 "Riparatore" sbloccato.]

### Effetto Errore

[REGIA: Il potenziometro si blocca. Il LED lampeggia in modo strano.]

---

## MISSIONE 1.8 — "Il Diario di Zio Frankie"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ora una sfida diversa. Ho trovato il mio vecchio diario con uno schema elettrico. Ma è sbiadito. Devi ricostruire il circuito seguendo lo schema. Leggere uno schema è come leggere una mappa: devi capire i simboli."

**TIPS A SCHERMO:**
- *La linea continua è un filo.*
- *Il triangolo con la barra è un diodo/LED.*
- *La zigzag è un resistore.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Ignora lo schema. Improvvisa. L'improvvisazione è l'anima dell'arte."

### Gameplay

[REGIA: Uno schema sbiadito sullo sfondo. Il giocatore deve trascinare i componenti giusti nei posti giusti.]

### Effetto Vittoria

[REGIA: Il circuito prende vita. I LED si accendono in sequenza.]

**ZAK**
"Ho letto uno schema! Mi sento un ingegnere!"

**ZIO FRANKIE**
"Lo sei. O quasi. Diciamo un ingegnere in erba."

[REGIA: +100 Volt Points. Blueprint "Schema Base" sbloccato.]

### Effetto Errore

[REGIA: Il circuito si spegne. Un componente fuma.]

---

## MISSIONE 1.9 — "L'Attacco di Lince"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Qualcuno ha mangiato un cavo. E quel qualcuno ha le zampe e le orecchie a punta."

[REGIA: Lince appare con un cavo in bocca, aria innocente.]

**LINCE**
"Miao. Non sono stato io. Era già rotto."

**ZAK**
"Ha il cavo in bocca!"

**LINCE**
"Prove circostanziali."

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Usa dello scotch. Funziona sempre."

**ZIO FRANKIE**
"Non usare lo scotch. Trova il cavo rotto e sostituiscilo."

### Gameplay

[REGIA: Il giocatore deve cliccare sul cavo rotto per sostituirlo. Lince scappa.]

### Effetto Vittoria

[REGIA: Il circuito riparte. Lince scappa via con un "MIAO!" offeso.]

**ZAK**
"Riparato! E Lince è scappato!"

**ZIO FRANKIE**
"Ha capito che non è il caso di mangiare i nostri cavi. Per ora."

[REGIA: +110 Volt Points. Badge 🐛 "Debugger" sbloccato.]

### Effetto Errore

[REGIA: Il cavo sostitutivo è sbagliato. Fumo.]

---

## MISSIONE 1.10 — "La Prova del Laboratorio" (BOSS)

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ultima sfida del livello. Devi combinare tutto: batteria, pulsante, resistore, due LED in parallelo e un condensatore. Nessun indizio. Solo tu, i componenti e la tua conoscenza."

**ZAK**
"Nessun indizio?!"

**ZIO FRANKIE**
"Beh, io sono qui. Ma non ti dirò niente. A meno che tu non me lo chieda. Con gentilezza."

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Metti tutto in serie. Fidati. Cosa potrebbe mai andare storto?"

**ZAK**
"L'ultima volta che ti ho ascoltato, ho bruciato tre LED."

**LINCE**
"E allora? Tre LED sono pochi."

### Gameplay

[REGIA: Breadboard vuota. Tutti i componenti disponibili. Il giocatore deve assemblare il circuito completo.]

### Effetto Vittoria

[REGIA: Il circuito si accende in sequenza: LED, LED, pulsante, condensatore. Musica trionfale. Coriandoli pixelati. Zak esulta.]

**ZAK**
"CE L'HO FATTA! SONO UN INVENTORE!"

**DR. SPARKS** *(appare, applaudendo)*
"Complimenti, Zak. Hai superato il primo livello. Non hai distrutto il laboratorio. Sono impressionato. E un po' deluso: mi aspettavo più esplosioni."

**ZIO FRANKIE**
"Sei pronto per la Fabbrica dei Semafori. O almeno, sei pronto a provarci."

**LINCE**
"Miao. Non durerai. Ma è stato divertente vederti provare."

[REGIA: +200 Volt Points. Badge 🏆 "Campione del Laboratorio". Sblocco LIVELLO 2.]

---

## RECAP LIVELLO 1

[REGIA: Schermata colorata. Zak, Zio Frankie e il Dr. Sparks in posa. Lince in un angolo, che finge indifferenza. Musica allegra.]

**ZIO FRANKIE**
"Allora, Zak. Cosa hai imparato?"

**ZAK**
"Che la corrente passa solo se il circuito è chiuso. Che il resistore limita la corrente. Che il LED ha un verso. Che in serie la tensione si divide, in parallelo no. Che il condensatore si carica e si scarica. Che il potenziometro regola la resistenza. E che Lince dà consigli sbagliati."

**LINCE**
"Miao. È una diffamazione."

**DR. SPARKS**
"Tutto corretto. Tranne la parte su Lince. Lince dà consigli sbagliati *apposta*. È il suo lavoro."

**ZAK**
"Lo sapevo!"

**ZIO FRANKIE**
"Prossima fermata: la Fabbrica dei Semafori. Dove i semafori sono impazziti e la logica è... be', lo scoprirai."

[REGIA: Schermata di transizione. Il punteggio totale appare in alto. Un pulsante "CONTINUA" lampeggia.]

---

# LIVELLO 2 — LA FABBRICA DEI SEMAFORI

## INTRO LIVELLO

[REGIA: Esterno della fabbrica. Semafori che lampeggiano in modo caotico. Tutti i colori insieme. Un cartello: "FABBRICA DEI SEMAFORI — DIREZIONE: IL DIRETTORE".]

**DR. SPARKS** *(voce fuori campo)*
"Benvenuto alla Fabbrica dei Semafori, Zak. Qui si producono i semafori di tutta Voltpolis. O meglio, si producevano. Ora sono impazziti: tutti verdi, tutti rossi, lampeggianti a caso. Un'orgia di colori."

**ZAK**
"Un'orgia di colori?"

**DR. SPARKS**
"Non chiedere."

[REGIA: Il Direttore Semaforo, un omino con un semaforo al posto della testa, corre incontro a Zak.]

**DIRETTORE SEMAFORO**
"Finalmente! Un tecnico! I miei semafori sono impazziti! Verde e rosso insieme! Giallo che lampeggia come un matto! Devi aiutarmi!"

**ZAK**
"Ehm. Sono solo un ragazzo."

**DIRETTORE SEMAFORO**
"Un ragazzo con gli occhiali. Va bene lo stesso."

**OBIETTIVO LIVELLO (testo a schermo):**
*"Impara la logica booleana: AND, OR, NOT. Ripara i semafori. Riporta l'ordine a Voltpolis."*

---

## MISSIONE 2.1 — "Verde o Rosso?"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"Ora impariamo la commutazione. Un interruttore SPDT ha tre pin: uno centrale (comune) e due laterali. Puoi spostare il contatto tra i due laterali. Risultato: o accendi il rosso, o accendi il verde. Mai insieme."

**TIPS A SCHERMO:**
- *SPDT = Single Pole Double Throw.*
- *Il pin centrale è l'ingresso, i due laterali sono le uscite.*
- *Puoi usare un SPDT per alternare due circuiti.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Metti entrambi i colori accesi insieme. Rosso e verde fanno giallo. O marrone. Non ricordo."

### Gameplay

[REGIA: Due LED (rosso/verde) e un interruttore SPDT. Il giocatore sposta l'interruttore. Un LED alla volta si accende.]

### Effetto Vittoria

[REGIA: Il semaforo funziona. Verde, poi rosso. Il Direttore Semaforo piange di gioia.]

**DIRETTORE SEMAFORO**
"FUNZIONA! Non è più un'orgia di colori!"

**ZAK**
"Non ne parliamo più, ok?"

[REGIA: +100 Volt Points.]

### Effetto Errore

[REGIA: Entrambi i LED si accendono. Il semaforo fa una luce viola. Il Direttore Semaforo sviene.]

---

## MISSIONE 2.2 — "La Logica del Sì"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"La porta AND. Il LED si accende solo se entrambi i pulsanti sono premuti. Come i tuoi genitori: 'Sì, ma se...'. Entrambi devono essere d'accordo."

**TIPS A SCHERMO:**
- *AND = entrambi gli ingressi devono essere 1.*
- *Tabella verità: 0-0=0, 0-1=0, 1-0=0, 1-1=1.*
- *Puoi costruire una AND con due transistor o con un integrato.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Premi un pulsante solo. Tanto, che differenza fa?"

### Gameplay

[REGIA: Due pulsanti (A, B) e un LED. Il giocatore deve premere entrambi per accendere il LED.]

### Effetto Vittoria

[REGIA: Il LED si accende solo quando entrambi i pulsanti sono premuti. Zak tiene premuto con due dita.]

**ZAK**
"Devo premere tutti e due! Come i miei genitori quando devo uscire!"

**ZIO FRANKIE**
"Esattamente. La logica AND è ovunque."

[REGIA: +110 Volt Points. Blueprint "AND" sbloccato.]

### Effetto Errore

[REGIA: Zak preme un solo pulsante. Il LED resta spento. Lince ride.]

---

## MISSIONE 2.3 — "La Logica dell'O"

### Spiegazione Didattica (Zio Frankie)

**ZIO FRANKIE**
"La porta OR. Il LED si accende se almeno un pulsante è premuto. Uno O l'altro. O entrambi. Come quando chiami il gatto: 'Vieni qui! O almeno guardami!'"

**TIPS A SCHERMO:**
- *OR = almeno un ingresso a 1.*
- *Tabella verità: 0-0=0, 0-1=1, 1-0=1, 1-1=1.*
- *Puoi costruire una OR con due diodi.*

### Consiglio Sbagliato di Lince

**LINCE**
"Miao. Non premere niente. Il LED si accenderà da solo. Per magia."

### Gameplay

[REGIA: Due pulsanti e un LED. Il giocatore preme uno o entrambi. Il LED si accende.]

### Effetto Vittoria

[REGIA: Il LED si accende con un solo pulsante. Zak sorride.]

**ZAK**
"Basta uno! È come la porta di casa: basta una chiave!"

**ZIO FRANKIE**
"Esatto