import { thesis } from '../../config/thesis.js';
import { createMatriculationAnimation } from '../../animations/matriculation-animation.js';
import { COVER_STATES, createCoverModel, validateCover } from './cover-model.js';
import { createCoverView } from './cover-view.js';
import { createBookOpeningAnimation } from '../../animations/book-opening-animation.js';
import { createInsidePage } from '../inside-page/inside-page.js';
import '../../animations/book-opening.css';

export function mountCover(root, content = thesis, { onOpened, createPage = createInsidePage } = {}) {
  const view = createCoverView(root, content);
  const { fields, form, sheet, scene, binding, signature, number, digits, cursor, status, editButton, openButton, actions } = view;
  const page = createPage(binding);
  const model = createCoverModel();
  const touched = new Set();
  const listeners = new AbortController();
  const animation = createMatriculationAnimation({ scope: sheet, inputs: Object.values(fields), signature, number, digits, cursor });
  const opening = createBookOpeningAnimation({ scene, binding, cover: sheet, actions, openButton, content: page.content, reveal: page.reveal });
  let disposed = false;
  let generation = 0;

  function render() { view.render(model.getSnapshot(), touched); }

  function completeSequence() {
    if (disposed || model.getSnapshot().state !== COVER_STATES.ANIMATING) return;
    model.complete();
    render();
    status.textContent = 'Copertina completata. Puoi aprire la tesi o modificare i dati.';
    opening.revealAction(() => {
      if (!disposed && model.getSnapshot().state === COVER_STATES.COMPLETED && document.hasFocus()
        && (document.activeElement === sheet || document.activeElement === document.body)) {
        openButton.focus({ preventScroll: true });
      }
    });
  }

  function startSequence(values) {
    const current = ++generation;
    sheet.dataset.animationPhase = 'waiting';
    // I font locali devono avere le loro metriche finali prima del clock GSAP.
    const fonts = [[signature, values.candidate], [number, values.studentId]].map(([node, text]) => {
      const style = getComputedStyle(node);
      return document.fonts.load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, text);
    });
    Promise.all(fonts).catch(() => []).then(() => {
      if (!disposed && current === generation && model.getSnapshot().state === COVER_STATES.ANIMATING) {
        animation.play(completeSequence);
      }
    });
  }

  for (const [name, input] of Object.entries(fields)) {
    input.addEventListener('input', () => {
      if (model.getSnapshot().state !== COVER_STATES.EDITING) return;
      model.update({ [name]: input.value });
      render();
    }, { signal: listeners.signal });
    input.addEventListener('blur', () => {
      if (model.getSnapshot().state !== COVER_STATES.EDITING) return;
      touched.add(name);
      input.value = input.value.trim();
      model.update({ [name]: input.value });
      render();
    }, { signal: listeners.signal });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (model.getSnapshot().state !== COVER_STATES.EDITING) return;
    const values = Object.fromEntries(Object.entries(fields).map(([name, input]) => [name, input.value]));
    model.update(values);
    Object.keys(fields).forEach((name) => touched.add(name));
    const result = validateCover(values);
    if (!result.valid) {
      render();
      fields[Object.keys(result.errors).find((name) => result.errors[name])].focus();
      return;
    }
    for (const [name, input] of Object.entries(fields)) input.value = result.values[name];
    model.beginCompletion();
    render();
    sheet.focus({ preventScroll: true });
    status.textContent = 'Completamento della copertina in corso.';
    startSequence(result.values);
  }, { signal: listeners.signal });

  editButton.addEventListener('click', () => {
    if (model.getSnapshot().state !== COVER_STATES.COMPLETED) return;
    animation.cancel();
    opening.cancel();
    model.edit();
    render();
    status.textContent = 'Puoi modificare la candidata e la matricola.';
    fields.candidate.focus();
  }, { signal: listeners.signal });
  openButton.addEventListener('click', () => {
    if (disposed || model.getSnapshot().state !== COVER_STATES.COMPLETED) return;
    // Spostare il focus prima di rendere inerte la copertina evita focus nascosti.
    scene.focus({ preventScroll: true });
    model.beginOpening();
    render();
    page.show();
    status.textContent = 'Apertura della tesi in corso.';
    opening.play(() => {
      if (disposed || model.getSnapshot().state !== COVER_STATES.OPENING) return;
      model.opened();
      render();
      page.show(true);
      sheet.remove();
      listeners.abort();
      status.textContent = page.announcement;
      if (document.hasFocus() && (root.contains(document.activeElement) || document.activeElement === document.body)) {
        page.element.focus({ preventScroll: true });
      }
      onOpened?.(page);
    });
  }, { signal: listeners.signal });
  render();
  return () => {
    disposed = true;
    generation += 1;
    listeners.abort();
    opening.destroy();
    animation.destroy();
    model.cancelCompletion();
    model.cancelOpening();
    page.destroy();
    render();
    status.textContent = '';
  };
}
