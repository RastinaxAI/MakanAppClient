'use client';
import { RoleOverview } from './role-overview';
import { useInterfaceCopy } from '@/content/i18n';
import * as uiText from '@/content/fa';
import { useI18n } from '@/content/i18n';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  FileText,
  ClipboardList,
  CalendarDays,
  ChevronLeft,
  NotebookPen,
  UserRoundCheck,
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DataList, DataRow } from '@/components/ui/data-list';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { ShimmerShape } from '@/components/ui/loading-skeleton';
import { ConnectionNotice } from '@/components/ui/connection-notice';
import { label } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import { date, number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from '../provider';
import { useWorkspaceSnapshot } from '../workspace-snapshot';
import { localCalendarDay, nearestUpcoming, schoolDayRange } from './calendar-model';
import { ActivityRow } from '@/components/ui/activity-row';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { base } from './shared';
import layout from './dashboard-layout.module.css';
import { SchoolBoardPreview } from './board-preview';
import { SchoolMobileQuickActions, SchoolQuickActions } from './quick-actions';
import { SchoolTimeline } from './timeline';
import { SchoolSessionLoading } from './dashboard-primitives';
import { isTransientReadError } from '../read-state';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSchoolFeed = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  navigation_education: defaultInterfaceCopy.navigation_education,
  schoolDashboard: defaultInterfaceCopy.schoolDashboard,
  schoolOverview: defaultInterfaceCopy.schoolOverview,
  serverAlignedUi: defaultInterfaceCopy.serverAlignedUi,
  text_15aa7009c6f2: defaultInterfaceCopy.text_15aa7009c6f2,
  text_4c1f73ed8563: defaultInterfaceCopy.text_4c1f73ed8563,
  text_4f96bdc2ea91: defaultInterfaceCopy.text_4f96bdc2ea91,
  text_522e4acaf773: defaultInterfaceCopy.text_522e4acaf773,
  text_5ebf6333e4cd: defaultInterfaceCopy.text_5ebf6333e4cd,
  text_7841d322609a: defaultInterfaceCopy.text_7841d322609a,
  text_d0c8b7c92026: defaultInterfaceCopy.text_d0c8b7c92026,
  text_d59bfca8883f: defaultInterfaceCopy.text_d59bfca8883f,
  text_fbb3425cdeea: defaultInterfaceCopy.text_fbb3425cdeea,
  v5Product: defaultInterfaceCopy.v5Product,
};

