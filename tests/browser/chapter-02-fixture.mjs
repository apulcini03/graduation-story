import {navigate} from './cdp.mjs';
import {chapter02Fixture} from '../helpers/chapter-02-progress.js';
export async function resumeChapter(b,j,base){await navigate(b,base,'.resume-page');await b.evaluate(`document.querySelector('.resume-page button').click()`);await j.wait(()=>b.evaluate(`!!document.querySelector('.scene-host')&&!document.querySelector('.scene-host').hasAttribute('inert')`),18000)}
export async function seedChapter(b,j,base,checkpoint){
 await navigate(b,base,'main');const data=chapter02Fixture(checkpoint);
 await b.evaluate(`localStorage.setItem('graduation-story:progress:v1',${JSON.stringify(JSON.stringify(data.progress))});localStorage.setItem('graduation-story:progress:v1:quiz:v1',${JSON.stringify(JSON.stringify(data.quiz))})`);
 await resumeChapter(b,j,base);
}
