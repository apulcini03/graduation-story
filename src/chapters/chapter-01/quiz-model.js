export function createQuizModel(config,saved) {
 const questions=config.questions;
 if(!questions.length||new Set(questions.map(q=>q.id)).size!==questions.length||questions.some(q=>!q.answers.length||new Set(q.answers.map(a=>a.id)).size!==q.answers.length))throw Error('Configurazione quiz non valida');
 const fingerprint=JSON.stringify([config.revision,questions.map(q=>[q.id,q.answers.map(a=>a.id)])]);
 let hash=2166136261;for(const c of fingerprint){hash=Math.imul(hash^c.charCodeAt(0),16777619)}const signature=(hash>>>0).toString(16);
 let confirmed=[];
 if(saved?.version===1&&saved.signature===signature&&Array.isArray(saved.confirmed)){
  for(const q of questions){if(saved.confirmed[confirmed.length]!==q.id)break;confirmed.push(q.id)}
 }
 let index=Math.min(confirmed.length,questions.length-1),selected=null,feedback='';
 const snapshot=()=>({index,question:questions[index],selected,feedback,locked:confirmed.includes(questions[index].id),completed:confirmed.length===questions.length,confirmed:[...confirmed]});
 return {
  getSnapshot:snapshot,
  select(id){if(confirmed.includes(questions[index].id)||!questions[index].answers.some(a=>a.id===id))return false;selected=id;return true},
  confirm(){if(!selected||confirmed.includes(questions[index].id))return false;feedback=questions[index].answers.find(a=>a.id===selected).feedback;confirmed.push(questions[index].id);return true},
  next(){if(!confirmed.includes(questions[index].id)||index===questions.length-1)return false;index++;selected=null;feedback='';return true},
  serialize(){return{version:1,signature,currentQuestion:questions[Math.min(confirmed.length,questions.length-1)].id,confirmed:[...confirmed],completed:confirmed.length===questions.length}},
 };
}
