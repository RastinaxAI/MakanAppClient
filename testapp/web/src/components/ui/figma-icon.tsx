import type { CSSProperties } from 'react';
import s from './figma-icon.module.css';

type Name =
  | 'system-folder'
  | 'system-shield'
  | 'system-upload'
  | 'quick-attendance'
  | 'composer-send'
  | 'composer-plus'
  | 'composer-context'
  | 'compose-action'
  | 'bell'
  | 'key-round'
  | 'credit-card'
  | 'profile-circle-user-round'
  | 'arrow-left-right'
  | 'alert-triangle'
  | 'plus'
  | 'ticket'
  | 'empty-folder'
  | 'history-clock'
  | 'assistant-bot'
  | 'copy-answer'
  | 'thumbs-down'
  | 'thumbs-up'
  | 'bookmark-answer'
  | 'assistant-start-send'
  | 'assistant-start-plus'
  | 'assistant-submit'
  | 'assistant-files'
  | 'assistant-shield'
  | 'assistant-response'
  | 'v103-file'
  | 'v103-plus'
  | 'v103-search'
  | 'v103-send'
  | 'v103-sparkles'
  | 'v103-context'
  | 'v103-close'
  | 'v103-picker-pdf'
  | 'v103-picker-text'
  | 'v103-chevron-left'
  | 'v104-collapse'
  | 'v105-account'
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
  | 'school-welcome'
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
  navigationState,
}: {
  name: Name;
  size?: number;
  monochrome?: boolean;
  navigationState?: 'selected' | 'muted';
}) {
  const navigationNames: Partial<Record<Name, string>> = {
    school: 'school',
    'users-round': 'extra',
    sparkles: 'assistant',
    'message-circle': 'messages',
    'circle-user-round': 'profile',
  };
  const navigationName = navigationNames[name];
  const assetName =
    navigationState && navigationName
      ? `navigation-${navigationName}-${size}-${navigationState}`
      : name === 'v103-plus'
        ? 'assistant-start-plus'
        : name;
  const style = {
    width: name === 'chevron-down' ? 10 : size,
    height: name === 'chevron-down' ? 6 : size,
    ...(monochrome ? { maskImage: `url('/icons/figma-live/${assetName}-light.svg')` } : {}),
  } satisfies CSSProperties;
  if (monochrome)
    return <span className={`${s.icon} ${s.monochrome}`} style={style} aria-hidden="true" />;
  return (
    <span className={s.icon} style={style} aria-hidden="true">
      {/* These local SVGs retain the exact exported viewBox and theme colors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.light} src={`/icons/figma-live/${assetName}-light.svg`} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.dark} src={`/icons/figma-live/${assetName}-dark.svg`} alt="" />
    </span>
  );
}
