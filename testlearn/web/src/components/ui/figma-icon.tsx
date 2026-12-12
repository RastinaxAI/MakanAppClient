import type { CSSProperties } from 'react';
import s from './figma-icon.module.css';
import motion from './icon.module.css';

type Name =
  | 'message-check'
  | 'mail'
  | 'file-text'
  | 'course-book'
  | 'system-folder'
  | 'system-shield'
  | 'system-upload'
  | 'quick-attendance'
  | 'composer-send'
  | 'composer-plus'
  | 'composer-context'
  | 'compose-action'
  | 'inbox-compose'
  | 'inbox-contacts'
  | 'tab-school'
  | 'tab-extra'
  | 'tab-assistant'
  | 'tab-messages'
  | 'tab-profile'
  | 'bell'
  | 'key-round'
  | 'credit-card'
  | 'profile-circle-user-round'
  | 'profile-phone'
  | 'profile-shield'
  | 'profile-settings'
  | 'row-chevron'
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
  | 'section-drawer-create'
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

/** Approved theme assets; legacy appearance markers remain compatible while rendering stays flat. */
export function FigmaIcon({
  name,
  size = 21,
  monochrome = false,
  tone,
  navigationState,
  appearance = 'flat',
}: {
  name: Name;
  size?: number;
  monochrome?: boolean;
  tone?: 'brand' | 'muted' | 'ink';
  navigationState?: 'selected' | 'muted';
  appearance?: 'depth' | 'tile' | 'flat';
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
  const flat =
    appearance === 'flat' || size < 18 || /^(chevron|arrow|check|close|v104-collapse)/.test(name);
  const tile = appearance === 'tile';
  const tabMask = name.startsWith('tab-');
  const style = {
    color:
      monochrome && tone
        ? { brand: 'var(--primary)', muted: 'var(--muted)', ink: 'var(--text)' }[tone]
        : undefined,
    width: name === 'chevron-down' ? 10 : size + (tile ? 12 : 0),
    height: name === 'chevron-down' ? 6 : size + (tile ? 12 : 0),
    '--icon-size': `${size}px`,
    '--icon-height': `${name === 'chevron-down' ? 6 : size}px`,
    '--icon-mask': `url('/icons/figma-live/${assetName}${tabMask ? '' : '-light'}.svg')`,
  } as CSSProperties;
  if (flat && !monochrome && !tabMask)
    return (
      <span
        className={`${s.icon} ${motion.icon} ${s.asset}`}
        style={style}
        data-product-icon
        data-icon-motion={/search/.test(name) ? 'search' : undefined}
        data-icon-name={name}
        aria-hidden="true"
      >
        <img
          className={s.light}
          src={`/icons/figma-live/${assetName}-light.svg`}
          alt=""
          width={navigationState ? size : undefined}
          height={navigationState ? size : undefined}
          decoding="async"
        />
        <img
          className={s.dark}
          src={`/icons/figma-live/${assetName}-dark.svg`}
          alt=""
          width={navigationState ? size : undefined}
          height={navigationState ? size : undefined}
          decoding="async"
        />
      </span>
    );
  return (
    <span
      className={[
        s.icon,
        motion.icon,
        flat ? s.flat : s.depth,
        tile ? s.tile : '',
        monochrome ? s.inherit : '',
      ].join(' ')}
      style={style}
      data-icon-depth={flat ? undefined : 'relief'}
      data-product-icon
      data-icon-motion={/search/.test(name) ? 'search' : undefined}
      data-icon-name={name}
      aria-hidden="true"
    />
  );
}
