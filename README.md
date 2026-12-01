# Graduation Story

Web application per celebrare una laurea, pensata principalmente per smartphone e per un futuro accesso tramite QR Code. Il progetto evolverà per step verso una tesi interattiva con copertina nera e oro, capitoli progressivi, animazioni, minigiochi, dediche e una sorpresa finale legata a un viaggio.

## Stato attuale

Lo step 1 ha predisposto inizializzazione, struttura modulare e una schermata statica con il titolo “Graduation Story” al centro. Lo step 2 aggiunge il Design System e una preview interattiva disponibile soltanto durante lo sviluppo. La schermata principale resta invariata. Copertina, capitoli, navigazione, minigiochi, contenuti personali, QR Code e persistenza non sono ancora implementati.

## Stack tecnologico

- Vite per sviluppo locale e build di produzione.
- Vanilla JavaScript ES6+ con moduli nativi, HTML5 e CSS3.
- GSAP per i campioni di animazione della preview; escluso dal JavaScript di produzione finché l'esperienza principale non lo utilizza.
- SVG previsto per le future risorse vettoriali.
- LocalStorage previsto per uno step successivo.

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
│   ├── animations/
│   │   └── motion.js
│   ├── services/
│   ├── utils/
│   ├── config/
│   │   └── design-system.js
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
│   └── design-system.test.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── README.md
└── AGENTS.md
```

Le directory ancora vuote contengono `.gitkeep`. `components/` ospita il markup e il comportamento della preview, `chapters/` è riservata ai futuri capitoli, `animations/` alle animazioni, `services/` ai servizi e `utils/` alle funzioni di supporto. `config/` contiene i metadati dei campioni, separati dalla logica. `tests/` contiene test nativi di Node.js, senza dipendenze aggiuntive.

`index.html` contiene il markup semantico provvisorio; `src/main.js` importa reset, variabili, font, regole globali e moduli del Design System. Markup, script e stili specifici della preview sono importati dinamicamente solo in development con `?design=1`. Le risorse in `public/assets/` sono servite da `/assets/`.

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

- Sfondo `#0B0B0D` e testo `#C9AB72`. La schermata principale conserva il font di sistema dello step 1; i componenti del Design System usano font locali senza richieste a servizi esterni.
- Titolo centrato con CSS Grid, dimensioni del testo fluide e nessuna larghezza minima imposta.
- Altezza minima con fallback `100vh`, poi `100svh` e `100dvh` per seguire la viewport dinamica senza bloccare la crescita dei contenuti.
- `viewport-fit=cover` e padding che considera `env(safe-area-inset-*)` su tutti i lati.
- Contenimento orizzontale con fallback `overflow-x: hidden` e `clip` quando supportato.
- Preferenza `prefers-reduced-motion` gestita sia in CSS sia nelle animazioni GSAP di base.
- Target della build `es2020` e `safari14`; il target di compilazione non sostituisce le verifiche sui dispositivi reali.

Requisiti permanenti: riferimento mobile verticale 390 × 844 CSS pixel, larghezza minima 320 px, contenuti principali centrati con larghezza massima di 480 px, touch target di almeno 44 × 44 px e input da almeno 16 px. Il limite di larghezza resta di 480 CSS pixel anche con testo ingrandito; `max(1rem, 16px)` evita che il font degli input scenda sotto 16 px con impostazioni del browser più piccole. Nessuna interazione dipende esclusivamente dall'hover. La preview può scorrere in verticale; le future scene cinematografiche eviteranno lo scrolling quando possibile, consentendolo per contenuti lunghi o tastiera virtuale. Non si blocca globalmente l'overflow verticale. Anche su desktop si conserva il formato verticale.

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

Quattro file WOFF2, per circa 130 KiB complessivi, sono ospitati in `public/assets/fonts/` e caricati con `@font-face` e `font-display: swap`. Il browser li richiede solo quando una famiglia viene usata: la schermata principale non li scarica. Nessun CDN, `@import` esterno o dipendenza runtime da Google Fonts.

| Famiglia | Varianti locali | Uso e fallback |
| --- | --- | --- |
| Cinzel | Variabile, normale 400–700 | Intestazioni, capitoli; Palatino/Georgia/serif |
| Cormorant Garamond | Variabile, normale e corsivo 400–600 | Titoli, narrazione, dediche; Iowan/Georgia/serif |
| Great Vibes | Normale 400 | Firma statica e brevi accenti; Snell Roundhand/Brush Script/cursive |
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

Le animazioni CSS sono attivate aggiungendo le classi; nella preview i campioni GSAP partono solo premendo i pulsanti. Con movimento ridotto, GSAP applica lo stato finale senza interpolazione e reagisce anche ai cambiamenti della preferenza; il reveal CSS elimina lo spostamento e le transizioni diventano praticamente immediate. Non sono presenti sequenze cinematografiche, firme animate o aperture 3D.

## Design System Preview

```sh
npm run dev
```

Aprire **http://localhost:5173/?design=1** (oppure l'indirizzo e la porta mostrati da Vite). `/` continua a mostrare soltanto “Graduation Story”. In produzione anche `?design=1` mostra la schermata principale: il ramo `import.meta.env.DEV` elimina il modulo della demo, il relativo CSS e GSAP dal bundle della schermata corrente.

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

La suite usa `node:test` e controlla contrasto, font locali/licenze e isolamento della preview negli artefatti di produzione. La build deve precedere i test per evitare di controllare output obsoleto. Le interazioni reali del browser richiedono verifiche distinte; il semplice superamento di `npm test` non le certifica.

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

### Limiti delle verifiche

L'installazione delle risorse e i server locali hanno richiesto accesso oltre le restrizioni iniziali della sandbox. Non sono state eseguite verifiche su dispositivi reali o con screen reader: l'emulazione mobile in Chrome non certifica il comportamento di Safari iOS o Chrome Android, le barre dinamiche dei browser mobili, le safe area fisiche o la tastiera virtuale reale.

## Regole di sviluppo

Seguire [AGENTS.md](./AGENTS.md). Ogni step deve restare nel perimetro richiesto, mantenere separati contenuti, logica, stile e animazioni, ed essere verificato prima della consegna. Nessun commit automatico.
