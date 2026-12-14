import {gsap} from 'gsap';
import {ending} from '../../config/ending.js';
import {createAcademicEmblem} from '../chapter-03/academic-emblem.js';
import {readMotionDuration} from '../../animations/motion.js';
import './ending.css';
export function createEnding(host,content,context){
 const element=document.createElement('article');element.className='story-ending';element.tabIndex=-1;
 const emblem=createAcademicEmblem(),first=document.createElement('h1'),second=document.createElement('p'),divider=document.createElement('div'),congratulations=document.createElement('p'),date=document.createElement('p');
 first.textContent=ending.first;second.textContent=ending.second;congratulations.textContent=ending.congratulations;date.textContent=ending.date;
 first.className='ending-first';second.className='ending-second';congratulations.className='ending-congratulations';date.className='ending-date';divider.className='ornamental-divider';divider.setAttribute('aria-hidden','true');
 element.append(emblem,first,divider,second,congratulations,date);host.append(element);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),targets=[emblem,first,divider,second,congratulations,date];let timeline;
 const finish=()=>{gsap.set(targets,{clearProps:'opacity,visibility,transform'});element.dataset.ready='true'};
 const reveal={static:context.options?.restored||reduced.matches,finish,appendTo(t,at){timeline=t;gsap.set(targets,{autoAlpha:0});const a=readMotionDuration(element,'--duration-ending-emblem'),b=readMotionDuration(element,'--duration-ending-phrases'),c=readMotionDuration(element,'--duration-ending-details');t.to(emblem,{autoAlpha:1,duration:a},at).to([first,divider,second],{autoAlpha:1,y:0,duration:b},at+a).to([congratulations,date],{autoAlpha:1,duration:c},at+a+b).call(finish,[],at+a+b+c)}};
 return{element,content:element,ownsControls:true,reveal,show(){element.hidden=false},destroy(){timeline?.killTweensOf(targets);element.remove()}};
}
