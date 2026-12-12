'use client';
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';

/** CSS owns the min/max height; remeasure text when its value, width or viewport changes. */
export function useAutosizeTextarea(ref: RefObject<HTMLTextAreaElement | null>, value: string) {
  const measure = useRef<() => void>(() => {});
  const attach = useCallback(
    (element: HTMLTextAreaElement | null) => {
      ref.current = element;
      if (!element) return;
      let active = true;
      let frame = 0;
      let width = element.clientWidth;
      const resize = () => {
        if (!active || !element.clientWidth) return;
        const top = element.scrollTop;
        const style = getComputedStyle(element);
        const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        element.style.height = 'auto';
        element.style.height = `${element.scrollHeight + border}px`;
        const overflowing = element.scrollHeight > element.clientHeight + 1;
        element.style.overflowY = overflowing ? 'auto' : 'hidden';
        if (overflowing) {
          const caretAtEnd =
            document.activeElement === element &&
            element.selectionStart === element.value.length &&
            element.selectionEnd === element.value.length;
          // Growing a capped draft can otherwise restore a stale scroll offset
          // and leave the last typed line below the visible editing area.
          element.scrollTop = caretAtEnd ? element.scrollHeight : top;
        }
      };
      measure.current = resize;
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(resize);
      };
      resize();
      const observer = new ResizeObserver(() => {
        if (width === element.clientWidth) return;
        width = element.clientWidth;
        schedule();
      });
      observer.observe(element);
      window.addEventListener('resize', schedule);
      window.visualViewport?.addEventListener('resize', schedule);
      void document.fonts.ready.then(() => active && schedule());
      return () => {
        active = false;
        ref.current = null;
        measure.current = () => {};
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('resize', schedule);
        window.visualViewport?.removeEventListener('resize', schedule);
      };
    },
    [ref],
  );
  useLayoutEffect(() => measure.current(), [value]);
  return attach;
}
