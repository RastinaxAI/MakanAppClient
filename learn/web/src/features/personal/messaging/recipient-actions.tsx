'use client';
import { useI18n } from '@/content/i18n';
import { DataList, DataRow } from '@/components/ui/data-list';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { FileText } from '@/components/ui/icons';
import s from './directory.module.css';

/** All creation destinations share the same account-scoped action list. */
export function NewConversationActions({
  from,
  onAddContact,
  inPicker = false,
}: {
  from: string;
  onAddContact?: () => void;
  inPicker?: boolean;
}) {
  const { t } = useI18n();
  const query = new URLSearchParams({ from });
  return (
    <DataList variant="separated" className={s.creationActions}>
      {!inPicker && (
        <DataRow
          title={t('client.newConversation')}
          icon={<FigmaIcon name="message-circle" size={24} />}
          href={`/personal/messages/new?kind=direct&${query}`}
        />
      )}
      <DataRow
        title={t(inPicker ? 'messages.createGroupAction' : 'messages.newGroup')}
        ariaLabel={t(inPicker ? 'messages.createGroupAction' : 'messages.newGroup')}
        description={t('messages.newGroupHint')}
        icon={
          inPicker ? (
            <FileText size={22} />
          ) : (
            <FigmaIcon name="users-round" navigationState="selected" size={24} />
          )
        }
        href={`/personal/messages/new?kind=groups&${query}`}
      />
      <DataRow
        title={t(inPicker ? 'messages.createChannelAction' : 'messages.newChannel')}
        ariaLabel={t(inPicker ? 'messages.createChannelAction' : 'messages.newChannel')}
        description={t('messages.newChannelHint')}
        icon={inPicker ? <FileText size={22} /> : <FigmaIcon name="mail" size={24} />}
        href={`/personal/messages/new?kind=channels&${query}`}
      />
      <DataRow
        title={t(inPicker ? 'messages.createContactAction' : 'messages.newContact')}
        ariaLabel={t(inPicker ? 'messages.createContactAction' : 'messages.newContact')}
        description={t('messages.newContactHint')}
        icon={inPicker ? <FileText size={22} /> : <FigmaIcon name="profile-phone" size={24} />}
        href={onAddContact ? undefined : `/personal/messages/new?kind=direct&view=add&${query}`}
        onClick={onAddContact}
      />
    </DataList>
  );
}