type S = components['schemas'];
type Dashboard = S['ManagerDashboardDto'] | S['TeacherDashboardDto'] | S['StudentDashboardDto'];
const t = uiText.v6Ui;
function StudentAgenda({ dashboard }: { dashboard: S['StudentDashboardDto'] }) {
  const { t, locale } = useI18n();
  const compact = useMediaQuery('(max-width: 767px)');
  const day = localCalendarDay(new Date().toISOString());
  const schedule = usePersonalApi<S['SessionResult'][]>(
    '/api/v1/academic/schedule?' + new URLSearchParams(schoolDayRange(day)),
    { enabled: compact },
  );
  const time = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(value));
  const due = dashboard.nearestAssignmentDeadline;
  const invalid = schedule.data?.some((item) => item.organizationId !== dashboard.organizationId);
  const sessions =
    compact && !invalid
      ? (schedule.data ?? [])
          .filter((item) => item.status !== 'Cancelled' && localCalendarDay(item.startUtc) === day)
          .toSorted((a, b) => Date.parse(a.startUtc) - Date.parse(b.startUtc))
      : [];
  const entries = sessions.map((item) => ({
    key: item.id,
    title: item.title,
    description: item.classTitle,
    meta: time(item.startUtc),
    href: base + '/sessions/' + item.id,
  }));
  const next = dashboard.nextSession;
  if (
    compact &&
    next?.status === 'Scheduled' &&
    localCalendarDay(next.startUtc) === day &&
    !entries.some((row) => row.key === next.sessionId)
  ) {
    entries.push({
      key: next.sessionId,
      title: next.title,
      description: next.classTitle,
      meta: time(next.startUtc),
      href: base + '/sessions/' + next.sessionId,
    });
  }
  if (due && (!compact || localCalendarDay(due.dueAtUtc) === day))
    entries.push({
      key: due.assignmentId,
      title: due.title,
      description: due.classTitle,
      meta: compact ? time(due.dueAtUtc) : t('client.dueTask'),
      href: base + '/assignments/' + due.assignmentId,
    });
  for (const exam of dashboard.upcomingExams) {
    if (exam.availableFromUtc && (!compact || localCalendarDay(exam.availableFromUtc) === day))
      entries.push({
        key: exam.examId,
        title: exam.title,
        description: exam.classTitle,
        meta: compact ? time(exam.availableFromUtc) : t('client.examTask'),
        href: base + '/classes/' + exam.classId + '?tab=exams',
      });
  }
  return (
    <div className={layout.studentAgenda} data-school-agenda>
      <section>
        <div className={layout.agendaHeading}>
          <h3>{t(compact ? 'client.today' : 'client.upcomingTasks')}</h3>
          <Link href={base + '/schedule'}>
            {t('client.weekSchedule')} <ChevronLeft size={16} />
          </Link>
        </div>
        <div className={layout.agendaRows}>
          {compact && (schedule.isError || invalid) ? (
            <ErrorState
              error={schedule.error ?? new ApiError(409)}
              onRetry={() => void schedule.refetch()}
            />
          ) : compact && schedule.isPending ? (
            <LoadingSkeleton />
          ) : entries.length ? (
            entries.map(({ key, ...item }) => <ActivityRow key={key} {...item} />)
          ) : (
            <p className={layout.agendaEmpty}>
              {t(compact ? 'client.noDayActivity' : 'client.noUpcomingTasks')}
            </p>
          )}
        </div>
      </section>
      <section className={layout.schoolBoard} data-school-board>
        <h3>{t('client.fromBoard')}</h3>
        <SchoolBoardPreview organizationId={dashboard.organizationId} />
      </section>
    </div>
  );
}
export function SchoolFeed() {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolFeed);

  const router = useRouter();
  const { t: copy } = useI18n();
  const [newActivity, setNewActivity] = useState<'assignments' | 'exams' | 'lessons' | null>(null),
    [activityClass, setActivityClass] = useState('');
  const { session } = usePersonal(),
    role = session.context.activeRole,
    student = role === 'Student';
  const spaces = useWorkspaceSnapshot();
  const organization =
    spaces.data?.workspaces.find(
      (space) =>
        space.organizationId === session.context.organizationId &&
        space.membershipId === session.context.membershipId &&
        space.role === role,
    )?.organizationName ?? uiText.navigation_education;
  const dashboard = usePersonalApi<Dashboard>('/api/v1/dashboards/' + role!.toLowerCase(), {
    poll: 10000,
  });
  const classes = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes');
  const cachedDashboard =
    dashboard.isError && !!dashboard.data && isTransientReadError(dashboard.error);
  const d = dashboard.isSuccess || cachedDashboard ? dashboard.data : undefined;
  if (
    (d && d.organizationId !== session.context.organizationId) ||
    classes.data?.some((c) => c.organizationId !== session.context.organizationId)
  )
    return <ErrorState error={new ApiError(409)} />;
  const sessions = !d
    ? []
    : 'upcomingSessions' in d
      ? d.upcomingSessions
      : d.nextSession
        ? [d.nextSession]
        : [];
  const scheduled = sessions.filter((item) => item.status === 'Scheduled');
  const nextSession = nearestUpcoming(scheduled, (item) => item.startUtc);
  const candidate = d && 'nearestAssignmentDeadline' in d ? d.nearestAssignmentDeadline : null;
  const nextAssignment =
    student && candidate && nearestUpcoming([candidate], (item) => item.dueAtUtc);
  const exams = d && 'upcomingExams' in d ? d.upcomingExams : [];
  const nextExam = nearestUpcoming(exams, (item) => item.availableFromUtc);
  const grading =
    d && 'assignmentGradingQueue' in d ? d.assignmentGradingQueue.totalPendingCount : 0;
  const pending = d && 'pendingAssignmentCount' in d ? d.pendingAssignmentCount : 0;
  const sessionCard = dashboard.isPending ? (
    <SchoolSessionLoading />
  ) : !d ? (
    <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />
  ) : (
    <section className={nextSession ? layout.sessionHero : layout.sessionEmpty}>
      {nextSession && (
        <img
          className={layout.sessionArtwork}
          src="/illustrations/learning-workshop.webp"
          alt=""
          width={372}
          height={420}
        />
      )}
      <div className={layout.sessionCopy}>
        <h3>
          {student ? t.schoolNextSession : t.schoolSoonSession}
          {student && nextSession ? ' · ' + date(nextSession.startUtc, true) : ''}
        </h3>
        {nextSession ? (
          <>
            <h2>{nextSession.title}</h2>
            <p>{nextSession.classTitle}</p>
            {!student && (
              <div className={layout.sessionTime}>
                <span>{t.schoolTime}</span>
                <b>{date(nextSession.startUtc, true)}</b>
              </div>
            )}
            <Button asChild>
              <Link href={base + '/sessions/' + nextSession.sessionId}>
                {uiText.text_7841d322609a}
              </Link>
            </Button>
          </>
        ) : (
          <>
            <p>{uiText.v5Product.noUpcomingSession}</p>
            <Button asChild variant="outline">
              <Link href={base + '/schedule'}>
                <CalendarDays size={19} />
                {uiText.text_15aa7009c6f2}
              </Link>
            </Button>
          </>
        )}
      </div>
    </section>
  );
  return (
    <>
      <ConnectionNotice
        cached={!!d}
        error={cachedDashboard}
        onRetry={() => void dashboard.refetch()}
      />
      {student ? (
        <>
          <div className={layout.studentLead}>
            <div className={layout.schoolIntro} data-school-welcome>
              <p>{label(role ?? '')}</p>
              {spaces.isPending ? (
                <ShimmerShape className={layout.schoolNamePlaceholder} />
              ) : (
                <h2>{organization}</h2>
              )}
              <p>
                {(session.user.displayName ||
                  [session.user.firstName, session.user.lastName].filter(Boolean).join(' ')) +
                  ' · ' +
                  label(role ?? '')}
              </p>
            </div>
            {sessionCard}
          </div>
          <section className={layout.overview}>
            <h3>{copy('client.atAGlance')}</h3>
            <div className={layout.overviewCards}>
              <Link href={base + '/classes'}>
                <BookOpen size={24} />
                <span>{copy('client.schoolClasses')}</span>
                <b>
                  {classes.isPending ? (
                    <ShimmerShape className={layout.schoolCountPlaceholder} />
                  ) : classes.data ? (
                    copy('client.classCount', { count: number(classes.data.length) })
                  ) : (
                    copy('client.unknownCount')
                  )}
                </b>
              </Link>
              <Link href={base + '/assignments'}>
                <ClipboardList size={24} />
                <span>{copy('client.assignments')}</span>
                <b>
                  {dashboard.isPending ? (
                    <ShimmerShape className={layout.schoolCountPlaceholder} />
                  ) : (
                    d && copy('client.taskCount', { count: number(pending) })
                  )}
                </b>
              </Link>
              <Link href={base + '/exams'}>
                <FileText size={24} />
                <span>{copy('client.exams')}</span>
                <b>
                  {dashboard.isPending ? (
                    <ShimmerShape className={layout.schoolCountPlaceholder} />
                  ) : (
                    d && copy('client.examCount', { count: number(exams.length) })
                  )}
                </b>
              </Link>
            </div>
          </section>
          <SchoolMobileQuickActions
            studentSummary={{
              classes: classes.isPending ? (
                <ShimmerShape className={layout.schoolCountPlaceholder} />
              ) : classes.data ? (
                copy('client.classCount', { count: number(classes.data.length) })
              ) : (
                copy('client.unknownCount')
              ),
              assignments: dashboard.isPending ? (
                <ShimmerShape className={layout.schoolCountPlaceholder} />
              ) : (
                d && copy('client.taskCount', { count: number(pending) })
              ),
              exams: dashboard.isPending ? (
                <ShimmerShape className={layout.schoolCountPlaceholder} />
              ) : (
                d && copy('client.examCount', { count: number(exams.length) })
              ),
            }}
          />
          {d && 'pendingAssignmentCount' in d && <StudentAgenda dashboard={d} />}
        </>
      ) : (
        <>
          <RoleOverview
            school={organization}
            identity={[session.user.displayName, label(role ?? '')].filter(Boolean).join(' · ')}
            rows={[
              {
                title: t.schoolNextSession,
                description: nextSession?.title,
                meta: nextSession ? date(nextSession.startUtc, true) : undefined,
                href: nextSession
                  ? base + '/sessions/' + nextSession.sessionId
                  : base + '/schedule',
              },
              {
                title: uiText.schoolOverview.freshAnswers,
                meta: d ? number(grading) : undefined,
                href: base + '/evaluations',
              },
              {
                title: nextExam?.title || copy('sectionNav.manageExams'),
                href: base + '/content?kind=Exam',
              },
            ]}
            action={{ title: copy('sectionNav.classes'), href: base + '/classes' }}
            mobileShortcuts={
              <SchoolMobileQuickActions attendanceSession={nextSession?.sessionId} />
            }
          />
        </>
      )}
      <SchoolQuickActions />
      <div className={layout.dayOverview}>
        <SchoolTimeline
          subtitle={
            organization +
            ' · ' +
            (student
              ? uiText.schoolDashboard.studentTimeline
              : uiText.schoolDashboard.teacherTimeline)
          }
        />
        {!student && <div className={layout.daySummary}>{sessionCard}</div>}
      </div>
      {dashboard.isPending ? (
        <LoadingSkeleton variant="cards" count={2} />
      ) : (
        d && (
          <div className={layout.grid}>
            <section className={layout.section}>
              <h3>{student ? t.schoolForToday : t.schoolFollowUp}</h3>
              <DataList>
                {nextAssignment && (
                  <DataRow
                    title={nextAssignment.title}
                    description={uiText.text_fbb3425cdeea + date(nextAssignment.dueAtUtc, true)}
                    icon={<ClipboardList />}
                    href={base + '/assignments/' + nextAssignment.assignmentId}
                  />
                )}
                {!student && (
                  <DataRow
                    title={uiText.schoolOverview.freshAnswers}
                    description={uiText.text_522e4acaf773}
                    icon={<ClipboardList />}
                    end={<span className={layout.count}>{number(grading)}</span>}
                    href={base + '/evaluations'}
                  />
                )}
                {!student && nextSession && (
                  <DataRow
                    title={uiText.text_5ebf6333e4cd}
                    description={nextSession.title}
                    icon={<UserRoundCheck />}
                    href={base + '/sessions/' + nextSession.sessionId + '?view=attendance'}
                  />
                )}
                <DataRow
                  title={student ? uiText.text_4f96bdc2ea91 : uiText.schoolOverview.lessonDrafts}
                  description={
                    student ? uiText.text_d59bfca8883f : uiText.schoolOverview.lessonDraftHint
                  }
                  icon={student ? <BookOpen /> : <NotebookPen />}
                  href={student ? base + '/classes' : base + '/content?kind=Lesson'}
                />
              </DataList>
              <Button asChild variant="ghost">
                <Link href={student ? base + '/assignments' : base + '/evaluations'}>
                  {uiText.text_d0c8b7c92026}
                </Link>
              </Button>
            </section>
            <section className={layout.section}>
              <h3>{student ? t.schoolUpcoming : t.schoolWork}</h3>
              <DataList>
                {student ? (
                  <>
                    {nextExam && (
                      <DataRow
                        title={nextExam.title}
                        description={date(nextExam.availableFromUtc, true)}
                        icon={<ClipboardList />}
                        href={base + '/classes/' + nextExam.classId + '?tab=exams'}
                      />
                    )}
                    <DataRow
                      title={uiText.text_15aa7009c6f2}
                      description={t.schoolTomorrow}
                      icon={<CalendarDays />}
                      href={base + '/schedule'}
                    />
                    {'attendanceSummary' in d && (
                      <DataRow
                        title={uiText.serverAlignedUi.recordedAttendance}
                        description={number(d.attendanceSummary.recordedCount)}
                        icon={<UserRoundCheck />}
                        href={base + '/reports?kind=attendance'}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <DataRow
                      title={t.schoolNewAssignment}
                      icon={<ClipboardList />}
                      onClick={() => {
                        setActivityClass('');
                        setNewActivity('assignments');
                      }}
                    />
                    <DataRow
                      title={t.schoolNewExam}
                      icon={<NotebookPen />}
                      onClick={() => {
                        setActivityClass('');
                        setNewActivity('exams');
                      }}
                    />
                    <DataRow
                      title={uiText.serverAlignedUi.newSchoolContent}
                      icon={<BookOpen />}
                      onClick={() => {
                        setActivityClass('');
                        setNewActivity('lessons');
                      }}
                    />
                  </>
                )}
              </DataList>
            </section>
          </div>
        )
      )}
      {!!classes.error && <ErrorState error={classes.error} />}
      <Dialog
        open={!!newActivity}
        onOpenChange={(open) => {
          if (!open) setNewActivity(null);
        }}
      >
        <DialogContent
          title={
            newActivity === 'exams'
              ? t.schoolNewExam
              : newActivity === 'lessons'
                ? uiText.serverAlignedUi.newSchoolContent
                : t.schoolNewAssignment
          }
        >
          <form
            className={layout.activityForm}
            onSubmit={(event) => {
              event.preventDefault();
              if (
                newActivity &&
                classes.data?.some(
                  (item) =>
                    item.id === activityClass &&
                    item.organizationId === session.context.organizationId &&
                    item.status === 'Active',
                )
              )
                router.push(`${base}/classes/${activityClass}/${newActivity}/new`);
            }}
          >
            <label>
              {uiText.aiIntegration.class}
              <Select
                aria-label={uiText.aiIntegration.class}
                value={activityClass}
                onChange={(event) => setActivityClass(event.target.value)}
                required
              >
                <option value="">{uiText.aiIntegration.chooseClass}</option>
                {classes.data
                  ?.filter(
                    (item) =>
                      item.organizationId === session.context.organizationId &&
                      item.status === 'Active',
                  )
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
              </Select>
            </label>
            <Button type="submit" disabled={!activityClass || classes.isFetching}>
              {uiText.text_4c1f73ed8563}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
