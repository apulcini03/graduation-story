import {victoryConfig,assetURL,validVictoryAsset} from '../../config/arcade-victory.js';
import {avatarConfig,avatarFrame,validAvatarSheet} from '../../chapters/chapter-02/arcade-avatar.js';
import {drawCollectible,spriteColors} from '../../chapters/chapter-02/arcade-sprites.js';
import {createVictoryTimeline} from '../../animations/arcade-victory-animation.js';
import './victory-overlay.css';
export function createVictoryOverlay(screen,{onBusy=()=>{},announce=()=>{}}={}) {
 const element=document.createElement('section');element.className='victory-overlay';element.hidden=true;element.setAttribute('aria-label','Vittoria: finalmente Dottoressa, con il tocco universitario');
 element.innerHTML='<div class="victory-shade"></div><div class="victory-stage"><div class="victory-figure"><canvas class="victory-avatar" aria-hidden="true"></canvas><div class="victory-hat"><canvas width="32" height="32" aria-hidden="true"></canvas></div></div><div class="victory-stars" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="victory-message"><h2></h2><p></p></div>';
 screen.append(element);
 const figure=element.querySelector('.victory-figure'),avatar=element.querySelector('.victory-avatar'),hat=element.querySelector('.victory-hat'),shade=element.querySelector('.victory-shade'),message=element.querySelector('.victory-message'),stars=element.querySelector('.victory-stars');
 message.querySelector('h2').textContent=victoryConfig.title;message.querySelector('p').textContent=victoryConfig.text;
 const a=victoryConfig.anchor;hat.style.left=`${a.x*100}%`;hat.style.top=`${a.y*100}%`;hat.style.width=`${a.width*100}%`;hat.style.transform=`translate(-50%,-${a.capOriginY*100}%) rotate(${a.tilt}deg)`;
 drawCollectible(hat.querySelector('canvas').getContext('2d'),'cap',0,0,spriteColors(screen),32);
 const image=new Image(),fallback=new Image(),media=matchMedia('(prefers-reduced-motion: reduce)'),events=new AbortController();
 let dead=false,active=false,sequence,hiddenAvatar=false,status='LOADING',generation=0,finished=false,usingFallback=false,fallbackRequested=false,restoring=false;
 function paint(force=false){
  if(dead||(active&&!force))return;const ctx=avatar.getContext('2d');
  const detailed=status==='READY'&&!usingFallback;
  figure.style.aspectRatio=detailed?'704/1344':'1';figure.style.height=detailed?'64%':'52%';figure.style.top=detailed?'30%':'40%';hat.style.width=detailed?`${a.width*100}%`:'55%';hat.style.top=detailed?`${a.y*100}%`:'6%';avatar.width=detailed?704:32;avatar.height=detailed?1344:32;ctx.imageSmoothingEnabled=false;
  if(detailed)ctx.drawImage(image,0,0);else if(fallback.complete&&validAvatarSheet(fallback)){const f=avatarFrame('DOWN');ctx.drawImage(fallback,f.x,f.y,32,32,0,0,32,32)}
  const height=element.querySelector('.victory-stage').clientHeight*(detailed?.64:.52),width=height*(detailed?704/1344:1);figure.style.width=`${width}px`;figure.style.marginLeft=`${-width/2}px`;hat.style.height=`${width*(detailed?a.width:.55)}px`;
  element.dataset.asset=usingFallback?'FALLBACK':status;
 }
 function ensureFallback(){if(!fallbackRequested){fallbackRequested=true;fallback.src=assetURL(avatarConfig.src.replace(/^\//,''));}}
 image.onload=()=>{if(dead)return;status=validVictoryAsset(image)?'READY':'FALLBACK';if(status==='FALLBACK')ensureFallback();if(restoring)usingFallback=status!=='READY';paint(restoring)};image.onerror=()=>{if(dead)return;status='FALLBACK';ensureFallback();paint()};
 fallback.onload=()=>paint(active&&usingFallback);fallback.onerror=()=>{if(!dead)element.dataset.fallback='unavailable'};
 image.src=assetURL(victoryConfig.asset);
 function suspend(){if(active&&!finished){sequence?.pause();element.dataset.suspended='true'}}
 function resume(){if(active&&!finished&&!document.hidden){sequence?.resume();element.dataset.suspended='false'}}
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume(),{signal:events.signal});document.addEventListener('freeze',suspend,{signal:events.signal});document.addEventListener('resume',resume,{signal:events.signal});window.addEventListener('blur',suspend,{signal:events.signal});window.addEventListener('focus',resume,{signal:events.signal});window.addEventListener('pagehide',suspend,{signal:events.signal});window.addEventListener('pageshow',resume,{signal:events.signal});
 let previousSize='';const observer=new ResizeObserver(()=>{const size=screen.clientWidth+'x'+screen.clientHeight;if(previousSize&&previousSize!==size&&active){paint(true);if(!finished)sequence?.finish();}previousSize=size});observer.observe(screen);
 const reduced=()=>{if(active&&!finished&&media.matches)sequence?.finish()};media.addEventListener('change',reduced);
 function reset(){generation++;active=false;finished=false;usingFallback=false;restoring=false;element.dataset.suspended='false';sequence?.kill();sequence=null;element.hidden=true;for(const n of[figure,shade,hat.querySelector('canvas'),message,stars]){n.style.transform='';n.style.opacity='';}element.dataset.phase='IDLE';if(hiddenAvatar){screen.querySelector('.arcade-board canvas')?.classList.remove('victory-board-hidden');hiddenAvatar=false}onBusy(false)}
 return {element,
  show(snapshot,{instant=false}={}){if(dead||active)return;restoring=instant;active=true;finished=false;usingFallback=status!=='READY';if(usingFallback)ensureFallback();element.dataset.suspended='false';const token=++generation;element.hidden=false;paint(true);onBusy(true);element.dataset.phase='DARKEN';
   const board=screen.querySelector('.arcade-board canvas'),b=board.getBoundingClientRect(),r=figure.getBoundingClientRect();
   const origin={x:b.x+(snapshot.position.x+.5)*b.width/13-(r.x+r.width/2),y:b.y+(snapshot.position.y+.5)*b.height/11-(r.y+r.height/2),scale:(b.width/13)/r.height};

   const done=()=>{if(dead||token!==generation||finished)return;finished=true;element.dataset.phase='COMPLETE';board.classList.add('victory-board-hidden');hiddenAvatar=true;onBusy(false);announce(victoryConfig.title+' '+victoryConfig.text)};
   try{sequence=createVictoryTimeline({shade,figure,cap:hat.querySelector('canvas'),stars,message,origin,onDone:done,phase:p=>{if(token===generation){element.dataset.phase=p;if(p==='ZOOM'||p==='COMPLETE'){board.classList.add('victory-board-hidden');hiddenAvatar=true;}}},reduced:instant||media.matches});}catch{figure.style.transform='none';for(const n of[shade,figure,hat.querySelector('canvas'),message])n.style.opacity='1';done()}
  },reset,destroy(){if(dead)return;reset();dead=true;events.abort();observer.disconnect();media.removeEventListener('change',reduced);image.onload=image.onerror=fallback.onload=fallback.onerror=null;element.remove()},
 };
}
