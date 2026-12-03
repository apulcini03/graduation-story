# Regole permanenti del progetto

- Procedere con sviluppo incrementale per step e fermarsi al completamento dello step richiesto.
- Non anticipare funzionalità non richieste: copertina, capitoli, minigiochi, navigazione e persistenza richiedono step dedicati.
- Separare logica applicativa, stili, animazioni e contenuti nelle rispettive directory.
- Adottare un approccio mobile-first, considerando Safari iOS, Chrome Android, safe area e viewport dinamiche.
- Scrivere codice modulare, leggibile e manutenibile, con responsabilità chiare e senza astrazioni superflue.
- Tenere i contenuti personali separati dalla logica applicativa; utilizzare `src/config/` per i dati e i contenuti configurabili quando verranno introdotti.
- Non inserire dati personali reali nei prototipi; utilizzare esclusivamente segnaposto generici.
- Verificare ogni modifica prima di dichiarare uno step completato. Eseguire i controlli disponibili e riportare esiti e limiti senza dichiarare test mai eseguiti.
- Aggiornare la documentazione quando cambiano struttura, configurazione, comandi o comportamenti.
- Non eseguire commit automaticamente.

## Vincoli tecnici

- Utilizzare Vite, Vanilla JavaScript ES6+, HTML5, CSS3, GSAP e SVG.
- Non introdurre React, Vue, Angular, TypeScript, backend o database.
- Non aggiungere dipendenze superflue o risorse multimediali esterne.
- Rispettare `prefers-reduced-motion`; le future animazioni GSAP dovranno leggere la preferenza e offrire un'esperienza statica equivalente.
- LocalStorage è autorizzato dallo STEP 07 esclusivamente per progressi versionati (ID, completamenti, sblocchi e stato); non salvare mai nome, matricola o altri dati personali. Isolare i progressi delle preview, gestire storage negato e reset selettivo.

## Requisiti permanenti dell'esperienza mobile

- Progettare e verificare prima di tutto per smartphone in verticale, con riferimento a 390 × 844 CSS pixel e larghezza minima supportata di 320 px.
- Mantenere i contenuti principali entro 480 px; anche su desktop preservare una composizione verticale centrata.
- Usare altezza dinamica della viewport con fallback e rispettare le safe area su tutti i lati.
- Garantire touch target di almeno 44 × 44 px e font degli input di almeno 16 px. Nessuna funzione deve dipendere esclusivamente dall'hover.
- Applicare il principio Full-Screen No-Scroll Experience: nessuno scrolling ordinario, con tutti gli elementi richiesti contemporaneamente visibili. Consentire lo scrolling necessario con tastiera virtuale o testo ingrandito per accessibilità.
- Impedire overflow orizzontale, anche con testo lungo e ingrandito.
- Dare priorità a Safari iOS e Chrome Android. Distinguere le verifiche emulate da quelle eseguite su dispositivi reali.

## Estensione del Design System

- Centralizzare valori visivi e durate in `src/styles/variables.css`; riutilizzare i componenti dei fogli CSS modulari prima di aggiungere nuove classi.
- Usare oro attenuato per bordi e ornamenti, non per testi piccoli. Verificare contrasto di testi, messaggi, controlli e indicatore focus dopo ogni variazione cromatica.
- Servire i font esclusivamente da `public/assets/fonts/`, mantenendo licenze e provenienza. Non introdurre caricamenti runtime da Google Fonts o altri servizi esterni.
- Usare elementi HTML semantici, label associate, messaggi di errore testuali e focus visibile. Conservare gli zeri iniziali negli identificativi numerici tramite `type="text"` e `inputmode="numeric"`.
- La Design System Preview è solo uno strumento di sviluppo: attivarla con `?design=1` esclusivamente dentro un ramo `import.meta.env.DEV`, e verificarne l'esclusione dalla build.
- Mantenere invariata la schermata principale fino a uno step che ne richieda esplicitamente la modifica.
- Verificare almeno 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 e 1440 × 900. Privilegiare screenshot e revisione visiva a 390 × 844.

## Full-Screen No-Scroll Experience — requisito architetturale prioritario

- Ogni schermata occupa la viewport disponibile, con unità dinamiche e fallback, adattandosi alla larghezza, all'altezza e alle safe area.
- Tutti i capitoli futuri devono rispettare questo principio. Suddividere i contenuti narrativi troppo lunghi in più schermate interattive, quando lo step relativo lo richiederà.
- Comprimere prima decorazioni e spaziature, senza sacrificare leggibilità, touch target di 44 × 44 px o font input di almeno 16 px.
- Non eliminare lo scrolling nascondendo o tagliando contenuti richiesti, bloccando l'overflow verticale o disabilitando lo zoom.
- Permettere lo scorrimento temporaneamente necessario con tastiera virtuale o impostazioni di accessibilità che ingrandiscono il testo. La Design System Preview può continuare a scorrere.
- Verificare l'assenza di scroll con misure reali del documento e dei contenuti visibili, non soltanto con screenshot. Controllare almeno le quattro viewport mobili richieste, tutti gli stati, nomi lunghi, messaggi di errore e variazioni di altezza.
- Non arrestare development server avviati dall'utente. Tenere traccia dei processi avviati per le verifiche e arrestare esclusivamente quelli propri.
- Non modificare la configurazione GitHub e non eseguire commit automaticamente.
