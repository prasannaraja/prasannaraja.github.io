import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';

const root = document.getElementById('root')!;
const app = (
    <StrictMode>
        <Provider store={store}>
            <App />
        </Provider>
    </StrictMode>
);

// The HTML holds a pre-render (scripts/prerender.mjs) in one language and the light theme. Hydrate it when this
// visitor sees the same; otherwise (another saved language, dark mode, the analytics view) render afresh, as
// before pre-rendering, so React never has to reconcile a mismatch.
const { currentLocale } = store.getState().locale;
const sameAsPrerender =
    root.hasChildNodes() &&
    root.dataset.locale === currentLocale &&
    store.getState().theme.mode === 'light' &&
    !window.location.search.includes('view=analytics');

if (sameAsPrerender) {
    hydrateRoot(root, app);
} else {
    root.textContent = '';
    createRoot(root).render(app);
}
