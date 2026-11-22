'use client';
import type { components } from '@/generated/api/schema';
import { Panel, DataView } from '@/components/ui/data-view';
import { CommandDialog } from '@/components/ui/command-dialog';
import { ActionConfirmation } from '@/components/ui/action-confirmation';
import { useAccess } from '@/features/access-context/provider';
import { StatusBadge } from '@/components/ui/states';
import {
  canDecideMediaReview,
  hasMediaReviewPermissions,
  mediaReviewActions,
} from '@/lib/moderation-policy';

type Detail = components['schemas']['PlatformModerationCaseDetail'];
export function MediaReview({
  detail,
  reload,
}: {
  detail: Detail;
  reload: () => Promise<Record<string, unknown>>;
}) {
  const { session, can } = useAccess();
  if (detail.case.source !== 'MediaReview') return null;
  const review = detail.mediaReview;
  const path = `/api/admin/v1/moderation/cases/${detail.case.caseId}/actions`;
  const permissions = session.platform?.permissions ?? [];
  const deciding = canDecideMediaReview(detail, session.user.id, permissions);
  return (
    <Panel
      title="بررسی دستی رسانه"
      description="نتیجه بررسی به همین فایل تعلق دارد؛ نیاز به بارگذاری دوباره فایل نیست."
    >
      <p className="notice">
        در انتظار بررسی بودن رسانه به معنی ناموفق بودن بارگذاری نیست. تا تأیید مجاز، این فایل قابل
        ارسال نیست. تأیید فقط نتیجه بررسی محتواست؛ پیام خودکار ارسال نمی‌کند و جای مجوز منبع، عضویت
        یا حریم خصوصی را نمی‌گیرد.
      </p>
      {review ? (
        <>
          <StatusBadge value={review.state} />
          <DataView
            value={review}
            fields={['attachmentAllowed', 'reviewedAtUtc', 'fileAssetId', 'reviewReference']}
          />
        </>
      ) : (
        <p className="notice warning">
          وضعیت بررسی این فایل گزارش نشده است؛ پیش از تصمیم، اطلاعات پرونده را تازه کنید.
        </p>
      )}
      {detail.case.status === 'Pending' && (
        <p className="field-help">
          ابتدا «شروع بررسی» را ثبت کنید تا بازبین مسئول از سرور مشخص شود.
        </p>
      )}
      {detail.case.assignedReviewerUserId &&
        detail.case.assignedReviewerUserId.toLowerCase() !== session.user.id.toLowerCase() && (
          <p className="notice">
            این پرونده بازبین مسئول دیگری دارد؛ تصمیم رسانه با بازبین مسئول و مجوزهای جاری او ثبت
            می‌شود.
          </p>
        )}
      <p className="field-help">
        مالک یا درخواست‌کننده حق تأیید فایل خودش را ندارد. بستن یا رد عمومی پرونده نیز به معنی تأیید
        رسانه نیست.
      </p>
      {can(path, 'POST') && hasMediaReviewPermissions(permissions) && (
        <div className="row-actions mt-5">
          {mediaReviewActions.map((action) => {
            const approving = action === 'MediaApproved';
            return (
              <CommandDialog
                key={`${action}:${review?.fileAssetId}`}
                title={approving ? 'تأیید رسانه' : 'رد رسانه'}
                path={path}
                defaults={{
                  expectedVersion: detail.case.version,
                  action,
                  restrictedUntilUtc: null,
                }}
                hidden={['action', 'restrictedUntilUtc']}
                fieldChoices={{ action: [action] }}
                disabled={!deciding}
                danger={!approving}
                onReload={reload}
                preview={
                  <ActionConfirmation
                    target="فایل رسانه همین پرونده"
                    targetId={review?.fileAssetId}
                    consequence={
                      approving
                        ? 'نتیجه تأیید محتوا برای همین فایل ثبت می‌شود. کاربر می‌تواند با رعایت سایر مجوزها همان فایل را دوباره برای ارسال انتخاب کند؛ بارگذاری تازه لازم نیست.'
                        : 'نتیجه رد محتوا برای همین فایل ثبت می‌شود و ارسال آن مسدود می‌ماند. وضعیت نهایی فقط از پاسخ سرور خوانده می‌شود.'
                    }
                    caution
                  />
                }
              />
            );
          })}
        </div>
      )}
    </Panel>
  );
}
