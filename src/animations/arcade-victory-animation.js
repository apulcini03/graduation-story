import {gsap} from 'gsap';
import {victoryConfig} from '../config/arcade-victory.js';
export function createVictoryTimeline({shade,figure,cap,stars,message,origin,onDone,phase,reduced=false}) {
 const t=victoryConfig.timing;
 const zoom=t.darken,capStart=zoom+t.zoom,descent=capStart+t.capReveal,celebrate=descent+t.descent,messageStart=celebrate+t.celebration;
 const finish=()=>{phase('COMPLETE');onDone();};
 const final=()=>{gsap.set([shade,figure,cap,message],{opacity:1});gsap.set(figure,{x:0,y:0,scale:1});gsap.set(cap,{yPercent:0});gsap.set(stars,{opacity:0});};
 if(reduced){final();finish();return {kill(){},pause(){},resume(){},finish(){}};}
 gsap.set([figure,cap,message,stars],{opacity:0});
 const timeline=gsap.timeline({onComplete:finish});
 timeline.call(()=>phase('DARKEN'),[],0).fromTo(shade,{opacity:0},{opacity:1,duration:t.darken},0)
 .call(()=>phase('ZOOM'),[],zoom).fromTo(figure,{opacity:0,x:origin.x,y:origin.y,scale:origin.scale},{opacity:1,x:0,y:0,scale:1,duration:t.zoom,ease:'power2.inOut'},zoom)
 .call(()=>phase('CAP_START'),[],capStart).fromTo(cap,{opacity:0,yPercent:-100*victoryConfig.anchor.drop/(victoryConfig.anchor.width*victoryConfig.width/victoryConfig.height)},{opacity:1,duration:t.capReveal},capStart)
 .call(()=>phase('CAP_DESCENT'),[],descent).to(cap,{yPercent:0,duration:t.descent,ease:'power2.out'},descent)
 .call(()=>phase('CELEBRATION'),[],celebrate).fromTo(stars,{opacity:0},{opacity:1,duration:victoryConfig.effects.starsIn,stagger:0},celebrate).to(stars,{opacity:0,duration:victoryConfig.effects.starsOut},celebrate+t.celebration-victoryConfig.effects.starsOut)
 .call(()=>phase('MESSAGE'),[],messageStart).fromTo(message,{opacity:0},{opacity:1,duration:t.message},messageStart);
 return {kill:()=>timeline.kill(),pause:()=>timeline.pause(),resume:()=>timeline.resume(),finish(){timeline.kill();final();finish();}};
}
