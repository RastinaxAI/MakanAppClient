'use client';
import { useState } from 'react';
import { ShieldCheck } from '@/components/ui/icons';
import { PageHeader } from '@/components/layout/page-header';
import { ListView } from '@/components/ui/list-view';
import { Panel, DataView } from '@/components/ui/data-view';
import { CommandDialog } from '@/components/ui/command-dialog';
import { LoadingSkeleton, ErrorState, StatusBadge } from '@/components/ui/states';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import { ApiError, isRecord } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import { ActionConfirmation } from '@/components/ui/action-confirmation';
import { contract, stringEnumValues } from '@/lib/api/contract';
import { isMediaReviewAction } from '@/lib/moderation-policy';
import { MediaReview } from './media-review';
import { ModerationEvidence } from './evidence';
export function ModerationPage() {
  return (
    <>
      <PageHeader
        title="رسیدگی به گزارش‌ها"
        description="بررسی پرونده‌ها، صف بررسی دستی رسانه و شواهد مجاز"
      />
      <ListView
        endpoint="/api/admin/v1/moderation/cases"
        title="پرونده‌های رسیدگی"
        primaryActionLabel="رسیدگی به پرونده"
        statusEnum="ModerationCaseStatus"
        columns={[
          { key: 'caseId', title: 'پرونده', link: (r) => '/admin/moderation/' + r.caseId },
          { key: 'source', title: 'منبع' },
          { key: 'organization.name', title: 'سازمان' },
          { key: 'priority', title: 'اولویت' },
          { key: 'status', title: 'وضعیت' },
          { key: 'createdAtUtc', title: 'تاریخ ایجاد' },
          { key: 'updatedAtUtc', title: 'آخرین تغییر' },
        ]}
      />
    </>
  );
}
export function ModerationDetail({ id }: { id: string }) {
  const path = '/api/admin/v1/moderation/cases/' + id;
  const { can } = useAccess();
  const q = useApi<components['schemas']['PlatformModerationCaseDetail']>(path);
  const [expanded, setExpanded] = useState<unknown>(null);
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const data = q.data;
  const isMedia = data.case.source === 'MediaReview';
  const defaults = { expectedVersion: data.case.version };
  const reload = async () => {
    setExpanded(null);
    const r = await q.refetch({ throwOnError: true });
    return { expectedVersion: r.data?.case.version };
  };
  return (
    <>
      <PageHeader
        title="پرونده رسیدگی"
        description="دسترسی به شواهد محدود به همین پرونده و مجوز جاری است."
        parent={{ href: '/admin/moderation', label: 'گزارش‌ها' }}
        action={<StatusBadge value={data.case.status} />}
      />
      <div className="notice">
        <ShieldCheck size={18} />
        شواهد و متن مجاز فقط در محدوده پرونده دریافت می‌شوند؛ این مسیر امکان مرور عمومی گفتگوهای
        خصوصی نیست.
      </div>
      <Panel title="اطلاعات و وضعیت پرونده">
        <DataView value={data.case} />
        <div className="row-actions mt-5">
          <CommandDialog
            title="شروع بررسی"
            path={path + '/start-review'}
            disabled={isMedia && data.case.status !== 'Pending'}
            defaults={defaults}
            onReload={reload}
            preview={
              <ActionConfirmation
                target="پرونده رسیدگی انتخاب‌شده"
                targetId={id}
                consequence="رسیدگی به همین پرونده آغاز می‌شود. نتیجه از پاسخ نسخه‌دار سرور دریافت می‌شود."
              />
            }
          />
          <CommandDialog
            title="ثبت اقدام"
            path={path + '/actions'}
            fieldChoices={{
              action: stringEnumValues(contract.schemas.ModerationActionType).filter(
                (action) => !isMediaReviewAction(action),
              ),
            }}
            defaults={defaults}
            onReload={reload}
            preview={
              <ActionConfirmation
                target="پرونده رسیدگی انتخاب‌شده"
                targetId={id}
                consequence="اقدام و دلیل انتخاب‌شده برای همین پرونده ثبت می‌شوند. نوع اقدام و مدت محدودیت احتمالی را بررسی کنید."
                caution
              />
            }
          />
          <CommandDialog
            title="حل پرونده"
            path={path + '/resolve'}
            defaults={defaults}
            onReload={reload}
            preview={
              <ActionConfirmation
                target="پرونده رسیدگی انتخاب‌شده"
                targetId={id}
                consequence="پرونده برای ثبت نتیجه رسیدگی بسته می‌شود. وضعیت نهایی سرور را پس از ثبت بررسی کنید."
              />
            }
          />
          <CommandDialog
            title="رد پرونده"
            path={path + '/dismiss'}
            defaults={defaults}
            onReload={reload}
            preview={
              <ActionConfirmation
                target="پرونده رسیدگی انتخاب‌شده"
                targetId={id}
                consequence="گزارش همین پرونده با دلیل واردشده رد می‌شود. شواهد و شناسه پرونده را پیش از تأیید بررسی کنید."
              />
            }
          />
          <CommandDialog
            title="اجرای حذف محتوا"
            path={path + '/enforce-content-removal'}
            defaults={defaults}
            onReload={reload}
            danger
            preview={
              <ActionConfirmation
                target="محتوای مشمول همین پرونده رسیدگی"
                targetId={id}
                consequence="اجرای حذف محتوا بر اساس تصمیم و سیاست سرور درخواست می‌شود. پیش از ثبت، شواهد، محدوده اثر و شناسه این پرونده را دقیق بررسی کنید."
                caution
              />
            }
          />
        </div>
      </Panel>
      <MediaReview detail={data} reload={reload} />
      <div className="detail-grid">
        <Panel title="شواهد گزارش">
          <DataView value={data.abuseReport} />
        </Panel>
        <Panel title="رخداد ایمنی">
          <DataView
            value={data.safetyIncident}
            fields={
              isMedia
                ? ['incidentId', 'actorUserId', 'clientMessageId', 'contentKind', 'decision']
                : undefined
            }
          />
        </Panel>
      </div>
      <Panel title="پیوست‌های مجاز">
        {data.attachments.map((file) => (
          <ModerationEvidence
            key={`${id}:${data.case.version}:${file.fileAssetId}`}
            caseId={id}
            file={file}
          />
        ))}
      </Panel>
      <Panel
        title="زمینه گسترش‌یافته پرونده"
        description="این اطلاعات فقط با مجوز مستقل و تأیید امنیتی لازم دریافت می‌شوند."
        action={
          <CommandDialog
            title="درخواست زمینه مجاز"
            path={path + '/expanded-context'}
            defaults={defaults}
            onReload={reload}
            onSuccess={setExpanded}
            preview={
              <ActionConfirmation
                target="شواهد تکمیلی همین پرونده"
                targetId={id}
                consequence="زمینه تکمیلیِ مجاز این پرونده با دلیل ثبت‌شده درخواست می‌شود. اطلاعات دریافتی در محدوده همین رسیدگی استفاده می‌شوند."
                caution
              />
            }
          />
        }
      >
        {expanded && isRecord(expanded) ? (
          <DataView value={expanded} fields={['contextMessages']} />
        ) : (
          <p className="text-muted text-xs">
            برای دریافت شواهد تکمیلی، درخواست مجاز این پرونده را ثبت کنید.
          </p>
        )}
      </Panel>
      <Panel title="اقدام‌های ثبت‌شده">
        <DataView value={{ actions: data.actions }} />
      </Panel>
    </>
  );
}
