'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import Link from 'next/link';
import { PageBack } from '@/components/navigation/page-back';
import { useSearchParams } from 'next/navigation';
import {
  CalendarDays,
  Library,
  ClipboardList,
  FileQuestion,
  Users,
  ChevronRight,
} from '@/components/ui/icons';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import { usePersonalApi, usePersonal } from '../provider';
import { Schedule } from './schedule';
import { Assignments } from './learning';
import { ClassLessons } from './lessons';
import { Exams } from './exams';
import { ClassMembersOverview } from './class-members';
import { OfficialSpaces } from './official-spaces';
import { base } from './shared';
import { date } from '@/lib/formatting';
import { ProductPage } from '@/components/layout/product-page';
import { ActivityRow } from '@/components/ui/activity-row';
import { Button } from '@/components/ui/button';
import { SchoolContextLink } from './role-overview';
import { PageLead } from '@/components/ui/page-lead';
import { RailNavigation } from '@/components/ui/tabs';
import { ClassNextSession } from './timeline';
import { useWorkspaceSnapshot } from '../workspace-snapshot';
import s from './education-layout.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForClassSectionNavigation = {
  text_3f6941f28393: defaultInterfaceCopy.text_3f6941f28393,
};
const interfaceCopyForClassDetail1 = { text_951b90b58d3d: defaultInterfaceCopy.text_951b90b58d3d };
const interfaceCopyForParentClasses2 = {
  text_2655b36aa32c: defaultInterfaceCopy.text_2655b36aa32c,
  text_2a9b0d8ae50f: defaultInterfaceCopy.text_2a9b0d8ae50f,
  text_48743e694ff4: defaultInterfaceCopy.text_48743e694ff4,
  text_ad3bf2c81977: defaultInterfaceCopy.text_ad3bf2c81977,
  text_ca38497f0734: defaultInterfaceCopy.text_ca38497f0734,
};

