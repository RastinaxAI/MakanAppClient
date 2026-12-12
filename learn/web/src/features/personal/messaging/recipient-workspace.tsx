import { useState, type ReactNode } from 'react';
import { WorkspaceDialogContainer } from '@/components/ui/dialog';
import { useI18n } from '@/content/i18n';
import s from './directory.module.css';

export function RecipientWorkspace({
  children,
  detail,
  navigation,
}: {
  children: ReactNode;
  detail?: ReactNode;
  navigation?: ReactNode;
}) {
  const { t } = useI18n();
  const [workspace, setWorkspace] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setWorkspace}
      className={s.recipientWorkspace}
      data-recipient-workspace
      data-detail-open={!!detail || undefined}
      data-picker-layout={!!navigation || undefined}
    >
      <WorkspaceDialogContainer.Provider value={workspace}>
        {navigation && <div className={s.pickerNavigation}>{navigation}</div>}
        <div className={s.recipientPane} data-recipient-pane>
          {children}
        </div>
        {detail ? (
          <div className={s.recipientDetail} data-recipient-detail>
            {detail}
          </div>
        ) : !navigation ? (
          <div className={s.recipientHint}>
            <img src="/illustrations/conversation-empty.svg" alt="" width={240} height={190} />
            <p>{t('client.selectContactHint')}</p>
          </div>
        ) : null}
      </WorkspaceDialogContainer.Provider>
    </div>
  );
}
