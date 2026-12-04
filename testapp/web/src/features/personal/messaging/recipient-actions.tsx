'use client';
import { useI18n } from '@/content/i18n';
import { DataList, DataRow } from '@/components/ui/data-list';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './directory.module.css';

/** All creation destinations share the same account-scoped action list. */
export function NewConversationActions({
  from,
  onAddContact,
  onNewDirect,
}: {
  from: string;
  onAddContact?: () => void;
  onNewDirect?: () => void;
}) {
  const { t } = useI18n();
  const query = new URLSearchParams({ from });
  return (
    <DataList variant="separated" className={s.creationActions}>
      <DataRow
        title={t('client.newConversation')}
        icon={<FigmaIcon name="message-circle" size={24} />}
        onClick={onNewDirect}
        href={onNewDirect ? undefined : `/personal/messages/new?kind=direct&${query}`}
      />
      <DataRow
        title={t('messages.newGroup')}
        ariaLabel={t('messages.newGroup')}
        description={t('messages.newGroupHint')}
        icon={<FigmaIcon name="users-round" navigationState="selected" size={24} />}
        href={`/personal/messages/new?kind=groups&${query}`}
      />
      <DataRow
        title={t('messages.newChannel')}
        ariaLabel={t('messages.newChannel')}
        description={t('messages.newChannelHint')}
        icon={<FigmaIcon name="mail" size={24} />}
        href={`/personal/messages/new?kind=channels&${query}`}
      />
      <DataRow
        title={t('messages.newContact')}
        ariaLabel={t('messages.newContact')}
        description={t('messages.newContactHint')}
        icon={<FigmaIcon name="profile-phone" size={24} />}
        href={onAddContact ? undefined : `/personal/messages/new?kind=direct&view=add&${query}`}
        onClick={onAddContact}
      />
    </DataList>
  );
}
