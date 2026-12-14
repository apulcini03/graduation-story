# Graduation Story

Web application per celebrare una laurea, pensata principalmente per smartphone e per un futuro accesso tramite QR Code. Il progetto evolverà per step verso una tesi interattiva con copertina nera e oro, capitoli progressivi, animazioni, minigiochi, dediche e una schermata conclusiva.

## Stato attuale

Il flusso definitivo è **Copertina → Introduzione → Capitolo I → Capitolo II → Capitolo III → Conclusioni → Schermata finale**. Appendice, viaggio, indice, Ringraziamenti e audio sono esclusi. Le sezioni seguenti documentano lo sviluppo storico e sono superate dove descrivono funzionalità eliminate. Nessun deployment è stato eseguito.

La lettera si personalizza esclusivamente in `src/config/conclusions.js` (`personalLetter`): paginazione e checkpoint restano indipendenti dal testo. L’ultima azione è **CHIUDI LA TESI**: completa le Conclusioni e apre `story-ending`, scena terminale senza pulsanti. I quattro testi finali sono in `src/config/ending.js`; l’emblema SVG è condiviso con il Capitolo III. Timeline: 700 ms di uscita, 600 ms emblema, 800 ms frasi e 400 ms dettagli; movimento ridotto statico. Il refresh del finale è diretto, senza schermata di ripresa. Stessa chiave di progressione v1; riferimenti obsoleti all’Appendice sono rimossi conservando i progressi validi. Fotografie e testi personalizzati sono preservati.

### Base storica degli step precedenti

Lo **STEP 11.4 completa tecnicamente lo STEP 11**: il Capitolo III è integrato nella storia dopo il completamento narrativo del Capitolo II. Le otto scene condividono rendering e animazioni con `?results=1`; checkpoint basati su ID consentono la ripresa delle fotografie e della celebrazione. Le fotografie definitive restano da inserire. Le Conclusioni rimangono indisponibili.

Le sezioni degli step precedenti sono una cronologia: i precedenti vincoli di esclusione del Capitolo III dalla produzione sono superati dall’integrazione dello STEP 11.4. Contenuti, placeholder, titoli e durate approvati negli STEP 11.1–11.3 rimangono invariati.

Lo **STEP 10.6 completa lo STEP 10**: il Capitolo II è integrato nella storia dopo il quiz, con un’unica implementazione condivisa con la preview e checkpoint narrativi nel servizio di progressione esistente. I precedenti vincoli di esclusione del gioco dalla produzione e di assenza di checkpoint sono superati da questa integrazione.

Gli STEP 01–06 hanno predisposto Design System, copertina, matricola, firma e apertura 3D. Lo STEP 07 integra il motore di navigazione e il salvataggio dei soli progressi. Lo STEP 08 sostituisce la pagina provvisoria con le quattro scene narrative definitive dell'introduzione. Lo STEP 09 attiva il Capitolo I: presentazione, quiz configurabile e verbale con timbro 30 e lode. Lo STEP 10.1 aggiunge la preview arcade isolata del Capitolo II; lo STEP 10.2 la estende con tre oggetti, spawn controllato, raccolta automatica e inventario; lo STEP 10.3 aggiunge console, movimento continuo e pausa; il 10.3.1 introduce il pickup overlay e il 10.4.2 integra l’avatar approvato con camminata direzionale e il 10.4.3 perfeziona la pixel art condivisa degli oggetti; il 10.5.1 introduce il tocco finale e la vittoria provvisoria; il 10.5.2 la sostituisce con la sequenza di laurea e l’avatar dettagliato; il 10.5.3 aggiunge il ritorno esplicito alla tesi e il verbale conclusivo del Capitolo II. Le preview di Design System, navigazione e arcade sono riservate al development; i capitoli futuri restano indisponibili e non sono elencati nell'interfaccia.

## Stack tecnologico

- Vite per sviluppo locale e build di produzione.
- Vanilla JavaScript ES6+ con moduli nativi, HTML5 e CSS3.
- GSAP per la sequenza della copertina e i campioni della preview; incluso nella build di produzione perché ora utilizzato dall'esperienza principale.
- SVG locale per lo stemma accademico generico, sostituibile dalla configurazione.
- LocalStorage per progressi versionati, senza dati personali.

Nessun framework frontend, TypeScript, backend, database o risorsa multimediale esterna.

## Struttura delle directory

```text
graduation-story/
├── docs/
│   └── screenshots/
├── public/
│   └── assets/
│       ├── images/
│       ├── audio/
│       ├── videos/
│       └── fonts/
│           ├── cinzel/
│           ├── cormorant-garamond/
│           ├── great-vibes/
│           └── SOURCES.md
├── src/
│   ├── components/
│   │   ├── design-system-preview.html
│   │   └── design-system-preview.js
│   ├── chapters/
│   │   ├── cover/
│   │   │   ├── cover.html
│   │   │   ├── cover.css
│   │   │   ├── cover.js
│   │   │   ├── cover-view.js
│   │   │   └── cover-model.js
│   │   └── inside-page/
│   │       ├── inside-page.html
│   │       ├── inside-page.css
│   │       └── inside-page.js
│   ├── animations/
│   │   ├── motion.js
│   │   ├── matriculation-animation.js
│   │   ├── signature-animation.js
│   │   ├── signature-layout.js
│   │   ├── signature-strokes.js
│   │   ├── book-opening-animation.js
│   │   └── book-opening.css
│   ├── services/
│   ├── utils/
│   ├── config/
│   │   ├── design-system.js
│   │   ├── inside-page.js
│   │   └── thesis.js
│   ├── styles/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   ├── global.css
│   │   ├── fonts.css
│   │   ├── typography.css
│   │   ├── layout.css
│   │   ├── controls.css
│   │   ├── motion.css
│   │   └── design-system-preview.css
│   └── main.js
├── tests/
│   ├── book-opening.test.js
│   ├── cover.test.js
│   ├── design-system.test.js
│   ├── matriculation-animation.test.js
│   ├── signature-animation.test.js
│   └── browser/
│       ├── cdp.mjs
│       ├── cover.mjs
│       ├── matriculation.mjs
│       ├── signature.mjs
│       ├── png.mjs
│       └── opening.mjs
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── README.md
└── AGENTS.md
```

Le directory ancora vuote contengono `.gitkeep`. `components/` ospita il markup e il comportamento della preview; `chapters/cover/` contiene la copertina. `animations/`, `services/` e `utils/` mantengono le rispettive responsabilità. `config/` separa i contenuti dalla logica. `tests/` contiene test nativi di Node.js e verifiche browser opzionali, senza dipendenze aggiuntive.

`index.html` contiene il punto di montaggio semantico `<main>`. `src/main.js` importa il Design System e monta la copertina, oppure importa dinamicamente la preview solo in development con `?design=1`. Le risorse in `public/assets/` sono servite da `/assets/`.

## Installazione delle dipendenze

