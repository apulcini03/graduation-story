import template from './design-system-preview.html?raw';
import '../styles/design-system-preview.css';
import { palette } from '../config/design-system.js';
import { createMotionPlayer } from '../animations/motion.js';

export function mountDesignPreview(root) {
  root.className = 'full-screen ds-preview';
  root.innerHTML = template;
  document.title = 'Design System · Graduation Story';

  const styles = getComputedStyle(document.documentElement);
  const swatches = root.querySelector('[data-palette]');
  for (const { name, token, use } of palette) {
    const item = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.className = 'preview-swatch';
    swatch.style.setProperty('--swatch-color', `var(${token})`);
    swatch.setAttribute('aria-hidden', 'true');
    const detail = document.createElement('div');
    const label = document.createElement('strong');
    label.textContent = name;
    const code = document.createElement('code');
    code.textContent = styles.getPropertyValue(token).trim().toUpperCase();
    const description = document.createElement('p');
    description.className = 'preview-caption';
    description.textContent = use;
    detail.append(label, code, description);
    item.append(swatch, detail);
    swatches.append(item);
  }

  let actions = 0;
  root.querySelectorAll('[data-demo-button]').forEach((button) => {
    button.addEventListener('click', () => {
      actions += 1;
      root.querySelector('[data-button-status]').textContent = `Pulsante “${button.textContent}” attivato. Azioni di esempio: ${actions}.`;
    });
  });

  const form = root.querySelector('#design-demo-form');
  const fields = [...form.querySelectorAll('input:enabled')];
  function validateField(input) {
    const isNumeric = input.inputMode === 'numeric';
    const valid = isNumeric ? /^[0-9]{6}$/.test(input.value) : input.value.trim().length >= 2 && /\p{L}/u.test(input.value);
    input.dataset.touched = 'true';
    input.setAttribute('aria-invalid', String(!valid));
    const message = root.querySelector(`#${input.id}-message`);
    message.className = `validation-message validation-message--${valid ? 'success' : 'error'}`;
    message.textContent = valid
      ? 'Formato di esempio corretto.'
      : isNumeric ? 'Errore: inserisci esattamente sei cifre.' : 'Errore: inserisci almeno due caratteri, includendo una lettera.';
    return valid;
  }

  for (const input of fields) {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.dataset.touched) validateField(input);
      const status = root.querySelector('[data-form-status]');
      status.className = 'validation-message preview-feedback';
      status.textContent = 'Dati modificati: verifica di nuovo il campione.';
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = fields.filter((input) => !validateField(input));
    const status = root.querySelector('[data-form-status]');
    status.className = `validation-message preview-feedback validation-message--${invalid.length ? 'error' : 'success'}`;
    status.textContent = invalid.length
      ? `Controlla i campi indicati: ${invalid.length}. Nessun dato è stato inviato.`
      : 'Dati di esempio validi. Nessun dato è stato inviato o salvato.';
    invalid[0]?.focus();
  });

  const motion = createMotionPlayer(root);
  const target = root.querySelector('[data-motion-target]');
  root.querySelectorAll('[data-motion]').forEach((button) => {
    button.addEventListener('click', () => {
      motion.play(target, button.dataset.motion);
      root.querySelector('[data-motion-status]').textContent = `Campione “${button.textContent}” applicato. La preferenza di movimento del dispositivo viene rispettata.`;
    });
  });

  root.querySelector('[data-opacity-toggle]').addEventListener('click', (event) => {
    const button = event.currentTarget;
    const dimmed = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(dimmed));
    button.textContent = dimmed ? 'Ripristina il campione' : 'Attenua il campione';
    root.querySelector('[data-opacity-target]').dataset.dimmed = String(dimmed);
  });

  return () => motion.destroy();
}
