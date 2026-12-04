'use client';
import { useI18n } from '@/content/i18n';
import { useViewState } from '@/components/hooks/use-view-state';
import { PageLead } from '@/components/ui/page-lead';
import { ChoiceRail } from '@/components/ui/tabs';
import { ActivityRow } from '@/components/ui/activity-row';
import { ErrorState, EmptyState, LoadingSkeleton, label } from '@/components/ui/states';
import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { contextSignature } from '@/lib/client-surface';
import { date } from '@/lib/formatting';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from '../provider';
import { Pager, base } from './shared';
import s from './assessment.module.css';

type S = components['schemas'];
type Report = S['ReportPageOfStudentAssignmentReportItem'] | S['ReportPageOfStudentExamReportItem'];
type Filter = 'all' | 'upcoming' | 'completed';

/** Accounted student report rows supply completion; publication and due dates never imply submission. */
export function StudentActivities({
  kind,
  classId,
}: {
  kind: 'assignments' | 'exams';
  classId?: string;
}) {
  const { t } = useI18n();
  const { session } = usePersonal();
  const [view, setView, ready] = useViewState(
    `${session.user.id}:${contextSignature(session.context)}:student-activities:${kind}:${classId ?? 'all'}`,
    { filter: 'all' as Filter, page: 1 },
    (value): value is { filter: Filter; page: number } =>
      !!value &&
      typeof value === 'object' &&
      'filter' in value &&
      ['all', 'upcoming', 'completed'].includes(String(value.filter)) &&
      'page' in value &&
      Number.isSafeInteger(value.page) &&
      Number(value.page) > 0,
  );
  const params = new URLSearchParams({ PageNumber: String(view.page), PageSize: '30' });
  if (classId) params.set('ClassId', classId);
  const query = usePersonalApi<Report>(`/api/v1/reports/student/${kind}?${params}`, {
    enabled: ready && session.context.activeRole === 'Student',
    poll: 15000,
  });
  const reportRows = Array.isArray(query.data?.items) ? query.data.items : [];
  const items = reportRows.map((row) => {
    const assignment = 'assignmentId' in row;
    const completed = assignment
      ? row.submissionStatus === 'Submitted'
      : row.latestAttemptStatus === 'Finalized';
    const deadline = assignment ? row.dueAtUtc : row.availableUntilUtc;
    return {
      id: assignment ? row.assignmentId : row.examId,
      title: row.title,
      description: [
        row.classTitle,
        deadline ? date(deadline, true) : '',
        label(
          assignment
            ? (row.submissionStatus ?? row.assignmentStatus)
            : (row.latestAttemptStatus ?? ''),
        ),
      ]
        .filter(Boolean)
        .join(' · '),
      completed,
      upcoming: !completed && (!deadline || Date.parse(deadline) >= Date.now()),
    };
  });
  const visible = items.filter((item) => view.filter === 'all' || item[view.filter]);
  const invalid =
    query.data &&
    (!Array.isArray(query.data.items) ||
      reportRows.some((row) => classId && row.classId !== classId) ||
      items.some((item) => !item.id || !item.title));
  const title = t(kind === 'assignments' ? 'sectionNav.assignmentLead' : 'sectionNav.examLead');
  const action = !invalid && visible.length > 0 && query.isSuccess && (
    <Button asChild>
      <Link href={`${base}/${kind}/${visible[0].id}`}>
        {t(kind === 'assignments' ? 'school.openAssignment' : 'school.openExam')}
      </Link>
    </Button>
  );
  const content = (
    <section
      className={s.catalog}
      data-assignment-catalog={kind === 'assignments' || undefined}
      data-student-activities={kind}
    >
      <PageLead
        variant="form"
        title={title}
        description={t(
          kind === 'assignments' ? 'sectionNav.assignmentListHint' : 'sectionNav.examListHint',
        )}
      />
      <ChoiceRail
        label={t('school.activityFilter')}
        align="end"
        value={view.filter}
        onChange={(filter) => setView((current) => ({ ...current, filter }))}
        items={(['all', 'completed', 'upcoming'] as const).map((value) => ({
          value,
          label: t(
            `school.activity${value === 'all' ? 'All' : value === 'completed' ? 'Completed' : 'Upcoming'}`,
          ),
        }))}
      />
      {query.isPending ? (
        <LoadingSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : invalid ? (
        <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />
      ) : visible.length ? (
        <>
          <div>
            {visible.map((item) => (
              <article key={item.id}>
                <ActivityRow
                  title={item.title}
                  description={item.description}
                  href={`${base}/${kind}/${item.id}`}
                />
              </article>
            ))}
          </div>
          {classId && action}
        </>
      ) : (
        <EmptyState />
      )}
      {query.isSuccess && query.data.totalCount > query.data.pageSize && (
        <p className={s.muted}>{t('school.pageFilterHint')}</p>
      )}
      {query.isSuccess && (view.page > 1 || query.data.totalCount > query.data.pageSize) && (
        <Pager
          page={view.page}
          total={query.data.totalCount}
          onChange={(page) => setView((current) => ({ ...current, page }))}
        />
      )}
    </section>
  );
  return classId ? (
    content
  ) : (
    <ProductPage
      id={kind === 'assignments' ? 'ORG09' : 'ORG13'}
      title={title}
      back={base}
      kind="list"
      contentWidth={560}
      actionsVariant="canvas"
      actions={action}
      suppressDefaultMenu
    >
      {content}
    </ProductPage>
  );
}
