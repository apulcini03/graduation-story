import { createInsidePage } from '../chapters/inside-page/inside-page.js';
import './scene-container/scene-container.css';

export function createResumeScreen(root, { onResume, onRestart }) {
  root.className = 'cover-screen resume-page';
  const host = document.createElement('div'); host.className = 'content-container'; root.replaceChildren(host);
  const page = createInsidePage(host, { label:'LA TUA TESI', title:'La storia ti aspetta.', text:'Puoi continuare il percorso o ricominciare.', pageNumber:'' });
  page.show(true);
  const controls = document.createElement('div'); controls.className = 'scene-controls'; page.element.append(controls);
  const listeners = new AbortController();
  for (const [label, action] of [['Riprendi da dove eri rimasta',onResume],['Ricomincia dall’inizio',onRestart]]) {
    const button = document.createElement('button'); button.className = 'button button--text'; button.type = 'button'; button.textContent = label;
    button.addEventListener('click',action,{signal:listeners.signal}); controls.append(button);
  }
  page.element.focus({preventScroll:true});
  return { destroy() { listeners.abort(); page.destroy(); } };
}
