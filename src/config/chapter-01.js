export const examIntroduction = {
  id: 'chapter-01-01',
  label: 'CAPITOLO I',
  section: 'Prima prova sperimentale',
  title: "L'ultimo esame",
  text: 'La candidata è invitata a sostenere una breve prova teorica composta da cinque quesiti.',
  illustration: 'document',
  position: '1 / 3',
  pageNumber: 'V',
  navigation: {
    nextLabel: "Inizia l'esame.",
    previous: true
  },
  information: [
    '5 quesiti a risposta multipla.',
    'Nessun limite di tempo.',
    'Valutazione finale della commissione.'
  ],
  closing: 'In bocca al lupo, Dottoressa.'
};

export const examResult = {
  id: 'chapter-01-result',
  label: 'CAPITOLO I',
  section: "Verbale d'esame",
  title: 'Prova superata',
  text: 'La candidata ha superato con successo la prova teorica.',
  dedication: 'Non avevo alcun dubbio.',
  closing: 'Si rende ora necessario verificare le competenze acquisite attraverso una prova pratica.',
  pageNumber: 'VII'
};

const question = (id, text, rows) => ({
  id,
  text,
  answers: rows.map(([text, feedback], i) => ({
    id: `${id}-${String.fromCharCode(97 + i)}`,
    text,
    feedback
  }))
});

export const quizConfig = {
  revision: 2,
  questions: [
    question(
      'energy',
      'Qual è stata la principale fonte di energia durante questi anni?',
      [
        ['Una dieta equilibrata', 'Una risposta scientificamente interessante.'],
        ['Il caffè', 'Carburante ufficiale degli universitari.'],
        ['La disperazione', 'Un metodo ampiamente documentato.'],
        ['Tutte le precedenti', 'La commissione conferma.']
      ]
    ),

    question(
      'sentence',
      'Qual è la frase più comune prima di un esame?',
      [
        ['Sono preparatissima', 'Notevole sicurezza della candidata.'],
        ['Non so niente', 'Un grande classico universitario.'],
        ["Non vedo l'ora", 'La commissione nutre qualche dubbio.'],
        ['Che bella giornata', 'Ottimismo degno di nota.']
      ]
    ),

    question(
      'method',
      'A che ora metti la sveglia quando hai un esame alle 9.00?',
      [
        ["All'alba", 'La commissione apprezza lo spirito di sacrificio.'],
        ['E chi dorme?', 'Il sonno è evidentemente una materia facoltativa.'],
        ['7.30', 'Un raro esempio di equilibrio tra studio e riposo.'],
        ['8.30 (Alberto approved)', 'Metodo approvato da Alberto. La puntualità resta da verificare.']
      ]
    ),

    question(
      'reward',
      'Quante uscite hai saltato per preparare esami che poi hai rimandato?',
      [
        ['Zero', 'La commissione contesta la veridicità della risposta.'],
        ['Poche', 'Una stima decisamente ottimistica.'],
        ['Abbastanza', 'Si riconosce un significativo sacrificio della vita sociale.'],
        ['Un numero vicino al centinaio', 'Alberto si riserva il diritto di chiedere un risarcimento.']
      ]
    ),

    question(
      'doctor',
      'Quante pagine hai ripetuto a Alberto il giorno prima dei tuoi esami?',
      [
        ['Il giusto', 'La definizione di giusto necessita di ulteriori approfondimenti.'],
        ['Non molte', 'Alberto, in qualità di testimone, non conferma.'],
        ['Troppe', 'La commissione riconosce il contributo del relatore non ufficiale.'],
        ['Un numero vicino al milione', 'Si propone il conferimento di una laurea honoris causa ad Alberto.']
      ]
    )
  ]
};