È necessario Node.js 20 dalla versione 20.19.0, oppure una versione da 22.12.0 in poi, con npm. Per i requisiti aggiornati consultare la [documentazione di Vite](https://vite.dev/guide/).

Dalla directory del progetto:

```sh
npm install
```

Il lockfile va mantenuto nel progetto. Per riprodurre le versioni già registrate, usare `npm ci`.

## Avvio in locale

```sh
npm run dev
```

Aprire l'indirizzo indicato da Vite nel terminale, normalmente `http://localhost:5173`.

Per una verifica da smartphone sulla stessa rete locale:

```sh
npm run dev -- --host 0.0.0.0
```

Aprire dal telefono l'indirizzo di rete mostrato da Vite. La raggiungibilità dipende dalla rete e dal firewall del computer.

## Build di produzione e preview

```sh
npm run build
npm run preview
```

La build genera `dist/`, esclusa dal versionamento. La preview serve la build già generata, normalmente su `http://localhost:4173`, e permette la verifica locale dell'output di produzione. Non costituisce un server di produzione.

## Base mobile e accessibilità

- Sfondo `#0B0B0D` e testo `#C9AB72`. La copertina usa i font locali e i token del Design System, senza richieste a servizi esterni.
- Composizione verticale centrata, dimensioni fluide e nessuna larghezza minima che provochi overflow.
- Altezza minima con fallback `100vh`, poi `100svh` e `100dvh` per seguire la viewport dinamica senza bloccare la crescita dei contenuti.
- `viewport-fit=cover` e padding che considera `env(safe-area-inset-*)` su tutti i lati.
- Contenimento orizzontale con fallback `overflow-x: hidden` e `clip` quando supportato.
- Preferenza `prefers-reduced-motion` gestita sia in CSS sia nelle animazioni GSAP di base.
- Target della build `es2020` e `safari14`; il target di compilazione non sostituisce le verifiche sui dispositivi reali.

Requisiti permanenti: riferimento mobile verticale 390 × 844 CSS pixel, larghezza minima 320 px, contenuti principali centrati con larghezza massima di 480 px, touch target di almeno 44 × 44 px e input da almeno 16 px. Il limite di larghezza resta di 480 CSS pixel anche con testo ingrandito; `max(1rem, 16px)` evita che il font degli input scenda sotto 16 px con impostazioni del browser più piccole. Nessuna interazione dipende esclusivamente dall'hover. Anche su desktop si conserva il formato verticale.

### Full-Screen No-Scroll Experience

Requisito architetturale prioritario per tutte le schermate dell'esperienza: occupare l'intera viewport disponibile, mantenendo tutti gli elementi contemporaneamente visibili e senza scrolling ordinario. La composizione deve adattarsi sia alla larghezza sia all'altezza: prima si riducono stemma, margini e spaziature, preservando testi leggibili e controlli accessibili.

Non si possono nascondere contenuti o disabilitare lo zoom per superare questo requisito. La copertina usa Flexbox, Grid, `clamp()`, `dvh` con fallback `vh`, safe area e altezza minima basata sullo spazio disponibile. La sua altezza può crescere naturalmente per le eccezioni: tastiera virtuale aperta o testo ingrandito per accessibilità. Nessun blocco globale dello scrolling verticale.

La Design System Preview rimane una pagina di sviluppo scorrevole. I futuri capitoli dovranno suddividere narrazioni troppo lunghe in più schermate interattive, senza introdurre quel motore in questo step.

## Design tokens e palette

`src/styles/variables.css` centralizza colori, famiglie e scala tipografica fluida, pesi, tracking, interlinee, spaziature, raggi, bordi, ombre, durate, easing, z-index e larghezza massima. I componenti consumano `var(--token)`; nuovi valori ricorrenti vanno aggiunti qui. Le soglie dei media query restano valori CSS espliciti.

| Token colore | Valore | Uso |
| --- | --- | --- |
| `--color-background` | `#0B0B0D` | Fondo principale e testo del pulsante primario |
| `--color-surface` | `#171719` | Superfici e campi |
| `--color-gold-primary` | `#C9AB72` | Accenti, bordi interattivi, pulsante primario |
| `--color-gold-light` | `#E6CC96` | Titoli e hover |
| `--color-gold-muted` | `#806C46` | Solo bordi e decorazioni |
| `--color-ivory` | `#F5EFE3` | Testo narrativo |
| `--color-text-muted` | `#9E9078` | Testi secondari e placeholder |
| `--color-error` | `#F2A5A0` | Errori accompagnati da testo |
| `--color-success` | `#A8CFA5` | Conferme accompagnate da testo |
| `--color-focus` | Alias di Ivory | Focus visibile con contorno e offset |

Contrasti calcolati sulla surface: oro primario 8,14:1, oro chiaro 11,46:1, avorio 15,63:1, testo attenuato 5,72:1, errore 9,09:1 e conferma 10,34:1. L'oro attenuato raggiunge 3,54:1: è adatto a bordi, non al testo piccolo. Nero su oro primario raggiunge 8,94:1. I test confrontano i valori non arrotondati con le soglie di [contrasto dei testi](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) e [contrasto non testuale](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html); questi controlli non costituiscono una certificazione completa di accessibilità.

## Tipografia e licenze

Quattro file WOFF2, per circa 130 KiB complessivi, sono ospitati in `public/assets/fonts/` e caricati con `@font-face` e `font-display: swap`. La copertina usa Cinzel, Cormorant Garamond e Great Vibes. Le metriche dei valori finali vengono preparate prima della sequenza; il controller attende i font locali prima di avviare il clock GSAP. Nessun CDN, `@import` esterno o dipendenza runtime da Google Fonts.

| Famiglia | Varianti locali | Uso e fallback |
| --- | --- | --- |
| Cinzel | Variabile, normale 400–700 | Intestazioni, capitoli; Palatino/Georgia/serif |
| Cormorant Garamond | Variabile, normale e corsivo 400–600 | Titoli, narrazione, dediche; Iowan/Georgia/serif |
| Great Vibes | Normale 400 | Firma, rivelazione calligrafica e brevi accenti; Snell Roundhand/Brush Script/cursive |
| System UI | Font del dispositivo | Testi funzionali; stack di sistema, sans-serif |

Il subset Latin include le lettere accentate italiane; per alfabeti differenti sarà necessario aggiungere i subset appropriati. I font provengono da Google Fonts e sono distribuiti con SIL Open Font License 1.1. Ogni famiglia conserva `OFL.txt`; [SOURCES.md](public/assets/fonts/SOURCES.md) elenca fonti, URL originali e checksum. Conservare licenze e attribuzioni quando si distribuiscono le risorse. Non usare font calligrafici per istruzioni o messaggi funzionali.

Titoli, testi narrativi, sottotitoli e firme usano `clamp()`. Label e messaggi partono da 14px; testi funzionali e input da 16px, rispettando le impostazioni del browser.

## Componenti e convenzioni CSS

Classi a responsabilità singola, modificatori `--variante` ed elementi `__elemento`, senza framework o utility generator:

- `typography.css`: `.chapter-label`, `.chapter-title`, `.subtitle`, `.narrative-text`, `.signature-text`. Il corsivo usa `<em>` semantico.
- `controls.css`: `.button` con `--primary`, `--secondary` (aspetto predefinito) e `--text`; `.input`, `.input--numeric`, `.input-label`, `.validation-message`, `--error` e `--success`.
- `layout.css`: `.full-screen`, `.content-container`, `.decorative-frame`, `.ornamental-divider` e `.ornamental-divider__diamond`.
- `motion.css`: `.motion-fade-in`, `.motion-fade-out`, `.motion-reveal-up` e `.transition-opacity`.

Pulsanti e campi gestiscono default, hover limitato a dispositivi compatibili, active, focus-visible e disabled. Gli errori usano `aria-invalid="true"`, messaggi descrittivi associati con `aria-describedby` e un bordo evidente; il colore non è l'unico segnale. Gli input numerici per identificativi usano `type="text"`, `inputmode="numeric"` e una regola di validazione, conservando gli zeri iniziali. Non usare gli stili dei pulsanti su elementi senza semantica interattiva.

Gli ornamenti puramente decorativi vanno marcati `aria-hidden="true"`. Usare un vero elemento heading del livello appropriato anche quando cambia la sua classe visiva.

### Movimento

Token: `--duration-fast: 200ms`, `--duration-normal: 500ms`, `--duration-cinematic: 1200ms`, con easing CSS centralizzati. `src/animations/motion.js` esporta `motionPresets` e `createMotionPlayer(scope)`: `player.play(element, 'fade-in' | 'fade-out' | 'reveal-up')` legge le durate CSS e applica easing GSAP. Chiamare `player.destroy()` quando si smonta una futura scena.

Le animazioni CSS sono attivate aggiungendo le classi; nella preview i campioni GSAP partono solo premendo i pulsanti. Con movimento ridotto, GSAP applica lo stato finale senza interpolazione e reagisce anche ai cambiamenti della preferenza; il reveal CSS elimina lo spostamento e le transizioni diventano praticamente immediate. Le sequenze di firma e apertura 3D sono descritte sotto.

## Design System Preview

```sh
npm run dev
```

Aprire **http://localhost:5173/?design=1** (oppure l'indirizzo e la porta mostrati da Vite). `/` mostra la copertina. In produzione anche `?design=1` mostra la copertina: il ramo `import.meta.env.DEV` elimina il modulo della demo e il relativo CSS. GSAP rimane nel bundle per la sequenza della copertina.

La preview raccoglie palette, campioni tipografici, cornice e divisore, pulsanti e campioni visivi dei loro stati, campi compilabili, validazione dimostrativa, firma statica, animazioni su richiesta e testo lungo. I dati sono fittizi, non vengono trasmessi né salvati. Tab percorre i controlli; Space e Invio attivano i pulsanti. Gli stati etichettati come campioni visivi non sostituiscono le pseudo-classi reali.

Screenshot: [mobile 390 × 844](docs/screenshots/design-system-mobile.png), [mobile pagina completa](docs/screenshots/design-system-mobile-full.png), [desktop 1440 × 900](docs/screenshots/design-system-desktop.png), [desktop pagina completa](docs/screenshots/design-system-desktop-full.png).

## Estendere il sistema nei prossimi step

1. Rispettare il perimetro dello step richiesto e i requisiti mobile in `AGENTS.md`.
2. Riutilizzare token, famiglie e classi esistenti; separare contenuti, comportamento, animazioni e stile.
3. Aggiungere varianti solo per esigenze concrete, senza valori visivi duplicati nei componenti.
4. Verificare contrasto, tastiera, focus, touch, testo lungo, viewport dinamica e movimento ridotto; testare prima 390 × 844 e poi le altre viewport richieste.
5. Aggiornare preview, test e documentazione; verificare nuovamente che la demo non compaia in produzione.

## Test automatici

```sh
npm run build
npm test
```

La suite usa `node:test` e controlla modello della copertina, validazione, transizioni di stato, contrasto, font locali/licenze e isolamento della preview negli artefatti di produzione. La build deve precedere i test per evitare di controllare output obsoleto. Le interazioni reali del browser richiedono verifiche distinte; il semplice superamento di `npm test` non le certifica.

### Test browser riproducibili

`tests/browser/cover.mjs` usa Chrome DevTools Protocol e le API native di Node.js 22.12+ (verificato con Node 24), senza Playwright, framework DOM o altre dipendenze. Richiede development server, preview di una build aggiornata e una istanza Chrome isolata con remote debugging. Per esempio, su macOS, in tre terminali separati:

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

```sh
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-address=127.0.0.1 --remote-debugging-port=9222 --user-data-dir=/tmp/graduation-story-cover-browser --no-first-run
```

Poi, dal progetto:

```sh
npm run test:browser
npm run test:animation
npm run test:signature
npm run test:opening
npm run test:navigation
npm run test:introduction
```

Se i server sono già attivi, riutilizzarli. Sono configurabili `COVER_DEV_URL`, `COVER_PREVIEW_URL` e `COVER_CDP_URL`. Se Vite ascolta soltanto su localhost/IPv6, usare `COVER_DEV_URL=http://localhost:5173/`. Ogni test crea e chiude soltanto una propria scheda e scrive un resoconto JSON nella directory temporanea del sistema. I test non arrestano i server e non usano il profilo personale del browser. Un fallimento interrompe il test; non si devono dichiarare superati i controlli successivi non eseguiti.

`test:browser` mantiene i controlli funzionali della copertina e della preview, attendendo firma e comparsa dell'azione primaria prima degli assert finali. `test:animation` campiona i frame intermedi senza accelerare il clock GSAP e verifica la matricola insieme al segmento firma. `test:signature` verifica maschere, testo esatto, durate, multilinea, ridimensionamento, font ritardati, cleanup, fallback e movimento ridotto. Usare `COVER_SKIP_SCREENSHOTS=1` con queste tre suite per conservare gli screenshot storici degli STEP 03–05. Il decoder PNG di test usa soltanto `node:zlib` per confrontare l'inchiostro mascherato con il testo SVG intero.

`test:opening` verifica comparsa del pulsante, nuovi stati, trasformazioni 3D intermedie, pagina finale, tastiera, focus, accessibilità controllabile via CDP, cleanup, fallback e variazioni della viewport; acquisisce gli screenshot dello STEP 06. L'helper di navigazione CDP attende esplicitamente il nuovo documento, anche quando si ricarica lo stesso URL. La scheda headless usa l'emulazione del focus per rendere stabili i controlli da tastiera; le attese di contesto distinguono le navigazioni dalle eccezioni applicative. Eseguire le suite browser in sequenza.

## Copertina — STEP 03

### Architettura e contenuti

- `src/chapters/cover/cover.html`: struttura semantica, label, slot per input/valori statici e punti di aggancio `data-cover-layer` / `data-cover-part`.
- `cover.css`: composizione verticale, doppia cornice, texture CSS all'1%, dimensioni adattive e varianti tipografiche della copertina, riutilizzando palette, font e controlli del Design System.
- `cover-model.js`: validazione pura e modello per singola copertina, indipendente dal DOM e verificabile con Node.
- `cover.js`: logica applicativa, eventi, orchestrazione e focus. `mountCover(root, content)` accetta una configurazione alternativa e restituisce la funzione di cleanup.
- `cover-view.js`: montaggio e aggiornamento sicuro del DOM, gestione degli slot e delle proprietà di accessibilità, senza timeline o transizioni di stato.
- `src/config/thesis.js`: università, facoltà, corso, tipologia, titolo, sottotitolo, anno accademico e stemma. Modificare questi dati per personalizzare la copertina senza cambiare la logica. `crest.src` indica una risorsa locale; `crest.alt` ne descrive il contenuto. Lo stemma predefinito è `public/assets/images/academic-crest.svg`, disegnato per il progetto e privo di riferimenti a università specifiche.

La copertina segue l'ordine università, facoltà, stemma, corso, tipologia, divisore, titolo, sottotitolo, candidata, matricola, azione e anno accademico. Il riferimento visivo è una tesi rilegata in nero e oro. Oltre 40 caratteri, la candidata attiva una composizione con stemma e spazi più contenuti e una scala ridotta della firma, con ritorno a capo senza troncamenti. Nuovi contenuti configurati, soprattutto molto più lunghi, richiedono una nuova verifica del layout no-scroll.

### Form e validazione

Il form non è un'autenticazione e non confronta le informazioni con credenziali predefinite. La candidata è obbligatoria: da 1 a 100 caratteri, almeno una lettera Unicode e nessun carattere di controllo. Sono supportati accenti, apostrofi, trattini e nomi composti, senza richiedere un numero preciso di parole. Si eliminano soltanto gli spazi esterni, preservando quelli interni. Il limite HTML `maxlength` e quello JavaScript si riferiscono alla lunghezza della stringa UTF-16.

La matricola è obbligatoria e usa `type="text"` con `inputmode="numeric"`: soltanto cifre ASCII, nessuna lunghezza esatta e nessuna conversione a numero, per preservare gli zeri iniziali. Si tollerano spazi esterni rimossi alla normalizzazione, non spazi interni o separatori.

Il pulsante si abilita quando entrambi i valori sono validi. Gli errori compaiono dopo l'uscita dal campo o un tentativo di conferma; vengono collegati tramite `aria-describedby` e `aria-invalid`. Non aggiungono una riga di form quando entrano accanto alla label. Il submit viene sempre rivalidato, anche se invocato programmaticamente. Si può confermare con Invio; il focus è visibile e viene trasferito al controllo appropriato dopo il cambio di stato.

### Stati applicativi e limiti

- **EDITING:** input modificabili e pulsante di completamento, inizialmente disabilitato.
- **ANIMATING:** dati validati e normalizzati bloccati, input disabilitati, form occupato e una sola sequenza in corso. Invii ulteriori e modifiche sono ignorati fino alla fine.
- **COMPLETED:** firma statica Great Vibes e matricola tipografica sostituiscono gli input; “APRI LA TESI” è l'azione primaria e “Modifica i dati” riporta a EDITING mantenendo i valori e il focus sul nome. Le azioni condividono la riga già riservata, senza aumentare l'altezza del form.
- **OPENING:** dati immutabili, copertina inerte e controlli disabilitati durante l'apertura.
- **OPENED:** sola pagina interna attiva; copertina e controlli rimossi dal DOM. Il motore assume il controllo della pagina interna.

Nome e matricola restano soltanto nella memoria JavaScript dell'istanza. Lo STEP 07 salva in LocalStorage soltanto i progressi; dopo l'apertura un ricaricamento propone la ripresa. Nessun dato personale viene salvato o trasmesso, nessun uso di SessionStorage, cookie o backend. Configurazione e testo inserito vengono mostrati tramite `textContent`; nessun contenuto utente viene interpretato come HTML.

I punti di aggancio DOM rimangono disponibili. Gli STEP 04–06 introducono soltanto le sequenze descritte di seguito: nessun motore di navigazione, capitolo successivo, audio o salvataggio dei progressi.

### Visualizzazione e screenshot

- Copertina: **http://localhost:5173/** dopo `npm run dev`.
- Design System, solo development: **http://localhost:5173/?design=1**.
- [Mobile EDITING, 390 × 844](docs/screenshots/cover-mobile-editing.png).
- [Mobile COMPLETED, 390 × 844](docs/screenshots/cover-mobile-completed.png).
- [Mobile piccolo, 320 × 568](docs/screenshots/cover-mobile-small.png).
- [Desktop, 1440 × 900](docs/screenshots/cover-desktop.png).

## Digitazione della matricola — STEP 04

### Architettura e stati

`cover-model.js` espone `beginCompletion()` per il passaggio da EDITING ad ANIMATING soltanto con dati validi, e `complete()` per il solo passaggio ANIMATING → COMPLETED. Durante ANIMATING, `update()`, nuovi avvii ed `edit()` non cambiano dati o stato. `cancelCompletion()` permette al cleanup di tornare a EDITING conservando i valori validati.

`cover.js` si occupa di validazione, focus, stato e attesa dei font. `cover-view.js` rende i dati tramite `textContent` e costruisce gli span delle cifre. `src/animations/matriculation-animation.js` possiede timeline, cursore e progressione visiva. Il parser `readMotionDuration()` di `motion.js` è condiviso fra le animazioni di base e la nuova sequenza.

`createMatriculationAnimation()` espone `play(onComplete)`, `cancel()`, `destroy()` e `isRunning`. Un secondo `play()` mentre la timeline è attiva viene rifiutato. Il cleanup elimina callback, timeline e osservazione delle dimensioni, ripristina gli stili inline posseduti dall'animazione e rimuove il listener della preferenza di movimento. Nessun `setTimeout` o `setInterval` applicativo: tutte le fasi e la digitazione usano il clock GSAP. Le promesse dei font sono protette da una generazione di esecuzione, così una risposta tardiva non può avviare un componente già smontato.

### Sequenza e durate

Tutti i parametri temporali sono in `src/styles/variables.css`, espressi in ms e letti come secondi dal modulo GSAP:

| Fase | Token | Durata corrente |
| --- | --- | --- |
| A · Dissolvenza textbox | `--duration-cover-inputs` | 400 ms |
| B · Comparsa del cursore | `--duration-cover-prepare` | `--duration-fast`, 200 ms |
| C · Digitazione | `--duration-cover-digit` | 140 ms per cifra |
| C · Limite digitazione | `--duration-cover-typing-max` | 3000 ms |
| D · Scomparsa cursore | `--duration-cover-cursor` | `--duration-fast`, 200 ms |
| E · Pausa prima della firma | `--duration-signature-pause` | 300 ms |
| E · Scrittura della firma | `--duration-signature-min`, `--duration-signature-max`, `--duration-signature-character` | 2500–4000 ms; 90 ms per carattere non bianco |
| E · Pausa dopo la firma | `--duration-signature-settle` | 300 ms |
| F · Stato COMPLETED | — | Immediato al termine |

La durata della sola digitazione resta `min(numeroCifre × 140ms, 3000ms)`. Con la firma dello STEP 05, una matricola da 6 cifre e un nome breve richiedono **4,74 secondi** per l'intera sequenza. La durata programmata massima è **8,4 secondi**, esclusi preparazione grafica, attesa dei font locali e normale pianificazione dei frame del browser. Nessuna conversione numerica: gli zeri iniziali rimangono invariati.

Le cifre sono elementi di testo non interattivi, con l'ingombro finale già riservato. Vengono rivelate nell'ordine tramite opacità, mantenendo il cursore dopo l'ultima cifra effettivamente mostrata, anche se il valore va a capo. I caratteri non ancora rivelati mantengono spazio senza essere accessibili o visibili: non si tagliano dati fuori viewport. Il cursore non lampeggia e non viene aggiunto alcun effetto sonoro.

### Stabilità, accessibilità e ripetizione

Gli slot di input e valori statici si sovrappongono nella stessa cella Grid. Già durante la compilazione i valori finali, invisibili e con `aria-hidden`, riservano le righe necessarie. Le azioni occupano a loro volta una cella stabile. La timeline modifica opacità, visibilità e maschere; non anima posizione o dimensioni della copertina. Un `ResizeObserver` mantiene allineato il cursore quando cambia lo spazio disponibile.

In ANIMATING il focus passa alla regione della copertina e il form espone `aria-busy="true"`. Lo stato live è esterno alla regione occupata e annuncia avvio e completamento, senza leggere ogni cifra. I valori parziali hanno `aria-hidden="true"`; al termine diventano normali testi leggibili. Dallo STEP 06, dopo la comparsa del pulsante primario il focus passa a “APRI LA TESI”, se l'utente è rimasto sulla copertina; Tab raggiunge “Modifica i dati”.

Con `prefers-reduced-motion: reduce` non viene avviata una timeline: i dati passano direttamente allo stato finale. Se la preferenza cambia durante la sequenza, questa viene fermata e completata correttamente. Lo zoom e le eccezioni di accessibilità allo scrolling restano disponibili.

“Modifica i dati” ripristina gli stili degli input, riporta a EDITING e conserva i valori. Il completamento può essere ripetuto con informazioni differenti. I dati restano soltanto in memoria; nessuna persistenza o trasmissione aggiunta.

### Screenshot dello STEP 04

Gli screenshot seguenti documentano lo STEP 04 prima della sostituzione del segmento firma nello STEP 05. La digitazione della matricola mantiene le stesse fasi e durate.

Screenshot reali a **390 × 844**, con dati fittizi:

- [Dissolvenza degli input](docs/screenshots/matriculation-mobile-inputs.png).
- [Digitazione con cursore](docs/screenshots/matriculation-mobile-typing.png).
- [Comparsa della firma statica](docs/screenshots/matriculation-mobile-signature.png).
- [Copertina completata](docs/screenshots/matriculation-mobile-completed.png).

## Firma calligrafica — STEP 05

### Architettura e tecnica

- `signature-strokes.js`: elabora una copia del raster dell'inchiostro, assottigliandolo con Zhang–Suen; estrae linee mediane, diramazioni e punti, ordinati per vicinanza con avanzamento prevalente verso destra. I punti isolati generano tratti non nulli anche dopo l'arrotondamento delle coordinate SVG.
- `signature-layout.js`: misura le righe e le baseline effettive del testo HTML tramite `Range`, senza modificare il testo originale. Crea un `<text>` SVG continuo per riga, con Great Vibes e le stesse metriche, rasterizza la riga intera e costruisce le maschere. Gli spazi interni seguono il normale comportamento visivo HTML; il valore originale resta esatto nel nodo di testo finale.
- `signature-animation.js`: prepara il livello grafico temporaneo e aggiunge il segmento alla timeline ricevuta tramite `appendTo(timeline, phase)`. Anima `stroke-dashoffset` dei tratti bianchi della maschera per rivelare l'inchiostro dorato pieno. Gestisce durata, progressione, rigenerazione e cleanup.
- `matriculation-animation.js`: resta l'unico proprietario della timeline GSAP e del callback di completamento. Le fasi `inputs`, `prepare`, `typing` e `cursor` sono seguite da `signature-pause`, `signature` e `signature-settle`. Modello, validazione e controller della copertina non richiedono nuovi stati.

Le legature restano quelle del font: nessuna suddivisione grafica per carattere, nessun effetto macchina da scrivere e nessuna animazione dei soli contorni. Il font non contiene l'ordine autentico dei tratti; le linee mediane costituiscono una **simulazione**, con possibili sollevamenti e ritorni della penna, soprattutto agli incroci e sugli accenti. Non si pretende di ricostruire una firma personale autentica.

`createSignatureGraphic(element, { pathProvider })` e `createSignatureAnimation({ element, scope, pathProvider })` consentono in futuro di fornire tratti SVG preparati appositamente. Il provider riceve `{ line, index, layout }` e restituisce `{ paths: [{ d, width }], bounds? }` in coordinate del viewBox. È un punto di estensione per risorse fidate, senza dati personali inclusi nel prototipo e senza nuovi percorsi applicativi.

### Sequenza e durate configurabili

Dopo la completa scomparsa del cursore: pausa di **300 ms**, scrittura da **2500 a 4000 ms**, pausa finale di **300 ms**, quindi COMPLETED. La firma resta invisibile fino alla fase di scrittura. La durata è `clamp(2500ms, caratteriNonBianchi × 90ms, 4000ms)`; il conteggio usa punti di codice normalizzati NFC soltanto per la stima, senza alterare il valore mostrato. Tutti i parametri sono nei token `--duration-signature-*`; `motion.js` ne converte le unità in secondi. Il clock è sempre quello della timeline principale, senza timer applicativi o timeline indipendenti.

### Nomi lunghi, font e viewport

Lo spazio del testo nativo completo è riservato prima dell'avvio. Ogni riga viene misurata nella sua posizione finale e animata nell'ordine di lettura. Il limite del form resta di 100 unità UTF-16. Accenti, apostrofi, trattini, nomi composti e parole lunghe usano lo stesso valore validato dal modello. L'overlay assoluto non modifica l'ingombro dei blocchi. `getBBox()` e margini espliciti della maschera includono ascendenti, discendenti e svolazzi; l'SVG consente l'overflow dell'inchiostro entro lo spazio della copertina, senza tagliare le lettere.

I font restano locali, con le licenze già documentate. Il controller attende `document.fonts.load()` prima di preparare la sequenza; se il caricamento fallisce usa la famiglia di fallback disponibile. Durante l'animazione un `ResizeObserver` e l'evento `loadingdone` rigenerano la grafica quando necessario, mantenendo la progressione normalizzata raggiunta. Non si cambia la dimensione del blocco per simulare la scrittura.

In caso di metriche SVG diverse dal testo nativo, Canvas/SVG non utilizzabili o raster oltre il budget, il fallback usa testo HTML continuo per riga con clip progressiva, senza dissolvenza globale. I caratteri non presenti in Great Vibes possono usare i font del dispositivo: la resa calligrafica e le metriche dipendono allora da quei font. Un cambio di larghezza può necessariamente ridisporre le righe; la firma viene rimisurata senza ripartire da zero.

### Cleanup e accessibilità

Per tutta ANIMATING i dati rimangono bloccati, gli input disabilitati e ulteriori submit ignorati. L'overlay è `aria-hidden` e non interattivo; il testo originale resta l'unico contenuto accessibile finale. Gli annunci di stato riguardano avvio e completamento, senza annunciare tratti o cifre. Con movimento ridotto iniziale, o attivato durante la scrittura, si mostra direttamente il risultato definitivo.

Al completamento maschere e overlay sono rimossi, sostituiti dal testo HTML originale; `cancel()`/`destroy()` scollegano observer e listener, rimuovono la grafica e ripristinano gli stili posseduti. Il controller principale elimina timeline e callback. Tornando a EDITING si conservano i dati e una nuova conferma genera la firma aggiornata. Non vengono aggiunte persistenza, trasmissione di dati, suoni o apertura 3D.

Screenshot reali a **390 × 844**, con dati fittizi:

- [Prima della firma](docs/screenshots/signature-mobile-before.png).
- [Firma parzialmente scritta](docs/screenshots/signature-mobile-partial.png).
- [Firma scritta, pausa finale](docs/screenshots/signature-mobile-written.png).
- [Stato COMPLETED](docs/screenshots/signature-mobile-completed.png).

## Apertura della tesi — STEP 06

### Architettura e stati

`cover-model.js` aggiunge `beginOpening()`, `opened()` e `cancelOpening()`. Solo COMPLETED può passare a OPENING; solo OPENING può passare a OPENED. Nome e matricola restano immutabili in entrambi i nuovi stati. OPENED è terminale per questo step: nessun comando di ritorno o navigazione viene introdotto.

`cover-view.js` rende i controlli e il contenitore scenico; `cover.js` coordina i due componenti, il modello, annunci e focus. La pagina interna è creata da `chapters/inside-page/inside-page.js`, con struttura e stile nei rispettivi file. I testi provvisori sono in `config/inside-page.js` e vengono inseriti tramite `textContent`.

`animations/book-opening-animation.js` possiede la comparsa dell'azione primaria e la timeline di apertura. Il suo contratto è `revealAction(onReady)`, `play(onComplete)`, `cancel()`, `destroy()` e `isRunning`. La comparsa del pulsante inizia soltanto dopo che la timeline di matricola/firma è terminata; un avvio dell'apertura interrompe l'eventuale tween di comparsa. Non esistono due sequenze concorrenti. La firma e la matricola mantengono moduli, tempi e comportamento dello STEP 05.

### Tecnica 3D e Full-Screen No-Scroll

La scena `.book-scene` contiene `.book-binding`, con prospettiva e due superfici Grid sovrapposte: pagina interna e copertina. La pagina occupa già la posizione definitiva prima della rotazione. La copertina ruota sul bordo sinistro con `rotationY`, `transform-origin: left center` e backface nascosta. Un livello temporaneo non interattivo simula l'ombra sul foglio, crescendo e dissolvendosi durante la rotazione.

La prospettiva, l'angolo finale e lo spostamento del contenuto sono nei token `--book-perspective`, `--book-open-angle` e `--book-reveal-distance`. Non si misurano dimensioni iniziali da congelare: Grid, viewport dinamica e safe area continuano ad adattarsi quando il browser cambia altezza o larghezza durante la transizione.

Soltanto durante OPENING la scena confina la proiezione della copertina in uscita, con `overflow: clip` e fallback `hidden`. Il suo ingrandimento prospettico può oltrepassare il bordo della scena: questo confinamento intenzionale non viene usato per nascondere controlli necessari. Durante l'uso ordinario la copertina resta non confinata verticalmente; tastiera e testo ingrandito conservano lo scrolling di accessibilità. La pagina interna mantiene altezza minima dinamica e può crescere naturalmente. Nessuna Fullscreen API, WebGL o nuova dipendenza.

### Sequenza e durate

| Fase | Token | Durata |
| --- | --- | --- |
| Comparsa “APRI LA TESI”, dopo la firma | `--duration-book-ready` | 500 ms |
| A · Dissolvenza dei controlli | `--duration-book-controls` | 200 ms |
| B · Rotazione e ombra | `--duration-book-turn` | 1600 ms |
| C · Comparsa del contenuto, salita di 0,5 rem | `--duration-book-content` | 900 ms |

Dal click alla pagina attiva: **2700 ms** programmati. `readBookTiming()` riutilizza il parser di `motion.js`. La timeline usa easing `power1.out`, `power2.inOut`, `sine.inOut` e `power2.out`, senza rimbalzi. La comparsa del pulsante e i due controlli affiancati usano lo slot delle azioni già presente, mantenendo target di almeno 44 × 44 px e l'altezza del form stabile.

### Pagina interna, accessibilità e lifecycle

La pagina provvisoria usa avorio, testo scuro, cornice e texture CSS discreta. Mostra soltanto “INTRODUZIONE”, il divisore, “Ogni storia ha un inizio.”, “Questa è la tua.” e il numero romano I. Non include introduzione definitiva o collegamenti ad altri capitoli. Non riceve dati personali dalla copertina.

Dopo la comparsa del pulsante, il focus passa all'azione primaria se l'utente è rimasto sulla copertina; Tab raggiunge “Modifica i dati”. La conferma dell'apertura sposta prima il focus sulla scena, quindi rende la copertina `inert`, `aria-hidden` e disabilita i controlli. La pagina interna rimane esclusa dall'albero accessibile fino a OPENED. Al termine copertina e controlli vengono rimossi dal DOM, il focus passa all'articolo interno se la pagina è ancora attiva e una regione live esterna alle superfici annuncia il cambio di schermata. Se Tab ha portato il focus all'interfaccia del browser, l'applicazione non lo sottrae.

Con movimento ridotto si saltano rotazione e reveal, raggiungendo direttamente OPENED; il cambio di preferenza durante l'apertura completa subito la transizione. Le verifiche di capacità CSS e la gestione degli errori di preparazione offrono lo stesso fallback diretto, evitando una copertina bloccata.

`cancel()` e `destroy()` eliminano timeline, callback e ombra e ripristinano gli stili posseduti. `destroy()` rimuove anche il listener della preferenza di movimento. Il cleanup di `mountCover()` interrompe entrambe le sequenze, invalida le promesse dei font e distrugge la pagina provvisoria. Il bootstrap in `main.js` registra il cleanup HMR e protegge le importazioni ancora pendenti. Nessun timer applicativo, salvataggio, musica o effetto sonoro.

Il contratto dello STEP 06 è stato integrato nello STEP 07: il completamento espone una pagina interna indipendente e un callback, che potranno essere coordinati dal futuro motore di navigazione. Ricaricando `/` si può riprendere oppure ricominciare.

Screenshot reali a **390 × 844**, con dati fittizi:

- [Copertina pronta](docs/screenshots/opening-mobile-ready.png).
- [Preparazione dell'apertura](docs/screenshots/opening-mobile-start.png).
- [Rotazione intermedia](docs/screenshots/opening-mobile-transition.png).
- [Pagina interna](docs/screenshots/opening-mobile-completed.png).

## Verifiche dello step

Eseguire installazione, avvio del development server, build e preview. Nel browser controllare console, centratura, colori e assenza di overflow orizzontale a diverse dimensioni, in orientamento verticale e orizzontale, anche con riduzione del movimento attiva.

### Step 01

Verifiche eseguite per lo step 1 con Node.js 24.21.0, npm 11.19.0 e Chrome headless 158:

- Installazione completata; `npm ls --depth=0` conferma GSAP 3.15.1 e Vite 8.4.0. Import di GSAP verificato separatamente in Node.
- Controllo della sintassi di `src/main.js` e `vite.config.js` superato con `node --check`.
- `npm run build` completato; development server e preview avviati e verificati via HTTP con risposta 200.
- 20 scenari browser complessivi, distribuiti tra development server e preview: viewport 320×568, 390×844, 430×932, 844×390, 768×1024 e 1440×900, più riduzione del movimento e safe area emulate in verticale e orizzontale.
- Controllati titolo, colori, centratura nell'area utile, altezza della viewport e assenza di overflow orizzontale e verticale. Nessun errore JavaScript o di console, nessuna richiesta di risorse fallita e nessuna richiesta HTTP di risorse esterne.
- Schermata mobile della build esaminata visivamente. Lo script temporaneo di verifica e la schermata sono stati generati fuori dal progetto, in `/private/tmp/`, senza aggiungere dipendenze di test.

### Step 02

Verifiche eseguite con Node.js 24.21.0 e Chrome headless 158, senza nuove dipendenze:

- Build di produzione completata; `npm test`: 7 test superati. Sintassi dei moduli JavaScript e `git diff --check` verificati.
- 24 controlli browser completati nell'esecuzione conclusiva. Layout verificato a 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900: nessun overflow orizzontale, larghezza dei contenuti entro 480 px, input da almeno 16 px e controlli sopra il minimo touch di 44 × 44 px. Verificati anche il limite di 480 CSS pixel con testo desktop al 200% e il minimo di 16 px degli input con font del browser ridotto.
- Caricamento e utilizzo reale dei quattro file font verificati tramite il browser. Nomi accessibili dei quattro campi controllati nell'albero di accessibilità.
- Pulsanti, disabled, hover/active, ordine Tab e focus visibile sui 14 controlli abilitati verificati, con attivazione da tastiera tramite Space.
- Modulo verificato con campi vuoti, formato errato e campioni validi: focus sul primo errore, messaggi associati, correzione degli stati e conservazione degli zeri iniziali della matricola. Nessun dato trasmesso o scritto in LocalStorage/SessionStorage.
- Fade in/out, reveal e transizione di opacità verificati; movimento ridotto controllato in CSS e GSAP, anche modificando la preferenza durante il reveal, con interruzione verificata entro 300 ms dall'impostazione della preferenza nel browser automatizzato.
- Safe area emulate in verticale/orizzontale, viewport ridimensionata dal vivo a 390 × 540 per simulare meno spazio disponibile, testo al 200%, parola senza spazi e pulsante lungo a 320 px verificati.
- Schermata principale confrontata pixel per pixel con lo screenshot dello step 01: identica. `?design=0` non attiva la demo; nella preview di produzione sia `/` sia `/?design=1` mostrano solo “Graduation Story”, senza caricare font o JavaScript della demo.
- Nell'esecuzione conclusiva nessun errore JavaScript o di console, nessuna richiesta di risorse fallita e nessuna richiesta HTTP di risorse esterne. Screenshot mobile e desktop, a viewport e pagina completa, acquisiti; screenshot mobile completo e desktop esaminati visivamente.

I controlli browser sono stati eseguiti tramite Chrome DevTools Protocol usando script temporanei in `/private/tmp/`, senza aggiungere librerie al progetto. La suite riproducibile nel repository è quella eseguita da `npm test`. In una precedente esecuzione CDP è comparsa una segnalazione transitoria `ERR_CACHE_MISS`, non riprodotta nell'esecuzione conclusiva dopo l'aggiunta della diagnostica degli URL; non è stato identificato un difetto applicativo associato.

### Step 03

Verifiche eseguite con Node.js 24.21.0 e Chrome headless 158:

- `npm run build` completato; `npm test`: **21 test superati**, di cui 14 per la copertina e i 7 precedenti del Design System. Nessuna nuova dipendenza. Sintassi di tutti i nuovi moduli e `git diff --check` verificati.
- `npm run test:browser`: **38 controlli completati** nell'esecuzione conclusiva. EDITING, errori visibili, COMPLETED e ritorno alla modifica verificati in tutte e sei le viewport: 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900.
- Nessuno scrolling ordinario in entrambi gli stati, senza tagliare contenuti: controllati dimensioni del documento, posizioni dei contenuti visibili, cornice e assenza di contenimento verticale artificiale. Verificati font input di almeno 16 px, touch target di almeno 44 × 44 px e larghezza massima di 480 px.
- Spazi esterni, nomi accentati/composti, matricole non numeriche, zeri iniziali, abilitazione del pulsante, conferma con Invio, focus visibile e conservazione dei dati durante la modifica verificati nel browser. Per i dati nominali, posizione e altezza del form restano stabili entro 1 px fra gli stati.
- Nomi fino a 100 caratteri verificati a 320 × 568 e 390 × 844, anche con parola senza spazi; safe area emulate verificate nei due stati a 320 e 390 px, includendo il caso da 100 caratteri sul formato più piccolo.
- Stringa simile a markup HTML mostrata letteralmente, senza elementi DOM aggiunti o esecuzione. Nessuna persistenza in LocalStorage, SessionStorage o cookie, nessun invio dei dati; ricaricando la pagina si riparte da campi vuoti.
- Viewport ridotta dal vivo a 390 × 300 per simulare lo spazio disponibile con tastiera, testo al 200% in entrambi gli stati e movimento ridotto verificati: contenuti raggiungibili tramite lo scrolling di eccezione, senza overflow orizzontale o tagli. Queste simulazioni non sono test su tastiera virtuale reale.
- Design System Preview verificata in development per palette, pulsanti, validazione, GSAP e scrolling. Copertina verificata nella build di produzione sia a `/` sia a `/?design=1`; la demo rimane esclusa.
- Nell'esecuzione conclusiva, nessun errore JavaScript/console, nessuna risorsa HTTP fallita o esterna. I quattro screenshot richiesti sono stati acquisiti con dati fittizi; le viste mobile, mobile piccolo e desktop sono state esaminate visivamente.

I test browser sono ora riproducibili dal repository con il comando documentato sopra. Il report della sessione viene scritto in `graduation-story-cover-results.json` nella directory temporanea del sistema. I server e il browser avviati per le verifiche sono distinti da eventuali processi dell'utente.

### Step 04

Verifica finale eseguita con Node.js 24.21.0 e Chrome headless 158, su una build aggiornata:

- `npm run build`, `npm test` (**25 test**) e tutti i controlli sintattici superati; `git diff --check` superato. Nessuna nuova dipendenza.
- I **38 controlli browser precedenti** sono stati rieseguiti, compresi validazione, sicurezza del testo, dati conservati in modifica, safe area, nomi lunghi, testo ingrandito, movimento ridotto, assenza di persistenza e isolamento della preview in produzione. Il controllo di ritorno a EDITING verifica ora anche che gli input siano effettivamente visibili, non soltanto abilitati.
- `npm run test:animation`: **17 controlli dedicati** superati. Campionati i frame delle fasi A–F a 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900. Tutte le fasi sono state osservate, inclusi input in dissolvenza, cifre parziali e firma in comparsa.
- Nei sei casi a viewport costante: **0 px di spostamento massimo dei blocchi campionati**, nessuno scrolling e nessun elemento richiesto fuori viewport durante la sequenza. Cursore verificato entro 1 px dal bordo dell'ultima cifra mostrata.
- Sequenze da 6 cifre osservate in circa **2,15 s**; matricola da **50 cifre** verificata a 320 × 568, con digitazione adattiva e durata totale di circa **4,3 s**, senza scrolling e senza troncamenti. Il limite di 3 s riguarda la sola fase di digitazione.
- Verificati invii multipli, rifiuto di una seconda timeline, un nuovo completamento con dati differenti, dati finali esatti con zeri iniziali e nomi composti. Il difetto individuato nel ripristino dell'opacità dopo il primo ciclo è stato corretto con ripristino esplicito degli stili posseduti dall'animazione e coperto dai test.
- Movimento ridotto verificato sia prima della conferma sia durante la digitazione; il cambio di preferenza termina la sequenza entro 300 ms nel browser automatizzato. Verificati focus, form occupato e annunci di avvio/completamento senza annuncio delle singole cifre.
- Verificati cleanup del controller e della copertina durante ANIMATING, assenza di callback tardivi e mancato avvio dopo la risoluzione di promesse dei font successiva al cleanup. I test attendono oltre la durata residua della sequenza per rilevare eventuali aggiornamenti tardivi.
- Altezza variata dal vivo da 844 a 720 px durante la digitazione: cursore e contenuti restano visibili senza overflow. Verificata anche l'animazione nella build di produzione.
- Nessun errore JavaScript, di console o di caricamento HTTP nell'esecuzione conclusiva. Screenshot delle quattro fasi acquisiti a 390 × 844 ed esaminati visivamente. I quattro screenshot dello STEP 03 sono rimasti invariati, con hash verificati.

Report: `graduation-story-matriculation-results.json` nella directory temporanea del sistema. Il development server già attivo dell'utente è stato riutilizzato; la preview di produzione e il browser per i test sono processi separati.

### Step 05

Verifica conclusiva del 2 dicembre 2026 con Node.js 24.21.0 e Chrome headless 158, su build aggiornata:

- `npm run build` completato; `npm test`: **30/30** test superati. Controlli sintattici di tutti i moduli in `src/`, `tests/` e `vite.config.js` superati; `git diff --check` superato. `npm ls --depth=0` conferma le sole dipendenze già presenti, GSAP 3.15.1 e Vite 8.4.0.
- Rieseguiti i **38 controlli** di `test:browser` e i **17 controlli** di `test:animation`, tutti superati: nessuna regressione in validazione, sicurezza del testo, accessibilità verificabile via CDP, digitazione, cursore, invii concorrenti, ripetizione, cleanup, persistenza assente o isolamento della Design System Preview. Gli screenshot degli step precedenti sono stati conservati.
- `npm run test:signature`: **22 controlli** superati. Fasi intermedie campionate senza accelerare GSAP a **320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900**. Nei sei casi nominali: modalità SVG, nessuno scrolling ordinario, inchiostro entro viewport e **0 px** di spostamento massimo dei blocchi campionati. Sequenza standard osservata in circa **4,75 s**.
- Verificati nome composto, accenti, apostrofi, trattini, caratteri greci tramite fallback del font e nomi fino a 100 caratteri, anche senza spazi. I casi lunghi occupano rispettivamente tre e sei righe a 320 px; ordine delle fasi, tratti parziali, durata di scrittura fra 2,5 e 4 s e testo finale esatto sono stati verificati. Il testo HTML finale rimane completo dopo la rimozione della grafica temporanea.
- Confronto di screenshot dell'SVG completamente rivelato con lo stesso testo senza maschera: copertura dei pixel d'inchiostro **100%** per il campione accentato e **99,64%** per il campione da 100 caratteri, sopra la soglia del test del 99,5%. Le misure geometriche dei glifi e della viewport sono controllate separatamente dal confronto raster.
- Ridimensionamento da 390 × 844 a 320 × 568 durante la firma verificato senza ripartenza della sequenza o overflow. Fallback HTML con clip progressiva verificato forzando il percorso alternativo alla maschera SVG. Verificato anche un caricamento reale del font locale con latenza emulata di 400 ms: nessuna preparazione SVG prima della risoluzione del font.
- Movimento ridotto verificato prima dell'avvio e durante la scrittura; nel secondo caso completamento diretto entro 300 ms. Verificati annuncio finale singolo, input bloccati, cursore già scomparso all'avvio della firma, nuova firma con dati differenti e cleanup durante la scrittura senza callback tardivi dopo altri 5 s.
- Build di produzione verificata nel browser. Nessun errore JavaScript, di console o di caricamento HTTP nelle esecuzioni conclusive. I quattro screenshot richiesti dello STEP 05 sono stati acquisiti a 390 × 844 ed esaminati visivamente; l'ingombro dei glifi della firma scritta e del testo finale coincide nel campione nominale.

Report riproducibili nella directory temporanea del sistema: `graduation-story-cover-results.json`, `graduation-story-matriculation-results.json` e `graduation-story-signature-results.json`. La simulazione non ricostruisce l'ordine autentico di una firma; la resa e le prestazioni su dispositivi mobili reali richiedono le verifiche indicate sotto.

### Step 06

Verifica conclusiva del 2 dicembre 2026 con Node.js 24.21.0 e Chrome headless 158, su build aggiornata:

- `npm run build` completato; `npm test`: **35/35** test superati, inclusi i quattro nuovi controlli del modello e il contrasto di testo/cornice sulla carta avorio. Sintassi dei moduli JavaScript e `git diff --check` verificati, inclusi i nuovi file non tracciati. Nessuna nuova dipendenza: GSAP 3.15.1 e Vite 8.4.0 restano le sole dipendenze installate.
- Rieseguiti e superati i **38 controlli** della copertina, i **17 controlli** della matricola e i **22 controlli** della firma. Modificati soltanto gli assert relativi al nuovo focus primario, la posizione della regione live e le attese del documento/azione pronta. Gli screenshot storici degli STEP 03–05 sono rimasti invariati.
- `npm run test:opening`: **22 controlli superati**, con fasi intermedie campionate senza accelerare GSAP a **320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900**. Nei sei flussi nominali: **0 px** di spostamento massimo della scena, nessuno scrolling ordinario, pagina entro viewport e contenuti principali entro 480 px. Osservati sia la rotazione 3D parziale sia il reveal parziale del contenuto; verificate le durate di rotazione e reveal con tolleranza di campionamento dei frame.
- Pulsante assente in EDITING e ANIMATING, dissolvenza osservata solo dopo la firma, target touch dei due controlli di almeno 44 × 44 px e blocco dei click ripetuti verificati. Contenuto finale esatto, dati immutabili durante OPENING e rimozione completa di copertina, controlli e ombra verificati.
- Tastiera: modifica con Invio, apertura con Spazio e con Invio, focus sull'azione primaria e trasferimento alla pagina interna nei flussi attivi verificati. Controllato anche Tab durante OPENING: nessun controllo nascosto raggiungibile; quando il focus esce verso il browser non viene forzato nuovamente nell'app. L'albero accessibile finale contiene l'introduzione, senza pulsanti/campi della copertina.
- Verificati nome composto/accentato e nome da 100 caratteri a 320 × 568, safe area emulate, ridimensionamento da 390 × 844 a 320 × 568 durante la rotazione, testo al 200% e spazio ridotto a 390 × 300. Negli ultimi due casi lo scrolling di eccezione consente di raggiungere tutti i contenuti senza tagli.
- Movimento ridotto verificato prima dell'avvio e durante la rotazione, con completamento diretto entro 350 ms nel browser automatizzato. Verificati fallback per configurazione temporale non valida e capacità 3D non disponibile, senza bloccare l'esperienza.
- Destroy durante OPENING e cancel/destroy del controller verificati attendendo altri 3 s: nessun callback tardivo, ombra residua o trasformazione della copertina. Ricaricamento durante l'apertura verificato con nuova istanza vuota e nessuna persistenza.
- Verifiche HMR separate tramite CDP e uno script temporaneo: aggiornamento CSS durante la rotazione senza ricaricare il documento, aggiornamento JavaScript con reload di Vite e nuova istanza vuota. I file modificati temporaneamente per questa prova sono stati ripristinati; nessun completamento tardivo o errore JavaScript/console osservato.
- Apertura e pagina interna verificate nella build di produzione. Nessun errore JavaScript/console o richiesta HTTP fallita/esterna nelle esecuzioni conclusive. I quattro screenshot a 390 × 844 sono stati acquisiti ed esaminati visivamente.

Report della nuova suite: `graduation-story-opening-results.json` nella directory temporanea del sistema. I test precedenti conservano i rispettivi report. L'infrastruttura CDP ora attende esplicitamente il documento iniziale e le successive navigazioni; le correzioni dell'harness non modificano le animazioni applicative.

### Limiti delle verifiche

L'installazione delle risorse e i server locali hanno richiesto accesso oltre le restrizioni iniziali della sandbox. Non sono state eseguite verifiche su dispositivi reali o con screen reader: l'emulazione mobile in Chrome non certifica il comportamento di Safari iOS o Chrome Android, le barre dinamiche dei browser mobili, le safe area fisiche o la tastiera virtuale reale.

## Regole di sviluppo

Seguire [AGENTS.md](./AGENTS.md). Ogni step deve restare nel perimetro richiesto, mantenere separati contenuti, logica, stile e animazioni, ed essere verificato prima della consegna. Nessun commit automatico.

## Motore di navigazione — STEP 07

### Moduli e contratto

- `config/chapters.js`: registro ordinato di cover, introduction, chapter-01, chapter-02, chapter-03, conclusions, appendix e acknowledgments. Ogni scena ha ID stabile globale, ordine nel capitolo, componente, tipo, condizione `read`/`complete`, disponibilità e possibilità di ritorno. ID e ordini duplicati vengono rifiutati.
- `services/navigation.js`: stato puro senza DOM. `getCurrentScene()`, `getSnapshot()`, `canNavigateNext()`, `canNavigatePrevious()`, `next()`, `previous()`, `completeScene(id?)`, `reset()` e `destroy()`. Next/previous sono asincroni e restituiscono un booleano. Gli errori del renderer non salvano nuovi progressi. Una generazione invalida operazioni terminate dopo destroy; durante una navigazione nuovi movimenti, completamento e reset vengono rifiutati.
- `services/progress.js`: accesso tollerante agli errori di LocalStorage, validazione e serializzazione selettiva.
- `services/story.js`: bootstrap, ripresa, reset dell'esperienza e lifecycle dei componenti. `mountCover(root, content, {onOpened})` consegna la pagina esistente soltanto dopo OPENED; il container la adotta senza ripetere il 3D o sostituire i testi. La copertina non è una destinazione Indietro.
- `components/scene-container/`: rendering, controlli opzionali, focus, regione live e distruzione dei componenti. La schermata di ripresa è separata in `components/resume-screen.js`. I controlli si possono disattivare per scena con `controls: { next: false, previous: false, position: false, pageNumber: false }`. Il componente è risolto dalla mappa `renderers`; la factory riceve host e contenuti e restituisce `element`, `content`, `show()` e `destroy()`, come `createInsidePage`.
- `animations/page-transition.js`: un'unica transizione attiva, fade-out 300 ms, sostituzione con cleanup, fade-in/reveal 600 ms. Durate nei token `--duration-page-out`/`--duration-page-in`. Movimento ridotto iniziale o attivato durante la transizione applica subito la nuova scena. Destroy risolve l'operazione senza un completamento tardivo.

La progressione è sequenziale e non salta scene indisponibili. Una scena narrativa può avanzare dopo la lettura; una scena interattiva richiede `completeScene()` dall'evento applicativo. L'avanzamento completa la scena corrente e sblocca quella immediatamente successiva. Indietro conduce solo a scene già sbloccate e rivisitabili, conservando i completamenti. Questa è una regola narrativa, non autenticazione o protezione dei dati. Non sono presenti swipe, scorciatoie globali o menu dei capitoli futuri.

`reset()` del servizio puro azzera lo stato e la propria chiave; il coordinatore gestisce il remount dell'esperienza con “Ricomincia dall'inizio”. I componenti possono esporre controlli propri invocando le stesse API. Le prime tre pagine dell’introduzione mostrano Continua; nella quarta il Capitolo I resta indisponibile e l’azione futura non viene mostrata.

### Persistenza

Chiavi separate: `graduation-story:progress:v1` (principale) e `graduation-story:navigation-preview:v1` (demo). Lo schema contiene esclusivamente:

```json
{
  "version": 1,
  "currentScene": "introduction-01",
  "completed": ["cover"],
  "unlocked": ["cover", "introduction-01"],
  "status": "in-progress"
}
```

Gli stati generali sono `started`, `in-progress` e `complete`; quest'ultimo richiede il completamento esplicito dell'ultima scena del registro. Non vengono salvati nomi, matricole, contenuti dei componenti o altri dati personali. Anche un oggetto con campi aggiuntivi viene ricostruito usando solo i cinque campi ammessi.

ID sconosciuti, indisponibili, duplicati, sblocchi senza i precedenti completamenti, JSON corrotto o versioni incompatibili sono ignorati. Si parte dalla copertina senza bloccare l'app. Ogni accesso allo storage è protetto: in modalità privata, con quota esaurita o storage negato, l'esperienza continua in memoria. Reset rimuove soltanto la chiave dell'istanza e conserva le altre applicazioni e la preview separata. Il browser conserva i progressi tra sessioni finché non cancella i propri dati.

Dopo un'apertura salvata, `/` presenta “Riprendi da dove eri rimasta” e “Ricomincia dall'inizio”. La prima azione monta la scena salvata; la seconda distrugge l'istanza, elimina il progresso e riparte dalla copertina vuota. Nessuna riscrittura o persistenza dei dati della candidata.

### Preview e aggiunta di scene

Avviare `npm run dev`, poi aprire `/?navigation=1`. Le quattro scene dimostrano introduzione su due pagine, simulazione interattiva con “Simula completamento” e pagina del Capitolo II. I controlli comprendono Continua, Indietro, posizione nel capitolo quando ci sono più scene e reset. Numero di pagina e contenuti sono forniti dalla configurazione. Il modulo e i testi della demo sono importati solo nel ramo `import.meta.env.DEV` e non compaiono nel bundle di produzione. `/?design=1` continua a mostrare la precedente preview.

Per aggiungere una scena:

1. Inserire un ID stabile, ordine univoco e metadati in `chapters.js`, mantenendo `available: false` finché componente e contenuti non sono pronti.
2. Separare i contenuti in configurazione e fornire la factory nella mappa `renderers` del coordinatore. La factory deve rilasciare eventi, observer e animazioni in `destroy()`.
3. Per scene interattive chiamare `completeScene()` solo dall'evento che ne soddisfa la condizione; non leggere il DOM degli altri capitoli.
4. Dividere narrazioni lunghe in scene distinte e verificare safe area, viewport dinamica, touch target, focus, movimento ridotto e assenza di scrolling alle sei dimensioni previste.
5. Aggiornare test e versione/migrazione dello schema quando cambiano ID o semantica dei progressi.

Verifica dedicata: `npm run test:navigation` richiede gli stessi server e Chrome CDP delle altre suite. Screenshot: [preview mobile](docs/screenshots/navigation-mobile.png). Le regressioni storiche cancellano le chiavi principali del progetto prima di ogni documento, per verificare la copertina da un primo accesso; la nuova suite verifica separatamente la persistenza reale.

### Verifiche STEP 07

I test unitari aggiunti coprono ordinamento/duplicati, sequenza, gate interattivo, ritorno, concorrenza, distruzione, errore renderer, round trip dei progressi, reset selettivo, JSON/versioni/ID incoerenti e storage negato. I test browser dedicati campionano le transizioni sulle sei viewport e verificano ripresa, reset, storage negato, adozione dell'introduzione e assenza di contenuti demo nel bundle. Gli spostamenti intenzionali del reveal vengono distinti dalle coordinate di layout. La preparazione SVG della firma riallinea il clock GSAP prima dell’avvio: le fasi mantengono le durate esistenti anche dopo un frame costoso.

Le verifiche su Chrome headless non sostituiscono Safari iOS, Chrome Android e screen reader reali. Lo storage non è una misura di sicurezza e viene perso se il browser cancella i propri dati. In questa versione non sono previste migrazioni da schemi precedenti; un record incompatibile viene ignorato. I capitoli futuri restano indisponibili.

Su host macOS in cui il display link headless sospende i frame, l'harness offre `COVER_FRAME_HEARTBEAT=1`: richiede periodicamente un paint di un pixel via CDP, senza avanzare il tempo virtuale o modificare la logica dell'app. L'intervallo e le richieste pendenti vengono eliminati alla chiusura della scheda. Esempio: `COVER_FRAME_HEARTBEAT=1 COVER_SKIP_SCREENSHOTS=1 npm run test:opening`. I timeout dei comandi CDP sono separati dai limiti temporali verificati nelle animazioni.

Esito conclusivo STEP 07 (3 dicembre 2026): build completata, **43/43 test unitari**, **38/38 controlli copertina**, **17/17 matricola**, **22/22 firma**, **22/22 apertura** e **16/16 navigazione** superati. Verificata separatamente anche la chiusura e riapertura reale di Chrome con lo stesso profilo: ripresa dell'introduzione corretta e schermata mobile senza scroll. I controlli dell'apertura su questo host hanno richiesto l'opzione di paint CDP descritta sopra; gli assert sulle fasi, sui tempi e sui contenuti sono rimasti attivi. Nessun errore JavaScript/console nelle esecuzioni conclusive. Build priva delle due preview; sintassi e `git diff --check` verificati. Screenshot della [ripresa mobile](docs/screenshots/navigation-resume-mobile.png) acquisito oltre a quello della preview. Nessuna nuova dipendenza e nessun commit automatico.

## Introduzione definitiva — STEP 08

Le indisponibilità del Capitolo I riportate nei risultati storici di questo step sono superate dallo STEP 09 descritto sotto.

`config/introduction.js` contiene esattamente i testi approvati, le sezioni, gli identificativi delle illustrazioni, i numeri romani e le etichette delle azioni. `chapters/introduction/introduction.js` è l'unico componente per le quattro pagine; riusa carta, cornice e tipografia di `inside-page`, aggiungendo sezione, SVG e spazio riservato ai controlli. `illustrations.js` contiene quattro disegni originali monocromatici (libro, documento con penna, sperimentazione, tocco). Sono decorativi e non duplicano il testo nell'albero accessibile.

Gli ID sono `introduction-01` (Premessa), `introduction-02` (Obiettivo dello studio), `introduction-03` (Metodologia) e `introduction-04` (Avvertenze). La prima scena conserva l'ID dello STEP 07. Lo schema e le chiavi LocalStorage restano alla versione 1: i vecchi record validi, anche con `introduction-01` già completata, mantengono scena e completamenti. L'aggiunta delle tre scene non richiede una migrazione distruttiva; vengono sbloccate soltanto procedendo con Continua. Record corrotti o incoerenti continuano a essere ignorati dal servizio esistente.

### Reveal e lifecycle

`animations/narrative-reveal.js` prepara gli elementi e aggiunge i tween alla timeline ricevuta; non avvia timeline indipendenti. Le opacità non cambiano l'ingombro dei testi. Il disegno SVG usa lunghezze reali dei tratti e `stroke-dashoffset`; il testo narrativo compare per intero senza digitazione. Tutti i tempi sono nei token `--narrative-*` di `variables.css`:

| Elemento | Intervallo |
| --- | --- |
| Intestazione e sezione | 0–400 ms |
| Tratti SVG | 300–1200 ms |
| Divisore | 900–1300 ms |
| Titolo, lieve salita | 1200–1800 ms |
| Testo | 1800–2600 ms |
| Controlli | 2600–3000 ms |

Nessun avanzamento automatico. `page-transition.js` esegue il fade-out di 300 ms, distrugge la scena precedente e, per le scene narrative, usa il reveal al posto del fade-in generico di 600 ms. Il controller possiede una sola timeline attiva per volta e passa dalla fase di uscita a quella di ingresso. Le scene della Navigation Preview mantengono la transizione generica precedente.

La copertina riceve una factory opzionale `createPage`: crea subito la pagina I dietro la copertina. Il modulo di apertura aggiunge il reveal alla propria timeline dopo la rotazione, senza ricreare la pagina o aggiungere dissolvenze globali. La fase contenuto dura ora 3 secondi, e l'apertura completa richiede circa 4,8 secondi dal click (200 ms controlli + 1600 ms rotazione + 3000 ms reveal). Matricola e firma sono invariate. Solo a OPENED il motore adotta l'intero componente, inclusi controlli e cleanup.

Durante i reveal il contenitore resta inerte; lo spazio per la navigazione è già riservato. Alla fine sono attivati i controlli reali, il focus passa alla pagina e viene annunciato il cambio. Con movimento ridotto, anche attivato a sequenza iniziata, tutti gli elementi raggiungono direttamente lo stato finale. Destroy interrompe la timeline proprietaria e i tween del componente, rimuovendo DOM e listener senza callback tardivi.

### Navigazione e layout

Continua conduce da I a II, da II a III e da III a IV; Indietro raggiunge le scene già sbloccate. L'indicatore mostra la posizione fra le quattro pagine. In IV l'etichetta futura “Inizia la prima prova” è configurata ma non viene mostrata, perché il Capitolo I è indisponibile. Nessun minigioco o contenuto di quel capitolo è implementato. Ripresa e reset usano il coordinatore e i servizi dello STEP 07; le preview restano isolate.

Il layout usa altezza minima dinamica, safe area, spaziature adattate all'altezza e contenuti entro 480 px. Prima si riducono illustrazioni e spaziature; i testi non vengono troncati e lo scrolling per accessibilità resta disponibile. Le unità `dvh` hanno fallback `vh`.

Verifica dedicata: `npm run test:introduction` con gli stessi server e Chrome CDP delle altre suite. I test precedenti sull'apertura sono aggiornati per il nuovo testo, il pulsante Continua e la durata del reveal, mantenendo controlli sulle fasi intermedie, stato, geometria e cleanup.

Screenshot a 390 × 844: [Premessa](docs/screenshots/introduction-mobile-1.png), [Obiettivo dello studio](docs/screenshots/introduction-mobile-2.png), [Metodologia](docs/screenshots/introduction-mobile-3.png), [Avvertenze](docs/screenshots/introduction-mobile-4.png).

### Verifiche STEP 08

Esito conclusivo (3 dicembre 2026): **47/47 test unitari**, **15/15 controlli dedicati all'introduzione**, e tutte le suite precedenti superate: **38/38 copertina**, **17/17 matricola**, **22/22 firma**, **22/22 apertura**, **16/16 navigazione**. Build, sintassi JavaScript e `git diff --check` superati, inclusi i nuovi file; nessuna nuova dipendenza. Gli screenshot degli step precedenti sono rimasti invariati.

La suite dedicata verifica le quattro scene nelle sei viewport, testi esatti, tratti SVG intermedi, titolo prima del paragrafo, geometria stabile e nessun elemento richiesto fuori viewport durante i reveal. Verificati avanti/indietro, ripresa da ciascun ID, movimento ridotto iniziale e attivato durante l'animazione, destroy senza callback tardivi e adozione della pagina I nell'apertura. I test unitari bloccano i testi approvati e verificano un progresso dello STEP 07, senza perdere i completamenti. Un controllo CDP separato nella build di produzione ha ripreso un record STEP 07 e percorso tutte e quattro le pagine, senza scroll o accesso al Capitolo I.

Le regressioni dell'apertura mantengono le verifiche di geometria, controlli disabilitati, focus, annuncio e cleanup, adattando il campionamento dell'opacità al titolo narrativo e la fase contenuto alla nuova durata di tre secondi. Il driver della copertina attende le dimensioni reali della viewport dopo un ridimensionamento; about:blank è escluso da tale attesa perché non contiene il meta viewport dell'applicazione. Nessun errore JavaScript/console nelle esecuzioni conclusive. I quattro screenshot completati sono stati esaminati visivamente.

Limiti: verifiche browser su Chrome headless/CDP con l'opzione di paint dell'harness descritta sopra; non eseguite su Safari iOS, Chrome Android reali o screen reader. Il Capitolo I e i minigiochi restano indisponibili. Nessuna persistenza aggiuntiva rispetto agli ID e ai progressi dello STEP 07, nessun dato personale o risorsa esterna introdotti.

## Capitolo I — Ultimo esame (STEP 09)

Tre scene nel registro esistente: `chapter-01-01` (presentazione narrativa), `chapter-01-quiz` (interattiva) e `chapter-01-result` (verbale rivisitabile). La quarta pagina dell'introduzione attiva “Inizia la prima prova”. Il Capitolo II resta indisponibile: nessun pulsante conduce al futuro labirinto.

`config/chapter-01.js` centralizza presentazione, risultato e cinque domande con ID stabili per quesiti e risposte. Per personalizzare, modificare testi e feedback qui; aumentare `quizConfig.revision` quando cambia il significato della prova. Numero di domande e risposte non è codificato nel modello o nel renderer: dopo cambiamenti di quantità/lunghezza verificare nuovamente il layout no-scroll, soprattutto a 320 × 568.

`chapters/chapter-01/quiz-model.js` contiene selezione, conferma immutabile e avanzamento manuale. Un solo componente `quiz.js` rende tutti i quesiti con radio native, label touch da almeno 44 px, fieldset/legend e feedback live. Senza selezione non si conferma; dopo la conferma non si cambia risposta. Il comando passa a Prossimo quesito o Verbalizza l'esame. Tutte le risposte sono valide: nessun punteggio negativo, countdown o limite di tempo. Solo dopo tutte le conferme viene invocato `completeScene()` per sbloccare il verbale. Rientrando in un quiz completato si può verbalizzare direttamente, senza invalidare sblocchi successivi.

Animazioni centralizzate: selezione 200 ms via CSS; feedback e ingresso quesito 350 ms via GSAP. Gli input sono bloccati durante l'effetto e lo spazio di titolo e feedback è riservato. Un blocco fino al frame successivo e il controllo del doppio click impediscono azioni duplicate anche senza animazioni; il frame pendente viene annullato nel cleanup. Il verbale usa `animations/exam-stamp-animation.js`, aggiunto alla timeline di ingresso: intestazioni 400 ms, attesa fino a 650 ms, impressione del timbro 250 ms, dedica e conclusione 600 ms. Timbro SVG originale con doppia cornice, inclinazione leggera e voto 30 e lode. Il testo usa il token semantico `--color-gold-ink` (#75623F): contrasto 5,13:1 su avorio, contro 4,42:1 del colore ornamentale; bordi e palette precedente rimangono invariati. Il voto è adattato alla larghezza interna del timbro. Movimento ridotto applica direttamente lo stato finale; destroy elimina tween, listener e callback.

### Persistenza funzionale

La navigazione resta nello schema v1 dello STEP 08, con gli stessi ID dell'introduzione. Il quiz usa una chiave compagna `${chiaveNavigazione}:quiz:v1`, isolata anche per le preview. `quiz-progress.js` salva solo `version`, `signature` (impronta di revisione e ID della configurazione), `currentQuestion`, `confirmed` (ID dei quesiti) e `completed`. Non memorizza ID delle risposte scelte, testi, feedback o preferenze personali.

Il modello ricava sempre la prima domanda non confermata, ignorando selezioni non confermate e flag incoerenti. Nuovi ID, ordine delle domande/risposte o revisione differente invalidano il progresso del quiz. Un record corrotto non sblocca il risultato: il coordinatore riconcilia la navigazione, rimuovendo i completamenti di quiz/verbale e riportando al quiz quando necessario. Storage negato o quota esaurita lasciano operativo lo stato in memoria. Ricomincia dall'inizio elimina la chiave navigazione e quella quiz dell'istanza, conservando dati estranei. I record validi dello STEP 08 restano compatibili.

### Verifiche e screenshot

Comandi dedicati: `npm run test:quiz` e `npm run test:quiz-progress`, con i server e Chrome CDP documentati sopra. Il secondo può usare `QUIZ_URL` per verificare anche la preview di produzione. `COVER_FRAME_HEARTBEAT=1` è disponibile per gli host headless che richiedono paint espliciti. Le regressioni da primo accesso rimuovono soltanto le due chiavi principali del progetto prima di ogni documento; persistenza e riconciliazione sono verificate separatamente.

Screenshot a 390 × 844: [presentazione](docs/screenshots/quiz-mobile-intro.png), [quesito](docs/screenshots/quiz-mobile-question.png), [feedback](docs/screenshots/quiz-mobile-feedback.png), [verbale](docs/screenshots/quiz-mobile-result.png). Verifiche reali su Safari iOS, Chrome Android e screen reader restano distinte da quelle emulate in Chrome.

Esito conclusivo STEP 09 (3 dicembre 2026): **54/54 test unitari**, **7/7 controlli browser del quiz sulle sei viewport**, **11/11 controlli aggiuntivi in development** e **10/10 sulla preview di produzione** superati. Ripetute tutte le regressioni precedenti: **38/38 copertina, 17/17 matricola, 22/22 firma, 22/22 apertura, 16/16 navigazione, 15/15 introduzione**. I controlli del quiz includono le fasi intermedie di feedback e timbro, conferme duplicate, feedback specifici, spazio stabile dei controlli, gate e risultato. I test unitari verificano anche tutte le 20 risposte, quantità configurabili e quota esaurita.

Verificati separatamente chiusura e riapertura effettiva di Chrome con lo stesso profilo: ripresa dal terzo quesito dopo due conferme, sia sulla porta 5173 sia sulla 4173. Superati build di produzione, controlli sintattici JavaScript e `git diff --check`; nessun errore JavaScript/console nelle esecuzioni conclusive. I quattro screenshot mobile sono stati acquisiti e revisionati. Nessuna nuova dipendenza, modifica GitHub o commit automatico.

Limiti: verifiche browser automatizzate con Chrome headless/CDP e paint opzionale dell'harness; non sostituiscono Safari iOS, Chrome Android, tastiere virtuali e screen reader su dispositivi reali. Con testo al 200% è verificata l'accessibilità dei controlli senza overflow orizzontale, consentendo lo scrolling previsto. Nuove domande molto più lunghe o un numero maggiore di risposte richiedono una nuova verifica del layout. La durata di lettura non viene misurata o imposta. Il Capitolo II e il labirinto restano esclusi da questo step.

## Capitolo II — Missione: Dottoressa. (STEP 10.1)

Il Capitolo II segue ora una direzione retro arcade originale con mappa fissa e movimento nelle quattro direzioni. Sostituisce la precedente ipotesi di labirinto narrativo. Nessuna scena del Capitolo II è attivata nella storia: il registro e i progressi degli STEP 01–09 rimangono invariati.

Roadmap autorizzata per sottostep separati:

1. **10.1:** mappa arcade, validazione, modello, Canvas e input preliminare (questo step).
2. **10.2:** oggetti collezionabili e inventario.
3. **10.3:** console virtuale e movimento definitivo.
4. **10.4:** pixel art e avatar personalizzato.
5. **10.5:** oggetto finale e sequenza di vittoria.
6. **10.6:** integrazione narrativa, persistenza e test finali.

### Architettura e formato

- `config/chapter-02.js`: titolo, tile da 16 px e matrice originale di 13 colonne × 11 righe; `#` parete, `.` percorso, `S` partenza. Risoluzione logica 208 × 176 px.
- `chapters/chapter-02/arcade-map.js`: validazione pura e BFS; rifiuta matrici non rettangolari, dimensioni insufficienti, simboli ignoti, partenze mancanti/multiple, bordi aperti e aree isolate.
- `arcade-model.js`: stato privato senza DOM, copie degli snapshot e della matrice; nessuna persistenza.
- `arcade-renderer.js`: Canvas 2D passivo, disegno originale tramite rettangoli, smoothing disabilitato e scala CSS uniforme. Preferisce scale intere; usa una scala frazionaria solo quando non entra la risoluzione logica. Nessun game loop, timer o asset esterno.
- `arcade-controller.js`: input locale, collegamento modello/rendering, ResizeObserver e cleanup.
- `components/arcade-preview/arcade-preview.js`: composizione temporanea esclusivamente development; import dinamico protetto da `import.meta.env.DEV`. La build non contiene componente, testo dimostrativo o CSS della preview.

La mappa proposta è mantenuta integralmente: **69 celle percorribili, 69 raggiungibili, 78 collegamenti, 16 incroci, 10 circuiti indipendenti e nessun vicolo cieco**. Partenza `(6, 5)` con coordinate a base zero; bordi chiusi e simmetria orizzontale/verticale.

### API e controlli

`createArcadeModel(map)` espone `getSnapshot()`, `start()`, `canMove(direction)`, `move(direction)`, `isCompleted()` e `reset()`. Lo snapshot contiene `initialPosition`, `position`, `direction`, `status` e `moves`. `reset()` torna a READY; il controller avvia PLAYING e riavvia dopo reset. COMPLETED è riservato: non esiste ancora alcun evento di vittoria o completamento. Le collisioni sono decise esclusivamente dal modello prima di modificare coordinate, direzione e contatore.

Le funzioni riutilizzabili sono `validateMap`, `isValidCoordinate`, `isWalkable`, `neighbors`, `walkableCells`, `reachableCells`, `shortestDistance`, `spawnCandidates` e `pathComplexity`. Una distanza irraggiungibile vale `Infinity`. I candidati sono soltanto coordinate filtrate per distanza minima e occupazione: nessuna scelta casuale o comparsa di oggetti. Le query operano su mappe già validate e usano coordinate intere `{x, y}`.

Quattro pulsanti HTML con label accessibili supportano click e touch; le frecce funzionano solo con focus all'interno del gioco. Un'attivazione produce un passo; gli eventi keyboard repeat sono ignorati. Invio/Spazio mantengono il comportamento nativo dei pulsanti. Zoom del browser disponibile; nessuna animazione essenziale, anche con movimento ridotto. Lo spazio vuoto sopra la mappa è una riserva grafica per futuri slot non interattivi, non un inventario. I controlli preliminari occupano già lo spazio di un D-pad a due righe. Destroy scollega listener e observer ed è idempotente; un montaggio ripetuto sullo stesso root distrugge prima la vecchia istanza. HMR usa il cleanup di `main.js`.

### Preview e verifiche

Avviare `npm run dev`, poi aprire **http://localhost:5173/?arcade=1**. Sono mostrati coordinate, ultima direzione valida, mosse e numero di celle. Ricomincia azzera completamente la partita; ricaricare riparte senza salvataggio. Le preview `?design=1` e `?navigation=1` restano disponibili. In produzione `?arcade=1` apre l'esperienza principale.

Test dedicati: `node --test tests/arcade.test.js` e `npm run test:arcade`. La suite browser usa i server sulle porte 5173/4173 e Chrome CDP già documentati. Per le misure arcade attende la stabilizzazione del layout e disattiva il paint concorrente `COVER_FRAME_HEARTBEAT`, che può interferire con il resize; le suite animate precedenti conservano la propria opzione. `ARCADE_CDP` può selezionare un browser isolato su un endpoint diverso. Screenshot a 390 × 844: [iniziale](docs/screenshots/arcade-mobile-initial.png), [movimento](docs/screenshots/arcade-mobile-movement.png).

Limiti dello STEP 10.1: movimento discreto, avatar provvisorio, nessuna console definitiva, raccolta, spawn, inventario, vittoria o persistenza. Le durate di gioco saranno valutate nei sottostep successivi, quando esisterà un obiettivo. Test su Chrome/CDP distinguibili da verifiche su Safari iOS, Chrome Android e tecnologie assistive reali.

Esito conclusivo STEP 10.1 (6 dicembre 2026): **60/60 test unitari**, di cui 6 dedicati al motore arcade, e **14/14 controlli browser arcade** superati. Verificate tutte le sei viewport, Canvas proporzionato e senza smoothing, controlli di almeno 44 px, click/touch CDP e frecce senza auto-repeat, collisioni, tutti i 78 collegamenti della mappa, reset, resize, testo al 200%, movimento ridotto, assenza di scritture LocalStorage, montaggio ripetuto e cleanup idempotente. Nessuno scrolling ordinario o contenuto necessario fuori viewport alle dimensioni richieste.

Ripetute e superate tutte le suite precedenti: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development e 10 produzione**. La regressione dell'apertura interrotta da un aggiornamento HMR è stata ripetuta integralmente a codice fermo. Nessun errore JavaScript/console nelle esecuzioni conclusive. Build, sintassi JavaScript, whitespace dei nuovi file e `git diff --check` verificati. Screenshot arcade acquisiti e revisionati; immagini storiche preservate. Nessuna nuova dipendenza o modifica alla configurazione GitHub, nessun commit automatico. Il server dell'utente è rimasto attivo.

## Oggetti e inventario — STEP 10.2

Il Capitolo II rimane una preview di sviluppo, separata dalla storia e senza persistenza. Lo STEP 10.1 è esteso con tre oggetti iniziali e quattro slot; movimento discreto, collisioni e mappa originale restano invariati. Nessun tocco sulla mappa, vittoria o passaggio a COMPLETED.

### Configurazione e architettura

`config/chapter-02.js` centralizza `collectibleDefinitions` e `spawnRules`. L'ordine degli slot è fisso: `terea-azure` / Terea Azure, `coffee` / Caffè, `lady-dior` / Lady Dior e `graduation-cap` / Tocco universitario. Ogni definizione contiene ID, nome accessibile, riferimento sprite e flag `initial`. Il quarto oggetto è riservato e rimane LOCKED anche dopo 3/3; il predicato di raccolta iniziale sarà utilizzabile nello STEP 10.5.

- `arcade-spawn.js` sceglie le posizioni senza dipendere da DOM o renderer, riutilizzando `spawnCandidates` e `shortestDistance` dello STEP 10.1.
- `arcade-collectibles.js` valida le definizioni e conserva stato, posizione originale e flag di raccolta. Fornisce copie delle entità e dell'inventario.
- `arcade-model.js` integra la raccolta solo dopo un movimento valido, prima di notificare gli eventi; nessuna regola viene spostata nel renderer.
- `arcade-sprites.js` contiene disegni originali da 16 × 16 px tramite rettangoli, condivisi da mappa e inventario. Pacchetto azzurro/bianco, tazzina con piattino e borsa rosa trapuntata con manici e dettagli dorati; nessun asset esterno o ufficiale. Il riferimento del tocco è predisposto, il suo sprite non è ancora implementato.
- `components/inventory/inventory.js` e `inventory.css` rendono indicatori HTML accessibili e gestiscono feedback, preferenza di movimento ridotto e cleanup GSAP.
- Il controller sottoscrive gli eventi del modello e annulla la sottoscrizione nel destroy; il reset pulisce feedback e animazioni prima di ridisegnare lo stato nuovo.

### Spawn e bilanciamento

Parametri effettivi: distanza BFS minima dalla partenza **4**, distanza minima fra oggetti **5**, percorso ottimale indicativo **20–35 mosse**, massimo **64 tentativi casuali** per partita. Si estraggono tre celle distinte senza reinserimento fra quelle raggiungibili, escludendo sempre la partenza. Ogni tentativo verifica le distanze e valuta **tutte le sei permutazioni** dei tre oggetti. La lunghezza termina sull'ultimo oggetto: non include un ritorno obbligatorio alla partenza.

Le distanze sono memorizzate nella singola istanza dello spawner e riutilizzate ai reset. La casualità è iniettabile; valori RNG invalidi o errori portano al fallback dopo il limite di tentativi. Il fallback esamina deterministicamente un numero finito di triple, conservando il primo insieme bilanciato. Se una futura mappa rende impossibili i soli obiettivi di bilanciamento, usa tre celle distinte e raggiungibili, sempre fuori da pareti e partenza, e restituisce `balanced: false`. Se mancano persino tre celle candidate, segnala una configurazione impossibile. Sul layout attuale il fallback soddisfa anche tutti i parametri di bilanciamento.

Reset genera una nuova distribuzione con la stessa sorgente RNG, senza riavvolgerla; due partite consecutive possono legittimamente coincidere.

Simulazione riproducibile: LCG a 32 bit con seed **42**, 1000 estrazioni, verificata anche ripetendo l'intera sequenza con lo stesso seed:

| Misura | Risultato |
| --- | ---: |
| Configurazioni valide | 1000 / 1000 |
| Configurazioni non valide | 0 |
| Uso del fallback | 0 / 1000 (0%) |
| Percorso ottimale minimo | 20 mosse |
| Percorso ottimale medio | 23,619 mosse |
| Percorso ottimale massimo | 33 mosse |
| Distribuzioni ordinate distinte | 989 |

Il fallback è inoltre forzato nei test con zero tentativi e RNG non valido. Questi risultati misurano il percorso sulla griglia, non una durata di gioco imposta all'utente.

### API, eventi e inventario

Nuove API del modello: `getCollectibles()`, `getInventory()`, `getCollectedCount()`, `areInitialCollectiblesCollected()` e `subscribe(listener)`, che restituisce la funzione di unsubscribe. Lo snapshot aggiunge `collectibles`, `inventory`, `collectedCount` e `initialCollectionComplete`; tutti gli oggetti e le coordinate sono copiati. L'inventario conserva le posizioni originali anche dopo la raccolta; `getCollectibles()` restituisce solo le entità ancora visibili.

Entrare nella cella di un oggetto lo raccoglie automaticamente: un evento `collected` per oggetto, e un solo `initial-collection-complete` al terzo. Oggetti rimossi dalla mappa non si rigenerano fino al reset. Movimenti invalidi non raccolgono nulla. Tutti gli ordini sono ammessi, nessuna raccolta blocca l'input e lo stato rimane PLAYING dopo 3/3.

I primi tre slot passano da EMPTY (icona attenuata) a COLLECTED (sprite a colori, bordo dorato, segno ✓ e nome accessibile aggiornato). Il quarto conserva un punto interrogativo e lo stato LOCKED. Sono elementi di una lista, non pulsanti. Contatore 0/3–3/3 e live region dedicata; il debug dei movimenti non genera annunci a ogni passo.

La variazione di scala dello slot dura **280 ms**, con token centralizzato. Il nome rimane per 1600 ms nell'area di feedback riservata (`--duration-arcade-feedback`); raccolte ravvicinate aggregano i nomi e sostituiscono il callback precedente. Dopo il terzo feedback compare il messaggio esclusivamente dimostrativo “Raccolta completata — Obiettivo finale disponibile nello STEP 10.5.”. Il reset e il destroy eliminano timeline e callback pendenti. Movimento ridotto evita la scala senza eliminare raccolta o annunci. Non viene introdotto alcun popup, suono o timer di gioco.

La preview `http://localhost:5173/?arcade=1` mostra mappa, tre sprite, quattro slot, contatore e controlli. Su viewport basse i quattro pulsanti preliminari sono allineati su una riga per preservare mappa, feedback e touch target di 44 px; il D-pad e la scocca definitivi restano allo STEP 10.3. Restano supportati safe area, viewport dinamica, composizione entro 480 px e scrolling di accessibilità quando necessario.

Test dedicati: `node --test tests/collectibles.test.js` e `npm run test:collectibles`, con gli stessi server locali e CDP della preview arcade (`ARCADE_CDP` opzionale). I test browser riconoscono i tre sprite leggendo i pixel del Canvas e li raccolgono azionando i controlli reali, senza modificare lo stato del modello.

Screenshot a 390 × 844: [iniziale](docs/screenshots/arcade-collectibles-initial.png), [raccolta parziale](docs/screenshots/arcade-collectibles-partial.png), [raccolta completata](docs/screenshots/arcade-collectibles-completed.png).

Limiti: sprite preliminari, movimento di una cella per attivazione, nessun oggetto finale, inventario non interattivo, nessuna vittoria, integrazione narrativa o persistenza. I test Chrome/CDP non sostituiscono Safari iOS, Chrome Android e screen reader su dispositivi reali. Lo STEP 10.3 non è implementato.

Esito conclusivo STEP 10.2 (6 dicembre 2026): **67/67 test unitari**, **14/14 controlli browser arcade precedenti** e **13/13 controlli dedicati alla raccolta** superati. Questi ultimi verificano le sei viewport, lettura dei tre sprite effettivamente disegnati, raccolta tramite i pulsanti, slot e contatori, assenza di spostamenti di mappa/controlli, raccolte ravvicinate, reset, movimento dopo 3/3, quarto slot bloccato, movimento ridotto iniziale e modificato durante il feedback, cleanup durante un messaggio attivo e nessuna scrittura nei progressi. Inventario e contenuti dimostrativi sono esclusi dal bundle di produzione.

Superate tutte le regressioni precedenti: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development e 10 produzione**. Una cattura pixel della firma senza sufficiente inchiostro di riferimento ha richiesto la ripetizione integrale della suite: gli assert sono rimasti invariati e l'esecuzione conclusiva è passata. Il test arcade precedente distingue ora il Canvas della mappa dai Canvas delle icone e attende reflow e montaggio asincrono prima delle misure.

Build completata, sintassi di 67 file JavaScript e whitespace verificati, `git diff --check` superato. Nessun errore JavaScript/console nelle esecuzioni conclusive. I tre screenshot della raccolta sono stati revisionati; gli screenshot preesistenti sono preservati. Nessuna nuova dipendenza, modifica GitHub o commit automatico. Le verifiche emulate non costituiscono test su dispositivi mobili o screen reader reali.

## Console virtuale e movimento — STEP 10.3

Lo STEP 10.2 è preservato: i suoi 67 test sono stati eseguiti prima delle modifiche. Il modello discreto, la mappa, lo spawn, i tre oggetti e gli eventi rimangono invariati. La console è disponibile solo nella preview development; nessuna scena del Capitolo II è attivata nella storia.

### Architettura e velocità

`components/virtual-console/` rende una scocca originale grafite, schermo incassato, led statico, D-pad a croce, Pausa, inventario e griglia decorativa dell'altoparlante. I testi sono in `consoleContent` di `config/chapter-02.js`; colori e raggio della scocca nei token centrali. Il reset è aggiunto esclusivamente dal componente preview.

`arcade-movement.js` è un driver temporale puro senza DOM: mantiene direzione corrente/richiesta, segmento in corso, tempo trascorso, posizione visuale e pausa. `arcade-input.js` traduce Pointer Events, click di tastiera/tecnologie assistive e frecce in richieste. `arcade-game-loop.js` possiede un solo RAF, con scheduler iniettabile nei test. Il controller coordina input, driver, rendering e raccolta, mantenendo il modello discreto come unica autorità per collisioni e oggetti.

`movementConfig.tileDuration` vale **250 ms per tile**, cioè quattro celle al secondo a regime. Interpolazione lineare fra centri, nessuna accelerazione o diagonale. Il renderer riceve una posizione visuale distinta dalla posizione logica. Il commit avviene soltanto all'arrivo chiamando `model.move(direction)`: oggetti e inventario non cambiano prima di questo punto.

La richiesta più recente sostituisce la precedente; rimane in buffer se non percorribile e viene applicata al primo centro valido. L'inversione avviene al centro, mai a metà tile. Quando il personaggio incontra una parete si ferma; una nuova richiesta valida lo riavvia. Il rilascio del pulsante non interrompe la direzione automatica.

### RAF, pausa e lifecycle

Il loop usa timestamp RAF e non il numero di frame. Ogni aggiornamento consuma al massimo `maxFrame: 500` ms (due attraversamenti alle impostazioni correnti), elaborando ogni cella adiacente e ogni raccolta. Un intervallo superiore a `suspensionGap: 1000` ms sospende il gioco invece di recuperare una lunga coda di movimenti. Quando non c'è movimento non viene richiesto un altro RAF. Nessuna timeline GSAP per il movimento; GSAP rimane limitato al feedback dell'inventario.

Pausa è uno stato del driver temporale, separato da READY/PLAYING/COMPLETED del modello. Conserva esattamente il progresso fra due celle, cancella il RAF e ignora richieste direzionali. Riprendi completa l'eventuale segmento interrotto e si arresta al suo arrivo, aspettando una nuova direzione. Una nuova richiesta esplicita durante il segmento ripreso può impostare la successiva svolta. Inventario e oggetti non vengono reinizializzati dalla pausa.

`visibilitychange` verso hidden, blur della finestra, freeze nativo (dove supportato), pagehide e uscita del focus dal contesto sospendono il gioco. Non è prevista ripresa automatica al ritorno: occorre Riprendi. L'overlay è confinato allo schermo, con titolo accessibile e pulsante dedicato; i controlli direzionali e Pausa sono disabilitati. Il reset della preview resta disponibile. Quando la pagina è attiva il focus passa a Riprendi e torna al comando Pausa alla ripresa; durante una sospensione esterna non si tenta di sottrarre focus al browser.

Destroy cancella il RAF, invalida il driver, scollega Pointer Events, tastiera, visibility/blur/freeze/pagehide, observer, media query e sottoscrizioni del modello; il componente inventory elimina timeline e callback propri. Reset elimina segmento, richieste, pausa e clock prima di rigenerare oggetti e inventario. HMR usa il dispose esistente e il WeakMap per root evita montaggi duplicati.

### Input, accessibilità e diagnostica

Quattro pulsanti HTML da almeno 44 × 44 px, centro decorativo e feedback di pressione. Pointer down richiede la direzione; pointer up/cancel/lost capture ripuliscono soltanto la pressione visuale. Il successivo click fisico non invia una seconda richiesta. Click con detail 0 supportano tastiera e tecnologie assistive. Le frecce funzionano solo nel contesto della console, senza intercettare campi testuali, Tab o tasti modificati; gli eventi ripetuti non creano altri loop.

Con movimento ridotto il driver mantiene tempi, collisioni e raccolta, mostrando posizioni discrete ai centri invece dell'interpolazione. Restano gli annunci discreti dell'inventario, senza annunciare ogni cella. Nessuna pulsazione o lampeggiamento del led, zoom del browser disponibile e scrolling di accessibilità consentito quando necessario.

URL normale: **http://localhost:5173/?arcade=1**. Le coordinate e gli altri dati tecnici sono nascosti. `&debug=1` abilita la diagnostica; `&debug=1&step=1` abilita il precedente adattatore discreto per ispezione e regressioni di mappa/raccolta. In questa modalità Pausa è disabilitato: non esiste un segmento temporale da sospendere. Questa modalità non è il movimento della console normale; riutilizza lo stesso modello e renderer. Le suite precedenti operano esplicitamente in tale modalità, mentre `npm run test:console` verifica il movimento continuo reale.

Screenshot a 390 × 844: [iniziale](docs/screenshots/arcade-console-initial.png), [raccolta](docs/screenshots/arcade-console-collecting.png), [pausa](docs/screenshots/arcade-console-paused.png), [inventario completo](docs/screenshots/arcade-console-completed-inventory.png).

Limiti: pixel art e avatar restano preliminari, nessun oggetto finale, vittoria, persistenza o integrazione narrativa. I test automatizzati Chrome/CDP non equivalgono a verifiche su Safari iOS, Chrome Android e screen reader reali. Lo STEP 10.4 non è implementato.

### Verifiche STEP 10.3

Esito conclusivo (7 dicembre 2026): **79/79 test unitari**, **13/13 controlli console** sulle sei viewport, **2/2 controlli resize/HMR** e **1/1 freeze CDP reale su fixture senza client Vite** superati. I test unitari usano avanzamenti temporali e scheduler iniettabili: 30/60/120 Hz, buffering, inversione, limiti dei frame lunghi, raccolte multiple nello stesso update, pausa a metà cella, reset, callback tardivi e Pointer Events multipli/duplicati. La simulazione dello spawn resta valida: 1000/1000 configurazioni, media 23,619 movimenti.

Le verifiche browser della console raccolgono effettivamente i tre sprite azionando il D-pad e anticipando le svolte. Verificano continuità dopo il rilascio, collisioni, inventario, overlay e focus, ripresa con arresto al centro successivo, movimento ridotto, progressi invariati, reset e destroy durante il movimento. Il test resize mantiene la traiettoria durante il ridimensionamento; il test HMR invalida realmente il modulo e ne ripristina i byte originali anche in caso di errore. Vite ricarica la preview, che riparte con un solo componente e nessun movimento residuo.

Ripetute e superate tutte le regressioni precedenti: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development, 10 produzione, 14 arcade e 13 raccolta**. Build e sintassi JavaScript verificate; `git diff --check` e whitespace dei nuovi file superati. Nessun errore JavaScript/console nelle esecuzioni conclusive. Screenshot nuovi revisionati, immagini storiche preservate. Nessuna nuova dipendenza, modifica GitHub o commit automatico.

**Distinzione importante per il freeze:** su questo host il server Vite ha ricaricato il documento al ritorno da un freeze, anche nella prova con `hmr: false`. Un reload reale azzera la partita in memoria, come previsto dall'assenza di persistenza. Il motore è stato verificato separatamente con gli stessi moduli compilati e senza alcun client di development: il documento resta conservato, la pausa mantiene esattamente il progresso e la ripresa completa soltanto il segmento interrotto. L'emulazione del focus CDP viene disabilitata durante il freeze per non mantenere artificialmente attiva la pagina. La build normale dell'app continua a escludere l'intera preview.

Per riprodurre le verifiche dedicate, con server development 5173, preview produzione 4173 e Chrome CDP attivo:

```sh
ARCADE_CDP=http://127.0.0.1:9222 npm run test:console
ARCADE_CDP=http://127.0.0.1:9222 node tests/browser/console-hmr.mjs
```

Il controllo HMR deve essere eseguito da solo, senza altre suite o modifiche ai file. Per il freeze avviare in un terminale `node tests/browser/native-fixture.mjs`, poi in un altro:

```sh
ARCADE_CDP=http://127.0.0.1:9222 node tests/browser/console-freeze.mjs
```

Il fixture vive solo in una directory temporanea, serve sulla porta 5174 e viene eliminato alla chiusura del processo. Non è un backend dell'app né una modifica al bundle di produzione. `ARCADE_FREEZE_URL` può indicare un'altra istanza. Nella console continua il messaggio finale è soltanto “Raccolta completata.”; il riferimento tecnico allo STEP 10.5 rimane nella diagnostica a passi dello STEP 10.2.

## Pickup Overlay — STEP 10.3.1

Modifica mirata al movimento continuo della preview: l'arrivo su un oggetto registra la raccolta, aggiorna subito lo slot e ferma il personaggio al centro prima di qualsiasi segmento successivo. Mappa, spawn, velocità di 250 ms/tile, scocca e sprite esistenti non vengono modificati. Il Capitolo II resta indisponibile nella storia.

### Arresto atomico e stati

Il driver `arcade-movement.js` può abilitare `stopOnPickup`; il controller continuo lo abilita quando riceve l'adattatore overlay. La sottoscrizione del driver viene registrata prima di quella UI: all'evento `collected` elimina segmento, direzione corrente e richiesta, e imposta il blocco `pickup`. L'advance ritorna senza consumare il tempo residuo, anche in un frame lungo. Non vengono pianificate altre tile né richieste nuove collisioni durante il blocco.

`arcade-pickup.js` è un coordinatore puro, con adattatore grafico e callback iniettabili: stati IDLE, PICKUP_REVEAL e SUSPENDED. Ogni reveal ha una generazione che invalida completamenti vecchi dopo reset/destroy. Il driver espone `pickup` e `mode` nello snapshot; la pausa rimane distinta. Le API discrete del modello non cambiano e il driver senza overlay mantiene il comportamento precedente.

Alla chiusura si svuota il blocco senza riattivare il RAF: la posizione resta quella raccolta e occorre un nuovo comando intenzionale. La direzione logica storica del modello non guida il riavvio; corrente e buffer del driver sono vuoti. Le modalità diagnostiche `&debug=1` e `&debug=1&step=1` restano disponibili; l'adattatore diagnostico a passi continua a verificare la logica discreta senza reveal temporizzati.

### Componente, sprite e tempi

`components/pickup-overlay/pickup-overlay.js` e `pickup-overlay.css` rendono un unico pannello riutilizzabile, confinato a `.console-screen`, con oscuramento leggero, bordo dorato, etichetta OGGETTO RACCOLTO!, canvas e nome tramite `textContent`. Non è un dialogo, non contiene pulsanti obbligatori e non introduce focus trap. Usa l'ID, il nome e il riferimento sprite dell'evento già validato dal modello; non assume un ordine di raccolta.

Lo sprite è disegnato tramite lo stesso `drawCollectible` e la stessa palette di mappa e inventario. Canvas logico 16 × 16, smoothing disabilitato, CSS pixelated e dimensioni finali di 64 o 96 px (fattori 4/6). Le modifiche future alla definizione condivisa si rifletteranno sulle tre superfici; nessuno sprite del tocco o oggetto finale viene implementato qui.

| Fase | Token | Durata |
| --- | --- | ---: |
| Comparsa, oscuramento e scala lieve | `--duration-pickup-enter` | 200 ms |
| Lettura con sprite interamente visibile | `--duration-pickup-hold` | 1000 ms |
| Dissolvenza e chiusura | `--duration-pickup-exit` | 200 ms |

Totale nominale 1400 ms. Una sola timeline GSAP controlla il reveal; una callback finale a posizione temporale fissa conserva la durata anche quando le animazioni dei target vengono eliminate per movimento ridotto. Con reduced motion il pannello rimane statico per tutti i 1400 ms. Il game loop del movimento è inattivo durante la visualizzazione.

### Input, inventario e accessibilità

D-pad e Pausa restano visibili ma disabilitati. Gli input durante il reveal sono ignorati e non alimentano il buffer. Il gestore conserva solo i tasti fisicamente ancora premuti per scartarne repeat e rilascio, compreso il click nativo generato da Spazio dopo la chiusura. Un nuovo pointer down o key down intenzionale, dopo il rilascio, può ripartire. Riprendi e Ricomincia restano utilizzabili tramite tastiera; i campi testuali esterni non vengono intercettati.

L'inventario mantiene aggiornamento immediato, icona colorata, segno ✓, contatore e animazione discreta dello slot. Nella console con pickup il suo feedback testuale è disattivato: la live region esistente contiene un solo annuncio nascosto “nome raccolto”. L'overlay non ha un secondo live region e non ripete l'annuncio quando viene ripreso. Il testo visuale risiede nel pannello. Dopo il terzo oggetto si usa lo stesso reveal, il quarto slot resta LOCKED e non c'è vittoria.

Il focus di un controllo disabilitato viene conservato come riferimento e ripristinato dopo la chiusura, se il browser è attivo e l'utente non ha scelto un altro controllo. Non viene sottratto focus a Ricomincia o ad altre aree. Il pannello assoluto non modifica l'ingombro di schermo, inventario, feedback e controlli.

### Pausa, sospensione e lifecycle

La pausa manuale è temporaneamente disabilitata durante il reveal. Visibility hidden, blur, freeze o pagehide sospendono la timeline e nascondono il pickup **prima** di mostrare la pausa esistente: i due pannelli non sono mai sovrapposti. La raccolta rimane acquisita. Al ritorno è necessario Riprendi; il reveal riappare e continua dal proprio tempo residuo, senza un nuovo annuncio. Alla sua conclusione il personaggio rimane fermo e senza direzione memorizzata.

Reset cancella timeline e callback, nasconde il pannello, pulisce l'annuncio, invalida la generazione e azzera il blocco prima della nuova partita. Destroy/HMR eliminano anche sottoscrizioni del modello, gestori di tastiera/pointer/media query e nodo overlay; il coordinatore ignora callback obsolete. Rimane valida la distinzione dello STEP 10.3: un reload del client Vite azzera la partita in memoria, mentre il freeze senza reload viene verificato sul fixture compilato senza client di development.

### Comandi e screenshot

Preview normale: **http://localhost:5173/?arcade=1**. Nessun comando di simulazione aggiunto all'interfaccia.

- `npm test`: include i test deterministici di arresto atomico, frame lungo, buffer, input mantenuti, coordinatore, reset e destroy.
- `ARCADE_CDP=http://127.0.0.1:9222 npm run test:pickup`: raccolte reali e controlli nelle sei viewport.
- Avviare `node tests/browser/native-fixture.mjs`, poi `ARCADE_CDP=http://127.0.0.1:9222 node tests/browser/pickup-lifecycle.mjs`: tastiera mantenuta e freeze reale durante il reveal senza client Vite.
- `ARCADE_CDP=http://127.0.0.1:9222 node tests/browser/pickup-hmr.mjs`: invalidazione reale del modulo durante il reveal, con ripristino esatto del file; eseguire da solo, senza altre suite o modifiche ai file.

Screenshot a 390 × 844: [Terea Azure](docs/screenshots/arcade-pickup-terea.png), [Caffè](docs/screenshots/arcade-pickup-coffee.png), [Lady Dior](docs/screenshots/arcade-pickup-lady-dior.png), [nuovo movimento intenzionale](docs/screenshots/arcade-pickup-resumed.png).

Limiti: pixel art ancora preliminare, nessun suono, oggetto finale, sblocco del quarto slot, vittoria o persistenza. Le verifiche Chrome/CDP non sostituiscono Safari iOS, Chrome Android e tecnologie assistive reali. Lo STEP 10.4 non è anticipato.

### Verifiche STEP 10.3.1

Esito conclusivo (7 dicembre 2026): **86/86 test unitari**, **11/11 controlli pickup** sulle sei viewport, **2/2 controlli lifecycle pickup** su fixture senza client Vite e **1/1 HMR reale durante il reveal** superati. Verificati anche i **2/2 controlli resize/HMR** precedenti. Le nuove prove coprono stop nel primo oggetto anche con frame lungo, centro esatto, direzioni vuote, blocco e nuovo input intenzionale, completamenti obsoleti, tasto mantenuto, tastiera di Riprendi/Reset e campi testuali. I test browser raccolgono gli sprite attraverso movimenti reali in ordini differenti e confrontano i pixel dell'overlay con quelli degli slot condivisi.

Verificate dimensioni intere 64/96 px, smoothing disabilitato, nomi corrispondenti, inventario immediato, posizione ferma per tutto il reveal, chiusura automatica, nuovo movimento dopo 3/3, quarto slot LOCKED, reduced motion con tempo di lettura conservato, resize/reset/destroy durante il reveal e nessun layout shift di inventario/controlli. Il freeze reale conserva oggetto e reveal, passa alla sola pausa e riprende mediante Invio senza avviare il personaggio. Nessuna scrittura nei progressi.

Superate tutte le regressioni precedenti: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development, 10 produzione, 13 console, 14 arcade, 13 raccolta e 1 freeze originario**. Il driver CDP serializza ora screenshot e override della viewport, evitando che un paint pendente ripristini le dimensioni precedenti; gli assert e i tempi dell'app sono invariati.

Build completata; sintassi JavaScript, whitespace dei nuovi file e `git diff --check` verificati. Il bundle di produzione non contiene il componente o il testo del pickup. Nessun errore JavaScript/console nelle esecuzioni conclusive. I quattro screenshot nuovi sono stati revisionati e quelli storici ripristinati ai byte preesistenti. Nessuna nuova dipendenza, modifica GitHub o commit automatico. Restano i limiti già documentati del reload Vite in development e l'assenza di verifiche su dispositivi iOS/Android e screen reader reali.

## Avatar personalizzato e camminata — STEP 10.4.2

Asset approvato **inalterato**: `public/assets/images/arcade/avatar-laurea-32.png`, PNG RGBA trasparente 96 × 128 px. Dodici frame 32 × 32, tre colonne e quattro righe: DOWN, LEFT, RIGHT, UP. Colonne 0/1/2: primo passo, idle, secondo passo. Le verifiche sui pixel controllano contenuto e bordo trasparente di ogni cella, senza ritagliare o riscrivere il file.

`arcade-avatar.js` centralizza percorso, geometria, righe, sequenza, tempo e stato grafico. `createAvatarAnimation()` è puro e non conserva posizioni: riceve modello e snapshot del movimento. Il loop esistente passa il delta temporale al renderer; non esiste un secondo RAF o un timer per i frame. L'orientamento segue la direzione del segmento realmente in corso, mai il solo buffer. All'arresto conserva l'ultimo orientamento e sceglie idle; reset ripristina DOWN/idle. Pausa conserva fase e posizione; pickup forza idle. Reduced motion usa soltanto idle direzionali, senza cambiare movimento o raccolta.

Sequenza ciclica **[1, 0, 1, 2]**, cioè IDLE → PASSO 1 → IDLE → PASSO 2 → IDLE; **125 ms per frame**, ciclo di 500 ms. Movimento invariato a 250 ms/tile. Il clock avanza solo durante il movimento effettivo e si ferma in pausa.

Canvas interno **416 × 352 px**, trasformazione 2× della geometria logica originale 208 × 176. Tile e collisioni restano 16 × 16 unità logiche. `drawImage()` campiona un frame 32 × 32 e lo disegna dentro una sola tile: 16 × 16 unità logiche, 32 × 32 pixel interni. Lo sprite non viene ingrandito rispetto alla mappa; proporzioni, trasparenza e margini del frame rimangono intatti. Dimensioni CSS e fattori interi del renderer sono quelli esistenti. Smoothing disabilitato e CSS pixelated preservano la pixel art. Gli oggetti continuano a usare le stesse definizioni e coordinate; i test di readback leggono ora il backing store 2×.

`loadAvatar()` crea una sola immagine per istanza, valida dimensioni naturali e gestisce onload/onerror. Durante il caricamento, per file mancante o dimensioni errate, resta il precedente avatar geometrico come fallback. L'invalidazione grafica dopo il caricamento usa lo snapshot più recente e delta zero, quindi un reset durante il caricamento resta frontale/idle e non riavvia l'animazione. Destroy rimuove i gestori dell'immagine e ignora callback tardive; il dispose HMR esistente distrugge anche il renderer. Nessuna richiesta viene avviata dai singoli draw o reset.

Preview: **http://localhost:5173/?arcade=1**. Test dedicati: `node --test tests/avatar.test.js` e `ARCADE_CDP=http://127.0.0.1:9223 node tests/browser/avatar.mjs`. Le regressioni restano quelle documentate; la preview continua a essere esclusa dal bundle applicativo di produzione. Il PNG pubblico locale può essere copiato nella cartella di build come normale asset statico, senza attivare il Capitolo II.

Screenshot a 390 × 844: [DOWN](docs/screenshots/avatar-down-mobile.png), [LEFT](docs/screenshots/avatar-left-mobile.png), [RIGHT](docs/screenshots/avatar-right-mobile.png), [UP](docs/screenshots/avatar-up-mobile.png).

Limiti: verifiche browser automatizzate Chrome/CDP, non dispositivi iOS/Android o screen reader reali. Lo STEP 10.4.3 non è implementato; mappa, spawn, collisioni, oggetti, velocità, pickup e scocca rimangono invariati.

### Verifiche STEP 10.4.2

Esito conclusivo (9 dicembre 2026): **92/92 test unitari**, inclusi geometria e isolamento dei dodici frame, sequenza a 30/60/120 Hz, pausa/pickup/reset, caricamento e callback tardive. Il clock grafico riceve lo stesso tempo massimo elaborabile dal movimento; un test deterministico verifica anche il singolo render quando la raccolta interrompe un frame lungo. Nessun RAF aggiuntivo.

**13/13 controlli avatar CDP** superati: sei viewport (320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1440 × 900), confronto dei pixel opachi dei quattro orientamenti con il PNG approvato, proporzioni, smoothing disabilitato, camminata e buffer, pausa, reduced motion, reset durante caricamento e fallback funzionante. Revisionati i quattro screenshot a 390 × 844. Gli screenshot storici sono stati ripristinati ai byte preesistenti.

Superate tutte le regressioni precedenti: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development, 10 produzione, 14 arcade, 13 raccolta, 13 console, 11 pickup, 2 lifecycle pickup, 1 freeze nativo, 2 resize/HMR e 1 HMR durante pickup**. La suite di spawn ha confermato 1000/1000 configurazioni valide, nessun fallback e percorso medio invariato di 23,619 movimenti. Verificati arresto idle durante il pickup, inventario, movimento dopo nuovo comando, resize, reset, assenza di scroll e cleanup con avatar caricato. Nessun errore JavaScript/console nelle esecuzioni conclusive.

Build di produzione completata, sintassi di **86 file JavaScript** verificata e `git diff --check` superato. Confermata l'esclusione del codice avatar/arcade dalla build applicativa; le preview restano solo development e il Capitolo II indisponibile nella storia. Asset approvato inalterato, nessuna nuova dipendenza, modifica GitHub o commit automatico. Restano da verificare dispositivi Safari iOS/Chrome Android e tecnologie assistive reali; questi risultati sono emulati con Chrome/CDP.

## Pixel art degli oggetti — STEP 10.4.3

I tre oggetti iniziali hanno ora sprite originali **32 × 32 pixel**: pacchetto Terea Azure orizzontale azzurro/blu con fascia bianca inferiore, espresso avorio con manico aperto e piattino, borsa Lady Dior rosa con due manici, trapuntatura a rombi e minuteria dorata. La direzione rétro a 16 bit usa contorni netti, palette contenute e ombre a blocchi; niente immagini esterne, antialiasing o gradienti. Avatar approvato, console, mappa e meccaniche rimangono invariati.

### Unica sorgente grafica

`src/chapters/chapter-02/arcade-sprites.js` esporta `collectibleSpriteSize`, `collectibleSprites`, `spritePalette`, `drawCollectible()` e `spriteColors()`. Le definizioni vengono costruite una volta da rettangoli e linee su una matrice immutabile di 32 righe; il punto rappresenta trasparenza. Ogni altro simbolo corrisponde a un colore semantico, letto dai token `--arcade-*` in `variables.css`. Margini trasparenti evitano clipping e sconfinamenti. Per perfezionare un oggetto si modifica soltanto la sua definizione: mappa, slot e pickup si aggiornano insieme.

`drawCollectible(context, sprite, x, y, colors, size = 16)` disegna sequenze di pixel contigui, con smoothing disabilitato e proporzioni quadrate. Il modulo non contiene regole, eventi, hitbox o posizioni di spawn.

| Contesto | Risoluzione e ingombro |
| --- | --- |
| Mappa | Canvas 416 × 352, coordinate logiche 208 × 176; sprite in una tile da 16 × 16 unità logiche, pari a 32 × 32 pixel interni. |
| Inventario | Canvas nativo 32 × 32, visualizzato a 32 × 32 CSS px dentro gli slot esistenti da 34 px; stati EMPTY/COLLECTED/LOCKED invariati. |
| Pickup Overlay | Canvas nativo 32 × 32, visualizzato a 96 × 96 CSS px (3×) o 64 × 64 sugli schermi bassi (2×). CSS pixelated preservato. |

Le dimensioni CSS della mappa continuano a seguire il renderer esistente: a 390 × 844 la mappa è 208 × 176 CSS px e ciascun oggetto occupa una cella di 16 px. Il backing store doppio conserva il dettaglio nativo. Il pickup mantiene i tempi **200 + 1000 + 200 ms**, posizione, arresto al centro e attesa di un nuovo comando. Inventory conserva contatore, segno di completamento, animazione e annuncio accessibile.

### Risorsa futura del tocco

Lo sprite `cap` è già disegnabile: superficie quadrata in prospettiva, corpo nero con bordi leggibili e nappina dorata. È esclusivamente una risorsa grafica; `graduation-cap` rimane `initial: false`, non viene generato o raccolto e il quarto slot resta LOCKED con il proprio placeholder. Nessun cambiamento a vittoria, progressi o disponibilità del Capitolo II.

### Verifiche e screenshot

Preview solo development: **http://localhost:5173/?arcade=1**.

- `node --test tests/collectible-sprites.test.js`: validità delle matrici, dimensioni, palette, trasparenza, margini, immutabilità e corrispondenza dei pixel nei tre contesti.
- `ARCADE_CDP=http://127.0.0.1:9223 node tests/browser/collectible-sprites.mjs`: confronto completo dei pixel opachi di mappa e inventario, Canvas 2×, assenza di antialiasing, clipping e scroll nelle sei viewport, tre oggetti visibili e quarto slot bloccato.
- `SPRITE_SCREENSHOTS=1 ARCADE_CDP=http://127.0.0.1:9223 npm run test:pickup`: raccolte reali nelle sei viewport, confronto completo dei canvas 32 × 32 di slot e overlay e acquisizione dei cinque nuovi screenshot. Il parametro cambia soltanto la destinazione degli screenshot nel test.

Screenshot a 390 × 844: [mappa](docs/screenshots/arcade-final-collectibles.png), [inventario completo](docs/screenshots/arcade-final-inventory.png), [pickup Terea](docs/screenshots/arcade-final-pickup-terea.png), [pickup caffè](docs/screenshots/arcade-final-pickup-coffee.png), [pickup borsa](docs/screenshots/arcade-final-pickup-lady-dior.png). Le immagini storiche vengono conservate.

Limiti: la leggibilità dei dettagli più minuti dipende dalla densità dello schermo e dalla cella da 16 CSS px; la silhouette e i colori principali restano distintivi. Le verifiche Chrome/CDP non equivalgono a test su dispositivi iOS/Android o tecnologie assistive reali. Lo STEP 10.5 non è implementato.

### Risultati STEP 10.4.3

Verifiche concluse il **10 dicembre 2026**: **96/96 test unitari** e **235 controlli browser/CDP** superati. I quattro nuovi test unitari coprono definizioni grafiche, trasparenza e margini, trasformazione su Canvas 2×, identità dei pixel nei tre contesti, palette e assenza di attivazione del tocco. I sette nuovi controlli browser verificano i tre oggetti nelle sei viewport previste, incluso il confronto dei pixel nativi in mappa e inventario. La suite pickup confronta ora l'intero canvas 32 × 32 dell'overlay con quello dello slot; conferma raccolte reali, nomi, arresto, quarto slot LOCKED, reset, resize, movimento ridotto e assenza di scroll/layout shift. Revisionati tutti e cinque gli screenshot nuovi, più la resa a 320 × 568.

Regressioni superate: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development, 10 produzione, 14 arcade, 13 raccolta, 13 console, 11 pickup, 13 avatar, 2 lifecycle pickup, 1 freeze nativo, 2 resize/HMR e 1 HMR durante pickup**. Nessun errore JavaScript/console nelle esecuzioni conclusive. La suite di spawn ha ripetuto **1000 simulazioni: 1000 valide, 0 non valide, 0 fallback; percorso ottimale minimo 20, medio 23,619 e massimo 33 movimenti**.

Build completata; sintassi di **88 file JavaScript** e `git diff --check` superati. Confermata l'esclusione della preview e delle definizioni grafiche dalla build applicativa di produzione. Verificata mediante hash l'integrità di avatar PNG/modulo, configurazione, modello, spawn, movimento, controller e game loop; HMR ha ripristinato esattamente i due moduli invalidati. Tutti gli screenshot storici sono stati ripristinati ai byte iniziali. Nessuna nuova dipendenza, modifica GitHub o commit automatico. Restano i limiti di verifica su dispositivi e tecnologie assistive reali descritti sopra.


### Correzione grafica Terea Azure

La sola definizione `azure` è stata ridisegnata come confezione orizzontale **28 × 16 pixel**, centrata nella matrice trasparente **32 × 32**: rapporto 1,75:1, margini laterali di 2 px e verticali di 8 px. La palette esistente azzurra/blu, i motivi curvilinei a gradini, le scritte TEREA e AZURE in caratteri pixel 3 × 4, la fascia sanitaria bianca inferiore e il bordo laterale suggeriscono la confezione senza deformarla per riempire la cella. Nessun antialiasing o nuovo token.

La stessa definizione aggiorna automaticamente mappa, inventario e pickup. Caffè, borsa e tocco sono identici alle definizioni approvate; restano invariati avatar, console, meccaniche e reveal di 1400 ms. La fotografia citata nella richiesta non era disponibile nel messaggio ricevuto: la ricostruzione segue le proporzioni e gli elementi descritti, senza attestare una corrispondenza fotografica esatta. A dimensione di mappa il lettering è necessariamente simbolico; il dettaglio si apprezza nell'overlay ingrandito.

Screenshot aggiornato a 390 × 844: [Terea Azure orizzontale](docs/screenshots/arcade-terea-horizontal-pickup.png). Gli screenshot precedenti restano conservati.

Verifica della correzione: **97/97 test unitari**, **7/7 controlli grafici e 11/11 controlli Pickup Overlay** superati sulle sei viewport. Ripetute anche le 1000 simulazioni di spawn incluse nei test unitari, tutte valide. Build, sintassi dei file interessati e `git diff --check` superati; nessun errore JavaScript/console nelle suite browser. Confrontati i pixel delle altre tre definizioni e gli hash di tutti gli altri sorgenti: nessuna modifica. Revisionati mappa a 320 × 568 e overlay/inventario a 390 × 844; verifiche emulate Chrome/CDP, senza dispositivi reali. Server e browser temporanei chiusi al termine.

## Tocco universitario e vittoria provvisoria — STEP 10.5.1

La preview normale completa ora il ciclo funzionale: tre raccolte iniziali, chiusura del terzo reveal, sblocco del tocco, raccolta finale e stato COMPLETED. Il Capitolo II resta indisponibile nella storia; non sono introdotti persistenza, navigazione o animazione cinematografica della vittoria.

### Architettura e stati

- `arcade-collectibles.js` gestisce gli stati del tocco LOCKED → AVAILABLE → COLLECTED. LOCKED non ha una posizione; AVAILABLE è incluso nelle entità della mappa; COLLECTED resta nell'inventario ma viene rimosso dalla mappa.
- `arcade-model.js` è l'autorità per raccolte, sblocco e vittoria. Lo snapshot aggiunge `finalCollectible`, `finalEligible`, `collectionTarget` e `finalSpawn` (posizione, distanza BFS, utilizzo del fallback). Le copie non permettono di alterare lo stato interno.
- `arcade-final-spawn.js` seleziona la posizione finale con BFS, separatamente dallo spawner iniziale, che resta invariato.
- `arcade-pickup.js` restituisce l'oggetto al callback `onFinish(item)` soltanto dopo la conclusione effettiva del reveal. Il controller chiama `model.finishPickup(item.id)`: un insieme di conferme pendenti distingue la raccolta logica dalla chiusura degli overlay. Solo dopo tutte e tre le conferme viene attivato il tocco.
- `arcade-movement.js` azzera segmento e direzioni alla vittoria e interrompe anche il tempo residuo di un frame lungo. Legge COMPLETED dal modello, senza un secondo stato di vittoria.
- `components/arcade-outcome/` presenta il messaggio di sblocco nell'area feedback esistente e un banner di vittoria confinato allo schermo. La scocca e le posizioni dei controlli non cambiano. Il banner si dispone sul lato opposto alla riga dell'avatar per lasciarlo visibile anche a 320 × 568.

La configurazione del tocco conserva `initial: false`: significa che non è uno dei tre oggetti iniziali. Non è più un oggetto permanentemente riservato. L'inventario passa da 0/3–3/3 a **3/4** dopo lo sblocco e a **4/4** dopo la raccolta finale. Il quarto slot usa `?`, poi lo sprite con bordo dorato e `!`, infine il segno `✓`. Gli slot restano indicatori non interattivi.

### Spawn finale

`finalSpawnRules` in `src/config/chapter-02.js`: distanza minima preferita **8**, intervallo obiettivo **10–16** movimenti BFS. `createFinalSpawner(map, rules, random)` accetta una sorgente di casualità iniettabile e produce una sola posizione. Esclude avatar, pareti, celle fuori mappa, aree irraggiungibili e oggetti attivi. Sulla mappa attuale lo spawn segue la posizione raggiunta dal terzo oggetto; il personaggio resta fermo durante il reveal e fino a un nuovo comando intenzionale.

L'algoritmo enumera una volta i candidati raggiungibili e, se possibile, sceglie uniformemente fra quelli a distanza 10–16 con una sola chiamata RNG. In assenza di candidati nell'intervallo, o con RNG non valido, applica un fallback deterministico: preferisce le celle ad almeno 8 movimenti; minimizza lo scostamento dall'intervallo, poi dal suo punto medio; gli ulteriori pareggi seguono riga e colonna. Se nessuna cella raggiunge 8, sceglie la più vicina all'intervallo fra tutte quelle valide, quindi la più lontana disponibile sotto il limite. Nessun ciclo di tentativi illimitato. Se tutte le celle sono escluse, lo spawner segnala una configurazione impossibile; la mappa attuale mantiene sempre candidati validi dopo le tre raccolte.

### Sequenza, eventi e lifecycle

Il terzo oggetto segue il reveal invariato di **200 + 1000 + 200 ms**. Durante questo intervallo il tocco resta LOCKED e il contatore 3/3. Alla chiusura `finishPickup(id)` attiva il tocco una sola volta ed emette `final-unlocked`; il renderer riceve il nuovo snapshot. Un bordo dorato statico, confinato alla cella e disegnato dal renderer, rende il tocco distinguibile senza alterarne lo sprite. Il feedback mostra “FINAL ITEM UNLOCKED!” e “Raccogli il tocco universitario!”, senza popup aggiuntivi o ripresa automatica.

L'arrivo al tocco aggiorna inventario e stato COMPLETED **prima** di notificare gli osservatori. Emette `collected` e poi un solo evento **`victory`** con oggetto, posizione e numero di movimenti. Il normale overlay viene usato esclusivamente per gli oggetti iniziali. Il controller espone `onVictory(snapshot)` come punto di integrazione per lo STEP 10.5.2; in questo step mostra soltanto “MISSION COMPLETE!” e “Tutti gli oggetti sono stati raccolti.”. Nessuno zoom, discesa del tocco o nuovo asset dell'avatar.

D-pad e Pausa rimangono visibili ma disabilitati dopo COMPLETED; il focus passa a Ricomincia nella preview. L'unica live region esistente annuncia sblocco e vittoria, senza duplicare i testi visuali o annunciare ogni cella. Con movimento ridotto restano i tempi di lettura del pickup e il movimento funzionale già previsto; il banner finale è statico.

Pausa e sospensione nel terzo reveal conservano la raccolta ma rimandano lo sblocco fino alla ripresa e chiusura effettiva. Dopo COMPLETED non è possibile entrare in pausa o riprendere il movimento. Reset cancella reveal, conferme pendenti, posizione finale, direzioni, inventario, banner e annunci; rigenera soltanto i tre oggetti iniziali. La generazione del coordinatore invalida callback vecchie; quella del modello evita di notificare eventi di una partita resettata durante una sottoscrizione. Destroy rimuove eventi, sottoscrizioni, RAF, timeline e nodi temporanei. HMR riparte da una partita nuova in memoria.

La diagnostica `?arcade=1&debug=1` include stato del gioco e del tocco. La modalità preesistente `&debug=1&step=1` rimane un fixture di movimento discreto per esplorare tutte le celle e verificare collisioni/raccolte iniziali: non presenta né conferma i reveal, quindi non attiva automaticamente l'oggetto finale. Il ciclo completo viene verificato sulla preview normale con movimento continuo e overlay reali; le simulazioni logiche confermano esplicitamente le chiusure mediante `finishPickup(id)`.

### Simulazioni riproducibili

`tests/final-collectible.test.js` esegue **1000 partite**, usando LCG con seed 1–1000. Strategia dichiarata: scegliere ogni volta l'oggetto iniziale ancora attivo più vicino secondo BFS, percorrere un cammino minimo stabile (ordine dei vicini UP, DOWN, LEFT, RIGHT), raccogliere automaticamente gli oggetti attraversati e confermare la chiusura logica del relativo reveal; dopo lo sblocco, seguire un cammino minimo verso il tocco. Il percorso totale conta gli effettivi movimenti validi del modello, non una stima del percorso ottimale globale.

| Metrica | Minimo | Media | Massimo |
| --- | ---: | ---: | ---: |
| Distanza BFS del tocco | 10 | 11,966 | 16 |
| Percorso complessivo simulato, tile | 30 | 36,499 | 52 |
| Solo percorrenza a 250 ms/tile, secondi | 7,5 | 9,12475 | 13 |

**1000 configurazioni valide, 0 non valide, 0 fallback finali.** Questi tempi escludono decisioni, lettura, pause e i 4,2 secondi nominali dei tre reveal iniziali. Non misurano la durata di una partita umana e non attestano un playtest dell'obiettivo 30–60 secondi. Anche la precedente simulazione dello spawn iniziale resta riproducibile con 1000/1000 configurazioni valide, nessun fallback e percorso ottimale medio 23,619 tile.

### Comandi, screenshot e limiti

Preview development: **http://localhost:5173/?arcade=1** (`npm run dev`). Nessun contenuto arcade è esposto dalla build di produzione.

- `npm test`: include stati, gate dei reveal, spawn, fallback, evento unico, frame lungo, reset e 1000 partite complete.
- `ARCADE_CDP=http://127.0.0.1:9223 node tests/browser/final-collectible.mjs`: ciclo completo, sei viewport, pausa/reset, resize, movimento ridotto, focus, assenza di scrolling e cleanup.
- Con `node tests/browser/native-fixture.mjs` attivo: `ARCADE_CDP=http://127.0.0.1:9223 node tests/browser/final-collectible-lifecycle.mjs` verifica il freeze reale durante il terzo reveal e dopo la vittoria, senza client Vite.
- `ARCADE_CDP=http://127.0.0.1:9223 node tests/browser/final-collectible-hmr.mjs`: invalidazione reale nei tre stati, con ripristino esatto del file; eseguire da solo, dopo tutte le altre suite development.

Screenshot a 390 × 844: [LOCKED](docs/screenshots/arcade-final-item-locked.png), [AVAILABLE](docs/screenshots/arcade-final-item-unlocked.png), [COLLECTED](docs/screenshots/arcade-final-item-collected.png), [vittoria provvisoria](docs/screenshots/arcade-victory-placeholder.png). COLLECTED e vittoria condividono la stessa schermata in questo step; i due scatti documentano l'aggiornamento immediato e la composizione stabilizzata. Le immagini storiche sono preservate.

Limiti: verifiche Chrome/CDP emulate, senza Safari iOS/Chrome Android e screen reader reali; nessun test cronometrato con utenti. La vittoria è un feedback provvisorio. Restano esclusi sequenza cinematografica, schermata finale definitiva, persistenza della partita e integrazione del Capitolo II nella storia.

### Risultati STEP 10.5.1

Verifiche concluse il **10 dicembre 2026**: **104/104 test unitari** e **252 controlli browser/CDP** superati. Inclusi tutti i test precedenti, le 1000 simulazioni dello spawn iniziale e le 1000 nuove partite logiche complete. Confermati i valori della tabella sopra: nessuna configurazione invalida, nessun fallback finale, distanza media del tocco 11,966 e percorso simulato medio 36,499 tile.

Il nuovo ciclo ha superato **12 controlli browser**: raccolte reali in ordini differenti nelle sei viewport, stato LOCKED durante il terzo reveal, AVAILABLE soltanto alla chiusura, sprite e bordo statico corrispondenti, inventario 4/4, evento/stato di vittoria, posizione idle, blocco di Pausa/D-pad, focus su Ricomincia, reset, resize, movimento ridotto e nessun layout shift o scrolling ordinario. La verifica del banner controlla anche che non copra la cella dell'avatar. I quattro screenshot nuovi sono stati revisionati a 390 × 844; tutti quelli storici sono stati ripristinati ai byte iniziali.

Superati inoltre **2 controlli nativi** senza client Vite (freeze nel terzo reveal e dopo COMPLETED) e **3 controlli HMR reali** (durante il terzo reveal, dopo lo sblocco e dopo la vittoria). Il test HMR attende il nuovo documento tramite polling, senza richiedere screenshot durante il reload, e ripristina il modulo originale anche in caso di errore.

Regressioni precedenti superate: **38 copertina, 17 matricola, 22 firma, 22 apertura, 16 navigazione, 15 introduzione, 7 quiz, 11 persistenza quiz development, 10 produzione, 14 arcade, 13 raccolta, 13 console, 11 pickup, 13 avatar, 7 grafica degli oggetti, 2 lifecycle pickup, 1 freeze nativo, 2 resize/HMR e 1 HMR durante pickup**. Le attese di console/pickup dopo il terzo reveal sono state aggiornate a AVAILABLE e 3/4; restano i controlli precedenti su movimento, feedback, focus e cleanup. Nessun errore JavaScript/console nelle esecuzioni conclusive, né scritture nei progressi della storia.

Build completata, sintassi di **96 file JavaScript** e `git diff --check` superati. Verificati mediante hash mappa/BFS, spawner iniziale, sprite definitivi, avatar, stile della console, token temporali e registro dei capitoli; configurazione degli oggetti iniziali, regole di spawn e velocità confrontate con quelle iniziali. Il bordo finale aggiunto nel renderer non modifica i byte dei bundle JavaScript/CSS di produzione già verificati. La preview resta esclusa dalla produzione. Nessuna nuova dipendenza, modifica GitHub o commit automatico; server e browser temporanei di verifica chiusi al termine.

## Sequenza di laurea — STEP 10.5.2

L'evento `victory` continua a completare il modello immediatamente. `arcade-outcome` delega ora la presentazione a `components/victory-overlay/`, con una sola timeline in `animations/arcade-victory-animation.js`. La partita non dipende dal caricamento delle immagini o dall'esito della presentazione; movimento, spawn, collisioni e raccolte rimangono invariati.

### Asset e rendering

Il PNG approvato `public/assets/images/arcade/avatar-laurea-victory.png` è RGBA trasparente **704 × 1344**, frontale a figura intera e inalterato. Viene precaricato una volta per istanza durante l'inizializzazione della console. `config/arcade-victory.js` centralizza percorso, geometria e tempi; `assetURL()` usa `import.meta.env.BASE_URL`, quindi il nuovo percorso funziona anche con una base Vite come `/graduation-story/`.

Un Canvas conserva i pixel nativi del PNG; dimensioni visuali proporzionali, smoothing disabilitato e CSS pixelated preservano la figura. In caso di errore, dimensioni errate o asset ancora in caricamento al momento della vittoria, viene richiesto il frame DOWN idle dello spritesheet esistente come fallback tecnico. Il fallback non genera richieste aggiuntive durante il percorso normale. La rappresentazione scelta all'inizio della sequenza rimane stabile: un caricamento tardivo può preparare la partita successiva, senza sostituire il personaggio a metà animazione.

Il tocco è un Canvas separato 32 × 32, disegnato dallo stesso `drawCollectible()` di mappa e inventario; nessuna modifica al suo sprite o al PNG dell'avatar. L'overlay occupa soltanto lo schermo della console. Inventario 4/4, scocca e controlli disabilitati restano visibili. Il personaggio della mappa viene escluso visivamente durante lo zoom per evitare due figure distinte; le sue coordinate logiche restano ferme.

### Ancoraggio e geometria

Avatar e tocco condividono il riferimento della figura, indipendente dalla viewport. Per l'immagine dettagliata la figura occupa il 64% dell'area grafica sopra il messaggio, con margine superiore del 30%; la sua larghezza segue il rapporto 704/1344. Il messaggio ha una riserva inferiore di 42 CSS px. La geometria si aggiorna con il contenitore, senza cambiare dimensioni della console.

| Parametro | Valore |
| --- | ---: |
| Centro orizzontale sulla figura | 0,5 |
| Ancoraggio verticale sui capelli | 0,045 dell'altezza |
| Larghezza del Canvas del tocco | 0,82 della larghezza avatar |
| Punto di appoggio interno al Canvas del tocco | 23/32 = 0,71875 |
| Distanza iniziale sopra l'appoggio | 0,2 dell'altezza avatar |
| Inclinazione | −4° |

Il punto interno considera le righe trasparenti dello sprite e colloca la base sui capelli, sopra il viso. L'ancoraggio è sul contenitore statico del tocco; GSAP anima il Canvas figlio, senza sovrascrivere l'allineamento finale. Il fallback usa una figura quadrata e un tocco ridimensionato per il frame 32 × 32, come rappresentazione tecnica.

### Timeline e accessibilità

| Intervallo | Fase |
| --- | --- |
| 0–400 ms | Oscuramento del labirinto |
| 400–1200 ms | Zoom e centratura della figura |
| 1200–1600 ms | Comparsa del tocco sopra la testa |
| 1600–2600 ms | Discesa con easing morbido |
| 2600–3500 ms | Quattro stelle pixel statiche con breve comparsa/scomparsa |
| 3500–4000 ms | “MISSION COMPLETE!” e “Finalmente Dottoressa!” |

Tempi centralizzati nella configurazione, punti di avvio derivati dalle durate; nessun game loop aggiuntivo, suono o particella permanente. Il risultato rimane visibile senza avanzamento automatico. `prefers-reduced-motion` mostra direttamente il risultato definitivo, anche quando la preferenza cambia durante la sequenza. L'annuncio finale usa una sola live region; il completamento della presentazione è idempotente. Il focus raggiunge Ricomincia quando torna disponibile, senza focus trap. Il reset della preview è temporaneamente disabilitato durante la sequenza; l'API di reset continua a interromperla in sicurezza.

### Lifecycle

Gli stati della presentazione sono LOADING/READY/FALLBACK per l'asset e DARKEN, ZOOM, CAP_START, CAP_DESCENT, CELEBRATION, MESSAGE, COMPLETE per la timeline; non sostituiscono lo stato logico COMPLETED. Reset invalida la generazione, elimina trasformazioni e opacità temporanee, nasconde l'overlay e ripristina la nuova partita. Destroy elimina timeline, observer, listener e callback delle immagini. Il preload è condiviso fra i reset della stessa istanza.

Visibility hidden, freeze e perdita del focus sospendono la timeline; il ritorno alla pagina riprende la sola presentazione. Il movimento non viene riattivato. Un resize durante la sequenza ricalcola la geometria e raggiunge direttamente il finale statico, evitando traiettorie calcolate sulla vecchia viewport. HMR distrugge il componente e avvia una nuova partita, senza persistenza.

Screenshot a 390 × 844: [zoom](docs/screenshots/arcade-victory-zoom.png), [comparsa del tocco](docs/screenshots/arcade-victory-cap-start.png), [discesa](docs/screenshots/arcade-victory-cap-descent.png), [tocco indossato](docs/screenshots/arcade-victory-cap-worn.png), [celebrazione](docs/screenshots/arcade-victory-celebration.png). Le immagini storiche restano conservate.

Preview development: `http://localhost:5173/?arcade=1` con `npm run dev`. Test dedicati: `tests/victory-animation.test.js`, `tests/browser/victory.mjs`, `victory-components.mjs`, `victory-lifecycle.mjs` (fixture nativo 5174) e `victory-hmr.mjs` (da eseguire isolato, dopo le altre suite development). Le prove isolate del componente verificano reset/fallback senza rappresentare partite complete; la suite principale raccoglie realmente il tocco.

Limiti: verifiche Chrome/CDP emulate, senza dispositivi iOS/Android e screen reader reali. Il fallback è tecnico; il PNG dettagliato resta la rappresentazione ordinaria. Il Capitolo II è ancora indisponibile nella storia. Non sono introdotti Continua, risultati narrativi definitivi o funzionalità dello STEP 10.5.3.


### Risultati STEP 10.5.2

Verifiche concluse il **10 dicembre 2026**: **106/106 test unitari**, **270 controlli browser/CDP** e controllo sintattico di **104 file JavaScript** superati; build di produzione e `git diff --check` completati senza errori.

I 18 controlli nuovi comprendono 10 verifiche della sequenza reale (sei viewport, fasi intermedie, geometria, movimento ridotto, sospensione e reset), 6 prove isolate del componente (reset nelle sei fasi, caricamento differito, fallback effettivamente disegnato, cambio della preferenza di movimento, resize e destroy), un freeze nativo e un HMR reale durante la sequenza. Il freeze mantiene COMPLETED e riprende soltanto la presentazione; HMR rimonta una sola console e non lascia callback della partita precedente. Le cinque immagini nuove sono state revisionate visivamente a 390 × 844, comprese comparsa e discesa del tocco.

Superate tutte le 252 regressioni precedenti: copertina, matricola, firma, apertura, navigazione, introduzione, quiz e sua persistenza in development/produzione, arcade, spawn, raccolta, console, pickup, avatar, sprite, lifecycle e HMR. I fixture aspettano ora la fine della presentazione quando serve; la prova della parete gestisce un pickup eventualmente presente sul percorso, mentre l'intercettazione del caricamento dell'avatar riguarda soltanto lo spritesheet pertinente. Le asserzioni di collisione e caricamento rimangono attive.

Ripetute le **1000 simulazioni dello spawn iniziale** e le **1000 partite logiche complete**: tutte valide, nessun fallback finale; invariati percorso ottimale iniziale medio 23,619 tile, distanza media del tocco 11,966 e percorso completo medio 36,499 tile. Gli hash confermano che entrambi i PNG approvati, mappa/BFS, spawner iniziale/finale, movimento e sprite condivisi sono inalterati. I 57 screenshot storici sono stati ripristinati e confrontati byte per byte con quelli iniziali.

Nessun errore JavaScript/console nelle esecuzioni conclusive. Verificata anche l'assenza del componente e dei testi della nuova preview nei bundle JS/CSS di produzione; il PNG rimane una risorsa statica locale in `public/`. Nessuna nuova dipendenza, modifica GitHub o commit automatico. I server e i browser temporanei di verifica sono stati chiusi; nessun processo preesistente dell'utente è stato arrestato. Le verifiche emulate non equivalgono a prove su Safari iOS, Chrome Android o screen reader reali.

## Ritorno alla tesi — STEP 10.5.3

La vittoria logica del modello rimane `COMPLETED`. Dopo la sequenza approvata di **4000 ms**, `arcade-outcome` rende disponibile **CONTINUA** nell'area dei comandi della console. La figura con il tocco e il messaggio finale rimangono visibili fino a un'attivazione intenzionale; non c'è avanzamento automatico. Il pulsante occupa una posizione riservata, fuori dallo schermo, senza modificare la geometria della sequenza o coprire avatar e inventario.

### Architettura e stati

- `chapters/chapter-02/arcade-presentation.js`: stato narrativo indipendente dal DOM e dal modello arcade. Il predicato `isCompleted` impedisce avanzamenti prima della vittoria.
- `components/arcade-outcome/`: coordina overlay esistente, Continua, ritorno alla tesi e callback; non aggiorna movimento, raccolte o persistenza.
- `animations/arcade-return-animation.js`: unica timeline finita del ritorno; avviata soltanto dopo la conclusione della timeline di vittoria.
- `chapters/chapter-02/chapter-02-results.js` e `.css`: componente accademico dedicato, costruito sul renderer `inside-page` già utilizzato dal verbale del Capitolo I. Diploma e alloro SVG originali sono soltanto un ornamento, senza grafica arcade.
- `config/chapter-02.js`: `chapter02Results` centralizza i testi, le tre righe del riepilogo, le etichette delle azioni e il feedback esclusivo della preview.

Flusso di presentazione: **GAMEPLAY → VICTORY_ANIMATION → VICTORY_READY → RETURN_TRANSITION → CHAPTER_RESULTS**. Le fasi interne DARKEN/ZOOM/CAP_START/... della vittoria restano invariate. Ogni transizione viene accettata soltanto dallo stato precedente; doppi click o callback tardive non possono saltare fasi o ripetere il completamento. `victory` resta l'evento unico del modello; la conclusione narrativa è distinta.

### Timeline e verbale

| Intervallo | Comportamento |
| --- | --- |
| 0–600 ms | Dissolvenza della console, subito esclusa dall'interazione con `inert` |
| 600–1100 ms | Console nascosta; comparsa della carta avorio |
| 1100–1600 ms | Reveal coordinato di intestazione, titolo, simbolo, esito, testo, riepilogo e azioni |

I token `--duration-arcade-return-out`, `--duration-arcade-return-paper` e `--duration-arcade-return-reveal` in `variables.css` definiscono **600 + 500 + 500 ms**. Il reveal distribuisce 300 ms per elemento su un intervallo di stagger di 200 ms; la durata complessiva resta 1600 ms. Lo spostamento verticale è di 6 CSS px, configurato da `--arcade-results-reveal-distance`.

La pagina presenta CAPITOLO II, Missione: Dottoressa, Seconda prova sperimentale, PROVA SUPERATA e i testi richiesti. Il riepilogo semantico `dl` mostra Oggetti recuperati — 4/4, Tocco universitario — Acquisito, Esito della prova — Superata. Non compaiono classifiche, tempi, anticipazioni o destinazioni future. Prosegui e il reset della preview sono accessibili al termine del reveal.

### Callback e preview

`createArcadeOutcome(..., { onChapterComplete })` emette `{ chapterId: 'chapter-02', status: 'completed' }` **una sola volta per partita**, soltanto dopo COMPLETED, ritorno concluso e pressione di PROSEGUI. Il callback non scrive nello storage e non sblocca capitoli. La preview accetta lo stesso hook tramite `mountArcadePreview(root, { onChapterComplete })`; mostra “Capitolo II completato.” e mantiene Ricomincia. Il collegamento alla navigazione principale resta riservato allo STEP 10.6.

URL development: **http://localhost:5173/?arcade=1**, dopo `npm run dev`. Il percorso completo richiede le raccolte reali e non espone scorciatoie di vittoria. La preview e il verbale restano esclusi dai bundle dell'esperienza principale.

### Accessibilità, reset e lifecycle

Al termine della vittoria il focus passa a Continua; dopo il ritorno raggiunge il titolo del verbale. La console è `inert` e `aria-hidden` durante l'uscita e poi `hidden`; i suoi controlli non restano raggiungibili. Il nuovo verbale resta inerte fino al termine del reveal. Una live region nella pagina accademica comunica l'esito e, successivamente, il completamento narrativo: non duplica l'annuncio dell'evento victory.

Con movimento ridotto Continua rimane un'azione esplicita, ma apre direttamente il verbale. Un cambio della preferenza durante il ritorno stabilizza il risultato. Non ci sono focus trap o animazioni perpetue. L'area usa viewport dinamica, safe area, massimo 480 px e target di almeno 44 px; lo scrolling necessario al testo ingrandito resta consentito.

Il reset sposta il medesimo pulsante Ricomincia dalla pagina risultati alla console, invalida la generazione della transizione e ripristina la partita secondo il controller esistente. Funziona anche se invocato durante animazione o ritorno; i controlli visuali sono temporaneamente disabilitati durante le sequenze. Destroy interrompe timeline, listener e callback. HMR rimonta una nuova partita senza progressi arcade salvati. Visibility hidden/freeze/blur sospendono il ritorno e il rientro riprende soltanto la presentazione: il modello rimane COMPLETED e il movimento non viene riattivato. La transizione usa geometria fluida, quindi un resize non richiede coordinate di partenza nuove.

### Verifiche e screenshot

Test aggiunti: `tests/arcade-presentation.test.js`, `tests/browser/chapter-02-results.mjs`, `chapter-02-results-components.mjs`, `chapter-02-results-lifecycle.mjs`, `chapter-02-results-accessibility.mjs` e `chapter-02-results-hmr.mjs`. La suite principale raccoglie realmente tutti gli oggetti nelle sei viewport; le prove isolate del componente verificano reset nelle fasi OUT/PAPER/REVEAL, sospensione, resize, cambio del movimento ridotto e destroy. Il controllo aggiuntivo di accessibilità misura contrasto, layout shift, ordine di Tab, esclusione dei controlli nascosti e testo al 200%. Ricomincia entra nel verbale quando la carta è ancora invisibile, prima del reveal dei pulsanti. I controlli HMR vanno eseguiti isolati, dopo le altre suite development, e ripristinano esattamente il modulo originale.

Screenshot a 390 × 844: [Continua](docs/screenshots/arcade-victory-continue.png), [ritorno](docs/screenshots/arcade-return-transition.png), [verbale](docs/screenshots/chapter-02-results-mobile.png), [completamento preview](docs/screenshots/chapter-02-completed-preview.png). Gli screenshot storici sono conservati.

Limiti: verifiche browser emulate tramite Chrome/CDP, senza Safari iOS, Chrome Android e screen reader fisici. Il Capitolo II rimane indisponibile nella storia; non sono introdotti persistenza della partita, Capitolo III o altre funzionalità dello STEP 10.6.

### Risultati STEP 10.5.3

Verifiche concluse il **10 dicembre 2026**: **110/110 test unitari**, **288 controlli browser/CDP**, build di produzione, controllo sintattico di **113 file JavaScript** e `git diff --check` superati. I 270 controlli browser precedenti sono stati rieseguiti; l'asserzione del focus dopo la vittoria ora richiede Continua, che diventa l'azione primaria.

I **18 controlli browser nuovi** comprendono 8 verifiche del percorso reale e dei contenuti nelle sei viewport, 5 prove isolate di lifecycle della presentazione, 2 verifiche di accessibilità/reset reale, un freeze sul fixture compilato senza client Vite e 2 HMR effettivi nei nuovi stati. Verificati: pulsante assente prima della vittoria, permanenza dell'avatar, attivazione tramite tastiera, callback unico, persistenza invariata, console nascosta non focalizzabile, reset nelle tre fasi di ritorno, movimento ridotto, resize, sospensione e destroy. La misura del ritorno a **390 × 844** rileva **CLS 0**; contrasto dei testi e del pulsante primario almeno **4,5:1**, ordine di Tab corretto e controlli raggiungibili anche con testo al 200%. Le sei viewport ordinarie non presentano scrolling né elementi richiesti fuori dalla viewport.

Le regressioni comprendono copertina, matricola, firma, apertura 3D, navigazione, introduzione, quiz e sua persistenza in development/produzione, arcade, raccolta, console, pickup, avatar, sprite, vittoria, lifecycle e HMR. Alcune esecuzioni dell'introduzione e della persistenza development si sono interrotte per timeout dell'harness CDP; Chrome headless ha segnalato errori del display link/backend grafico. Le suite sono state ripetute con asserzioni invariate; introduzione e quiz hanno completato le prove con rendering software (`--disable-gpu --disable-gpu-vsync`), e la persistenza development è passata alla ripetizione. I log delle esecuzioni interrotte sono conservati separatamente dai risultati conclusivi. Non sono stati modificati il codice delle scene interessate o i loro criteri di verifica.

Ripetute **1000 simulazioni dello spawn iniziale** e **1000 partite logiche complete**: tutte valide, nessun fallback, percorso ottimale iniziale medio 23,619 tile, distanza finale media 11,966 e percorso completo medio 36,499 tile. Gli hash confermano che modelli arcade, mappa/BFS, spawn, movimento, renderer, sprite, avatar, console e timeline/configurazione della vittoria da 4000 ms sono inalterati. I moduli temporaneamente modificati dalle prove HMR sono stati ripristinati esattamente.

Revisionati i quattro screenshot nuovi a 390 × 844; i **62 screenshot storici** sono stati ripristinati e verificati byte per byte. Confermata l'esclusione del verbale e della nuova transizione dai bundle JS/CSS di produzione. Nessuna nuova dipendenza, modifica GitHub, persistenza arcade o commit automatico. I processi temporanei usati per le verifiche sono stati chiusi; nessun development server preesistente dell'utente è stato arrestato. Rimane il limite delle verifiche emulate, senza dispositivi o screen reader reali.


## STEP 10.6 — Capitolo II integrato, checkpoint e verifica finale

### Architettura e accesso

`chapter-02.js` espone la pagina introduttiva e l’adattatore tra il motore di navigazione e `createArcadeExperience()` (`arcade-experience.js`). Quest’ultimo contiene il montaggio condiviso di console, modello, controller, renderer, inventario, pickup, presentazione della vittoria e verbale. `arcade-preview.js` è ora un involucro development con Ricomincia e debug: non esiste una seconda implementazione del gioco. La storia non crea reset, output tecnici o scorciatoie di vittoria.

Il registro conserva `chapter-02-01` come ID stabile dell’introduzione e aggiunge `chapter-02-game` per l’intero ciclo interattivo. La seconda prova è raggiungibile soltanto passando dal verbale del Capitolo I; il quiz deve risultare effettivamente confermato nel suo servizio di progressione. Un record del quiz mancante o corrotto revoca gli sblocchi successivi, preservando l’introduzione. Gli ID e i progressi validi degli STEP 07–09 restano compatibili.

La pagina introduttiva riutilizza il componente narrativo, le animazioni SVG e i font delle pagine interne. I contenuti richiesti, l’illustrazione originale della console e l’azione INIZIA LA PROVA sono configurati in `src/config/chapter-02.js` e `src/chapters/introduction/illustrations.js`. Non viene rivelata la natura dell’obiettivo finale. La transizione usa il medesimo `page-transition.js`: **400 ms** per l’uscita accademica, **400 ms** di sfondo arcade e **400 ms** di reveal console. `arcade-entry-animation.js` aggiunge i tween alla timeline coordinata; il controller si attiva soltanto al termine. I tre token `--duration-arcade-entry-*` vengono letti in ms o s, anche dopo la minificazione CSS di produzione.

Le sequenze approvate restano invariate: **250 ms/tile**, pickup **200 + 1000 + 200 ms**, vittoria **4000 ms**, ritorno al verbale **1600 ms**. Con movimento ridotto l’ingresso e il ritorno sono immediati e i checkpoint della vittoria mostrano direttamente il risultato definitivo.

### Persistenza: checkpoint, non salvataggio della partita

Si usa ancora **`graduation-story:progress:v1`**, schema generale versione 1, con un’estensione opzionale e autonomamente versionata:

```json
{
  "version": 1,
  "currentScene": "chapter-02-game",
  "completed": ["cover", "introduction-01", "introduction-02", "introduction-03", "introduction-04", "chapter-01-01", "chapter-01-quiz", "chapter-01-result", "chapter-02-01"],
  "unlocked": ["cover", "introduction-01", "introduction-02", "introduction-03", "introduction-04", "chapter-01-01", "chapter-01-quiz", "chapter-01-result", "chapter-02-01", "chapter-02-game"],
  "status": "in-progress",
  "chapterStates": { "chapter-02": { "version": 1, "checkpoint": "VICTORY_READY" } }
}
```

| Checkpoint | Momento di registrazione | Ripristino |
| --- | --- | --- |
| INTRODUCTION | Accesso alla pagina introduttiva | Pagina accademica con Inizia la prova |
| GAMEPLAY | Ingresso nel minigioco | Nuova partita valida, inventario 0/3 |
| VICTORY_READY | Raccolta reale del tocco, prima della presentazione | Avatar dettagliato, tocco indossato, 4/4 e Continua; nessun nuovo evento victory |
| CHAPTER_RESULTS | Ritorno accademico completato | Verbale direttamente disponibile |
| COMPLETED | Pressione di Prosegui | Indice con Capitolo II completato |

`chapter-02-checkpoint.js` valida e normalizza l’estensione; la navigazione ammette soltanto avanzamenti coerenti e riserva COMPLETED a `completeScene()`. Le estensioni assenti o incompatibili vengono ricostruite dai soli ID già validati; dati aggiuntivi non autorizzati sono eliminati dalla whitelist. Un checkpoint impossibile non apre un capitolo bloccato. Non vengono salvati nomi, matricola, risposte, coordinate, direzioni, spawn o stato per-frame. Il quiz mantiene la sua chiave versionata esistente; non esiste una chiave arcade separata.

`model.restoreCompleted()` è un percorso esplicito, valido soltanto prima dell’avvio e per checkpoint conclusivi: ricostruisce inventario completo e stato logico COMPLETED senza movimenti, raccolte simulate o emissione di victory. `arcade-presentation.restore()` e `outcome.restore()` ripristinano separatamente la presentazione. Il caricamento tardivo dell’immagine dettagliata aggiorna anche la vittoria statica recuperata. Un refresh durante il ritorno non ancora concluso recupera l’ultimo checkpoint confermato, VICTORY_READY. Storage negato mantiene l’esperienza in memoria, senza impedire l’avanzamento. Il reset iniziale elimina soltanto le chiavi del progetto.

### Completamento, consultazione e lifecycle

L’evento `victory` mantiene il suo significato logico. Il callback `onChapterComplete({ chapterId: 'chapter-02', status: 'completed' })` completa invece la scena narrativa soltanto dopo Prosegui, una sola volta. Il motore conserva tutti i progressi precedenti e rende il Capitolo III idoneo ma **non disponibile**. Non viene renderizzata una pagina vuota né creata una destinazione fittizia.

Poiché il progetto non aveva un indice, `chapter-index.js` fornisce una conclusione accademica minimale con i soli capitoli implementati e sbloccati. Le selezioni passano attraverso `navigation.goTo()`, che rifiuta scene indisponibili o non sbloccate. Il Capitolo II già completato si consulta dal verbale; Prosegui non emette nuovamente il callback e Indice consente di tornare alla situazione completata. Nessun nuovo motore di routing o archivio.

Indietro permette di uscire dalla console senza salvare movimenti; al rientro una partita incompleta ricomincia, mentre una vittoria conserva il checkpoint. `scene-container` invalida il contesto uscente prima della transizione, per impedire scritture e callback obsolete; il controller viene sospeso all’uscita e distrutto al cambio scena. Anche il passaggio interno all’indice distrugge renderer, sottoscrizioni, timeline, listener e controlli arcade. Visibility/freeze conserva le regole già approvate: gameplay richiede ripresa intenzionale, presentazioni concluse logicamente riprendono soltanto la propria timeline. HMR usa lo stesso ripristino dei checkpoint dopo il reload, senza duplicare istanze.

### Deployment e verifiche riproducibili

Gli asset locali usano `import.meta.env.BASE_URL`, incluso l’avatar 32 px e lo stemma della copertina; avatar dettagliato e font restano locali. La stessa build funziona sotto `/graduation-story-test/`, senza URL specifici di localhost nel codice applicativo. È una verifica locale, non un deployment. In produzione viene incluso il gioco condiviso, mentre moduli e controlli delle tre preview rimangono esclusi tramite `import.meta.env.DEV`.

URL dopo `npm run dev`: esperienza principale `http://localhost:5173/`, Design System `?design=1`, navigazione `?navigation=1`, arcade `?arcade=1` (debug opzionale `&debug=1`). La preview arcade non legge né scrive i progressi della storia. La preview navigazione mantiene la propria chiave isolata.

Oltre ai comandi e alle regressioni dei sottostep precedenti, le nuove suite sono:

```sh
node --test
node tests/browser/chapter-02-story.mjs
node tests/browser/chapter-02-checkpoints.mjs
node tests/browser/chapter-02-navigation-lifecycle.mjs
node tests/browser/chapter-02-accessibility.mjs
node tests/browser/chapter-02-storage-denied.mjs
NATIVE_STORY=1 NATIVE_PORT=5176 node tests/browser/native-fixture.mjs
node tests/browser/chapter-02-story-lifecycle.mjs
node tests/browser/chapter-02-story-hmr.mjs
npm run build -- --base=/graduation-story-test/ --outDir=/tmp/graduation-story-base
```

Le suite CDP richiedono Chrome isolato con porta 9223 (configurabile con `ARCADE_CDP`); la suite E2E accetta `STORY_URL` e `STORY_SCREENSHOTS=0`. Il fixture nativo evita i reload del client Vite durante freeze reali. Eseguire HMR isolatamente e soltanto dopo le altre suite development: modifica temporaneamente il modulo condiviso, poi ne ripristina esattamente il contenuto.

Il percorso E2E non precarica progressi: compila realmente la copertina, attende matricola/firma/apertura, percorre l’introduzione, conferma tutti i quesiti e raccoglie realmente gli oggetti tramite il D-pad. I test checkpoint usano invece record coerenti del Capitolo I per isolare ripristino e sei viewport; non sono conteggiati come sostituti del percorso completo. Il driver osserva soltanto il rendering Canvas per pianificare i comandi e non chiama API di vittoria o raccolta artificiali. Sono misurati documento, bounding box, controlli, fasi intermedie e pixel della carta, non soltanto l’assenza di scrollbar.

Screenshot integrati a 390 × 844: [introduzione](docs/screenshots/chapter-02-intro-mobile.png), [gameplay](docs/screenshots/chapter-02-integrated-gameplay.png), [vittoria](docs/screenshots/chapter-02-integrated-victory.png), [verbale](docs/screenshots/chapter-02-integrated-results.png), [indice completato](docs/screenshots/chapter-02-navigation-completed.png). Le immagini storiche sono conservate.

Restano esclusi contenuti del Capitolo III, salvataggi delle singole partite, audio e deployment. Le verifiche Chrome/CDP emulate non certificano Safari iOS, Chrome Android o screen reader su dispositivi fisici.


### Risultati delle verifiche STEP 10.6 — 11 dicembre 2026

- **121/121 test unitari** superati, inclusi 11 nuovi test di integrazione, progressione, checkpoint, migrazione, storage negato, ripristino silenzioso e idempotenza.
- **1000/1000 spawn iniziali validi**, nessun fallback: percorso ottimale di raccolta minimo 20, medio **23,619**, massimo 33 tile.
- **1000/1000 partite logiche valide**, nessun fallback finale: distanza del tocco minima 10, media **11,966**, massima 16 tile. Strategia simulata: oggetto iniziale non raccolto più vicino, percorsi BFS stabili e raccolte automatiche, poi percorso minimo al tocco. Percorso totale minimo 30, medio **36,499**, massimo 52 tile; tempo di solo movimento a 250 ms/tile: 7,5 / **9,12475** / 13 secondi. Questi tempi escludono reveal, pause e decisioni e non stimano la durata reale di una partita umana.
- E2E completo reale a **390 × 844**, sia development sia produzione sotto `/graduation-story-test/`: copertina, matricola, firma, apertura, quattro pagine introduttive, cinque quesiti, 30 e lode, Capitolo II, quattro raccolte, laurea, Continua, verbale, Prosegui, indice completato e refresh. Sei gruppi di asserzioni per esecuzione; il controllo del layout shift in development resta sotto 0,01.
- **17 controlli checkpoint/layout**: percorso arcade reale nelle sei viewport, refresh prima/durante/dopo gameplay e vittoria, durante ritorno, nel verbale e dopo completamento; consultazione, movimento ridotto, quiz corrotto e reset selettivo.
- **4 controlli lifecycle nativo della storia**, **4 controlli di navigazione/cleanup**, un controllo dedicato di focus/target/albero accessibile e un percorso completo con LocalStorage totalmente negato. Indice leggibile senza overflow orizzontale anche con testo al 200%; lo scrolling accessibile resta consentito.
- Build root e build con base path completate. Verificati caricamento dei due avatar, stemma SVG, font WOFF2 e moduli dal prefisso corretto; gioco condiviso presente in produzione, controlli delle preview esclusi.

Durante la verifica sono emersi e sono stati corretti due problemi dell’integrazione: interpretazione dei token minificati `.4s` nella nuova transizione e sovrapposizione dello sfondo arcade alla carta del verbale. La transizione corretta misura circa **1,23 s** sia in development sia in produzione; un controllo dei pixel dello screenshot ora verifica esplicitamente che la carta sia realmente visibile.

Una prima esecuzione dell’apertura è terminata per timeout dell’harness di tracciatura (14 s); la ripetizione integrale isolata ha superato 22 controlli, senza modifiche alla copertina o alle asserzioni. Una prova HMR del verbale ha avuto un **timeout CDP `Page.captureScreenshot` (45 s)** ed è stata ripetuta su un browser separato. I risultati interrotti sono mantenuti separati da quelli conclusivi. Il driver dei nuovi E2E è stato corretto per separare i comandi del quiz su frame distinti e osservare correttamente il movimento ridotto discreto; non sono stati rimossi i blocchi anti doppio invio o alterate le regole del gioco.


Conclusione: **333 controlli browser/CDP superati** (288 regressioni precedenti + 45 nuovi gruppi di verifica). I nuovi controlli includono 6 HMR reali nei checkpoint della storia; i 9 HMR delle preview sono stati rieseguiti. La ripetizione del verbale dopo il timeout CDP è passata con entrambe le asserzioni HMR. I tentativi interrotti non sono inclusi nel totale.

Superati inoltre controllo sintattico di **131 file JavaScript/MJS**, `git diff --check` e verifica degli hash di 11 file protetti: mappa, spawn iniziale/finale, movimento/game loop, sprite, asset avatar, console CSS e timeline/configurazione di vittoria. I 5 moduli toccati temporaneamente dai test HMR sono stati ripristinati esattamente. Revisionati visivamente i 5 screenshot integrati; **66 immagini storiche** conservate byte per byte.

Chiusi tutti i server e browser temporanei avviati per i test e verificate le porte libere; nessun server preesistente dell’utente arrestato. Nessuna nuova dipendenza, modifica GitHub, pubblicazione o commit. STEP 10 completato; nessun contenuto dello STEP 11 implementato.

### File creati e modificati nello STEP 10.6

Creati:

```text
docs/screenshots/chapter-02-integrated-gameplay.png
docs/screenshots/chapter-02-integrated-results.png
docs/screenshots/chapter-02-integrated-victory.png
docs/screenshots/chapter-02-intro-mobile.png
docs/screenshots/chapter-02-navigation-completed.png
src/animations/arcade-entry-animation.js
src/chapters/chapter-02/arcade-experience.js
src/chapters/chapter-02/chapter-02-checkpoint.js
src/chapters/chapter-02/chapter-02.css
src/chapters/chapter-02/chapter-02.js
src/chapters/chapter-02/chapter-index.js
tests/browser/arcade-production-contract.mjs
tests/browser/chapter-02-accessibility.mjs
tests/browser/chapter-02-checkpoints.mjs
tests/browser/chapter-02-fixture.mjs
tests/browser/chapter-02-navigation-lifecycle.mjs
tests/browser/chapter-02-storage-denied.mjs
tests/browser/chapter-02-story-hmr.mjs
tests/browser/chapter-02-story-lifecycle.mjs
tests/browser/chapter-02-story.mjs
tests/browser/story-arcade-journey.mjs
tests/browser/story-first-chapter.mjs
tests/chapter-02-integration.test.js
tests/helpers/chapter-02-progress.js
```

Modificati:

```text
README.md
src/animations/page-transition.js
src/chapters/chapter-02/arcade-avatar.js
src/chapters/chapter-02/arcade-collectibles.js
src/chapters/chapter-02/arcade-controller.js
src/chapters/chapter-02/arcade-model.js
src/chapters/chapter-02/arcade-presentation.js
src/chapters/chapter-02/chapter-02-results.css
src/chapters/cover/cover-view.js
src/chapters/introduction/illustrations.js
src/components/arcade-outcome/arcade-outcome.js
src/components/arcade-preview/arcade-preview.js
src/components/inventory/inventory.js
src/components/scene-container/scene-container.js
src/components/victory-overlay/victory-overlay.js
src/config/chapter-02.js
src/config/chapters.js
src/services/navigation.js
src/services/progress.js
src/services/story.js
src/styles/variables.css
tests/browser/arcade.mjs
tests/browser/collectibles.mjs
tests/browser/console.mjs
tests/browser/native-fixture.mjs
tests/browser/quiz.mjs
tests/introduction.test.js
```

## STEP 11.1 — Risultati sperimentali (preview isolata)

Le prime due scene del Capitolo III sono disponibili soltanto in development a **http://localhost:5173/?results=1** (`npm run dev`). Il Capitolo III resta indisponibile nel registro principale fino allo STEP 11.4; nessuna modifica ai progressi della storia, al quiz o all’arcade.

- `src/config/chapter-03.js`: contenuti delle scene `chapter-03-01` e `chapter-03-02`, risultati delle singole prove, testi dei controlli ed evidenze dimostrative della preview.
- `src/chapters/chapter-03/chapter-03.js` e `.css`: factory condivisa delle pagine, basata su `createInsidePage`, simbolo SVG originale, introduzione e due sezioni accademiche dei risultati. Nessuna fotografia o scena futura.
- `src/animations/results-reveal.js`: reveal aggiunto alla timeline di `page-transition`, senza clock concorrente. Token `--duration-results-reveal: 1500ms`; i gruppi compaiono progressivamente per 1500 ms (500 ms per gruppo, stagger distribuito su 1000 ms). Al cambio pagina si aggiungono i 300 ms di uscita già esistenti. Con movimento ridotto i contenuti appaiono direttamente. Visibility/freeze sospendono il reveal; destroy elimina listener e tween.
- `src/components/results-preview.js`: usa `createNavigation` e `createSceneContainer` esistenti con registro locale e senza servizio di persistenza. PROSEGUI avanza manualmente, Indietro torna alla prima scena, Ripeti animazione rimonta la scena corrente e Ricomincia azzera la preview. Il secondo PROSEGUI comunica soltanto “Anteprima dei risultati completata.”; non esiste una destinazione fotografica fittizia.

Il rendering richiede `quizCompleted` e `arcadeCompleted` entrambi veri; per questo step la preview fornisce esplicitamente evidenze dimostrative. La futura integrazione dovrà fornire le condizioni effettive della progressione principale. **30 E LODE indica esclusivamente il risultato della prima prova sperimentale**, mai il voto ufficiale di laurea; non viene calcolato un voto complessivo.

La pagina mantiene carta avorio, font locali, ornamenti e massimo 480 px. La preview definisce autonomamente viewport dinamica e safe area, senza dipendere dagli stili caricati dalla copertina. Le altezze compatte riducono margini e decorazioni, conservando target di 44 px e consentendo lo scrolling per testo ingrandito.

Test dedicati: `node --test tests/results.test.js` e `node tests/browser/results.mjs` (Chrome isolato su porta 9223). La suite browser misura documento e bounding box sulle sei viewport, verifica navigazione/focus, feedback, storage invariato, movimento ridotto, reset, destroy e HMR con ripristino esatto del modulo. I tentativi iniziali hanno rilevato overflow a 320/375 px, corretti prima della ripetizione completa; una prima regressione copertina è stata interrotta da un reload Vite mentre la nuova preview veniva modificata ed è stata riavviata separatamente.

Screenshot a 390 × 844: [introduzione](docs/screenshots/chapter-03-introduction-mobile.png), [esito delle prove](docs/screenshots/chapter-03-experimental-results-mobile.png). Sono preservate tutte le immagini storiche. Verifiche emulate Chrome/CDP: Safari iOS, Android e screen reader fisici richiedono verifica su dispositivi reali. Nessuna nuova dipendenza, pubblicazione, modifica GitHub o commit automatico.

### Verifiche conclusive e recupero dopo interruzione

Evidenze recuperate e verificate nei log dello STEP 11.1: **123/123 test unitari**, **333 controlli browser/CDP preesistenti** e **13 nuovi controlli dei risultati**, tutti superati (**346 controlli browser complessivi**). Le ultime suite lifecycle e HMR erano terminate durante l’interruzione: sono stati verificati i rispettivi log e gli exit code, senza ripeterle inutilmente. Superati raccolta, console, pickup, avatar/sprite, tocco e vittoria, fallback/reset, navigazione, introduzione, quiz e persistenza development/produzione, firma, apertura 3D, 17 checkpoint del Capitolo II, E2E della storia e del base path, sospensione e HMR delle preview e della storia.

La suite nuova verifica le due scene nelle sei viewport, layout e target tattili, navigazione/focus, feedback, storage invariato, movimento ridotto/reset, destroy, sospensione simulata mediante evento di visibilità, testo al 200%, HMR reale e impossibilità di attivare `?results=1` in produzione. La sospensione simulata della nuova preview non equivale a una prova su dispositivo fisico; le regressioni precedenti comprendono anche freeze CDP su fixture compilati. Il Capitolo III è confermato indisponibile nel registro principale; nessuna scena fotografica è implementata.

Ripetute nello sviluppo **1000 simulazioni dello spawn e 1000 partite logiche**, tutte valide, senza fallback: percorso iniziale medio 23,619 tile, distanza finale media 11,966 e percorso completo medio 36,499 tile. Le evidenze già concluse non sono state rieseguite dopo il recupero.

Dopo il recupero sono stati completati l’audit dei log, una build finale di produzione, il controllo sintattico dei **137 file JS/MJS**, `git diff --check`, la revisione degli screenshot e il cleanup. La build sotto `/graduation-story-test/` e il relativo E2E erano già superati. La preview è esclusa dalla produzione, sia nei contenuti univoci del bundle sia nel controllo browser. Nessun errore JavaScript/console nelle suite conclusive. I tentativi iniziali interrotti o con overflow non sono conteggiati come successi; la riesecuzione integrale finale è passata. È stato inoltre corretto il contrasto del testo conclusivo, ereditato inizialmente dal tema scuro, aggiungendo un’asserzione dedicata.

**34 screenshot storici** rigenerati incidentalmente sono stati ripristinati selettivamente: ciascuna copia precedente ai test è stata confrontata byte per byte con `HEAD` prima della scrittura. Nessuna modifica intenzionale dell’utente è stata rimossa. Conservati i due nuovi PNG a 390 × 844; nessuno screenshot storico rimane nel diff. Tutti i server/browser temporanei dello step sono stati chiusi; nessun processo preesistente dell’utente è stato arrestato. I log di verifica restano fuori dal repository, separati dai profili e dalle build temporanee eliminabili.

Working tree finale: **12 file pertinenti allo STEP 11.1**, non committati. Modificati `README.md`, `src/main.js`, `src/styles/variables.css`; creati `src/config/chapter-03.js`, `src/chapters/chapter-03/chapter-03.js`, `src/chapters/chapter-03/chapter-03.css`, `src/animations/results-reveal.js`, `src/components/results-preview.js`, `tests/results.test.js`, `tests/browser/results.mjs` e i due screenshot del Capitolo III. Nessuna nuova dipendenza o funzionalità dello STEP 11.2.

## STEP 11.2 — Ricordi fotografici (preview development)

La preview `http://localhost:5173/?results=1` comprende ora le due scene approvate dei risultati e cinque ricordi: **Inizio del percorso**, **Impegno e studio**, **Voi due dentro il percorso**, **Crescita personale**, **Verso il traguardo**. Il Capitolo III rimane indisponibile nell’esperienza principale. Nessuna scena celebrativa, fotografia artificiale, didascalia o descrizione individuale è stata aggiunta.

### Configurazione e inserimento delle fotografie

`photographicMemories` in `src/config/chapter-03.js` contiene oggetti con ID stabili, titolo, `image: null`, `alt`, `fit: 'contain'` e `focalPosition: '50% 50%'`. `chapter03Sequence()` combina la configurazione con le prime due pagine senza alterarne i contenuti. Il numero dei ricordi e degli indicatori è dinamico.

La directory `public/assets/images/chapter-03/` contiene soltanto `.gitkeep`. Nomi suggeriti per le fotografie definitive: `memory-01.webp`, `memory-02.webp`, `memory-03.webp`, `memory-04.webp`, `memory-05.webp`; questi file non sono creati come falsi asset. Per inserire una fotografia basta aggiungere il file e aggiornare il relativo oggetto nella configurazione, per esempio:

```js
{
  id: 'chapter-03-memory-01',
  title: 'Inizio del percorso',
  image: 'assets/images/chapter-03/memory-01.webp',
  alt: 'Descrizione fedele della fotografia da inserire quando disponibile',
  fit: 'contain',
  focalPosition: '50% 50%',
}
```

Sostituire il testo alternativo con una descrizione reale, senza inventare contenuti. Se l’alt è vuoto, il titolo fornisce un fallback accessibile. `contain` conserva l’intera fotografia, anche orizzontale, senza deformazioni; `cover` è opzionale e può ritagliare l’immagine, usando `focalPosition` per scegliere l’inquadratura. Percorsi locali risolti tramite `import.meta.env.BASE_URL`, compatibili con un prefisso GitHub Pages; risorse esterne e traversal non sono accettati.

### Architettura, rendering e lifecycle

- `memory-images.js`: caricatore indipendente dalla scena, cache per istanza, una richiesta per percorso, gestione di errori/dimensioni invalide, preload della sola fotografia successiva disponibile. Destroy rimuove i callback pendenti e svuota la cache.
- `memory-scene.js` / `.css`: un unico renderer riutilizzabile basato su `createInsidePage`, titolo Cinzel, cornice avorio 3:4 con ombra discreta, placeholder CSS con simbolo fotografico SVG originale, contatore e indicatori non interattivi. La fotografia non ha didascalie. Un ResizeObserver dimensiona la cornice sullo spazio realmente disponibile e viene disconnesso al destroy; il caricamento delle immagini non modifica lo spazio riservato. Le risoluzioni tardive controllano che la scena sia ancora attiva.
- `memory-reveal.js`: tween aggiunti alla timeline esistente di `page-transition`, senza clock concorrente. Token `--duration-memory-reveal: 1400ms` e `--memory-reveal-scale: 1.025`; intestazione/titolo, cornice, zoom minimo e controlli appaiono in sequenza. Uscita riutilizzata da 300 ms, per 1700 ms complessivi tra fotografie. Visibility/freeze sospendono il reveal; destroy elimina listener e tween. Movimento ridotto: contenuti direttamente visibili, senza zoom.
- `results-preview.js`: stesso motore di navigazione in memoria, nessuna persistenza. Il secondo Prosegui entra nel primo ricordo; Indietro dalla prima fotografia torna a Esito delle prove. Dopo l’ultimo ricordo Prosegui mostra soltanto il feedback di completamento della preview. Ripeti animazione e Ricomincia rimangono controlli development. Nessun autoplay o percorso verso scene future.

Gli spazi decorativi e la cornice si adattano all’altezza dinamica, alla larghezza massima di 480 px e alle safe area. Target di almeno 44 px e focus sul nuovo articolo; con testo ingrandito resta consentito lo scorrimento accessibile. Gli indicatori visuali non sono pulsanti e lo stato non dipende dal solo colore.

### Verifiche e screenshot

Test: `tests/memories.test.js`, `tests/browser/memories.mjs`, `tests/browser/memories-lifecycle.mjs`; aggiornata la regressione `results.mjs` esclusivamente per il nuovo passaggio dalla seconda pagina al primo ricordo. Le immagini geometriche verticali/orizzontali dei test sono servite da un server HTTP temporaneo creato dalla suite, non salvate negli asset applicativi. I controlli comprendono tutte le sei viewport, caricamento reale, errori, preload, alt, cover/contain, posizione focale, frame stabile, reset, movimento ridotto, navigazione, focus, isolamento dello storage e produzione. Le suite HMR si eseguono isolate dopo le altre prove development.

Screenshot 390 × 844: [1](docs/screenshots/chapter-03-memory-01-mobile.png), [2](docs/screenshots/chapter-03-memory-02-mobile.png), [3](docs/screenshots/chapter-03-memory-03-mobile.png), [4](docs/screenshots/chapter-03-memory-04-mobile.png), [5](docs/screenshots/chapter-03-memory-05-mobile.png). Gli screenshot preesistenti vengono conservati prima dei test e ripristinati dalle copie esatte solo se rigenerati incidentalmente.

Le verifiche CDP sono emulate: non sostituiscono Safari iOS, Chrome Android e tecnologie assistive su dispositivi fisici. Le fotografie definitive non sono ancora disponibili; il comportamento fotografico è verificato con fixture geometriche temporanee. L’integrazione nella storia e la celebrazione restano agli step dedicati. Nessun deployment o commit automatico.

### Risultati effettivi STEP 11.2 — 13 dicembre 2026

- **127/127 test unitari** superati: tutti i precedenti e quattro nuovi gruppi per configurazione/ordine/titoli, numero dinamico delle scene, URL/base path, cache/fallback/destroy e navigazione ai limiti.
- **47 controlli browser/CDP** superati su questa versione di sviluppo: 16 della navigazione principale, 12 delle scene approvate e della loro integrazione, 13 fotografici e 6 di lifecycle/HMR. Verificate tutte le sei viewport richieste, con cinque screenshot a 390 × 844. La regressione fotografica esercita fotografie geometriche reali temporanee verticali e orizzontali, preload senza richieste duplicate, fitting, alt, punto focale e invarianza della geometria della cornice durante il caricamento. Il test aggiuntivo controllato verifica la risoluzione di un caricamento dopo destroy senza mutazioni della vecchia o nuova scena.
- Movimento ridotto, resize, testo al 200%, focus, pulsanti da 44 px, avanzamento manuale e invii multipli, reset, destroy durante reveal, sospensione simulata mediante evento di visibilità e HMR reale superati. La sospensione simulata non equivale a una verifica su dispositivo fisico.
- **1000/1000 spawn** e **1000/1000 partite logiche** validi nella suite unitaria, nessun fallback: percorso iniziale medio 23,619 tile, distanza finale media 11,966, percorso completo medio 36,499 tile. Le regressioni browser si concentrano sui moduli interessati del Capitolo III e sulla navigazione; non è riportata come rieseguita l’intera serie storica di 346 controlli.
- Build root e build sotto `/graduation-story-test/` completate; risoluzione dei percorsi fotografici sotto base path verificata unitariamente. Il Capitolo III resta non disponibile nella storia, la preview non è attivabile in produzione e i suoi contenuti sono assenti dai bundle di produzione. Non sono presenti errori JavaScript/console nelle esecuzioni conclusive. Controllo sintattico dei **143 file JS/MJS** e `git diff --check` superati.

La prima regressione dei risultati è scaduta perché il driver attendeva soltanto `.experimental-page`, mentre il nuovo terzo passaggio è una `.memory-page`: è stata aggiornata l’attesa e la suite completa è passata con le verifiche di contenuto approvato preservate. Due tentativi HMR hanno avuto un timeout CDP `Page.captureScreenshot` di 45 secondi durante il reload Vite. La cattura non viene più richiesta nella fase di reload; la ripetizione integrale finale ha superato tutti e sei i controlli, mantenendo le asserzioni di cleanup, stato e istanza unica. I tentativi interrotti non sono inclusi nei 47 successi. Il primo controllo amministrativo delle porte ha inoltre esaurito il tempo dell’autorevisione, senza un giudizio di pericolosità; l’avvio locale autorizzato è poi riuscito. L’accesso di rete locale non consentito nella sandbox è stato eseguito con il permesso necessario per i soli test.

Predisposte cinque voci esplicite nella configurazione per consentire di personalizzare indipendentemente tutti i campi. Evitato `Array.at()` nel componente, coerentemente con il target Safari 14 del progetto. Le fotografie definitive non sono ancora presenti; la qualità delle future immagini e la scelta dell’inquadratura vanno verificate quando disponibili.

Prima delle regressioni sono state salvate copie esatte di tutti gli screenshot esistenti. È stato ripristinato **un solo screenshot storico** rigenerato incidentalmente (`chapter-03-experimental-results-mobile.png`), verificando che la copia precedente ai test coincidesse con `HEAD`. Nessuna immagine storica rimane nel diff e nessuna modifica intenzionale dell’utente è stata rimossa. Conservati i cinque nuovi screenshot; nessun asset fotografico di test è entrato in `public/`. Chiusura limitata ai server e browser temporanei avviati per questo step, con conservazione dei log fuori dal repository. Nessuna modifica alle meccaniche di quiz/arcade, alla persistenza, alla configurazione GitHub, nessun deployment o commit.

## STEP 11.3 — Celebrazione finale (solo preview)

L’ottava scena, **Valutazione complessiva**, segue la quinta fotografia nella preview `http://localhost:5173/?results=1`. Mantiene invariati i contenuti delle sette pagine precedenti e presenta soltanto CAPITOLO III, il titolo, l’emblema, **DOTTORESSA**, il testo celebrativo e la frase conclusiva configurati. Non vengono aggiunti voti ufficiali, fotografie, didascalie, Conclusioni o altre destinazioni.

### Architettura e contenuti

- `celebrationScene` in `src/config/chapter-03.js`: ID stabile `chapter-03-celebration`, contenuti esatti e tipo della scena. `chapter03Sequence()` aggiunge la celebrazione dopo i ricordi configurati, mantenendo dinamico il loro numero.
- `src/chapters/chapter-03/celebration-scene.js` / `.css`: renderer dedicato basato su `createInsidePage`, tipografia Cinzel/Cormorant, carta avorio, due divisori e composizione verticale entro 480 px. La scritta celebrativa è dorata con contrasto da testo; l’oro attenuato rimane per le decorazioni. Padding ed emblema si comprimono prima di sacrificare la leggibilità; il testo ingrandito conserva lo scorrimento accessibile.
- `academic-emblem.js`: SVG originale trasparente, corona simmetrica con rami speculari, tocco centrale, due anelli sottili e piccoli ornamenti. Gruppi `laurel`, `ornaments` e `cap` separati per la timeline. SVG decorativo con `aria-hidden` e non focalizzabile, senza loghi o asset esterni.
- `src/animations/celebration-reveal.js`: aggiunge il reveal alla timeline già posseduta da `page-transition`, senza avviare un clock indipendente. Le dimensioni del contenuto sono riservate prima della comparsa; il pulsante Indietro ha un posto riservato durante il reveal, evitando spostamenti quando diventa attivo.
- `chapter-completion.js`: guardia narrativa in memoria, separata da SVG e GSAP, senza scritture nello storage.

Testi: “Alla luce dei risultati ottenuti, del percorso affrontato e della determinazione dimostrata, non resta che celebrare il traguardo raggiunto.” e “Eppure, le conclusioni di questa tesi devono ancora essere scritte.” Nessun ulteriore paragrafo narrativo è introdotto.

### Timeline e lifecycle

| Fase | Intervallo | Effetto |
| --- | --- | --- |
| Intestazione e titolo | 0–400 ms | Dissolvenza |
| Alloro e anelli | 400–1200 ms | Disegno progressivo dei tratti SVG |
| Tocco | 1200–1600 ms | Dissolvenza |
| DOTTORESSA | 1600–2300 ms | Reveal con maschera CSS inset e opacità |
| Testi e divisore | 2300–2800 ms | Dissolvenza |
| Controlli | 2800–3200 ms | Dissolvenza |

I sei token `--celebration-heading`, `--celebration-laurel`, `--celebration-cap`, `--celebration-distinction`, `--celebration-text`, `--celebration-controls` sono centralizzati in `variables.css`. La durata di ingresso è **3200 ms**, preceduta dall’uscita esistente di **300 ms**. I tratti tornano normali e la maschera viene rimossa al termine; tutti gli elementi rimangono visibili senza autoplay o animazioni perpetue.

La preferenza di movimento ridotto è gestita dal coordinatore esistente: composizione completa direttamente visibile, senza disegno progressivo o maschera animata. Visibility/freeze sospendono la timeline; il ritorno riprende la sola presentazione. Destroy rimuove listener, tween e riferimenti alla timeline; il coordinatore invalida le transizioni obsolete. Non sono introdotti musica, suoni, flash, coriandoli o particelle.

### Navigazione e callback

Dalla quinta fotografia Prosegui entra nella celebrazione; Indietro torna alla stessa fotografia. Ripeti animazione rimonta il reveal senza emettere un completamento aggiuntivo; Ricomincia azzera l’intera preview e apre un nuovo ciclo. I controlli restano inerti durante la transizione e le richieste concorrenti vengono ignorate.

`mountResultsPreview(root, { onChapterComplete })` accetta il callback:

```js
onChapterComplete({ chapterId: 'chapter-03', status: 'completed' })
```

Il callback viene chiamato **soltanto dopo Prosegui nella celebrazione completamente rivelata**, una volta per ciclo. La conclusione della timeline non lo emette. Tornare indietro e rientrare oppure ripetere l’animazione non riemette l’evento; Ricomincia consente un nuovo completamento. Il feedback resta esclusivo della preview. Il callback non scrive localStorage, non modifica la progressione principale e non sblocca le Conclusioni: l’integrazione appartiene allo STEP 11.4.

Test dedicati: `tests/celebration.test.js`, `tests/browser/celebration.mjs`, `tests/browser/celebration-lifecycle.mjs`. Le regressioni delle memorie sono aggiornate per verificare il passaggio dalla quinta fotografia alla nuova ottava scena, mantenendo le asserzioni su titoli, placeholder, immagini e assenza di didascalie.

Screenshot 390 × 844: [emblema durante il reveal](docs/screenshots/chapter-03-celebration-emblem.png), [composizione finale](docs/screenshots/chapter-03-celebration-mobile.png), [completamento preview](docs/screenshots/chapter-03-completed-preview.png). Le immagini storiche sono conservate prima delle regressioni; vengono ripristinate soltanto quelle rigenerate incidentalmente.

### Risultati effettivi STEP 11.3 — 13 dicembre 2026

- **130/130 test unitari** superati: tutti i precedenti e tre nuovi gruppi per contenuti esatti/ordine delle otto scene, guardia del callback e navigazione dall’ultima foto, ritorno e limiti. Capitolo III confermato indisponibile nel registro principale.
- **61 controlli browser/CDP pertinenti** superati: 16 navigazione principale, 12 risultati, 13 ricordi, 6 lifecycle delle memorie, 10 celebrazione e 4 lifecycle celebrativo. Le sei viewport richieste sono verificate con transizione reale, fasi intermedie di tocco/scritta/controlli, scena finale permanente, callback assente prima di Prosegui, evento unico anche dopo ritorno/ripetizione e nuovo evento dopo Ricomincia. Verificati tastiera Tab/Invio/Spazio, focus, movimento ridotto, rimontaggio/destroy durante reveal, invii multipli, resize, testo al 200%, sospensione simulata, HMR reale durante la celebrazione e storage invariato. La sospensione simulata tramite evento di visibilità non sostituisce una prova su dispositivo fisico.
- Nessuno scrolling ordinario o contenuto necessario fuori dalla viewport nelle misure effettuate. Layout shift durante il reveal **inferiore a 0,01** in tutte le sei viewport; emblema e testi rimangono nella loro posizione finale. I controlli hanno spazio riservato prima dell’attivazione.
- **1000/1000 spawn** e **1000/1000 partite logiche** validi nella suite unitaria, nessun fallback. Percorso iniziale medio 23,619 tile, distanza finale media 11,966 e percorso completo medio 36,499 tile. Le regressioni browser si concentrano sui moduli interessati del Capitolo III e sulla navigazione, senza riportare come rieseguite suite arcade non interessate.
- Build root e sotto `/graduation-story-test/` completate, controllo sintattico dei **150 file JS/MJS** e `git diff --check` superati. Preview non attivabile in produzione e contenuti celebrativi esclusi dai bundle; nessun errore JavaScript/console nelle esecuzioni conclusive.

La prima esecuzione celebrativa ha rilevato **6 pixel di overflow a 1440 × 900**: il padding della sola nuova pagina è stato ridotto usando i token esistenti, e la suite completa è stata ripetuta con successo. È stato inoltre riservato il posto di Indietro prima del reveal per evitare lo spostamento dei controlli quando diventano attivi. I cinque gruppi completati prima dell’asserzione iniziale non sono conteggiati due volte nei 61 successi. Non sono state rimosse asserzioni per nascondere regressioni.

Revisionati visivamente i tre screenshot nuovi, tutti **390 × 844**. Dalle copie precedenti alle regressioni sono stati ripristinati selettivamente **2 screenshot storici** rigenerati incidentalmente, dopo confronto byte per byte con `HEAD`; tutti i **78 screenshot preesistenti** sono identici alle copie iniziali. Nessuna modifica intenzionale dell’utente rimossa. I moduli modificati temporaneamente da HMR sono ripristinati esattamente; server e browser di test sono chiusi al termine, conservando i log fuori dal repository.

Limiti: verifiche emulate Chrome/CDP, senza Safari iOS, Chrome Android o screen reader su dispositivi fisici. Le fotografie rimangono placeholder configurabili. L’ottava scena e il callback esistono soltanto nella preview; l’integrazione nella storia è riservata allo STEP 11.4. Nessuna nuova dipendenza, modifica a quiz/arcade o persistenza principale, nessuna implementazione delle Conclusioni, nessun deployment o commit.

File creati: `src/chapters/chapter-03/academic-emblem.js`, `chapter-completion.js`, `celebration-scene.js`, `celebration-scene.css`; `src/animations/celebration-reveal.js`; `tests/celebration.test.js`, `tests/browser/celebration.mjs`, `tests/browser/celebration-lifecycle.mjs`; i tre screenshot celebrativi. File modificati: `src/config/chapter-03.js`, `src/components/results-preview.js`, `src/styles/variables.css`, `tests/memories.test.js`, `tests/browser/memories.mjs` e `README.md`. Working tree dello step: **6 file modificati e 11 nuovi**, senza commit.

## STEP 11.4 — Integrazione e checkpoint del Capitolo III

Il Capitolo III è ora parte della storia e della build di produzione. `chapter-03-experience.js` seleziona gli stessi renderer dei risultati, delle fotografie e della celebrazione utilizzati dalla preview. `chapter-03-story.js` adatta questi componenti al motore principale; `results-preview.js` aggiunge esclusivamente evidenze dimostrative, ripetizione, reset e feedback di sviluppo. Non esiste un secondo motore per la storia: tutte le otto scene sono registrate in `config/chapters.js` e usano `navigation.next()`, `previous()` e `goTo()`.

### Progressione ed evidenze

Il completamento narrativo del Capitolo II, registrato soltanto dopo **Prosegui nel verbale**, sblocca la prima scena del Capitolo III e avvia la normale transizione accademica. La sola vittoria arcade o il checkpoint `CHAPTER_RESULTS` non autorizzano l’accesso. L’indice mostra soltanto capitoli disponibili e sbloccati, con il rispettivo stato; comprende ora il Capitolo III.

`chapter-03-evidence.js` legge gli ID completati `chapter-01-quiz` e `chapter-02-game`. Da queste evidenze derivano gli esiti deterministici previsti dalle regole: **30 E LODE** per il quiz, **SUPERATA** e **4/4** per la prova arcade. Non sono salvati nuovi punteggi, tempi o statistiche personali e il voto del quiz non è un voto ufficiale di laurea. La riconciliazione preesistente del quiz impedisce di utilizzare progressi narrativi successivi senza il relativo completamento funzionale.

### Persistenza e ripristino

Si mantiene la chiave e lo schema principale **`graduation-story:progress:v1`**, con una estensione opzionale versione 1 in `chapterStates`. Il checkpoint confermato è sempre `currentScene`, con ID stabili:

- `chapter-03-01`, `chapter-03-02`;
- `chapter-03-memory-01` … `chapter-03-memory-05`;
- `chapter-03-celebration`.

Il motore aggiorna scena corrente, completamenti e sblocchi soltanto dopo la conclusione effettiva del rendering/transizione. Durante l’ingresso nella celebrazione può salvare separatamente `chapterStates['chapter-03'] = { version: 1, presentation: 'CELEBRATION' }`: indica una presentazione interrotta, senza anticipare l’ID confermato né segnare il capitolo completato. Alla ripresa, questo intento validato porta alla composizione finale della celebrazione, senza riprodurne i 3200 ms; il nuovo ID viene confermato soltanto dopo il rendering riuscito. L’intento viene consumato al checkpoint effettivo: tornando indietro alla quinta fotografia, il refresh conserva la fotografia.

Non si memorizzano immagini, dati personali, posizioni, indici numerici delle fotografie o stato delle timeline. Le scritture avvengono per eventi narrativi, mai per frame. Il caricamento dei vecchi progressi STEP 10 con Capitolo II completato aggiunge lo sblocco della prima scena III senza cancellare i capitoli precedenti. Un ID rimosso/sconosciuto nel suffisso III, con prefisso precedente valido, riparte deterministicamente dalla prima scena III, conservando il completamento delle prove; se tutte le scene note risultano già completate, conserva il completamento del capitolo. La normalizzazione è inizialmente in memoria e viene persistita al successivo avanzamento valido. Record incoerenti nel prefisso, JSON corrotto o versioni incompatibili sono ignorati secondo il comportamento già esistente. Storage negato consente di continuare in memoria.

La prima visita mostra la scena introduttiva; le visite in corso ripristinano l’ultima scena valida. Il ripristino della celebrazione mostra direttamente la composizione definitiva e rende utilizzabile Prosegui. Un capitolo già completato apre l’indice; la consultazione delle sue scene conserva i completamenti e consente di tornare all’indice dalla celebrazione.

### Completamento, transizioni e lifecycle

Il gate condiviso `createChapterCompletion` emette `onChapterComplete({ chapterId: 'chapter-03', status: 'completed' })` soltanto dopo Prosegui nella celebrazione pronta. L’adattatore principale usa `completeScene()` e torna all’indice, con guardie contro richieste duplicate e istanze obsolete. Il termine della timeline non completa il capitolo. Le Conclusioni risultano narrativamente idonee ma restano **non disponibili**: nessun componente, pagina vuota o collegamento fittizio viene creato.

Rimangono invariati i reveal approvati: risultati **1500 ms**, fotografie **1400 ms**, celebrazione **3200 ms**, uscita accademica **300 ms**. Un’unica timeline del coordinatore contiene il reveal della scena; il ripristino statico termina direttamente senza avviare una timeline vuota. Movimento ridotto mostra subito i contenuti. Focus e annunci passano alla pagina attiva; i controlli restano inerti durante la transizione. Le guardie di generazione impediscono salvataggi da pagine distrutte. La cache immagini appartiene all’istanza del capitolo e viene distrutta all’uscita, al reset o al destroy. Visibility/freeze sospendono i reveal, senza completamenti automatici. HMR usa il cleanup principale e ripristina i checkpoint.

### Fotografie, preview e deployment

I cinque titoli, placeholder, ID, cornici e contenuti approvati rimangono invariati, senza didascalie. Per inserire le fotografie basta aggiungere `memory-01.webp` … `memory-05.webp` in `public/assets/images/chapter-03/` e modificare `image`, `alt`, `fit` e `focalPosition` in `src/config/chapter-03.js`. `contain` resta il valore predefinito; `cover` è configurabile. Il loader mantiene cache per istanza, preload della fotografia successiva, fallback non bloccanti e protezione dai caricamenti tardivi. I percorsi locali sono risolti con `import.meta.env.BASE_URL`.

URL di sviluppo: `/` per la storia, `?results=1`, `?design=1`, `?navigation=1`, `?arcade=1` per le preview. Il ramo DEV esclude dalla produzione gli adattatori e i controlli dimostrativi; i contenuti e i renderer del Capitolo III sono ora inclusi per l’esperienza principale. La preview risultati non legge né scrive i progressi principali. Le build root e `/graduation-story-test/` non richiedono modifiche alla configurazione GitHub né deployment.

### File e comandi di verifica dell’integrazione

Creati: `src/chapters/chapter-03/chapter-03-experience.js`, `chapter-03-evidence.js`, `chapter-03-story.js`; `tests/chapter-03-integration.test.js`; `tests/browser/chapter-03-integration.mjs`, `chapter-03-contract.mjs`, `chapter-03-story.mjs`; cinque screenshot integrati elencati sotto.

Modificati: `src/services/story.js`, `navigation.js`, `progress.js`; `src/config/chapters.js`, `chapter-02.js`, `chapter-03.js`; `src/components/scene-container/scene-container.js`, `results-preview.js`; `src/animations/page-transition.js`; `src/chapters/chapter-02/chapter-02.js`, `chapter-index.js`, `chapter-02.css`; `tests/results.test.js`, `celebration.test.js`, `introduction.test.js`, `chapter-02-integration.test.js`; `tests/browser/cdp.mjs`, `navigation.mjs`; `README.md`. I test precedenti sull’indisponibilità del Capitolo III sono aggiornati al nuovo contratto di disponibilità; restano le asserzioni sui blocchi dei capitoli futuri e si aggiungono quelle sull’accesso anticipato. Il parametro `CDP_ENDPOINT` consente di utilizzare un browser di test isolato anche per le suite con endpoint predefinito.

Con server development e browser CDP isolato su porta 9223, le nuove suite si eseguono con:

```sh
npm test
node tests/browser/chapter-03-integration.mjs
node tests/browser/chapter-03-contract.mjs
node tests/browser/chapter-03-story.mjs
```

Il controllo del contratto usa anche le preview locali di produzione su 4173 e 4175 (base `/graduation-story-test/`). Per verificare entrambi i bundle e creare/rimuovere le immagini geometriche temporanee del test, impostare `STORY_BASE_DIST` alla directory della seconda build. `STORY_URL` seleziona l’URL della storia nelle suite di integrazione/E2E e `STORY_SCREENSHOTS=0` evita la rigenerazione dei nuovi screenshot nel secondo percorso. Queste variabili riguardano soltanto i test, senza parametri o scorciatoie aggiunte all’applicazione.

Screenshot nuovi, tutti a **390 × 844**:

- [Introduzione integrata](docs/screenshots/chapter-03-integrated-introduction.png).
- [Evidenze effettive](docs/screenshots/chapter-03-integrated-results.png).
- [Ricordo con placeholder](docs/screenshots/chapter-03-integrated-memory.png).
- [Celebrazione integrata](docs/screenshots/chapter-03-integrated-celebration.png).
- [Indice con Capitolo III completato](docs/screenshots/chapter-03-navigation-completed.png).

### Risultati effettivi STEP 11.4 — 13 dicembre 2026

- **139/139 test unitari** superati: tutti i precedenti e nove nuovi gruppi dedicati a gate narrativo, evidenze, ID/checkpoint, migrazione, guardie delle istanze, intento celebrativo e completamento idempotente.
- **103 gruppi di controlli browser/CDP pertinenti** superati, senza contare due volte le ripetizioni: 16 navigazione, 12 risultati, 13 fotografie, 6 lifecycle delle fotografie, 10 celebrazione, 4 lifecycle celebrativo, 15 integrazione principale, 12 integrazione nella produzione sotto base path, 7 contratto/preview/deployment e 8 gruppi dei due percorsi E2E completi.
- I due E2E a **390 × 844**, in development e in produzione sotto `/graduation-story-test/`, percorrono realmente copertina, matricola/firma, apertura, introduzione, cinque conferme del quiz, 30 e lode, raccolte arcade dei tre oggetti e del tocco tramite D-pad, laurea, Continua, verbale II, Prosegui, tutte le otto scene III, completamento manuale, indice e refresh. Nessuna scorciatoia di vittoria o modifica diretta dei modelli nei percorsi E2E.
- Verificate tutte le otto scene e l’indice nelle sei viewport **320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1440 × 900**: scroll misurato assente, contenuti entro viewport, larghezza entro 480 px e target almeno 44 px. Layout shift osservato nelle scene integrate e nell’indice **inferiore a 0,01**. Le regressioni dei reveal verificano anche le fasi intermedie, non soltanto la composizione definitiva.
- Confermati refresh di ogni ID fotografico, celebrazione interrotta ripristinata statica, ritorno alla fotografia, consultazione di capitoli completati, vecchio indice dopo migrazione, blocco prima di Prosegui II, focus/tastiera, movimento ridotto, sospensione simulata, resize, destroy durante transizione e HMR reale. Le suite immagini usano geometrie SVG temporanee per contain/cover, alt/focal position, errori, callback tardivi e preload; un controllo aggiuntivo serve immagini verticali/orizzontali dalla build sotto base path. Le risorse temporanee sono rimosse, senza aggiungere fotografie agli asset.
- **1000/1000 spawn iniziali** e **1000/1000 partite logiche complete** validi nei test unitari, zero configurazioni invalide e zero fallback. Percorso iniziale medio **23,619** tile; distanza finale media **11,966**; percorso completo simulato medio **36,499** tile. Sono invariati mappa, spawn, movimento, collisioni, sprite, avatar e durate approvate; confronto byte per byte effettuato sui sorgenti e asset protetti.
- Build root e sotto base path completate. Sintassi dei **157 file JS/MJS** e `git diff --check` superati. Tutte le preview restano disponibili solo in development; controlli e fixture dimostrative sono assenti dai bundle di produzione. Nessun errore JavaScript/console nelle esecuzioni conclusive.

Durante lo sviluppo sono stati corretti l’overflow di 16 px del nuovo indice nella radice accademica, il blocco del ripristino statico causato da una timeline vuota e la conservazione nei bundle di due costanti preview inutilizzate (ora eliminabili dal bundler tramite annotazione PURE). L’intento celebrativo viene consumato per evitare che un refresh dopo Indietro salti dalla quinta fotografia alla celebrazione. Le asserzioni di layout, checkpoint e isolamento rimangono attive.

Le prime esecuzioni hanno inoltre richiesto correzioni dei soli selettori/attese del harness: montaggio della Navigation Preview, attesa dei font/primo paint nell’indice e polling HMR senza screenshot durante il reload. Un timeout CDP di `Page.captureScreenshot` durante HMR è documentato e il controllo ripetuto è superato. Un E2E eseguito mentre veniva corretta la configurazione del bundle è stato invalidato da HMR; i due percorsi finali, eseguiti a sorgenti stabili, sono entrambi superati. Le suite già concluse e non interessate da correzioni funzionali non sono state ripetute indiscriminatamente.

Prima delle regressioni sono stati copiati **81 screenshot storici**, verificati rispetto a `HEAD`. Ripristinati selettivamente **3 file** rigenerati incidentalmente (`chapter-03-celebration-emblem.png`, `chapter-03-experimental-results-mobile.png`, `chapter-03-memory-05-mobile.png`); tutti gli 81 rimangono identici byte per byte alle copie iniziali. I cinque screenshot integrati sono nuovi e sono stati revisionati visivamente. Nessuna modifica preesistente dell’utente era presente nel working tree iniziale.

Limiti: verifiche emulate su Chrome/CDP, senza prova su Safari iOS, Chrome Android o screen reader fisici; la sospensione tramite eventi simulati non equivale a un test di sistema operativo mobile. Le fotografie definitive restano da configurare. Le Conclusioni sono idonee ma non disponibili: nessun contenuto dello STEP 12 è implementato. Nessuna nuova dipendenza, modifica al quiz o alle meccaniche arcade, nessun deployment o commit.

Cleanup conclusivo: chiusi esclusivamente il server development, le due preview di produzione e il browser del profilo temporaneo avviati per queste verifiche; rimossi build sotto base path e profilo browser temporanei. Log e copie degli screenshot sono conservati fuori dal repository in `/private/tmp/step114/`. Working tree finale dello step: **19 file modificati e 12 nuovi** (3 moduli applicativi, 4 file di test e 5 screenshot), senza commit; tutti gli screenshot storici sono inalterati.

## STEP 12.1 — Introduzione e apertura della lettera

Preview di sviluppo: **http://localhost:5173/?conclusions=1**, dopo `npm run dev`. Il ramo `import.meta.env.DEV` in `main.js` importa il solo adattatore `components/conclusions-preview.js`; in produzione il parametro non attiva la preview. Il registro principale, la progressione e la persistenza restano invariati. Non sono presenti firma, scena conclusiva separata, lettera definitiva o paginazione.

### Architettura e contenuti

- `config/conclusions.js` centralizza i testi provvisori approvati, le etichette, i due ID locali (`conclusions-introduction`, `conclusions-envelope`) e i rapporti geometrici. L’introduzione presenta CONCLUSIONI, **Al termine di questo percorso**, i tre paragrafi richiesti e PROSEGUI; la seconda scena mostra **Una lettera per te**, **Da aprire con il cuore.** e APRI LA LETTERA.
- `chapters/conclusions/conclusions.js` coordina il componente condiviso attraverso `createNavigation` e `createSceneContainer` già disponibili, con un registro locale e senza servizio di persistenza. `conclusions-model.js` contiene soltanto lo stato della presentazione, indipendente da DOM e GSAP.
- `conclusions-page.js` riutilizza `createInsidePage`, i font locali e i controlli del Design System; `conclusions-introduction.js` aggiunge il libro aperto SVG originale e i paragrafi. `conclusions-reveal.js` aggiunge il reveal alla timeline del coordinatore, senza una seconda dissolvenza globale.
- `envelope.js` rende i livelli grafici; `envelope-layout.js` calcola la geometria a partire dalle dimensioni effettive dello spazio scenico. `envelope-scene.js` coordina stato, controlli, focus, observer e callback; `envelope-opening.js` possiede l’unica timeline di apertura.

### Busta, sigillo e livelli tridimensionali

La busta orizzontale mantiene il rapporto **1,6:1**. Corpo posteriore, ombra, pieghe anteriori, lembo triangolare, sigillo e foglio sono elementi indipendenti. La carta utilizza avorio, varianti chiare e bordi sottili; le pieghe SVG e le ombre suggeriscono lo spessore senza immagini esterne. Il lembo è un contenitore HTML con SVG interno: ruota tramite `rotateX` di **−180°**, con origine sul bordo superiore e prospettiva proporzionale alla larghezza della busta. La superficie senza testo resta visibile anche sul retro; il foglio usa backface nascosta. I livelli vengono riordinati nei punti di estrazione e ingrandimento.

`wax-seal.js` disegna un sigillo SVG borgogna con bordo leggermente irregolare, luce/ombra, due anelli impressi e un piccolo motivo geometrico a losanghe. Non contiene cuori, nomi, iniziali, loghi o simboli romantici espliciti. Il sigillo è indipendente dal lembo e può staccarsi senza frammenti o particelle.

Il medesimo foglio, inizialmente contenuto e coperto dalle pieghe, viene estratto, ingrandito e centrato. Il rapporto del foglio è **3:4** e la scala resta uniforme: nessuna deformazione. L’area `[data-letter-content]` rimane vuota. `mountConclusions(root, { onLetterReady })` espone `onLetterReady({ host })` quando il foglio è pronto: è un punto di inserimento futuro del componente della lettera, distinto da qualsiasi completamento narrativo e privo di scritture nello storage.

### Timeline e stati

Il reveal dell’introduzione dura **1500 ms**. Il passaggio alla busta riutilizza l’uscita accademica da **300 ms**, seguita dal reveal della nuova pagina. Nessun avanzamento è automatico.

| Apertura | Fase | Token |
| --- | --- | --- |
| 0–400 ms | Distacco lieve e dissolvenza del sigillo | `--duration-envelope-seal` |
| 400–1100 ms | Apertura tridimensionale del lembo | `--duration-envelope-flap` |
| 1100–1900 ms | Estrazione del foglio | `--duration-envelope-extract` |
| 1900–2600 ms | Ingrandimento e centratura | `--duration-envelope-center` |
| 2600–3000 ms | Dissolvenza della busta | `--duration-envelope-exit` |

I token sono in `styles/variables.css`, letti da `motion.js`; gli istanti di avvio sono derivati dalle durate. Il reveal della pagina e l’apertura non vengono eseguiti contemporaneamente. Il foglio finale resta visibile senza limiti di tempo; non esiste una destinazione successiva fittizia.

Flusso: **INTRODUCTION → ENVELOPE_CLOSED → ENVELOPE_OPENING → LETTER_READY**. Il modello rifiuta transizioni non valide e aperture multiple; APRI LA LETTERA è disabilitato durante la sequenza e nascosto al termine. Nella preview Ripeti apertura ripristina sigillo, lembo, foglio e ombre, poi esegue un nuovo ciclo intenzionale. Indietro torna all’introduzione; Ricomincia rimonta l’intera sequenza. Questi controlli di sviluppo non sono aggiunti alla storia principale. Il termine della timeline non completa alcun capitolo.

### Responsive, accessibilità e lifecycle

L’area usa viewport dinamica con fallback, safe area, composizione entro **480 px** e controlli da almeno **44 × 44 px**. Lo spazio dell’apertura viene riservato prima dell’avvio. La geometria misura l’area scenica e riduce busta/foglio preservandone i rapporti; le trasformazioni non modificano le dimensioni della pagina. Su schermi bassi si comprimono prima simbolo e spaziature. Lo scorrimento necessario al testo ingrandito resta consentito; non viene disabilitato lo zoom.

Con movimento ridotto il reveal è diretto e APRI LA LETTERA mostra subito il foglio definitivo. Un cambio della preferenza durante l’estrazione termina la presentazione senza riprodurla. Se manca il supporto 3D o la configurazione dell’animazione non è valida, resta disponibile lo stesso finale statico. Il focus raggiunge la pagina al cambio scena e il foglio pronto quando l’utente è rimasto sul comando di apertura. Il foglio è una regione con descrizione accessibile; busta e grafica decorativa non introducono controlli nascosti o focus trap. Il contenuto utente futuro non viene anticipato con testi personali inventati.

Visibility hidden, freeze e pagehide sospendono la timeline; il ritorno riprende soltanto la presentazione. Un ridimensionamento effettivo durante l’apertura ricalcola la geometria e stabilizza direttamente il foglio finale, evitando traiettorie sulla vecchia viewport. Questa scelta riguarda il resize: la sequenza ordinaria mantiene i **3000 ms** previsti.

Reset e destroy eliminano timeline, callback, observer e listener tramite AbortController; le generazioni invalidano operazioni obsolete. Uscendo durante l’apertura, il controller ferma la timeline senza far ricomparire la busta chiusa prima della dissolvenza della pagina. WeakMap per root e cleanup HMR evitano istanze duplicate. Nessun timer applicativo o animazione perpetua.

### File, test e screenshot

Creati: `src/config/conclusions.js`; `src/components/conclusions-preview.js`; `src/chapters/conclusions/conclusions.js`, `conclusions-model.js`, `conclusions-page.js`, `conclusions-introduction.js`, `conclusions.css`, `envelope.js`, `envelope-layout.js`, `envelope-scene.js`, `wax-seal.js`; `src/animations/conclusions-reveal.js`, `envelope-opening.js`; `tests/conclusions.test.js`, `tests/browser/conclusions.mjs`, `conclusions-lifecycle.mjs`; cinque screenshot. Modificati soltanto `src/main.js`, `src/styles/variables.css` e `README.md`.

Test dedicati, con i server development 5173, preview produzione 4173 e 4175 sotto `/graduation-story-test/`, e Chrome isolato su porta 9223:

```sh
npm run build
npm test
node tests/browser/conclusions.mjs
node tests/browser/conclusions-lifecycle.mjs
```

La variante `CONCLUSIONS_LIFECYCLE_TAIL=1` esegue soltanto la parte finale della suite di lifecycle per riprendere verifiche interrotte: cambio preferenza, destroy, HMR e assenza di accessi allo storage. Non rimuove le asserzioni della suite completa. Gli screenshot storici sono copiati prima delle regressioni; HMR viene eseguito isolato e ripristina esattamente il modulo modificato temporaneamente.

Screenshot nuovi a **390 × 844**: [introduzione](docs/screenshots/conclusions-introduction-mobile.png), [busta sigillata](docs/screenshots/conclusions-envelope-closed.png), [lembo in apertura](docs/screenshots/conclusions-envelope-opening.png), [estrazione](docs/screenshots/conclusions-letter-extraction.png), [foglio pronto](docs/screenshots/conclusions-letter-ready.png).

### Verifiche effettive e ripresa dopo interruzione — STEP 12.1

L’implementazione era già completa prima dell’interruzione: introduzione, busta, sigillo, cinque fasi dell’apertura, foglio permanente, stati e preview. Dopo la ripresa sono stati esaminati diff, file nuovi, log e processi; non sono stati riprogettati i componenti né modificati i sorgenti applicativi. Sono stati completati i controlli mancanti di lifecycle, la documentazione, le build finali e il cleanup.

- **147/147 test unitari** recuperati dal log conclusivo `unit-checked.log`: tutti i 139 precedenti e otto gruppi nuovi per testi/ordine, stati, reset, snapshot/destroy, geometria, durate, navigazione locale e isolamento. Non ripetuti dopo la ripresa perché il codice applicativo verificato è invariato.
- **71 gruppi browser/CDP complessivi**, senza conteggiare due volte le ripetizioni: 9 della preview Conclusioni, 9 di lifecycle, 22 della copertina 3D, 16 della navigazione e 15 dell’integrazione del Capitolo III. Le quattro suite complete (62 gruppi) erano già concluse e sono state confermate dai rispettivi log. Per il lifecycle sono stati recuperati cinque gruppi già superati e completati quattro gruppi mancanti: cambio preferenza durante l’estrazione, destroy, HMR reale e prova con getter LocalStorage sorvegliato che conferma **zero letture**.
- Le sei viewport **320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1440 × 900** sono verificate con apertura reale e campionamento delle fasi intermedie. Controllati matrice 3D del lembo, estrazione/scala del foglio, durata ordinaria, permanenza finale, invii multipli, focus/Invio, ritorno, repeat/reset, bounds e target da 44 px. Nessuno scrolling ordinario o contenuto necessario fuori viewport; layout shift osservato **inferiore a 0,01**.
- Reset provato nelle cinque fasi; Indietro durante apertura non lascia callback tardive. Verificati sospensione/ripresa simulata, resize durante la rotazione, testo al 200% con scorrimento accessibile, eliminazione del DOM/timeline dopo destroy, HMR durante apertura con una sola nuova istanza, assenza di firma e host della lettera ancora vuoto. Movimento ridotto applicato durante l’estrazione entro 500 ms nel controllo conclusivo, anziché aspettare la durata residua della timeline.
- **1000/1000 spawn** e **1000/1000 partite logiche** validi, recuperati dalla suite unitaria già conclusa: zero configurazioni invalide e zero fallback. Percorso iniziale medio **23,619** tile; distanza finale media **11,966**; percorso completo simulato medio **36,499** tile. Nessuna modifica alle meccaniche arcade o al quiz.
- Build finali root e sotto `/graduation-story-test/` completate dopo la ripresa. Controllati i bundle di entrambe le build: modulo, CSS del componente e testi della nuova preview esclusi; i soli nuovi token del Design System rimangono nel foglio globale. Il parametro `?conclusions=1` non attiva la preview in nessuna delle due produzioni. Nessuna modifica al registro principale o alla persistenza.
- Sintassi dei **172 file JS/MJS**, whitespace dei nuovi file e `git diff --check` superati. Nessun errore JavaScript/console nelle esecuzioni conclusive. Confermati byte per byte **120 file preesistenti di sorgenti e asset**, esclusi i due punti autorizzati di estensione (`main.js`, `variables.css`): comprende firma della copertina, capitoli precedenti, navigazione e persistenza.

I tentativi iniziali sono conservati separatamente dai successi. Prima dell’interruzione sono stati corretti controlli del harness relativi alla tolleranza numerica dei rapporti, all’attesa del paint per il focus e al riconoscimento del CSS del componente senza confonderlo con i token globali. Un avvio CDP ha restituito “Not attached to an active page” prima di qualsiasi verifica; la ripetizione è passata. La seconda preview Vite ha richiesto il flag standard `--bypass-lock` perché la prima era già attiva.

Il lifecycle interrotto attendeva una fase dopo resize/testo ingrandito. Dopo la ripresa il harness attende font e primo paint prima di iniziare una nuova apertura; il cambio di preferenza attende la consegna asincrona dell’evento media query, mantenendo un limite esplicito di 500 ms. I primi cinque gruppi sono stati ripetuti durante la diagnosi; i quattro rimanenti sono stati poi eseguiti con la variante selettiva, senza ripetere le altre suite già superate. Nessuna asserzione applicativa è stata rimossa e nessun timeout è conteggiato come successo.

Tutti gli **86 screenshot storici** corrispondono byte per byte alle copie precedenti e a `HEAD`: **0 screenshot ripristinati**, perché le regressioni non li hanno modificati. Conservati e revisionati i cinque nuovi PNG a 390 × 844. Il working tree iniziale dello sviluppo era pulito; alla ripresa erano presenti soltanto i file già prodotti per questo step.

Limiti: verifiche emulate su Chrome/CDP, senza prova su Safari iOS, Chrome Android o screen reader fisici. La sospensione simulata non sostituisce una verifica di sistema su dispositivo mobile. Il foglio rimane intenzionalmente vuoto; lettera, paginazione e integrazione principale non sono implementate. Nessuna firma nelle Conclusioni, scena finale separata, appendice, audio, nuova dipendenza, pubblicazione o commit.

Cleanup conclusivo: chiusi esclusivamente il server development, le due preview di produzione e il browser isolato avviati per lo STEP 12.1, con verifica delle porte libere. Rimossi profilo browser, build sotto base path, screenshot di debug e copie temporanee dopo la verifica delle immagini originali. Log, manifest degli hash storici ed esito del working tree restano fuori dal repository in `/private/tmp/step121/`. Stato finale: **3 file modificati e 21 nuovi**, tutti pertinenti allo step, senza commit o deployment.

## STEP 12.2 — Lettera personale e impaginazione automatica

La preview `?conclusions=1` estende la sequenza dello STEP 12.1 con la lettura della lettera. Le Conclusioni restano indisponibili nella storia principale; non cambiano registro, progressione o persistenza. Il testo è dimostrativo: non contiene ricordi inventati né una lettera definitiva, firma, scena conclusiva separata o collegamento all’Appendice.

### Configurazione e sostituzione del testo

In `src/config/conclusions.js`, `personalLetter` contiene `greeting` (opzionale, inizialmente `Amore mio,`), un array `paragraphs` di stringhe e `typography`. Per inserire il contenuto definitivo basta sostituire queste stringhe; non occorre stabilire pagine o modificare componenti. I ritorni a capo interni sono preservati. La configurazione non ammette HTML: il renderer utilizza `textContent`, conservando accenti, apostrofi, punteggiatura e spazi senza interpretare markup.

I token globali definiscono corpo Cormorant Garamond da almeno **18 px**, interlinea **1,38**, spaziatura dei paragrafi **0,65 em**, margini e colore marrone scuro. Il saluto è in corsivo, leggermente più grande. `typography.fontSize`, `lineHeight` e `paragraphGap` consentono variazioni validate; il componente non riduce il carattere per far entrare il testo. Nessun font calligrafico nel corpo e nessuna giustificazione.

### Moduli e impaginazione

- `letter-content.js`: blocchi testuali e rendering sicuro dei frammenti.
- `letter-pagination.js`: generatore puro con misurazione iniettata; produce intervalli `{block, start, end}` riferiti al contenuto originale.
- `letter-measurement.js`: misuratore DOM per istanza, nascosto, inerte ed escluso dall’albero accessibile.
- `letter-model.js`: pagine, estremi di navigazione, blocco delle richieste concorrenti, riferimento di lettura e completamento idempotente.
- `personal-letter.js` e `personal-letter.css`: montaggio nell’host esistente, geometria di lettura, font, osservazione delle dimensioni, focus e cleanup.
- `letter-animation.js`: reveal, cambio pagina e feedback temporaneo della sola preview.

Il componente attende `document.fonts.ready` e il caricamento locale delle varianti normale/corsiva prima della misura definitiva. L’altezza utile esclude margini, controlli, numero di pagina e area di stato. I paragrafi rimangono interi quando possono entrare in una pagina; un paragrafo troppo lungo viene suddiviso con ricerca binaria dei prefissi misurati. I tagli privilegiano gli spazi, rispettano i grafemi Unicode e tentano di evitare una coda di una sola riga. Anche parole lunghe senza spazi possono essere ripartite senza perdita di caratteri. Non esiste un limite arbitrario al numero di caratteri o pagine; la regola contro le righe isolate è una preferenza subordinata alla leggibilità.

Le misure sono memorizzate durante ciascun calcolo. Ogni otto pagine il lavoro cede al browser tramite RAF cancellabile; ogni iterazione deve avanzare nel testo. In caso di spazio insufficiente persino per un carattere, si conserva tutto il contenuto e si abilita lo scorrimento accessibile. I soli strumenti di misura sono confinati: il testo leggibile non viene tagliato per nascondere overflow.

### Continuità, navigazione e animazioni

`onLetterReady({host})` monta la lettera nel medesimo `[data-letter-content]`: non viene creato un secondo foglio. Busta, sigillo e timeline di apertura da **3000 ms** sono preservati. Il contenuto compare soltanto dopo `LETTER_READY`. Un reveal da **600 ms** accompagna l’adattamento dello stesso foglio all’area di lettura; le trasformazioni coordinano il passaggio senza riscrivere l’estrazione.

Indietro/Avanti navigano manualmente; l’indicatore mostra **Pagina X di N** e l’ultima azione diventa **PROSEGUI**. La transizione tra pagine dura **450 ms**, con dissolvenza e spostamento orizzontale minimo; il foglio resta stabile. Non c’è avanzamento automatico né tempo minimo di lettura. Dalla prima pagina Indietro richiude la busta; riaprendo si conserva il modello di lettura. Inizio torna alla scena iniziale, Ripeti apertura riesegue intenzionalmente l’apertura, Ricomincia azzera l’intero ciclo. I controlli di sviluppo restano nella preview.

Solo PROSEGUI nell’ultima pagina emette `onChapterComplete({chapterId: 'conclusions', status: 'completed'})`, una sola volta per ciclo, anche dopo consultazione o reimpaginazione. L’apertura e la fine delle timeline non completano la lettera. Il callback non scrive storage e non sblocca contenuti; la preview mostra uno stato temporaneo nello stesso foglio, senza aggiungere una scena narrativa. Un reset completo consente un nuovo ciclo.

### Responsive, accessibilità e lifecycle

L’area rispetta safe area, viewport dinamica e larghezza massima di **480 px**. Il foglio si adatta all’altezza disponibile, mantenendo controlli da **44 × 44 px**. ResizeObserver, resize della viewport e caricamento dei font richiedono un ricalcolo raggruppato in un solo RAF; una firma delle dimensioni evita ricalcoli inutili. Il riferimento `{block, offset}` preserva il punto di lettura dopo la nuova suddivisione, invece di mantenere il semplice numero di pagina. Questi ricalcoli non ripetono il reveal decorativo.

Con testo oltre 24 px si usa un budget di lettura contenuto e si permette al foglio di espandersi e alla pagina di scorrere: l’accessibilità ha precedenza sul requisito ordinario senza scroll. I controlli non si sovrappongono ai paragrafi. Il focus raggiunge la regione della lettera dopo il paint effettivo e durante il cambio pagina, senza annunciare continuamente l’intero testo. Gli indicatori e la descrizione della regione identificano la pagina corrente; solo il feedback conclusivo usa una regione di stato.

Con movimento ridotto reveal e cambi pagina sono diretti. Visibility hidden/freeze sospendono le animazioni; il ritorno riprende la sola presentazione. Reset, uscita, destroy e HMR invalidano le operazioni precedenti, disconnettono gli observer e rimuovono listener, timeline, misuratori e RAF. Le risoluzioni tardive dei font e dei calcoli non modificano istanze distrutte.

### Verifiche e screenshot — STEP 12.2

Comandi delle suite dedicate (Chrome isolato su porta 9223, development 5173 e preview di produzione 4173/4175):

```sh
npm test
node tests/browser/letter.mjs
node tests/browser/letter-lifecycle.mjs
node tests/browser/letter-accessibility.mjs
node tests/browser/conclusions.mjs
node tests/browser/conclusions-lifecycle.mjs
CDP_ENDPOINT=http://127.0.0.1:9223 COVER_FRAME_HEARTBEAT=1 node tests/browser/navigation.mjs
node tests/browser/chapter-03-integration.mjs
COVER_CDP_URL=http://127.0.0.1:9223 COVER_FRAME_HEARTBEAT=1 node tests/browser/opening.mjs
npm run build
npm run build -- --base=/graduation-story-test/ --outDir=/private/tmp/step122/base-dist
```

La variante `LETTER_LIFECYCLE_TAIL=1` riprende soltanto HMR e isolamento dello storage dopo un’interruzione del harness; la suite completa mantiene tutte le asserzioni. Le fixture lunghe, le stringhe con markup e il caricamento dei font controllato esistono soltanto nei test. Il test HMR ripristina esattamente il modulo temporaneamente modificato.

Screenshot nuovi a **390 × 844**: [prima pagina](docs/screenshots/conclusions-letter-first-page.png), [pagina intermedia](docs/screenshots/conclusions-letter-intermediate-page.png), [ultima pagina](docs/screenshots/conclusions-letter-last-page.png), [completamento preview](docs/screenshots/conclusions-letter-completed-preview.png). Il testo corrente produce quattro pagine alla viewport di riferimento; il numero è misurato e può variare con font e dimensioni, senza influire sull’integrità del contenuto.

Limiti: testo ancora provvisorio; nessuna integrazione nella storia o persistenza della lettera prima dello STEP 12.3. Verifiche emulate Chrome/CDP, senza prova su Safari iOS, Chrome Android fisici o screen reader. La gestione delle righe isolate è una preferenza tipografica compatibile con lo spazio disponibile, non una garanzia per qualsiasi testo e impostazione. Nessuna nuova dipendenza, firma, scena finale, Appendice, audio, commit o deployment.

Esiti effettivi dello STEP 12.2:

- **160/160 test unitari**, inclusi tutti i 147 precedenti e 13 gruppi nuovi: configurazione, lettera breve/vuota, paragrafi lunghi, parole senza spazi, grafemi Unicode, integrità e ordine, righe isolate, misurazioni impossibili, estremi di navigazione, concorrenza, riferimenti di lettura, idempotenza e reset.
- **1000/1000 spawn** e **1000/1000 partite logiche arcade** validi, zero fallback; percorso iniziale medio 23,619 tile, distanza finale media 11,966, percorso simulato completo medio 36,499. Le simulazioni sono comprese nella suite unitaria e non vengono conteggiate come ulteriori test unitari.
- Le sei viewport richieste verificano ogni pagina della lettera con font caricati, ricostruzione esatta dei blocchi, misure reali del documento e dei contenuti, target da 44 px e un solo foglio. A 390 × 844 sono verificate anche l’assenza di testo durante l’estrazione, la durata invariata dell’apertura, il reveal successivo, il blocco degli invii multipli, stabilità del foglio e layout shift inferiore a 0,01. Il contrasto del testo `#382b24` sulla carta `#fffaf0` è **13,11:1**.
- Verificati resize con riferimento al contenuto, ritorno alla busta/riapertura, lettera breve e molto lunga, HTML letterale sicuro, testo al 200% senza overflow orizzontale, caricamento dei font interrotto dal reset, sospensione/ripresa della transizione, reset/destroy durante lettura e HMR reale. Il percorso fino al completamento con getter LocalStorage sorvegliato registra **zero accessi**. Invio, Tab e Spazio sono provati con eventi CDP reali sui controlli della lettera a 320 × 568 e 390 × 844, con focus visibile.
- Build finali root e sotto `/graduation-story-test/` completate. La preview non è attivabile nelle due produzioni; sorgenti, testo dimostrativo e CSS del componente sono esclusi da entrambi i bundle, mentre i nuovi token rimangono nel foglio globale. Sintassi di **182 file JS/MJS**, controllo whitespace degli 11 nuovi file testuali e `git diff --check` superati.

Durante lo sviluppo le verifiche hanno rilevato e guidato la correzione di una variabile viewport non risolta, del focus anticipato rispetto al paint, di 9 px di overflow desktop e dello spostamento dei contenitori nel reveal. Il misuratore usa la larghezza CSS frazionaria, evitando differenze di ritorno a capo dovute all’arrotondamento dei pixel. Il controllo sulle righe isolate ha portato ad arretrare abbastanza parole da ottenere una coda di almeno due righe quando possibile.

I tentativi non conclusi non sono conteggiati come successi: una cattura CDP durante HMR è andata in timeout; un’esecuzione con heartbeat aggiuntivo è stata interrotta e ripetuta con paint espliciti. HMR usa ora un’attesa senza cattura durante il reload. Il primo avvio della navigazione puntava alla porta predefinita 9222, priva di browser: la suite è stata avviata correttamente su 9223 tramite `CDP_ENDPOINT`. Una regressione della copertina è stata interrotta dal reload causato dall’ultima modifica dell’etichetta di sviluppo; è stata poi completata senza modifiche ai sorgenti concorrenti. Le asserzioni dello STEP 12.1 sul precedente host vuoto e sul focus del foglio sono aggiornate rispettivamente al contenuto dimostrativo e alla regione di lettura; i controlli sui livelli 3D e sulle durate rimangono. Solo gli elementi inerti di misurazione sono esclusi dai bounds dei contenuti leggibili.

Il totale conclusivo è **92 gruppi browser/CDP**: 9 della lettera, 9 del relativo lifecycle, 3 di tastiera/produzione, 9 della preview Conclusioni, 9 del lifecycle della busta, 16 della navigazione, 15 dell’integrazione del Capitolo III e 22 della copertina 3D. Le ripetizioni diagnostiche non sono sommate. Tutte le esecuzioni conclusive terminano senza errori JavaScript o console. Le regressioni mantengono le sei viewport, i casi accessibili, i fallback e i controlli di cleanup previsti.

Confermati byte per byte **131 sorgenti e asset protetti** rispetto a `HEAD`, esclusi i quattro punti autorizzati di estensione delle Conclusioni e dei token. Tutti i **91 screenshot storici** sono preservati: **3 ripristinati selettivamente** dal backup iniziale, verificato a sua volta rispetto a `HEAD`; i quattro nuovi PNG restano separati. Nessun ripristino Git generalizzato.

Cleanup: chiusi i tre server Vite e il Chrome isolato avviati per lo step; nessun server dell’utente arrestato. Rimossi profilo browser, build temporanea sotto base path, screenshot di debug e copie di sicurezza dopo verifica degli hash. Log, manifest e riepilogo delle verifiche rimangono in `/private/tmp/step122/`, fuori dal repository. Working tree iniziale pulito; finale con **8 file modificati e 15 nuovi**, tutti pertinenti allo STEP 12.2. Nessun commit o deployment.

## FINAL 01 — Percorso lineare e Conclusioni integrate

Il percorso principale è **Copertina → Introduzione → Capitolo I → Capitolo II → Capitolo III → Conclusioni → Appendice futura**. La copertina apre direttamente la prima pagina dell’introduzione. Prosegui nel verbale II porta al III; Prosegui nella celebrazione III porta alle Conclusioni. L’indice e i suoi collegamenti non vengono più creati nella storia, neppure al refresh di progressi completati. Indietro e la navigazione interna restano disponibili. Consultando una prova già completata, Prosegui riporta alla sezione successiva senza invalidare i progressi o riemettere il completamento.

Il registro mantiene gli identificatori esistenti e ora comprende `conclusions-introduction` e `conclusions-envelope`. `acknowledgments` è rimosso; `appendix` rimane indisponibile. Il motore mantiene controlli sequenziali, sblocchi, concorrenza e transizioni. La vittoria arcade non basta a sbloccare III: serve il Prosegui del verbale; analogamente le Conclusioni richiedono il Prosegui della celebrazione III. Nessun sistema audio è previsto nella roadmap finale.

### Componenti e completamento

`conclusions-story.js` è un adattatore della storia: riutilizza introduzione, busta, sigillo, renderer della lettera, paginatore e animazioni della preview. Non monta un secondo navigatore all’interno di quello principale. La preview continua a utilizzare gli stessi componenti, con il proprio modello in memoria e i soli controlli diagnostici. Il modello della lettera accetta un ripristino esplicito; observer e callback di posizione sono disattivati allo smontaggio. Il montaggio della storia ha ora un guard per root, che distrugge l’istanza precedente prima di sostituirla.

Tempi invariati: apertura **3000 ms**, reveal del testo **600 ms**, cambio pagina **450 ms**. Il ripristino del foglio usa una posa statica esplicita, senza simulare un click o rieseguire l’apertura. Una regola locale rende coerenti gli inset delle Conclusioni anche quando è caricato il CSS della copertina; non cambia il design delle altre sezioni.

Solo PROSEGUI nell’ultima pagina completa `conclusions-envelope`. Alla fine il foglio resta visibile, con il comando finale disabilitato; non compaiono indice, nuove scene o contenuti dell’Appendice. Il callback usa il completamento già disponibile nel navigatore: l’Appendice risulta idonea ma indisponibile. L’eventuale collegamento successivo userà `next()` quando esisterà una destinazione disponibile.

### Persistenza e compatibilità

La chiave rimane **`graduation-story:progress:v1`**, con schema principale versione 1 e un’estensione facoltativa `chapterStates.conclusions`, anch’essa versione 1:

```json
{
  "version": 1,
  "checkpoint": "LETTER_READY",
  "anchor": { "block": "paragraph-1", "offset": 120 }
}
```

- INTRODUCTION: scena introduttiva delle Conclusioni.
- ENVELOPE_CLOSED: busta sigillata.
- LETTER_READY: salvato all’avvio intenzionale dell’apertura, affinché un’interruzione ripristini il foglio aperto; non equivale a completamento narrativo.
- COMPLETED: derivato esclusivamente dal completamento registrato dopo PROSEGUI finale.

Il riferimento contiene ID del blocco (`greeting`, `paragraph-0`, ecc.) e offset nel testo originale, mai il numero di pagina. Viene aggiornato quando una pagina è effettivamente leggibile, non a metà dissolvenza; la reimpaginazione mantiene il riferimento senza farlo arretrare a ogni refresh. I progressi identici non generano scritture aggiuntive. Un capitolo completato riparte dal finale stabile; la consultazione manuale precedente resta possibile senza cancellare il completamento.

Non vengono salvati testo, nome, matricola, immagini, geometria o timeline. Gli anchor sconosciuti vengono scartati; offset validi sono limitati alla lunghezza attuale del blocco. Checkpoint incompatibili ripartono dalla busta chiusa, preservando il prefisso narrativo valido. I vecchi riferimenti ai Ringraziamenti e al precedente placeholder `conclusions-01` vengono eliminati selettivamente, conservando il prefisso valido e riprendendo dalla sua ultima scena. Gli ID fotografici sconosciuti conservano il fallback precedente al primo III, mantenendo le prove già concluse. Storage negato o malformato non impedisce il percorso in memoria.

La schermata di ripresa esistente rimane disponibile; Riprendi apre la scena/checkpoint valido, mai l’indice. Vecchi record fermi su II o III già completati vengono portati direttamente alla sezione successiva. Le preview non leggono né scrivono la chiave principale; la Navigation Preview conserva la propria chiave separata.

### Verifiche mirate e cambiamenti dei test

FINAL 01 sostituisce esplicitamente le precedenti aspettative sull’indice: i test ora verificano il passaggio diretto a III e Conclusioni, la ripresa della pagina successiva e la consultazione tramite Indietro/Prosegui. Le due scene delle Conclusioni diventano disponibili, quindi il registro passa da 18 a 20 scene implementate. Gli assert di blocco anticipato, completamento manuale, idempotenza e conservazione dei progressi restano attivi. In produzione i componenti condivisi e i loro testi sono ora inclusi: l’isolamento delle preview si verifica tramite ramo DEV e interfaccia effettiva, non cercando l’assenza di etichette condivise nel bundle.

Suite mirate: `tests/final-01.test.js`, `tests/browser/final-01.mjs`, percorso reale `tests/browser/chapter-03-story.mjs`, contratto delle preview e navigazione `tests/browser/chapter-03-contract.mjs`. La variabile `FINAL_VIEWPORT=768x1024` permette di isolare una viewport della nuova suite durante una diagnosi; l’esecuzione ordinaria mantiene tutte e sei. `STORY_SCREENSHOTS=0` preserva gli screenshot storici durante il percorso reale.

Il collaudo estensivo di FINAL 05 riprenderà tutte le suite storiche, le verifiche su dispositivi fisici e il controllo dei contenuti definitivi. FINAL 01 esegue tutte le unità e i controlli browser pertinenti a flusso, checkpoint, lettera, preview, lifecycle e responsive, evitando di ripetere tutte le varianti grafiche e meccaniche arcade non modificate.

### Esiti conclusivi e ripresa di FINAL 01

L’implementazione applicativa era già completa prima dell’interruzione: percorso lineare, eliminazione dell’indice e dei Ringraziamenti, roadmap senza audio, Conclusioni condivise, checkpoint e finale stabile. Alla ripresa sono stati verificati diff, log, processi e hash; non sono stati riprogettati né modificati ulteriormente i componenti applicativi.

- **171/171 test unitari** recuperati dal log conclusivo, inclusi i nuovi test su sblocchi, checkpoint, migrazione, riferimenti testuali, idempotenza e storage indisponibile. Le **1000 simulazioni dello spawn e 1000 partite logiche arcade** incluse nella suite restano valide.
- **12 gruppi browser FINAL 01**: sei viewport (320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1440 × 900), completamento III→Conclusioni, ripresa dei vecchi checkpoint, refresh della lettera e durante l’estrazione, posizione originale dopo resize, tastiera e destroy senza salvataggi tardivi. Verificati assenza di indice, scrolling ordinario e clipping, oltre ai target da 44 px.
- **Due percorsi reali completi a 390 × 844**, in development e produzione sotto `/graduation-story-test/`: copertina, matricola, firma, apertura 3D, introduzione, cinque risposte del quiz, 30 e lode, raccolta effettiva dei quattro oggetti, laurea, verbale, otto scene III, busta, tutte le pagine della lettera, PROSEGUI finale e refresh persistente. **5 gruppi per ambiente**, senza scorciatoie di vittoria.
- **6 gruppi di contratto**: accesso anticipato non autorizzato, ripresa lineare nelle sei viewport, cinque preview isolate, tastiera/focus e preview non attivabili nelle build root/base. **4 gruppi di lifecycle II**: uscita durante vittoria/ritorno, checkpoint e listener, rientro statico, sei viewport e testo al 200%.
- **9 gruppi di lifecycle della lettera**, contando una sola volta gli scenari ripetuti: otto assert di gruppo erano già passati (font, testi lunghi, reset, sospensione, destroy e HMR). L’ultimo controllo di isolamento era interrotto da una corsa del harness fra il ripristino del file HMR e il nuovo documento. Dopo la ripresa il test attende anche questo secondo reload; eseguiti soltanto i due gruppi finali con `LETTER_LIFECYCLE_TAIL=1`, entrambi passati. Nessuna asserzione applicativa rimossa. Il totale dei gruppi browser distinti verificati è **41**, comprese le due esecuzioni E2E nei diversi ambienti.
- **Build root e sotto base path** recuperate dai log conclusivi, senza variazioni successive dei sorgenti applicativi verificati. Dopo la ripresa: sintassi di **186 file JS/MJS** e `git diff --check` superati. I contenuti configurati della copertina, quiz, fotografie e lettera, i token temporali e l’animazione fra pagine sono identici a `HEAD`.

I primi tentativi diagnostici restano separati dai successi: sono stati corretti il riferimento di lettura che arretrava dopo reimpaginazioni, il ripristino dell’ultima pagina completata, l’inset tablet ereditato dalla copertina e misure su un foglio non più connesso. Le aspettative sul numero di pagina sono state sostituite da assert sul riferimento originale: è questo il contratto responsive, non un indice di pagina fisso. Il timeout/errore del harness dopo HMR non è conteggiato come successo.

Preservati byte per byte tutti i **95 screenshot storici** rispetto al backup iniziale: **0 ripristini necessari**, nessun nuovo screenshot o asset applicativo. Le suite che potevano rigenerare immagini sono state eseguite con acquisizione disabilitata. La regressione storica estensiva, le varianti non interessate da FINAL 01 e le prove su Safari iOS, Chrome Android e screen reader fisici sono rinviate a **FINAL 05**; i controlli correnti sono emulati Chrome/CDP. Fotografie e lettera restano provvisorie fino alla personalizzazione prevista, senza contenuti inventati.

Cleanup conclusivo: arrestati esclusivamente development 5173, preview 4173/4175 e Chrome 9223 con profilo `/private/tmp/final01/chrome`, avviati per questo task. Rimossi profilo browser, build sotto base path e backup delle immagini dopo verifica degli hash. Log, manifest e riepilogo delle verifiche rimangono in `/private/tmp/final01/`, fuori dal repository. Nessun server dell’utente arrestato, nessun commit, modifica GitHub o deployment. Working tree finale: **30 file modificati e 4 nuovi**, pertinenti a FINAL 01, inclusi test e documentazione; nessuna funzionalità di FINAL 02 implementata.

## Consegna finale — verifiche essenziali

Schermata finale e migrazione Appendice verificate con test mirati; aggiornate le aspettative sui testi personalizzati e sulla revisione configurabile del quiz, senza modificare i contenuti. Eseguiti **171 test unitari**, escludendo espressamente le due simulazioni da 1000 casi con `node --test --test-skip-pattern='1000'`. Superati sette gruppi browser (chiusura, refresh diretto e layout nelle sei viewport, cinque WebP sotto base path) e un percorso reale completo nella produzione sotto base path, dalla copertina alla schermata finale. Verificata l’esclusione delle cinque preview in produzione. Build root/base, sintassi e `git diff --check` superati. Nessun nuovo screenshot salvato.

La lettera definitiva rimane da inserire manualmente esclusivamente in `src/config/conclusions.js`. Nessun deployment o commit effettuato; verifiche emulate su Chrome/CDP, senza prova su dispositivi fisici. Le sezioni storiche su Appendice e viaggio non descrivono più il prodotto finale.

## Correzione urgente arcade — pausa automatica

Rimossi pausa manuale, overlay e listener di blur/focusout che potevano scattare durante interazioni touch Safari. Visibility/pagehide/freeze fermano esclusivamente il RAF e riallineano il clock: il ritorno riprende automaticamente senza recuperare tempo arretrato. I frame oltre la soglia vengono scartati senza portare il gameplay in PAUSED. Il Pickup Overlay conserva tempi e raccolta atomica; al termine viene richiesta automaticamente l’ultima direzione effettiva (una parete continua correttamente a fermare l’avatar). Vittoria e uscita dalla scena restano protette. Nessuna modifica a mappa, velocità, sprite, checkpoint o altri capitoli.

Verifiche mirate: movimento/pickup/mappa (20 test), CDP nelle sei viewport, eventi touch, blur/focusout, foreground senza salto e raccolta reale con ripresa automatica; build di produzione e diff check. Verifiche emulate Chrome mobile, senza attestare una prova su Safari fisico. Le precedenti sezioni sulla pausa e sul nuovo input dopo pickup sono superate da questa correzione.

### Riapertura dopo completamento
Il finale rimane visibile nella sessione corrente. Al caricamento successivo, un percorso completato (anche precedente a questa modifica) azzera esclusivamente progressi principali e quiz del progetto e mostra la copertina con campi vuoti. I checkpoint in corso e le chiavi estranee restano invariati.

Verifica della riapertura: 17 test unitari mirati superati; sei cicli consecutivi di chiusura/refresh sul medesimo profilo browser, campi vuoti e chiavi estranee preservate. Build produzione e diff check superati. Aggiornati i test che attendevano il ripristino del finale e un’aspettativa obsoleta sul saluto della lettera personalizzata. Non ripetuto l’intero percorso quiz/arcade per ogni ciclo: i test browser ripartono da un checkpoint valido della lettera. Verifiche emulate Chrome/CDP; contenuti e animazioni invariati.
