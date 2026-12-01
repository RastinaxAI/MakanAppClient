'use client';
import { useI18n } from '@/content/i18n';
import { V4List, V4Row } from '@/components/v4/page';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './directory.module.css';

/** The inbox compose picker and contacts destination share the same three real actions. */
export function NewConversationActions({
  from,
  onAddContact,
}: {
  from: string;
  onAddContact?: () => void;
}) {
  const { t } = useI18n();
  const query = new URLSearchParams({ from });
  return (
    <V4List variant="separated" className={s.creationActions}>
      <V4Row
        title={t('messages.newGroup')}
        ariaLabel={t('messages.newGroup')}
        description={t('messages.newGroupHint')}
        icon={<FigmaIcon name="users-round" navigationState="selected" size={24} />}
        href={`/personal/messages/new?kind=groups&${query}`}
      />
      <V4Row
        title={t('messages.newChannel')}
        ariaLabel={t('messages.newChannel')}
        description={t('messages.newChannelHint')}
        icon={<FigmaIcon name="mail" size={24} />}
        href={`/personal/messages/new?kind=channels&${query}`}
      />
      <V4Row
        title={t('messages.newContact')}
        ariaLabel={t('messages.newContact')}
        description={t('messages.newContactHint')}
        icon={<FigmaIcon name="profile-phone" size={24} />}
        href={onAddContact ? undefined : `/personal/messages/new?kind=direct&view=add&${query}`}
        onClick={onAddContact}
      />
    </V4List>
  );
}
