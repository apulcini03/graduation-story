export const examIntroduction = {id:'chapter-01-01',label:'CAPITOLO I',section:'Prima prova sperimentale',title:"L'ultimo esame",text:'La candidata è invitata a sostenere una breve prova teorica composta da cinque quesiti.',illustration:'document',position:'1 / 3',pageNumber:'V',navigation:{nextLabel:"Inizia l'esame.",previous:true},information:['5 quesiti a risposta multipla.','Nessun limite di tempo.','Valutazione finale della commissione.'],closing:'In bocca al lupo, Dottoressa.'};
export const examResult = {id:'chapter-01-result',label:'CAPITOLO I',section:"Verbale d'esame",title:'Prova superata',text:'La candidata ha superato con successo la prova teorica.',dedication:'Non avevo alcun dubbio.',closing:'Si rende ora necessario verificare le competenze acquisite attraverso una prova pratica.',pageNumber:'VII'};
const question=(id,text,rows)=>({id,text,answers:rows.map(([text,feedback],i)=>({id:`${id}-${String.fromCharCode(97+i)}`,text,feedback}))});
export const quizConfig = {revision:1,questions:[
 question('energy','Qual è stata la principale fonte di energia durante questi anni?',[
 ['Una dieta equilibrata','Una risposta scientificamente interessante.'],['Il caffè','Carburante ufficiale degli universitari.'],['La disperazione','Un metodo ampiamente documentato.'],['Tutte le precedenti','La commissione conferma.']]),
 question('sentence','Qual è la frase più comune prima di un esame?',[
 ['Sono preparatissima','Notevole sicurezza della candidata.'],['Non so niente','Un grande classico universitario.'],["Non vedo l'ora",'La commissione nutre qualche dubbio.'],['Che bella giornata','Ottimismo degno di nota.']]),
 question('method','Qual è il metodo di studio più efficace?',[
 ['Studiare con largo anticipo','Un approccio teoricamente impeccabile.'],["Ripetere fino all'ultimo",'Una metodologia consolidata.'],['Confidare nella fortuna','Anche questa è una strategia.'],['Una combinazione delle precedenti','Risultati sperimentali promettenti.']]),
 question('reward','Cosa merita la candidata dopo tutti questi anni?',[
 ['Un altro esame','Richiesta respinta dalla commissione.'],['Altre ore di studio','Non se ne parla.'],["Un po' di meritato riposo","Approvato all'unanimità."],['Una nuova sessione','Ipotesi immediatamente scartata.']]),
 question('doctor','Chi è finalmente una Dottoressa?',[
 ['Io','Risposta esatta.'],['Sempre io','Risposta confermata.'],['Assolutamente io','Nessun dubbio a riguardo.'],['Tutte le precedenti','Risposta ineccepibile.']]),
]};
