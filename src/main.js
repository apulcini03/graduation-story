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
} else {
  import('./chapters/cover/cover.js').then(({ mountCover }) => {
    if (active) dispose = mountCover(document.querySelector('#app'));
  });
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    active = false;
    dispose?.();
  });
}
