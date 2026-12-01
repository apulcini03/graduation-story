# Graduation Story

Web application per celebrare una laurea, pensata principalmente per smartphone e per un futuro accesso tramite QR Code. Il progetto evolverà per step verso una tesi interattiva con copertina nera e oro, capitoli progressivi, animazioni, minigiochi, dediche e una sorpresa finale legata a un viaggio.

## Stato attuale

Lo step 1 comprende esclusivamente inizializzazione, struttura modulare e una schermata statica con il titolo “Graduation Story” al centro. Copertina, capitoli, navigazione, minigiochi, contenuti personali, QR Code e persistenza non sono ancora implementati.

## Stack tecnologico

- Vite per sviluppo locale e build di produzione.
- Vanilla JavaScript ES6+ con moduli nativi, HTML5 e CSS3.
- GSAP installato come dipendenza, disponibile per le animazioni dei prossimi step; non viene ancora importato nel bundle.
- SVG previsto per le future risorse vettoriali.
- LocalStorage previsto per uno step successivo.

Nessun framework frontend, TypeScript, backend, database o risorsa multimediale esterna.

## Struttura delle directory

```text
graduation-story/
├── public/
│   └── assets/
│       ├── images/
│       ├── audio/
│       ├── videos/
│       └── fonts/
├── src/
│   ├── components/
│   ├── chapters/
│   ├── animations/
│   ├── services/
│   ├── utils/
│   ├── config/
│   ├── styles/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   └── global.css
│   └── main.js
├── tests/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── README.md
└── AGENTS.md
```

Le directory vuote contengono `.gitkeep`. `components/` ospiterà gli elementi riutilizzabili, `chapters/` i moduli dei capitoli, `animations/` le animazioni, `services/` i servizi e `utils/` le funzioni di supporto. `config/` è riservata alla configurazione e ai contenuti, separati dalla logica. `tests/` è predisposta per i test dei prossimi step; non esiste ancora una suite automatizzata nel progetto.

`index.html` contiene il markup semantico provvisorio; `src/main.js` importa gli stili in ordine: reset, variabili, regole globali. Le risorse in `public/assets/` saranno servite da `/assets/`.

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

- Sfondo `#0B0B0D`, testo `#C9AB72` e font di sistema senza download esterni.
- Titolo centrato con CSS Grid, dimensioni del testo fluide e nessuna larghezza minima imposta.
- Altezza minima con fallback `100vh`, poi `100svh` e `100dvh` per seguire la viewport dinamica senza bloccare la crescita dei contenuti.
- `viewport-fit=cover` e padding che considera `env(safe-area-inset-*)` su tutti i lati.
- Contenimento orizzontale con fallback `overflow-x: hidden` e `clip` quando supportato.
- Preferenza `prefers-reduced-motion` predisposta a livello CSS. In questo step non sono presenti animazioni; le future animazioni GSAP dovranno rispettare la stessa preferenza in JavaScript.
- Target della build `es2020` e `safari14`; il target di compilazione non sostituisce le verifiche sui dispositivi reali.

## Verifiche dello step

Eseguire installazione, avvio del development server, build e preview. Nel browser controllare console, centratura, colori e assenza di overflow orizzontale a diverse dimensioni, in orientamento verticale e orizzontale, anche con riduzione del movimento attiva.

Verifiche eseguite per lo step 1 con Node.js 24.21.0, npm 11.19.0 e Chrome headless 158:

- Installazione completata; `npm ls --depth=0` conferma GSAP 3.15.1 e Vite 8.4.0. Import di GSAP verificato separatamente in Node.
- Controllo della sintassi di `src/main.js` e `vite.config.js` superato con `node --check`.
- `npm run build` completato; development server e preview avviati e verificati via HTTP con risposta 200.
- 20 scenari browser complessivi, distribuiti tra development server e preview: viewport 320×568, 390×844, 430×932, 844×390, 768×1024 e 1440×900, più riduzione del movimento e safe area emulate in verticale e orizzontale.
- Controllati titolo, colori, centratura nell'area utile, altezza della viewport e assenza di overflow orizzontale e verticale. Nessun errore JavaScript o di console, nessuna richiesta di risorse fallita e nessuna richiesta HTTP di risorse esterne.
- Schermata mobile della build esaminata visivamente. Lo script temporaneo di verifica e la schermata sono stati generati fuori dal progetto, in `/private/tmp/`, senza aggiungere dipendenze di test.

L'installazione e i server locali hanno richiesto accesso oltre le restrizioni iniziali della sandbox. Non sono state eseguite verifiche su dispositivi reali: l'emulazione mobile in Chrome non certifica il comportamento di Safari iOS o Chrome Android, le barre dinamiche dei browser mobili o le safe area fisiche.

## Regole di sviluppo

Seguire [AGENTS.md](./AGENTS.md). Ogni step deve restare nel perimetro richiesto, mantenere separati contenuti, logica, stile e animazioni, ed essere verificato prima della consegna. Nessun commit automatico.
