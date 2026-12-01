'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useScrollRail } from '@/components/hooks/use-scroll-rail';
import { FigmaIcon } from '@/components/ui/figma-icon';
import {
  CalendarDays,
  ClipboardList,
  CalendarCheck,
  GraduationCap,
  NotebookPen,
  Megaphone,
  Users,
  BookOpen,
  ChartNoAxesCombined,
  Mail,
  Building2,
  UserRoundCheck,
  HeartHandshake,
  ClipboardCheck,
  ListChecks,
  Settings2,
  TableProperties,
  MessagesSquare,
  MoreHorizontal,
  type LucideIcon,
} from '@/components/ui/icons';
import { usePersonal } from '../provider';

import { base } from './shared';
import { Button, buttonClass } from '@/components/ui/button';
import { SchoolSectionMenu } from './section-menu';
import s from './dashboard-layout.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSchoolQuickActions = {
  schoolDashboard: defaultInterfaceCopy.schoolDashboard,
  text_016c18389868: defaultInterfaceCopy.text_016c18389868,
  text_9a8e4bfdd18e: defaultInterfaceCopy.text_9a8e4bfdd18e,
  text_d6541f139845: defaultInterfaceCopy.text_d6541f139845,
  v5Parent: defaultInterfaceCopy.v5Parent,
  v6Ui: defaultInterfaceCopy.v6Ui,
  v7Ui: defaultInterfaceCopy.v7Ui,
};

const referenceIcons = new Map<LucideIcon, ComponentProps<typeof FigmaIcon>['name']>([
  [CalendarDays, 'calendar-days'],
  [CalendarCheck, 'quick-attendance'],
  [ClipboardCheck, 'quick-attendance'],
  [ClipboardList, 'clipboard-list'],
  [GraduationCap, 'chart-no-axes-combined'],
  [ChartNoAxesCombined, 'chart-no-axes-combined'],
  [ListChecks, 'list-checks'],
  [Megaphone, 'megaphone'],
  [BookOpen, 'book-open'],
  [Users, 'users-round'],
  [TableProperties, 'table-properties'],
  [MessagesSquare, 'messages-square'],
]);

function ShortcutIcon({ icon: Icon }: { icon: LucideIcon }) {
  const name = referenceIcons.get(Icon);
  return name ? (
    <FigmaIcon name={name} size={24} tone="ink" monochrome />
  ) : (
    <Icon size={24} strokeWidth={2} aria-hidden="true" />
  );
}

