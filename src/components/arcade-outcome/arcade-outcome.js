import './arcade-outcome.css';
// Temporary presentation hook. A future cinematic sequence can replace showVictory.
export function createArcadeOutcome(screen, feedback, content, announce) {
  const notice = document.createElement('span'); notice.className='arcade-objective';notice.setAttribute('aria-hidden','true');feedback.append(notice);
  const element=document.createElement('section');element.className='arcade-outcome';element.hidden=true;element.setAttribute('aria-hidden','true');
  const title=document.createElement('h2'),text=document.createElement('p');element.append(title,text);screen.append(element);
  return {
    showUnlocked() { notice.textContent=content.unlockedTitle+'\n'+content.unlockedText;announce(content.unlockedTitle+' '+content.unlockedText); },
    showVictory(snapshot) {
      notice.textContent='';title.textContent=content.victoryTitle;text.textContent=content.victoryText;
      // Keep the avatar visible even when the map fills the screen at 320×568.
      element.dataset.edge=snapshot.position.y<=5?'bottom':'top';element.hidden=false;
      announce(content.victoryTitle+' '+content.victoryText);
    },
    reset() { notice.textContent='';element.hidden=true; },
    destroy() { element.remove();notice.remove(); },
  };
}
