import {gsap} from 'gsap';import {readMotionDuration} from './motion.js';
export function createExamStampAnimation(element){
 const header=element.querySelectorAll('.inside-page__label,.narrative-section,h1'),stamp=element.querySelector('svg'),ending=element.querySelectorAll('.exam-dedication,.exam-conclusion,.scene-controls'),text=element.querySelector('.inside-page__text');
 const targets=[...header,stamp,text,...ending];
 const prepare=()=>{gsap.set(targets,{autoAlpha:0});element.dataset.stampState='prepared'};
 const finish=()=>{gsap.set(targets,{autoAlpha:1,clearProps:'transform'});element.dataset.stampState='complete'};
 prepare();return{finish,appendTo(timeline,start=0){prepare();const t=n=>readMotionDuration(element,'--duration-stamp-'+n);timeline.to(header,{autoAlpha:1,duration:t('header')},start).fromTo(stamp,{scale:1.2,autoAlpha:0},{scale:1,autoAlpha:1,duration:t('press'),ease:'power2.in'},start+t('pause')).to(text,{autoAlpha:1,duration:t('header')},start+t('pause')+t('press')).to(ending,{autoAlpha:1,duration:t('ending')},start+t('pause')+t('press')).call(finish);},destroy(){gsap.killTweensOf(targets);finish()}};
}
