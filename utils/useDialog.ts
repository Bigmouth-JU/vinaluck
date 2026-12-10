import { useEffect, useRef, RefObject } from 'react';

// Open dialogs, innermost last. Only the top one answers Escape and Tab.
const stack: symbol[] = [];

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Escape to close, focus moved in and kept in, focus returned on close. */
export function useDialog(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    useEffect(() => {
        if (!active) return;
        const node = ref.current;
        if (!node) return;

        const id = Symbol('dialog');
        stack.push(id);
        const previous = document.activeElement as HTMLElement | null;
        node.focus({ preventScroll: true });

        const onKey = (e: KeyboardEvent) => {
            if (stack[stack.length - 1] !== id) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeRef.current();
                return;
            }
            if (e.key !== 'Tab') return;
            const items = (Array.from(node.querySelectorAll(FOCUSABLE)) as HTMLElement[])
                .filter(el =>!el.closest('[inert]') && el.getClientRects().length > 0);
            if (items.length === 0) { e.preventDefault(); return; }
            const first = items[0];
            const last = items[items.length - 1];
            const current = document.activeElement;
            if (!node.contains(current)) { e.preventDefault(); first.focus(); return; }
            if (e.shiftKey && (current === first || current === node)) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && current === last) { e.preventDefault(); first.focus(); }
        };

        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            const i = stack.indexOf(id);
            if (i >= 0) stack.splice(i, 1);
            if (previous && document.contains(previous)) previous.focus({ preventScroll: true });
        };
    }, [active, ref]);
}