/** Destinations stay inside the current school; no role selection grants permissions. */
export function SchoolQuickActions() {
  const {
    text_9a8e4bfdd18e,
    v7Ui,
    text_016c18389868,
    v6Ui,
    v5Parent,
    schoolDashboard,
    text_d6541f139845,
  } = useInterfaceCopy(interfaceCopyForSchoolQuickActions);

  const { session } = usePersonal();
  const { t: copy } = useI18n();
  const rail = useScrollRail();
  const role = session.context.activeRole;
  const common = [
    [text_9a8e4bfdd18e, base, Building2],
    [v7Ui.schoolClasses, base + '/classes', BookOpen],
    [v7Ui.schoolSchedule, base + (role === 'Parent' ? '?view=program' : '/schedule'), CalendarDays],
    [text_016c18389868, base + '/invitations', Mail],
    [v7Ui.schoolNotices, base + '/notices', Megaphone],
    [
      v7Ui.schoolReports,
      base + (role === 'Parent' ? '/assignments' : '/reports'),
      ChartNoAxesCombined,
    ],
  ] as const;
  const items = [
    ...common,
    ...(role === 'Manager'
      ? ([
          [v7Ui.schoolPeople, base + '/members', Users],
          [v6Ui.schoolRelations, base + '/guardians', UserRoundCheck],
          [v7Ui.schoolAttendance, base + '/reports?kind=attendance', CalendarCheck],
        ] as const)
      : role === 'Parent'
        ? ([
            [v5Parent.children, base + '?view=children', HeartHandshake],
            [v7Ui.schoolExams, base + '/exams', NotebookPen],
          ] as const)
        : ([
            [v7Ui.schoolAttendance, base + '/reports?kind=attendance', CalendarCheck],
            [v7Ui.schoolAssignments, base + '/assignments', ClipboardList],
            [
              role === 'Teacher' ? v7Ui.schoolEvaluation : v7Ui.schoolGrades,
              role === 'Teacher' ? base + '/evaluations' : base + '/reports?kind=grades',
              GraduationCap,
            ],
            [v7Ui.schoolExams, base + '/exams', NotebookPen],
          ] as const)),
  ];
  const program = base + (role === 'Parent' ? '?view=program' : '/schedule');
  const preferred =
    role === 'Manager'
      ? ([
          [v7Ui.schoolClasses, base + '/classes', BookOpen],
          [v7Ui.schoolPeople, base + '/members', Users],
          [v7Ui.schoolSchedule, program, CalendarDays],
          [v7Ui.schoolReports, base + '/reports', ChartNoAxesCombined],
          [schoolDashboard.results, base + '/reports?kind=assessments', ClipboardCheck],
          [v6Ui.schoolSettings, '/personal/subscription?scope=organization', Settings2],
        ] as const)
      : role === 'Parent'
        ? ([
            [v7Ui.schoolSchedule, program, CalendarDays],
            [v7Ui.schoolAttendance, base + '/schedule', ClipboardCheck],
            [v7Ui.schoolGrades, base + '/assignments', GraduationCap],
            [v7Ui.schoolExams, base + '/exams', NotebookPen],
          ] as const)
        : role === 'Teacher'
          ? ([
              [v7Ui.schoolAttendance, base + '/reports?kind=attendance', CalendarCheck],
              [v7Ui.schoolAssignments, base + '/assignments', ClipboardList],
              [schoolDashboard.grades, base + '/evaluations', TableProperties],
              [v7Ui.schoolExams, base + '/exams', ListChecks],
              [v7Ui.schoolNotices, base + '/notices', Megaphone],
              [schoolDashboard.questions, base + '/content?kind=Exam', MessagesSquare],
            ] as const)
          : ([
              [v7Ui.schoolSchedule, program, CalendarDays],
              [v7Ui.schoolAttendance, base + '/reports?kind=attendance', CalendarCheck],
              [v7Ui.sources, base + '/resources', BookOpen],
              [v7Ui.schoolGrades, base + '/reports?kind=grades', GraduationCap],
              [v7Ui.schoolExams, base + '/exams', ListChecks],
              [v7Ui.schoolNotices, base + '/notices', Megaphone],
            ] as const);
  const primary = preferred.slice(0, 4);
  // Keep meaningful query variants distinct: attendance, grades and assessment reports are different actions.
  function destination(href: string) {
    const url = new URL(href, 'https://school.invalid');
    url.searchParams.sort();
    return 'navigate:school:' + url.pathname + url.search;
  }
  const seen = new Set(primary.map(([, href]) => destination(href)));
  const remaining = [...preferred.slice(4), ...items].filter(([, href]) => {
    const key = destination(href);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return (
    <section className={s.quickSection}>
      <div className={s.quickHeading}>
        <h3>{v7Ui.quickAccess}</h3>
        <SchoolSectionMenu
          trigger={
            <Button
              size="icon"
              variant="ghost"
              className={s.quickMore}
              aria-label={copy('scopedSearch.more')}
              title={copy('scopedSearch.more')}
            >
              <MoreHorizontal size={24} aria-hidden="true" />
            </Button>
          }
        >
          <nav aria-label={copy('scopedSearch.more')} className={s.moreSections}>
            {remaining.map(([label, href, Icon]) => (
              <Link key={href} href={href} className={buttonClass('button button-outline')}>
                <ShortcutIcon icon={Icon} />
                {label}
              </Link>
            ))}
            {role === 'Parent' && (
              <Button
                variant="outline"
                onClick={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
              >
                {text_d6541f139845}
              </Button>
            )}
          </nav>
        </SchoolSectionMenu>
      </div>
      <nav
        className={`${s.scrollRail} ${s.quickGrid}`}
        aria-label={v7Ui.quickAccess}
        data-primary-count={primary.length}
        {...rail}
      >
        {primary.map(([label, href, Icon]) => (
          <Link key={href} href={href} title={label}>
            <span className={s.quickIcon}>
              <ShortcutIcon icon={Icon} />
            </span>
            <b>{label}</b>
          </Link>
        ))}
      </nav>
    </section>
  );
}
