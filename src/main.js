import './styles/reset.css';
import './styles/variables.css';
import './styles/fonts.css';
import './styles/global.css';
import './styles/typography.css';
import './styles/layout.css';
import './styles/controls.css';
import './styles/motion.css';

// Vite elimina questo ramo e il suo modulo dalla build di produzione.
if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('design') === '1') {
  import('./components/design-system-preview.js').then(({ mountDesignPreview }) => {
    mountDesignPreview(document.querySelector('#app'));
  });
} else {
  import('./chapters/cover/cover.js').then(({ mountCover }) => {
    mountCover(document.querySelector('#app'));
  });
}
