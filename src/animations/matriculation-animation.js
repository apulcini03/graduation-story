import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';
import { createSignatureAnimation } from './signature-animation.js';

const timingTokens = Object.freeze({
  inputs: '--duration-cover-inputs',
  prepare: '--duration-cover-prepare',
  digit: '--duration-cover-digit',
  typingMax: '--duration-cover-typing-max',
  cursor: '--duration-cover-cursor',
});

export function readMatriculationTiming(scope) {
  return Object.fromEntries(Object.entries(timingTokens).map(([name, token]) => [name, readMotionDuration(scope, token)]));
}

export function typingDuration(length, timing) {
  return Math.min(length * timing.digit, timing.typingMax);
}

/** Una timeline per istanza. Nessun timer: digitazione e fasi vivono nel clock GSAP. */
export function createMatriculationAnimation({ scope, inputs, signature, number, digits, cursor }) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const observer = new ResizeObserver(positionCursor);
  const handwriting = createSignatureAnimation({ element: signature, scope });
  let context;
  let timeline;
  let running = false;
  let disposed = false;
  let completeCallback;
  let digitNodes = [];
  let revealed = 0;
  let restoreStyles;

  function phase(name) { scope.dataset.animationPhase = name; }

  function positionCursor() {
    if (!running || !digitNodes.length) return;
    const node = digitNodes[Math.max(0, revealed - 1)];
    const rect = node.getBoundingClientRect();
    const parent = number.getBoundingClientRect();
    const height = parseFloat(getComputedStyle(number).fontSize);
    cursor.style.left = `${(revealed ? rect.right : rect.left) - parent.left}px`;
    cursor.style.top = `${rect.top - parent.top + (rect.height - height) / 2}px`;
  }

  function reveal(count) {
    const end = Math.min(digitNodes.length, count);
    for (let index = revealed; index < end; index += 1) digitNodes[index].style.opacity = '1';
    revealed = end;
    digits.dataset.visibleDigits = String(end);
    positionCursor();
  }

  function stopTimeline() {
    if (timeline) {
      timeline.eventCallback('onComplete', null);
      timeline.kill();
      timeline = undefined;
    }
    observer.disconnect();
  }

  function finish() {
    if (!running) return;
    stopTimeline();
    reveal(digitNodes.length);
    handwriting.finish();
    // Questi set sono registrati nel contesto e vengono ripristinati da cancel().
    context.add(() => {
      gsap.set(inputs, { opacity: 0, visibility: 'hidden' });
      gsap.set([number, signature], { autoAlpha: 1 });
      gsap.set(cursor, { autoAlpha: 0 });
    });
    running = false;
    phase('completed');
    const callback = completeCallback;
    completeCallback = undefined;
    callback?.();
  }

  function cancel() {
    running = false;
    completeCallback = undefined;
    stopTimeline();
    handwriting.cancel();
    context?.revert();
    context = undefined;
    restoreStyles?.();
    restoreStyles = undefined;
    revealed = 0;
    digits.dataset.visibleDigits = '0';
    phase('idle');
  }

  function onPreferenceChange(event) { if (event.matches) finish(); }
  if (preference.addEventListener) preference.addEventListener('change', onPreferenceChange);
  else preference.addListener(onPreferenceChange);

  return {
    get isRunning() { return running; },
    play(onComplete) {
      if (disposed || running) return false;
      cancel();
      digitNodes = [...digits.children];
      // I tween terminati e rimossi dal clock non devono lasciare stili al ciclo successivo.
      const saved = [
        ...[...inputs, signature, number, cursor].map(node => [node, ['opacity', 'visibility']]),
        [cursor, ['left', 'top']],
        ...digitNodes.map(node => [node, ['opacity']]),
      ].flatMap(([node, properties]) => properties.map(property => ({
        node, property, value: node.style.getPropertyValue(property), priority: node.style.getPropertyPriority(property),
      })));
      restoreStyles = () => saved.forEach(({ node, property, value, priority }) => {
        if (value) node.style.setProperty(property, value, priority);
        else node.style.removeProperty(property);
      });
      running = true;
      completeCallback = onComplete;
      context = gsap.context(() => {}, scope);
      if (preference.matches) {
        finish();
        return true;
      }

      const timing = readMatriculationTiming(scope);
      const progress = { count: 0 };
      digitNodes.forEach((node) => { node.style.opacity = '0'; });
      observer.observe(number);
      context.add(() => {
        gsap.set([signature, number, cursor], { autoAlpha: 0 });
        handwriting.prepare();
        phase('inputs');
        timeline = gsap.timeline({ paused: true, onComplete: finish });
        timeline.addLabel('inputs')
          .to(inputs, { opacity: 0, duration: timing.inputs, ease: 'power1.out' })
          .addLabel('prepare')
          .call(() => phase('prepare'))
          .set(inputs, { visibility: 'hidden' })
          .set(number, { autoAlpha: 1 })
          .call(positionCursor)
          .to(cursor, { autoAlpha: 1, duration: timing.prepare, ease: 'power1.out' })
          .addLabel('typing')
          .call(() => phase('typing'))
          .to(progress, {
            count: digitNodes.length,
            duration: typingDuration(digitNodes.length, timing),
            ease: 'none',
            onUpdate: () => reveal(Math.floor(progress.count)),
          })
          .addLabel('cursor')
          .call(() => { reveal(digitNodes.length); phase('cursor'); })
          .to(cursor, { autoAlpha: 0, duration: timing.cursor, ease: 'power1.out' });
        handwriting.appendTo(timeline, phase);
      });
      // La preparazione SVG può occupare un frame: riallinea il clock prima di fissare lo start.
      gsap.ticker.tick();
      timeline.play(0);
      return true;
    },
    cancel,
    destroy() {
      if (disposed) return;
      disposed = true;
      cancel();
      if (preference.removeEventListener) preference.removeEventListener('change', onPreferenceChange);
      else preference.removeListener(onPreferenceChange);
    },
  };
}
