import { gsap } from 'gsap';
import { readMotionDuration } from './motion.js';
import { envelopeGeometry } from '../config/conclusions.js';

export function readEnvelopeTiming(scope) {
  return Object.fromEntries(['seal', 'flap', 'extract', 'center', 'exit'].map(name => [name, readMotionDuration(scope, `--duration-envelope-${name}`)]));
}

export function createEnvelopeOpening({ stage, shell, flap, seal, sheet, shadow, geometry }) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)'), events = new AbortController();
  const nodes = [shell, flap, seal, sheet, shadow];
  let timeline, callback, running = false, dead = false;
  function stop() { timeline?.eventCallback('onComplete', null); timeline?.kill(); timeline = undefined; }
  function cancel({ restore = true } = {}) {
    stop(); running = false; callback = undefined;
    if (!restore) return;
    gsap.set(nodes, { clearProps: 'transform,opacity,visibility,zIndex' });
    shell.hidden = false; stage.dataset.openingPhase = 'closed';
    const g = geometry(); gsap.set(sheet, { scale: g.scale, y: g.initialY });
  }
  function setReady() {
    gsap.set(sheet, { scale: 1, y: 0, autoAlpha: 1, zIndex: 8 });
    shell.hidden = true; stage.dataset.openingPhase = 'ready';
  }
  function finish() {
    if (dead || !running) return;
    stop(); running = false;
    setReady();
    const done = callback; callback = undefined; done?.();
  }
  const resume = () => { if (!document.hidden) timeline?.resume(); };
  document.addEventListener('visibilitychange', () => document.hidden ? timeline?.pause() : resume(), { signal: events.signal });
  document.addEventListener('freeze', () => timeline?.pause(), { signal: events.signal });
  document.addEventListener('resume', resume, { signal: events.signal });
  window.addEventListener('pagehide', () => timeline?.pause(), { signal: events.signal });
  window.addEventListener('pageshow', resume, { signal: events.signal });
  preference.addEventListener('change', event => { if (event.matches) finish(); }, { signal: events.signal });
  cancel();
  return {
    get isRunning() { return running; },
    play(onComplete) {
      if (dead || running) return false;
      cancel(); callback = onComplete; running = true;
      if (preference.matches || !CSS.supports('perspective', '1px')) { finish(); return true; }
      try {
        const t = readEnvelopeTiming(stage), g = geometry();
        if (Object.values(t).some(n => !Number.isFinite(n) || n < 0)) throw new RangeError('Durate busta non valide');
        const flapAt = t.seal, extractAt = flapAt + t.flap, centerAt = extractAt + t.extract, exitAt = centerAt + t.center;
        const phase = name => { stage.dataset.openingPhase = name; };
        timeline = gsap.timeline({ paused: true, onComplete: finish });
        timeline.call(() => phase('seal'), [], 0)
          .to(seal, { autoAlpha: 0, yPercent: -12, scale: 1.04, duration: t.seal, ease: 'power1.out' }, 0)
          .call(() => phase('flap'), [], flapAt)
          .to(flap, { rotationX: envelopeGeometry.angle, duration: t.flap, ease: 'power2.inOut' }, flapAt)
          .set(flap, { zIndex: 1 }, extractAt)
          .call(() => phase('extract'), [], extractAt)
          .to(sheet, { y: g.extractedY, duration: t.extract, ease: 'power2.inOut' }, extractAt)
          .to(shadow, { opacity: .3, duration: t.extract, ease: 'power1.out' }, extractAt)
          .set(sheet, { zIndex: 8 }, centerAt)
          .call(() => phase('center'), [], centerAt)
          .to(sheet, { y: 0, scale: 1, duration: t.center, ease: 'power2.inOut' }, centerAt)
          .call(() => phase('exit'), [], exitAt)
          .to(shell, { autoAlpha: 0, duration: t.exit, ease: 'power1.out' }, exitAt);
        gsap.ticker.tick(); timeline.play(0);
        if (document.hidden) timeline.pause();
      } catch { stage.dataset.openingFallback = 'true'; finish(); }
      return true;
    },
    cancel,
    restore() { if (dead) return;cancel({restore:false});setReady(); },
    resize() { if (running) finish(); },
    destroy() { if (dead) return; cancel(); dead = true; events.abort(); },
  };
}
