import { mountStory } from '../services/story.js';
import { PREVIEW_PROGRESS_KEY } from '../services/progress.js';
const registry = [
  { id:'introduction', scenes:[
    {id:'demo-intro-01',order:0,component:'inside-page',type:'narrative',advance:'read',available:true},
    {id:'demo-intro-02',order:1,component:'inside-page',type:'narrative',advance:'read',available:true},
  ]},
  {id:'chapter-01',scenes:[{id:'demo-interactive',completionLabel:'Simula completamento',order:0,component:'inside-page',type:'interactive',advance:'complete',available:true}]},
  {id:'chapter-02',scenes:[{id:'demo-chapter-02',order:0,component:'inside-page',type:'narrative',advance:'read',available:true}]},
];
const contents = {
  'demo-intro-01': ['INTRODUZIONE','Introduzione — Pagina 1.','Una pagina dimostrativa.','I'],
  'demo-intro-02': ['INTRODUZIONE','Introduzione — Pagina 2.','Il percorso continua.','II'],
  'demo-interactive': ['CAPITOLO I','Una scena interattiva.','Completa la simulazione per proseguire.','III'],
  'demo-chapter-02': ['CAPITOLO II','Pagina dimostrativa.','La simulazione è completata.','IV'],
};
export const mountNavigationPreview = root => mountStory(root, { registry, key:PREVIEW_PROGRESS_KEY, preview:true,
  contentFor(scene) { const [label,title,text,pageNumber] = contents[scene.id]; return {label,title,text,pageNumber}; },
});
