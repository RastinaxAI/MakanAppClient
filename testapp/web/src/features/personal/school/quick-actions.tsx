'use client';
import Link from 'next/link';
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
} from 'lucide-react';
import { usePersonal } from '../provider';
import {
  v7Ui,
  v6Ui,
  v5Parent,
  text_9a8e4bfdd18e,
  text_016c18389868,
  text_d6541f139845,
  schoolDashboard,
} from '@/content/fa';
import { base } from './shared';
import s from './dashboard-layout.module.css';

/** Destinations stay inside the current school; no role selection grants permissions. */
export function SchoolQuickActions() {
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
          [v7Ui.schoolClasses, base + '/classes', 'school-context'],
          [v7Ui.schoolPeople, base + '/members', 'school-users'],
          [v7Ui.schoolSchedule, program, 'calendar-days'],
          [v7Ui.schoolReports, base + '/reports', 'chart-no-axes-combined'],
          [schoolDashboard.results, base + '/reports?kind=assessments', 'clipboard-check'],
          [v6Ui.schoolSettings, '/personal/subscription?scope=organization', 'school-settings'],
        ] as const)
      : role === 'Parent'
        ? ([
            [v7Ui.schoolSchedule, program, 'calendar-days'],
            [v7Ui.schoolAttendance, base + '/schedule', 'clipboard-check'],
            [v7Ui.schoolGrades, base + '/assignments', 'chart-no-axes-combined'],
          ] as const)
        : role === 'Teacher'
          ? ([
              [v7Ui.schoolAttendance, base + '/reports?kind=attendance', 'clipboard-check'],
              [v7Ui.schoolAssignments, base + '/assignments', 'clipboard-list'],
              [schoolDashboard.grades, base + '/evaluations', 'table-properties'],
              [v7Ui.schoolExams, base + '/exams', 'list-checks'],
              [v7Ui.schoolNotices, base + '/notices', 'megaphone'],
              [schoolDashboard.questions, base + '/content?kind=Exam', 'messages-square'],
            ] as const)
          : ([
              [v7Ui.schoolSchedule, program, 'calendar-days'],
              [v7Ui.schoolAttendance, base + '/reports?kind=attendance', 'clipboard-check'],
              [v7Ui.schoolAssignments, base + '/assignments', 'clipboard-list'],
              [v7Ui.schoolGrades, base + '/reports?kind=grades', 'chart-no-axes-combined'],
              [v7Ui.schoolExams, base + '/exams', 'list-checks'],
              [v7Ui.schoolNotices, base + '/notices', 'megaphone'],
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
        {primary.map(([label, href, icon]) => (
          <Link key={href} href={href}>
            <FigmaIcon name={icon} size={24} />
            <b>{label}</b>
          </Link>
        ))}
        {remaining.map(([label, href, Icon]) => (
          <Link key={href} href={href} data-secondary-shortcut>
            <Icon size={24} />
            <b>{label}</b>
          </Link>
        ))}
        <Link href={base + '/search'} data-secondary-shortcut>
          <Search size={24} />
          <b>{schoolDashboard.search}</b>
        </Link>
        {role === 'Parent' && (
          <button
            type="button"
            data-secondary-shortcut
            onClick={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
          >
            <Building2 size={24} />
            <b>{text_d6541f139845}</b>
          </button>
        )}
      </nav>
    </section>
  );
}
