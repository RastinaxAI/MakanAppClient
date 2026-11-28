'use client';
import { useInterfaceCopy } from '@/content/i18n';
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
  Search,
  ClipboardCheck,
  ListChecks,
  Settings2,
  TableProperties,
  MessagesSquare,
  type LucideIcon,
} from 'lucide-react';
import { usePersonal } from '../provider';

import { base } from './shared';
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
    <FigmaIcon name={name} size={24} />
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
  const primary =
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
  const primaryPaths = new Set<string>(primary.map(([, href]) => href));
  // Keep the pre-existing school destinations reachable after the reference shortcuts.
  const remaining = items.filter(([, href]) => !primaryPaths.has(href));
  return (
    <section className={s.quickSection}>
      <h3>{v7Ui.quickAccess}</h3>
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
        {remaining.map(([label, href, Icon]) => (
          <Link key={href} href={href} title={label} data-secondary-shortcut>
            <span className={s.quickIcon}>
              <ShortcutIcon icon={Icon} />
            </span>
            <b>{label}</b>
          </Link>
        ))}
        <Link href={base + '/search'} title={schoolDashboard.search} data-secondary-shortcut>
          <span className={s.quickIcon}>
            <ShortcutIcon icon={Search} />
          </span>
          <b>{schoolDashboard.search}</b>
        </Link>
        {role === 'Parent' && (
          <button
            type="button"
            data-secondary-shortcut
            title={text_d6541f139845}
            onClick={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
          >
            <span className={s.quickIcon}>
              <ShortcutIcon icon={Building2} />
            </span>
            <b>{text_d6541f139845}</b>
          </button>
        )}
      </nav>
    </section>
  );
}
