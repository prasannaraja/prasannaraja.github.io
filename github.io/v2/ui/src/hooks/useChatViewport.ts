import { useEffect, type RefObject } from 'react';

/**
 * Keeps a full-screen chat sheet inside the part of the screen the user can actually see. On phones the
 * keyboard shrinks the *visual* viewport but not 100vh/100dvh, so the sheet would slide under it and the
 * page would show through. This sets --twin-vvh (visible height) and --twin-vvtop (how far the visible
 * area has scrolled) on the element, and locks the page behind it so it can't scroll while the chat is open.
 */
export function useChatViewport(ref: RefObject<HTMLElement | null>, active: boolean): void {
    useEffect(() => {
        if (!active) return;
        const el = ref.current;
        const vv = window.visualViewport;

        const update = () => {
            if (!el) return;
            const height = vv ? vv.height : window.innerHeight;
            const top = vv ? vv.offsetTop : 0;
            el.style.setProperty('--twin-vvh', `${Math.round(height)}px`);
            el.style.setProperty('--twin-vvtop', `${Math.round(top)}px`);
        };
        update();
        vv?.addEventListener('resize', update);
        vv?.addEventListener('scroll', update);
        window.addEventListener('resize', update);

        // iOS ignores overflow:hidden on body for touch scrolling: pin the body where it is instead.
        const { body } = document;
        const scrollY = window.scrollY;
        const saved = {
            position: body.style.position,
            top: body.style.top,
            width: body.style.width,
            overflow: body.style.overflow,
        };
        body.style.position = 'fixed';
        body.style.top = `-${scrollY}px`;
        body.style.width = '100%';
        body.style.overflow = 'hidden';

        return () => {
            vv?.removeEventListener('resize', update);
            vv?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            Object.assign(body.style, saved);
            window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
        };
    }, [ref, active]);
}