type S = components['schemas'];
const sections = [
  ['sessions', uiText.text_92797051c40c, CalendarDays],
  ['lessons', uiText.text_c75948a71a2d, Library],
  ['assignments', uiText.text_e8fed4d47d62, ClipboardList],
  ['exams', uiText.text_4f7293cf5780, FileQuestion],
  ['members', uiText.text_29c02fa4bd09, Users],
] as const;
export function ClassSectionNavigation({
  id,
  members = false,
  overview = false,
}: {
  id: string;
  members?: boolean;
  overview?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForClassSectionNavigation);
  const { t } = useI18n();
  const available = overview
    ? [
        ['overview', t('school.classOverview'), CalendarDays] as const,
        sections[0],
        sections[1],
        sections[4],
        sections[2],
        sections[3],
      ]
    : sections;
  const visible = available.filter(([key]) => key !== 'members' || members);
  const requested = useSearchParams().get('tab'),
    tab = visible.some(([key]) => key === requested)
      ? requested
      : overview
        ? 'overview'
        : 'sessions';
  return (
    <RailNavigation aria-label={uiText.text_3f6941f28393}>
      {visible.map(([key, title, Icon]) => (
        <Link
          key={key}
          href={`${base}/classes/${id}?tab=${key}`}
          aria-current={tab === key ? 'page' : undefined}
        >
          {!overview && <Icon size={20} />}
          <span>{title}</span>
        </Link>
      ))}
    </RailNavigation>
  );
}
export function ClassDetail({
  id,
  manager,
  teacher,
}: {
  id: string;
  manager: boolean;
  teacher: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForClassDetail1);
  const { t } = useI18n();
  const workspace = useWorkspaceSnapshot();

  const q = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes'),
    { session } = usePersonal();
  const tab = useSearchParams().get('tab') ?? 'overview';
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const item = q.data.find(
    (c) => c.id === id && c.organizationId === session.context.organizationId,
  );
  if (!item) return <ErrorState error={new ApiError(404)} />;
  const organizationName = workspace.data?.workspaces.find(
    (w) => w.organizationId === item.organizationId,
  )?.organizationName;
  const overview = !['members', 'lessons', 'assignments', 'exams', 'sessions'].includes(tab);
  const classPath = `${base}/classes/${id}`;
  if (overview || tab === 'lessons') {
    const title = overview ? item.title : t('sectionNav.lessons');
    return (
      <ProductPage
        id={overview ? 'ORG06' : 'ORG08'}
        title={title}
        kind={overview ? 'dashboard' : 'list'}
        back={overview ? base + '/classes' : classPath}
        contentWidth={overview ? 780 : 560}
        actionsVariant="canvas"
        menu={<ClassSectionNavigation id={id} members={manager || teacher} overview />}
        actions={
          <Button asChild>
            <Link href={overview ? classPath + '?tab=sessions' : '/personal/assistant'}>
              {t(overview ? 'school.nextMeeting' : 'sectionNav.lessonAction')}
            </Link>
          </Button>
        }
      >
        <PageLead
          variant="form"
          title={title}
          description={
            overview
              ? [item.courseTitle, item.academicPeriodTitle].filter(Boolean).join(' · ') ||
                t('school.officialClass')
              : item.title
          }
        />
        {overview ? (
          <>
            {organizationName && <SchoolContextLink name={organizationName} />}
            <div>
              <ClassNextSession classId={id} compact />
              <ActivityRow
                title={t('school.classResources')}
                description={t('school.classResourcesHint')}
                href={classPath + '?tab=lessons'}
              />
              <ActivityRow
                title={t('sectionNav.assignments')}
                href={classPath + '?tab=assignments'}
              />
              <ActivityRow title={t('sectionNav.exams')} href={classPath + '?tab=exams'} />
              {(manager || teacher) && (
                <ActivityRow
                  title={t('school.classMembers')}
                  description={t('school.classMembersHint')}
                  href={classPath + '/members'}
                />
              )}
            </div>
            <OfficialSpaces classId={id} presentation="rows" />
          </>
        ) : (
          <>
            <img
              className={s.lessonArt}
              src="/illustrations/learning-workshop.webp"
              alt=""
              width={716}
              height={564}
            />
            <ClassLessons classId={id} teach={teacher || manager} />
          </>
        )}
      </ProductPage>
    );
  }
  return (
    <div className={uiClass(s.classPage)}>
      <PageBack href={classPath} />
      <PageLead title={item.title} description={organizationName} variant="form" />
      <ClassSectionNavigation id={id} members={manager || teacher} overview />
      <section className={uiClass(s.classContent)} aria-label={uiText.text_951b90b58d3d}>
        {tab === 'members' ? (
          manager || teacher ? (
            <ClassMembersOverview classId={id} />
          ) : (
            <ErrorState error={new ApiError(403)} />
          )
        ) : tab === 'assignments' ? (
          <Assignments classId={id} teach={teacher || manager} />
        ) : tab === 'exams' ? (
          <Exams classId={id} teach={teacher || manager} />
        ) : (
          <Schedule classId={id} teach={teacher || manager} />
        )}
      </section>
    </div>
  );
}
export function ParentClasses({ id }: { id?: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForParentClasses2);

  const { session } = usePersonal(),
    q = usePersonalApi<S['ParentDashboardDto']>('/api/v1/dashboards/parent', { poll: 10000 });
  const tab = useSearchParams().get('tab') ?? 'sessions';
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} />;
  const d = q.data;
  if (
    d.organizationId !== session.context.organizationId ||
    !d.selectedLearner ||
    d.selectedLearner.learnerOrganizationPersonId !== session.context.subjectOrganizationPersonId
  )
    return <ErrorState error={new ApiError(403)} />;
  const classes = new Map(
    [...d.upcomingSessions, ...d.assignments, ...d.exams].map((row) => [
      row.classId,
      row.classTitle,
    ]),
  );
  if (!id)
    return (
      <div className={uiClass(s.classPage)}>
        <header className={uiClass(s.classHeading)}>
          <div>
            <h1>{uiText.text_ad3bf2c81977}</h1>
            <p>
              {d.selectedLearner.displayName}
              {uiText.text_2655b36aa32c}
            </p>
          </div>
        </header>
        {classes.size ? (
          <div className={uiClass(s.classList)}>
            {[...classes].map(([key, title]) => (
              <Link href={`${base}/classes/${key}`} key={key}>
                <h2>{title}</h2>
                <ChevronRight size={18} />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title={uiText.text_48743e694ff4} />
        )}
      </div>
    );
  if (!classes.has(id)) return <ErrorState error={new ApiError(404)} />;
  const rows =
    tab === 'assignments'
      ? d.assignments
          .filter((x) => x.classId === id)
          .map((x) => ({ id: x.assignmentId, title: x.title, time: x.dueAtUtc }))
      : tab === 'exams'
        ? d.exams
            .filter((x) => x.classId === id)
            .map((x) => ({ id: x.examId, title: x.title, time: x.availableFromUtc }))
        : d.upcomingSessions
            .filter((x) => x.classId === id)
            .map((x) => ({ id: x.sessionId, title: x.title, time: x.startUtc }));
  return (
    <div className={uiClass(s.classPage)}>
      <PageBack href={`${base}/classes`} />
      <header className={uiClass(s.classHeading)}>
        <div>
          <h1>{classes.get(id)}</h1>
          <p>{d.selectedLearner.displayName}</p>
        </div>
      </header>
      <ClassSectionNavigation id={id} />
      {tab === 'lessons' ? (
        <EmptyState title={uiText.text_2a9b0d8ae50f} />
      ) : rows.length ? (
        <div className={uiClass(s.parentItems)}>
          {rows.map((row) => (
            <article key={row.id}>
              <h2>{row.title}</h2>
              <p>{date(row.time, true)}</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title={uiText.text_ca38497f0734} />
      )}
    </div>
  );
}
