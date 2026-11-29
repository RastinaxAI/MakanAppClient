'use client';
import { useI18n } from '@/content/i18n';
import { V4List, V4Row } from '@/components/v4/page';
import { Mail, Phone, Users } from 'lucide-react';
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
        icon={<Users size={24} />}
        href={`/personal/messages/new?kind=groups&${query}`}
      />
      <V4Row
        title={t('messages.newChannel')}
        ariaLabel={t('messages.newChannel')}
        description={t('messages.newChannelHint')}
        icon={<Mail size={24} />}
        href={`/personal/messages/new?kind=channels&${query}`}
      />
      <V4Row
        title={t('messages.newContact')}
        ariaLabel={t('messages.newContact')}
        description={t('messages.newContactHint')}
        icon={<Phone size={24} />}
        href={onAddContact ? undefined : `/personal/messages/new?kind=direct&view=add&${query}`}
        onClick={onAddContact}
      />
    </V4List>
  );
}
