import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';

export function readBookTiming(scope) {
  return Object.fromEntries(['ready', 'controls', 'turn', 'content']
    .map(name => [name, readMotionDuration(scope, `--duration-book-${name}`)]));
}

/** Un controller per la comparsa dell'azione e la successiva apertura, mai concorrenti. */
export function createBookOpeningAnimation({ scene, binding, cover, actions, openButton, content, reveal }) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = [cover, actions, openButton, content];
  const original = nodes.map(node => [node, node.getAttribute('style')]);
  let timeline;
  let shadow;
  let callback;
  let readyCallback;
  let running = false;
  let disposed = false;

  const phase = value => { scene.dataset.openingPhase = value; };
  function stop() {
    if (timeline) {
      timeline.eventCallback('onComplete', null);
      timeline.kill();
      timeline = undefined;
    }
  }
  function removeEffects() {
    shadow?.remove();
    shadow = undefined;
    scene.removeAttribute('data-opening');
    gsap.set(cover, { clearProps: 'transform' });
  }
  function finish() {
    if (!running || disposed) return;
    stop();
    running = false;
    cover.hidden = true;
    removeEffects();
    gsap.set(content, { autoAlpha: 1, y: 0, clearProps: 'transform' });
    reveal?.finish();
    phase('opened');
    const done = callback;
    callback = undefined;
    done?.();
  }
  function ready() {
    stop();
    gsap.set(openButton, { autoAlpha: 1 });
    phase('ready');
    const done = readyCallback;
    readyCallback = undefined;
    done?.();
  }
  function onPreference(event) {
    if (!event.matches) return;
    if (running) finish();
    else if (readyCallback) ready();
  }
  if (preference.addEventListener) preference.addEventListener('change', onPreference);
  else preference.addListener(onPreference);

  function cancel() {
    stop();
    running = false;
    callback = readyCallback = undefined;
    removeEffects();
    for (const [node, style] of original) {
      if (style === null) node.removeAttribute('style');
      else node.setAttribute('style', style);
    }
    cover.hidden = false;
    phase('idle');
  }

  return {
    get isRunning() { return running; },
    revealAction(onReady) {
      if (disposed || running) return false;
      stop();
      readyCallback = onReady;
      phase('ready-reveal');
      if (preference.matches) ready();
      else timeline = gsap.fromTo(openButton, { autoAlpha: 0 }, {
        autoAlpha: 1, duration: readBookTiming(scene).ready, ease: 'power1.out', onComplete: ready,
      });
      return true;
    },
    play(onComplete) {
      if (disposed || running) return false;
      stop();
      readyCallback = undefined;
      running = true;
      callback = onComplete;
      phase('prepare');
      try {
        const timing = readBookTiming(scene);
        if (Object.values(timing).some(value => !Number.isFinite(value) || value < 0)) throw new Error('Durate non valide');
        if (preference.matches || !CSS.supports('perspective', '1px')) {
          finish();
          return true;
        }
        scene.setAttribute('data-opening', '');
        shadow = document.createElement('div');
        shadow.className = 'book-shadow';
        shadow.setAttribute('aria-hidden', 'true');
        binding.append(shadow);
        const style = getComputedStyle(scene);
        const angle = parseFloat(style.getPropertyValue('--book-open-angle'));
        if (!Number.isFinite(angle)) throw new Error('Angolo non valido');
        gsap.set(content, { autoAlpha: 0, y: style.getPropertyValue('--book-reveal-distance').trim() });
        timeline = gsap.timeline({ paused: true, onComplete: finish });
        timeline.addLabel('prepare')
          .to(actions, { opacity: 0, duration: timing.controls, ease: 'power1.out' })
          .addLabel('turn')
          .call(() => phase('turn'))
          .to(cover, { rotationY: angle, duration: timing.turn, ease: 'power2.inOut' }, 'turn')
          .to(shadow, { opacity: 1, duration: timing.turn / 2, ease: 'sine.inOut' }, 'turn')
          .to(shadow, { opacity: 0, duration: timing.turn / 2, ease: 'sine.inOut' }, `turn+=${timing.turn / 2}`)
          .addLabel('content')
          .call(() => { cover.hidden = true; shadow?.remove(); phase('content'); })
          ;
        if (reveal) {
          gsap.set(content, { autoAlpha:1, y:0 });
          reveal.appendTo(timeline);
        } else timeline.to(content, { autoAlpha: 1, y: 0, duration: timing.content, ease: 'power2.out' });
        timeline.play(0);
      } catch {
        // Anche una configurazione grafica non utilizzabile deve lasciare una pagina raggiungibile.
        scene.dataset.openingFallback = 'true';
        finish();
      }
      return true;
    },
    cancel,
    destroy() {
      if (disposed) return;
      cancel();
      disposed = true;
      if (preference.removeEventListener) preference.removeEventListener('change', onPreference);
      else preference.removeListener(onPreference);
    },
  };
}
