'use client';
import { useAccess } from '@/features/access-context/provider';
import { IdCopy } from './data-view';

export function ActionConfirmation({
  target,
  targetId,
  consequence,
  caution = false,
  children,
}: {
  target: string;
  targetId?: string;
  consequence: string;
  caution?: boolean;
  children?: React.ReactNode;
}) {
  const { session } = useAccess();
  return (
    <div
      className={'notice' + (caution ? ' warning' : '')}
      role="note"
      aria-label="هدف و پیامد اقدام"
    >
      <div>
        <strong>هدف اقدام: {target}</strong>
        {targetId && <IdCopy value={targetId} />}
        <p>{consequence}</p>
        <p className="field-help">
          ثبت‌کننده: {session.platform?.displayName || session.user.displayName}
        </p>
        {children}
      </div>
    </div>
  );
}
