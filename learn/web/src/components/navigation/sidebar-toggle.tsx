'use client';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import type { ReactNode, Ref } from 'react';
import s from './sidebar-toggle.module.css';

/** A desktop inline-pane control; it never opens a dialog or changes domain state. */
export function DesktopSidebarToggle({
  expanded,
  controls,
  label,
  pane,
  onToggle,
  collapsedIcon,
  ref,
}: {
  expanded: boolean;
  controls: string;
  label: string;
  pane: 'main-header' | 'assistant' | 'messages';
  onToggle: () => void;
  collapsedIcon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="secondary"
      size="icon"
      className={s.toggle}
      data-sidebar-toggle={pane}
      data-expanded={expanded || undefined}
      data-brand={(!expanded && !!collapsedIcon) || undefined}
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={(event) => {
        if (expanded && document.getElementById(controls)?.contains(document.activeElement))
          event.currentTarget.focus({ preventScroll: true });
        onToggle();
        // V10.5 moves the control between its pane header and the surviving toolbar.
        requestAnimationFrame(() => {
          const next = [
            ...document.querySelectorAll<HTMLButtonElement>(`[data-sidebar-toggle="${pane}"]`),
          ].find((node) => node.getBoundingClientRect().width > 0 && !node.closest('[inert]'));
          next?.focus({ preventScroll: true });
        });
      }}
    >
      {!expanded && collapsedIcon ? (
        <span aria-hidden="true">{collapsedIcon}</span>
      ) : (
        <span className={s.icon} data-expanded={expanded || undefined}>
          <FigmaIcon name="v104-collapse" size={22} />
        </span>
      )}
    </Button>
  );
}
