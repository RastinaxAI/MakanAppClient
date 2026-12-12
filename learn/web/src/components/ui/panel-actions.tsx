import Link from 'next/link';
import type { ReactNode } from 'react';
import s from './panel-actions.module.css';

export function PanelActions({
  children,
  overlay,
  className,
}: {
  children: ReactNode;
  overlay?: 'left' | 'right';
  className?: string;
}) {
  return (
    <div
      className={[overlay ? s.overlay : s.actions, className].filter(Boolean).join(' ')}
      data-panel-actions
      data-overlay-edge={overlay}
    >
      {children}
    </div>
  );
}

type Action = { label: string; icon: ReactNode; secondary?: boolean; id?: string } & (
  | { href: string; onClick?: () => void; disabled?: never; current?: boolean }
  | { href?: never; onClick: () => void; disabled?: boolean; current?: never }
);

export function PanelAction({
  label,
  icon,
  secondary,
  href,
  onClick,
  disabled,
  id,
  current,
}: Action) {
  const props = {
    className: secondary ? s.secondary : s.primary,
    'aria-label': label,
    title: label,
    'data-panel-action': id,
    onClick,
  };
  return href !== undefined ? (
    <Link {...props} href={href} aria-current={current ? 'page' : undefined}>
      {icon}
    </Link>
  ) : (
    <button {...props} type="button" disabled={disabled}>
      {icon}
    </button>
  );
}
