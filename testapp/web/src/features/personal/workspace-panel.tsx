'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SectionNavigation, type ClientArea as Area } from './section-navigation';
import { useI18n } from '@/content/i18n';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { ActivityRow } from '@/components/ui/activity-row';
import { PanelActions, PanelAction } from '@/components/ui/panel-actions';
import { Button } from '@/components/ui/button';
import { ScopedSearchAction } from '@/components/ui/scoped-search';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import {
  Archive,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  CalendarDays,
  ClipboardCheck,
  School,
  ClipboardList,
  FileText,
  GraduationCap,
  Mail,
  Plus,
  Search,
  Users,
  type LucideIcon,
} from '@/components/ui/icons';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from './provider';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import { localCalendarDay } from './school/calendar-model';
import { stateLabel } from '@/features/extracurricular/api-model';
import s from './workspace-panel.module.css';

type Destination = { href: string; label: string; icon: LucideIcon };
type S = components['schemas'];
const education = '/personal/education';
const extra = '/personal/extracurricular';

export function ClientWorkspacePanel({ area, className }: { area: Area; className?: string }) {
  const { t } = useI18n();
  const path = usePathname();
  const { session } = usePersonal();
  const student =
    session.context.workspaceType === 'Organization' && session.context.activeRole === 'Student';
  const visible = useMediaQuery('(min-width: 768px)');
  return (
    <aside
      className={[s.panel, className].join(' ')}
      data-client-context-panel={area}
      aria-label={t(
        area === 'school'
          ? 'client.schoolPanel'
          : area === 'extra'
            ? 'client.extraPanel'
            : 'client.accountPanel',
      )}
    >
      {visible &&
        (area === 'school' && student ? (
          <SchoolPanel />
        ) : area === 'extra' && (path === extra || path.startsWith(extra + '/requests/')) ? (
          <ExtraPanel />
        ) : (
          <SectionNavigation area={area} />
        ))}
    </aside>
  );
}

