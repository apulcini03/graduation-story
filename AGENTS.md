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
- Integrare LocalStorage soltanto quando richiesto in uno step successivo.
