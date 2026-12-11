import template from './cover.html?raw';
import './cover.css';
import { CANDIDATE_MAX_LENGTH, COVER_STATES } from './cover-model.js';

/** Solo presentazione: nessuna timeline, validazione o transizione di stato. */
export function createCoverView(root, content) {
  root.className = 'cover-screen';
  root.innerHTML = template;
  root.querySelectorAll('[data-thesis]').forEach((node) => {
    node.textContent = content[node.dataset.thesis];
  });
  const crest = root.querySelector('[data-cover-crest]');
  crest.src = content.crest.src.startsWith('/assets/') ? (import.meta.env?.BASE_URL || '/') + content.crest.src.slice(1) : content.crest.src;
  crest.alt = content.crest.alt;
  const form = root.querySelector('[data-cover-form]');
  const fields = {
    candidate: form.elements.namedItem('candidate'),
    studentId: form.elements.namedItem('studentId'),
  };
  fields.candidate.maxLength = CANDIDATE_MAX_LENGTH;
  const view = {
    sheet: root.querySelector('[data-cover-state]'),
    scene: root.querySelector('[data-book-scene]'),
    binding: root.querySelector('[data-book-binding]'),
    form, fields,
    signature: root.querySelector('[data-cover-part="candidate-signature"]'),
    number: root.querySelector('[data-cover-part="student-id-value"]'),
    digits: root.querySelector('[data-cover-part="student-id-digits"]'),
    cursor: root.querySelector('[data-cover-cursor]'),
    completeButton: form.querySelector('[type="submit"]'),
    editButton: root.querySelector('[data-cover-edit]'),
    openButton: root.querySelector('[data-cover-open]'),
    actions: root.querySelector('.cover-actions'),
    status: root.querySelector('[data-cover-status]'),
  };
  view.signature.classList.add('cover-static');
  const errors = {
    candidate: root.querySelector('#cover-candidate-error'),
    studentId: root.querySelector('#cover-student-id-error'),
  };

  function render(snapshot, touched) {
    const editing = snapshot.state === COVER_STATES.EDITING;
    const animating = snapshot.state === COVER_STATES.ANIMATING;
    const completed = snapshot.state === COVER_STATES.COMPLETED;
    const opening = snapshot.state === COVER_STATES.OPENING;
    const printed = completed || opening || snapshot.state === COVER_STATES.OPENED;
    view.sheet.dataset.coverState = snapshot.state;
    view.scene.dataset.bookState = snapshot.state;
    view.sheet.dataset.longName = String(snapshot.values.candidate.length > 40);
    form.setAttribute('aria-busy', String(animating || opening));
    for (const [name, input] of Object.entries(fields)) {
      if (input.value !== snapshot.values[name]) input.value = snapshot.values[name];
      input.hidden = printed;
      input.disabled = !editing;
      input.setAttribute('aria-hidden', String(!editing));
      const error = editing && touched.has(name) ? snapshot.errors[name] : '';
      input.setAttribute('aria-invalid', String(Boolean(error)));
      errors[name].textContent = error;
      errors[name].hidden = !error;
    }
    view.signature.textContent = snapshot.values.candidate.trim();
    const value = snapshot.values.studentId.trim();
    if (view.digits.textContent !== value) {
      view.digits.replaceChildren(...Array.from(value, (character) => {
        const digit = document.createElement('span');
        digit.textContent = character;
        return digit;
      }));
    }
    for (const node of [view.signature, view.number]) {
      node.hidden = false;
      node.setAttribute('aria-hidden', String(!printed));
    }
    view.cursor.hidden = printed;
    view.completeButton.hidden = false;
    view.completeButton.disabled = !editing || !snapshot.valid;
    view.completeButton.setAttribute('aria-hidden', String(!editing));
    view.editButton.hidden = false;
    view.editButton.disabled = !completed;
    view.editButton.setAttribute('aria-hidden', String(!completed));
    // Durante OPENING i controlli restano nello slot mentre sfumano, ma sono inerti.
    view.openButton.hidden = !completed && !opening;
    view.openButton.disabled = !completed;
    view.openButton.setAttribute('aria-hidden', String(!completed));
    view.sheet.setAttribute('aria-hidden', String(opening || snapshot.state === COVER_STATES.OPENED));
    view.sheet.toggleAttribute('inert', opening || snapshot.state === COVER_STATES.OPENED);
    if (editing) view.sheet.dataset.animationPhase = 'idle';
  }

  return { ...view, render };
}
