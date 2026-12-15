/**
 * Scroll-in fade for `.reveal` sections, as progressive enhancement: content is visible unless this runs.
 *
 * Sections are hidden only once `reveal-ready` is on <html>, which this sets. It doesn't run (nothing is hidden) for
 * automated browsers (AI agents, crawlers, test tools set navigator.webdriver), without IntersectionObserver, or with
 * reduced motion. A full-page screenshot never scrolls, so anything still hidden is shown after a short delay, and
 * everything is shown for printing. (AI agents saw empty sections below the first screen: 15 Dec 2026.)
 */
export const REVEAL_SAFETY_MS = 2500;

type Win = Window & typeof globalThis;

export function shouldAnimate(win: Win): boolean {
    if (typeof win.IntersectionObserver !== 'function') return false;
    if (win.navigator?.webdriver) return false;
    return !win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Starts the fade; returns a function that stops it (sections not shown yet stay for the next start). */
export function startReveal(win: Win = window): () => void {
    const doc = win.document;
    if (!shouldAnimate(win)) return () => {};

    const items = Array.from(doc.querySelectorAll<HTMLElement>('.reveal'));
    const show = (el: Element) => el.classList.add('in');
    const showAll = () => items.forEach(show);

    const io = new win.IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    show(e.target);
                    io.unobserve(e.target);
                }
            });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    items.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i, 4) * 45}ms`;
        io.observe(el);
    });
    doc.documentElement.classList.add('reveal-ready');

    const safety = win.setTimeout(() => {
        io.disconnect();
        showAll();
    }, REVEAL_SAFETY_MS);
    win.addEventListener('beforeprint', showAll);

    return () => {
        io.disconnect();
        win.clearTimeout(safety);
        win.removeEventListener('beforeprint', showAll);
    };
}
