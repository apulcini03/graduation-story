import { gsap } from 'gsap';

export const motionPresets = Object.freeze({
  'fade-in': { from: { opacity: 0 }, to: { opacity: 1 }, duration: '--duration-normal', ease: 'power2.out' },
  'fade-out': { from: { opacity: 1 }, to: { opacity: 0 }, duration: '--duration-normal', ease: 'power2.in' },
  'reveal-up': { from: { opacity: 0 }, to: { opacity: 1, y: 0 }, duration: '--duration-cinematic', ease: 'power3.out' },
});

/** Legge un token CSS espresso in ms o s e restituisce secondi per GSAP. */
export function readMotionDuration(scope, token) {
  const value = getComputedStyle(scope).getPropertyValue(token).trim();
  return parseFloat(value) / (value.endsWith('ms') ? 1000 : 1);
}

/** Un controller per scena; destroy() ripristina gli stili e rimuove i listener. */
export function createMotionPlayer(scope) {
  const media = gsap.matchMedia();
  let tween;
  let lastTarget;
  let lastEffect;
  let run;

  media.add({
    reduced: '(prefers-reduced-motion: reduce)',
    standard: '(prefers-reduced-motion: no-preference)',
  }, (context) => {
    // Un cambio di preferenza durante una dimostrazione porta subito allo stato finale.
    if (lastTarget) {
      gsap.set(lastTarget, { opacity: lastEffect === 'fade-out' ? 0 : 1, y: 0 });
    }

    context.add('play', (target, effect) => {
      const preset = motionPresets[effect];
      if (!preset) throw new RangeError(`Animazione non disponibile: ${effect}`);
      tween?.kill();
      lastTarget = target;
      lastEffect = effect;
      const styles = getComputedStyle(scope);
      const duration = readMotionDuration(scope, preset.duration);
      const from = { y: 0, ...preset.from };
      if (effect === 'reveal-up') from.y = styles.getPropertyValue('--reveal-distance').trim();

      if (context.conditions.reduced) {
        gsap.set(target, { ...preset.to, y: 0 });
      } else {
        tween = gsap.fromTo(target, from, { ...preset.to, duration, ease: preset.ease, overwrite: 'auto' });
      }
    });
    run = context.play;
    return () => tween?.kill();
  }, scope);

  return {
    play: (target, effect) => run(target, effect),
    destroy: () => media.revert(),
  };
}
