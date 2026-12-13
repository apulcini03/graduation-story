import { createInsidePage } from '../inside-page/inside-page.js';
import { createMemoryReveal } from '../../animations/memory-reveal.js';
import './memory-scene.css';

export function createMemoryScene(host, content, { index, memories, images }) {
  const page = createInsidePage(host, content);
  page.element.classList.add('memory-page');
  page.element.querySelector('.inside-page__text').remove();
  page.element.querySelector('footer').remove();
  const area = document.createElement('div'); area.className = 'memory-area';
  const frame = document.createElement('div'); frame.className = 'memory-frame';
  const picture = document.createElement('div'); picture.className = 'memory-picture';
  const placeholder = document.createElement('div'); placeholder.className = 'memory-placeholder'; placeholder.setAttribute('role', 'img'); placeholder.setAttribute('aria-label', `Fotografia ${index + 1} non disponibile`);
  placeholder.innerHTML = '<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M5 5h54v38H5zM10 36l13-14 11 11 8-9 12 12M42 13h6v6h-6z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const label = document.createElement('span'); label.textContent = `Fotografia ${index + 1}`; placeholder.append(label);
  picture.append(placeholder); frame.append(picture); area.append(frame); page.content.append(area);
  const progress = document.createElement('div'); progress.className = 'memory-progress';
  const counter = document.createElement('p'); counter.textContent = `${index + 1}/${memories.length}`; counter.setAttribute('aria-label', `Fotografia ${index + 1} di ${memories.length}`);
  const dots = document.createElement('div'); dots.className = 'memory-dots'; dots.setAttribute('aria-hidden', 'true');
  memories.forEach((_, i) => { const dot = document.createElement('span'); dot.classList.toggle('is-current', i === index); dots.append(dot); });
  progress.append(counter, dots); page.content.append(progress);
  const controls = document.createElement('div'); controls.className = 'scene-controls'; page.element.append(controls);
  const reveal = createMemoryReveal(page.element, controls);
  const resize = new ResizeObserver(() => {
    const styles=getComputedStyle(area);
    const width=area.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight);
    const height=area.clientHeight-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom);
    frame.style.width=`${Math.max(0,Math.min(width,height*3/4))}px`;
  });
  resize.observe(area);
  let dead = false;
  page.element.dataset.imageState = content.image ? 'loading' : 'placeholder';
  if (content.image) images.load(content.image).then(image => {
    if (dead) return;
    if (!image) { page.element.dataset.imageState = 'error'; return; }
    image.alt = content.alt || content.title; image.style.objectFit = content.fit; image.style.objectPosition = content.focalPosition;
    picture.replaceChildren(image); page.element.dataset.imageState = 'ready';
  });
  if (memories[index + 1]?.image) images.load(memories[index + 1].image);
  return { ...page, controls, reveal, destroy() { dead = true; resize.disconnect(); reveal.destroy(); page.destroy(); } };
}