function PanelLinks({ items, name }: { items: Destination[]; name: string }) {
  const path = usePathname();
  const params = useSearchParams();
  function isCurrent(href: string) {
    const [target, search] = href.split('?');
    const wanted = new URLSearchParams(search);
    return (
      path === target &&
      ['tab', 'filter', 'view', 'step'].every((key) => params.get(key) === wanted.get(key))
    );
  }
  return (
    <nav aria-label={name} className={s.links}>
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={s.link}
          aria-current={isCurrent(href) ? 'page' : undefined}
        >
          <Icon size={23} aria-hidden="true" />
          <span>{label}</span>
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}

function usePanelIdentity() {
  const { session } = usePersonal();
  const snapshot = useWorkspaceSnapshot();
  const school = snapshot.data?.workspaces.find(
    (w) =>
      w.workspaceType === 'Organization' &&
      w.membershipId === session.context.membershipId &&
      w.role === session.context.activeRole &&
      w.organizationId === session.context.organizationId,
  );
  return { session, school };
}

function SchoolPanel() {
  const { t, locale } = useI18n();
  const path = usePathname();
  const { session, school } = usePanelIdentity();
  const role = session.context.activeRole;
  const inSchool = session.context.workspaceType === 'Organization';
  const enabled = inSchool && (role === 'Student' || role === 'Teacher' || role === 'Manager');
  const dashboard = usePersonalApi<
    S['StudentDashboardDto'] | S['TeacherDashboardDto'] | S['ManagerDashboardDto']
  >('/api/v1/dashboards/' + (role ?? '').toLowerCase(), { enabled });
  const data =
    dashboard.data?.organizationId === session.context.organizationId ? dashboard.data : undefined;
  const sessions = data
    ? 'upcomingSessions' in data
      ? data.upcomingSessions
      : data.nextSession
        ? [data.nextSession]
        : []
    : [];
  const current = new Date();
  const nextDay = new Date(current);
  nextDay.setDate(nextDay.getDate() + 1);
  const day = Number.isFinite(current.getTime()) ? localCalendarDay(current.toISOString()) : '';
  const tomorrow = Number.isFinite(nextDay.getTime())
    ? localCalendarDay(nextDay.toISOString())
    : '';
  const group = (item: (typeof sessions)[number]) => {
    const on = localCalendarDay(item.startUtc);
    return on === day ? 'today' : on === tomorrow ? 'tomorrow' : 'later';
  };
  const items: Destination[] = [
    { label: t('sectionNav.schoolHome'), href: education, icon: School },
    { label: t('client.allClasses'), href: education + '/classes', icon: BookOpen },
    { label: t('client.lessonResources'), href: education + '/resources', icon: ClipboardList },
    {
      label: t('client.schoolReport'),
      href: education + (role === 'Parent' ? '/assignments' : '/reports'),
      icon: GraduationCap,
    },
    { label: t('sectionNav.assignments'), href: education + '/assignments', icon: ClipboardCheck },
    { label: t('sectionNav.exams'), href: education + '/exams', icon: CalendarDays },
    { label: t('client.officialSpaces'), href: education + '/official-spaces', icon: Mail },
    ...(role === 'Manager'
      ? [{ label: t('client.schoolPeople'), href: education + '/members', icon: Users }]
      : []),
  ];
  return (
    <>
      <header className={s.header}>
        <button
          type="button"
          className={s.contextSwitch}
          onClick={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
        >
          <ChevronDown size={22} aria-hidden="true" />
          <span>{school?.organizationName ?? t('nav.school')}</span>
        </button>
      </header>
      <div className={s.scroller}>
        {inSchool && (
          <ScopedSearchAction
            scope="school"
            variant="field"
            label={t('client.schoolSearch')}
            href={path === education || path === '/personal' ? undefined : education + '/search'}
          />
        )}
        {enabled && dashboard.isPending && <LoadingSkeleton />}
        {enabled && dashboard.isError && (
          <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />
        )}
        {(['today', 'tomorrow', 'later'] as const).map((key) => {
          const rows = sessions.filter(
            (item) => item.status !== 'Cancelled' && group(item) === key,
          );
          if (!rows.length && key !== 'today') return null;
          return (
            <section key={key}>
              <h2 className={key === 'today' ? s.sectionTitle : s.strip}>
                {t(
                  key === 'today'
                    ? 'client.today'
                    : key === 'tomorrow'
                      ? 'client.tomorrow'
                      : 'client.laterSessions',
                )}
              </h2>
              {rows.map((item) => (
                <ActivityRow
                  key={item.sessionId}
                  title={item.title}
                  description={item.classTitle}
                  href={education + '/sessions/' + item.sessionId}
                  meta={
                    <time dateTime={item.startUtc}>
                      {new Intl.DateTimeFormat(locale, {
                        hour: '2-digit',
                        minute: '2-digit',
                        hourCycle: 'h23',
                        ...(key === 'later' ? ({ month: 'short', day: 'numeric' } as const) : {}),
                      }).format(new Date(item.startUtc))}
                    </time>
                  }
                />
              ))}
              {!rows.length && data && <p className={s.empty}>{t('client.noDayActivity')}</p>}
            </section>
          );
        })}
        <Button asChild variant="outline" className={s.schedule}>
          <Link href={education + (role === 'Parent' ? '?view=program' : '/schedule')}>
            {t('client.weekSchedule')}
          </Link>
        </Button>
        <div className={s.sectionBreak}>
          <h2 className={s.sectionTitle}>{t('client.schoolShortcuts')}</h2>
        </div>
        <PanelLinks items={items} name={t('client.schoolShortcuts')} />
      </div>
    </>
  );
}

function ExtraPanel() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const { session } = usePersonal();
  const classes = usePersonalApi<S['PersonalClassPageOfPersonalClassDto']>(
    '/api/v1/personal-classes/page?page=1&pageSize=30',
  );
  const requests = usePersonalApi<S['PersonalClassPageOfPersonalClassRequestDto']>(
    '/api/v1/personal-class-requests?page=1&pageSize=30',
  );
  const visible = (title: string) =>
    title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const records = (classes.data?.items ?? []).filter((item) => visible(item.title));
  const active = records.filter((item) => !item.archived);
  const mine = (requests.data?.items ?? []).filter((item) => visible(item.details.title));
  const renderClass = (item: S['PersonalClassDto']) => (
    <ActivityRow
      key={item.id}
      title={item.title}
      description={
        item.archived
          ? t('client.archivedClasses')
          : item.managerUserId === session.user.id
            ? t('extra.filters.managed')
            : t('extra.filters.joined')
      }
      href={extra + '/classes/' + item.id}
    />
  );
  const create = extra + '/requests/new?step=details';
  return (
    <>
      <header className={s.header}>
        <h2>{t('nav.extra')}</h2>
      </header>
      <div className={s.scroller}>
        <label className={s.search}>
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            aria-label={t('client.extraSearch')}
            placeholder={t('client.extraSearch')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <h2 className={s.strip}>
          <Link href={extra + '?tab=classes'}>{t('client.schoolClasses')}</Link>
        </h2>
        {classes.isPending ? (
          <LoadingSkeleton />
        ) : classes.isError ? (
          <ErrorState error={classes.error} onRetry={() => void classes.refetch()} />
        ) : active.length ? (
          active.map(renderClass)
        ) : (
          <p className={s.empty}>{t('client.noClassHere')}</p>
        )}
        <h2 className={s.strip}>{t('client.requests')}</h2>
        {requests.isPending ? (
          <LoadingSkeleton />
        ) : requests.isError ? (
          <ErrorState error={requests.error} onRetry={() => void requests.refetch()} />
        ) : mine.length ? (
          mine.map((item) => (
            <ActivityRow
              key={item.id}
              title={item.details.title}
              description={stateLabel(item.status)}
              href={extra + '/requests/' + item.id}
            />
          ))
        ) : (
          <p className={s.empty}>{t('client.noRequestsHere')}</p>
        )}
      </div>
      <div className={s.footerLinks}>
        <PanelLinks
          name={t('client.extraPanel')}
          items={[
            { href: create, label: t('client.classRequestTitle'), icon: Plus },
            { href: extra + '?tab=requests', label: t('client.myRequests'), icon: FileText },
            {
              href: extra + '?tab=classes&filter=archived',
              label: t('client.archivedClasses'),
              icon: Archive,
            },
          ]}
        />
      </div>
      <PanelActions>
        <PanelAction
          id="createRequest"
          label={t('extra.request')}
          href={create}
          icon={<GraduationCap size={22} aria-hidden="true" />}
        />
      </PanelActions>
    </>
  );
}
