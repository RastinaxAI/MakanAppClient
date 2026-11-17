import type { CSSProperties } from 'react';
import s from './figma-icon.module.css';

type Name =
  | 'bell'
  | 'chevron-right'
  | 'chevron-down'
  | 'info'
  | 'arrow-left'
  | 'check'
  | 'close'
  | 'shield-check'
  | 'checkbox-check'
  | 'school'
  | 'users-round'
  | 'sparkles'
  | 'message-circle'
  | 'circle-user-round'
  | 'book-open'
  | 'settings'
  | 'school-context'
  | 'school-users'
  | 'school-settings'
  | 'calendar-days'
  | 'clipboard-check'
  | 'clipboard-list'
  | 'chart-no-axes-combined'
  | 'list-checks'
  | 'megaphone'
  | 'table-properties'
  | 'messages-square';

/** Original vector exports from the live Makan Figma library, in their native slots. */
export function FigmaIcon({
  name,
  size = 21,
  monochrome = false,
}: {
  name: Name;
  size?: number;
  monochrome?: boolean;
}) {
  const style = {
    width: name === 'chevron-down' ? 10 : size,
    height: name === 'chevron-down' ? 6 : size,
    ...(monochrome ? { maskImage: `url('/icons/figma-live/${name}-light.svg')` } : {}),
  } satisfies CSSProperties;
  if (monochrome)
    return <span className={`${s.icon} ${s.monochrome}`} style={style} aria-hidden="true" />;
  return (
    <span className={s.icon} style={style} aria-hidden="true">
      {/* These local SVGs retain the exact exported viewBox and theme colors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.light} src={`/icons/figma-live/${name}-light.svg`} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.dark} src={`/icons/figma-live/${name}-dark.svg`} alt="" />
    </span>
  );
}
