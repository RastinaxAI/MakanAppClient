'use client';

import { useRef, type MouseEvent, type PointerEvent, type FocusEvent } from 'react';

/** Native touch/trackpad scrolling, with mouse dragging that never activates a dragged link. */
export function revealScrollRailItem(rail: HTMLElement, item: HTMLElement) {
  const viewport = rail.getBoundingClientRect();
  const target = item.getBoundingClientRect();
  const delta =
    target.left < viewport.left
      ? target.left - viewport.left
      : target.right > viewport.right
        ? target.right - viewport.right
        : 0;
  if (delta) rail.scrollBy({ left: delta, behavior: 'instant' });
}

export function useScrollRail({ horizontalOnly = false }: { horizontalOnly?: boolean } = {}) {
  const drag = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClickUntil = useRef(0);
  function finish(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    if (current.moved) suppressClickUntil.current = Date.now() + 500;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag.current = {
        pointer: event.pointerId,
        x: event.clientX,
        scroll: event.currentTarget.scrollLeft,
        moved: false,
      };
      suppressClickUntil.current = 0;
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (!current || current.pointer !== event.pointerId) return;
      if (!(event.buttons & 1)) {
        finish(event);
        return;
      }
      const distance = event.clientX - current.x;
      if (!current.moved && Math.abs(distance) < 6) return;
      if (!current.moved) {
        current.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.dragging = 'true';
      }
      event.preventDefault();
      event.currentTarget.scrollLeft = current.scroll - distance;
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (event.detail !== 0 && Date.now() < suppressClickUntil.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClickUntil.current = 0;
      }
    },
    onDragStart(event: MouseEvent<HTMLElement>) {
      event.preventDefault();
    },
    onFocusCapture(event: FocusEvent<HTMLElement>) {
      if (event.target instanceof HTMLElement) {
        if (horizontalOnly) revealScrollRailItem(event.currentTarget, event.target);
        else event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    },
  };
}
