import './styles/reset.css';
import './styles/variables.css';
import './styles/fonts.css';
import './styles/global.css';
import './styles/typography.css';
import './styles/layout.css';
import './styles/controls.css';
import './styles/motion.css';

// Vite elimina questo ramo e il suo modulo dalla build di produzione.
let dispose;
let active = true;
if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('design') === '1') {
  import('./components/design-system-preview.js').then(({ mountDesignPreview }) => {
    if (active) dispose = mountDesignPreview(document.querySelector('#app'));
  });
} else if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('navigation') === '1') {
  import('./components/navigation-preview.js').then(({ mountNavigationPreview }) => {
    if (active) dispose = mountNavigationPreview(document.querySelector('#app'));
  });
} else if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('results') === '1') {
  import('./components/results-preview.js').then(({ mountResultsPreview }) => {
    if (active) dispose = mountResultsPreview(document.querySelector('#app'));
  });
} else if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('arcade') === '1') {
  import('./components/arcade-preview/arcade-preview.js').then(({ mountArcadePreview }) => {
    if (active) dispose = mountArcadePreview(document.querySelector('#app'));
  });
} else if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('conclusions') === '1') {
  import('./components/conclusions-preview.js').then(({ mountConclusionsPreview }) => {
    if (active) dispose = mountConclusionsPreview(document.querySelector('#app'));
  });
} else {
  import('./services/story.js').then(({ mountStory }) => {
    if (active) dispose = mountStory(document.querySelector('#app'));
  });
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    active = false;
    dispose?.();
  });
}
