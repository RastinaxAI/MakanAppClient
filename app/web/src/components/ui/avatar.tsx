import type { CSSProperties } from 'react';
import s from './avatar.module.css';
/** Presentational avatar. Media access and account identity stay with the caller. */
export function Avatar({
  name,
  src,
  size = 48,
  decorative = false,
}: {
  name: string;
  src?: string;
  size?: number;
  decorative?: boolean;
}) {
  return (
    <span
      className={s.avatar}
      style={{ '--avatar-size': `${size}px` } as CSSProperties}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
    >
      {src ? (
        <img src={src} alt="" width={size} height={size} />
      ) : (
        <bdi>{Array.from(name.trim())[0] ?? ''}</bdi>
      )}
    </span>
  );
}
