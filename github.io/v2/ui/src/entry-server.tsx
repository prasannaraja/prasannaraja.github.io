/**
 * Pre-render (build only, scripts/prerender.mjs): the page as HTML, so tools that don't run JavaScript (AI
 * assistants, ATS link previews, some crawlers) read the content. The browser then hydrates it (main.tsx).
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Provider } from 'react-redux';
import { createAppStore } from './store';
import App from './App';
import type { LocaleKey } from './data/locales';

export function render(locale: LocaleKey): string {
    const store = createAppStore({
        locale: { currentLocale: locale },
        theme: { mode: 'light' },
    });
    return renderToString(
        <StrictMode>
            <Provider store={store}>
                <App />
            </Provider>
        </StrictMode>
    );
}
