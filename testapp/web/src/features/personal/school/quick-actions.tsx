'use client';
import Link from 'next/link';
import { useScrollRail } from '@/components/hooks/use-scroll-rail';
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
              [v7Ui.schoolAssignments, base + '/assignments', ClipboardList],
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
          <Link key={href} href={href}>
            <span className={s.quickIcon}>
              <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <b>{label}</b>
          </Link>
        ))}
        {remaining.map(([label, href, Icon]) => (
          <Link key={href} href={href} data-secondary-shortcut>
            <span className={s.quickIcon}>
              <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <b>{label}</b>
          </Link>
        ))}
        <Link href={base + '/search'} data-secondary-shortcut>
          <span className={s.quickIcon}>
            <Search size={26} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <b>{schoolDashboard.search}</b>
        </Link>
        {role === 'Parent' && (
          <button
            type="button"
            data-secondary-shortcut
            onClick={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
          >
            <span className={s.quickIcon}>
              <Building2 size={26} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <b>{text_d6541f139845}</b>
          </button>
        )}
      </nav>
    </section>
  );
}
