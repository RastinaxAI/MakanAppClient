import Link from 'next/link';
import type { ReactNode } from 'react';
import s from './panel-actions.module.css';

export function PanelActions({
  children,
  overlay,
}: {
  children: ReactNode;
  overlay?: 'left' | 'right';
}) {
  return (
    <div className={overlay ? s.overlay : s.actions} data-panel-actions data-overlay-edge={overlay}>
      {children}
    </div>
  );
}

type Action = { label: string; icon: ReactNode; secondary?: boolean; id?: string } & (
  | { href: string; onClick?: () => void; disabled?: never }
  | { href?: never; onClick: () => void; disabled?: boolean }
);

export function PanelAction({ label, icon, secondary, href, onClick, disabled, id }: Action) {
  const props = {
    className: secondary ? s.secondary : s.primary,
    'aria-label': label,
    title: label,
    'data-panel-action': id,
    onClick,
  };
  return href !== undefined ? (
    <Link {...props} href={href}>
      {icon}
    </Link>
  ) : (
    <button {...props} type="button" disabled={disabled}>
      {icon}
    </button>
  );
}
