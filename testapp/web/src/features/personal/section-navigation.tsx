'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { PanelActions, PanelAction } from '@/components/ui/panel-actions';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DataList, DataRow } from '@/components/ui/data-list';
import { useRouter } from 'next/navigation';
const SupportRequestDialog = dynamic(() => import('./support').then((m) => m.SupportRequestDialog));
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { v6Ui } from '@/content/fa';
import {
  Archive,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronLeft,
  CircleUserRound,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Headphones,
  Check,
  HeartHandshake,
  LayoutGrid as Home,
  LockKeyhole as KeyRound,
  Mail,
  MessageCircle,
  MonitorSmartphone as Monitor,
  Palette,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  SquarePen,
  Trash2,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from '@/components/ui/icons';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from './provider';
import { label } from '@/components/ui/states';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import { ProfileAvatar } from './profile-photo';
import s from './section-navigation.module.css';

export type ClientArea = 'school' | 'extra' | 'account';
type NavKey = keyof (typeof import('@/content/locales/fa.json'))['sectionNav'];
type Item = { key: NavKey; href: string; icon: LucideIcon; match?: boolean };
type Group = { key: NavKey; items: Item[] };
const E = '/personal/education',
  XROOT = '/personal/extracurricular',
  P = '/personal/profile',
  W = '/personal/workspaces',
  S = '/personal/settings';
const link = (key: NavKey, href: string, icon: LucideIcon, match?: boolean): Item => ({
  key,
  href,
  icon,
  match,
});
const group = (key: NavKey, ...items: Item[]): Group => ({ key, items });
const accountHome = link('account', P, CircleUserRound),
  workspaces = link('workspaces', W, Building2),
  invites = link('invites', '/personal/invitations', Mail);
const support = link('support', S + '/support', Headphones);
const settingsGroups = [
  group('profileGroup', link('backProfile', P, CircleUserRound)),
  group(
    'preferences',
    link('appearance', S + '/appearance', Palette),
    link('notifications', S + '/notifications', Bell),
  ),
  group(
    'privacyGroup',
    link('privacy', S + '/privacy', ShieldCheck),
    link('devices', S + '/devices', Monitor),
  ),
  group(
    'manageAccount',
    link('phone', S + '/phone', Smartphone),
    link('deleteAccount', S + '/delete-account', Trash2),
  ),
];
function accountGroups(mobileHome: boolean) {
  return [
    group(
      'accountAccess',
      ...(mobileHome ? [] : [accountHome]),
      link('editProfile', P + '/edit', SquarePen),
      workspaces,
      link('access', W + '?view=access', KeyRound),
      invites,
    ),
    group('preferences', link('settings', S, Settings)),
    group('plansHelp', link('plans', '/personal/subscription', CreditCard), support),
  ];
}

function schoolGroups(role: string | null, path: string, tab: string | null) {
  const org = (key: NavKey, suffix: string, icon: LucideIcon, match?: boolean) =>
    link(key, E + suffix, icon, match);
  const weekly = org('weekly', '/schedule', CalendarDays);
  const classes = org(
    'classes',
    '/classes',
    BookOpen,
    path.startsWith(E + '/classes/') && !tab ? true : undefined,
  );
  const assignments = org(
    'assignments',
    '/assignments',
    ClipboardList,
    path.startsWith(E + '/assignments/') || tab === 'assignments' || undefined,
  );
  const exams = org(
    'exams',
    '/exams',
    GraduationCap,
    path.startsWith(E + '/exams/') ||
      path.startsWith(E + '/exam-submissions/') ||
      tab === 'exams' ||
      undefined,
  );
  const official = org('official', '/official-spaces', MessageCircle);
  const resources = org(
    'lessons',
    role === 'Teacher' ? '/content?kind=Lesson' : '/resources',
    FileText,
    tab === 'lessons' || undefined,
  );
  if (!role)
    return [
      group('membership', workspaces, invites, link('plans', '/personal/subscription', CreditCard)),
    ];
  if (role === 'Manager')
    return [
      group(
        'office',
        org('managerHome', '', Home),
        org('terms', '/periods', CalendarDays),
        org('createClass', '/classes/new', Plus),
        org('people', '/members', Users),
      ),
      group(
        'reportsSettings',
        org('reports', '/reports', ChartNoAxesCombined),
        org('schoolSettings', '/settings', Settings),
        official,
      ),
    ];
  if (role === 'Parent')
    return [
      group(
        'childFollow',
        org('parentHome', '', Home),
        org('child', '?view=children', UserRound),
        weekly,
      ),
      group('childLearning', assignments, exams, org('report', '/reports', ChartNoAxesCombined)),
      group('communication', official),
    ];
  const base = group(
    'classSchedule',
    org(role === 'Teacher' ? 'teacherHome' : 'schoolHome', '', Home),
    classes,
    weekly,
  );
  if (role === 'Teacher')
    return [
      base,
      group(
        'teaching',
        resources,
        org('newTask', '/content?kind=Assignment', SquarePen),
        org(
          'evaluate',
          '/evaluations',
          ClipboardCheck,
          path.startsWith(E + '/submissions/') || undefined,
        ),
        org('manageExams', '/content?kind=Exam', GraduationCap),
        org(
          'attendance',
          '/schedule?view=attendance',
          CalendarDays,
          (path.includes('/sessions/') && tab === 'attendance') || undefined,
        ),
      ),
      group('communication', official),
    ];
  return [
    base,
    group(
      'learning',
      resources,
      assignments,
      exams,
      org('report', '/reports', ChartNoAxesCombined),
    ),
    group('communication', official),
  ];
}

export function SectionNavigation({
  area,
  compact = false,
  mobileHome = false,
  onFollow,
  onWorkspace,
  onAccess,
}: {
  area: ClientArea;
  compact?: boolean;
  mobileHome?: boolean;
  onFollow?: () => void;
  onWorkspace?: () => void;
  onAccess?: () => void;
}) {
  const { t } = useI18n(),
    { session } = usePersonal(),
    path = usePathname(),
    params = useSearchParams();
  const { v6Ui: accountCopy } = useInterfaceCopy({ v6Ui });
  const loc = (key: NavKey) => t(`sectionNav.${key}`);
  const router = useRouter();
  const [service, setService] = useState<'finance' | 'support' | null>(null);
  const location = path + '?' + params.toString();
  useEffect(() => setService(null), [location]);
  const snapshot = useWorkspaceSnapshot();
  const current = session.context;
  const school = snapshot.data?.workspaces.find(
    (w) =>
      w.organizationId === current.organizationId &&
      w.membershipId === current.membershipId &&
      w.role === current.activeRole &&
      w.workspaceType === 'Organization',
  );
  const role = current.workspaceType === 'Organization' ? current.activeRole : null;
  const classId =
    area === 'extra'
      ? path.match(/^\/personal\/extracurricular\/classes\/([\da-f-]{36})(?:\/|$)/i)?.[1]
      : undefined;
  const classInfo = usePersonalApi<components['schemas']['PersonalClassDto']>(
    '/api/v1/personal-classes/' + classId,
    { enabled: !!classId },
  );
  const valid = classInfo.data?.id === classId ? classInfo.data : undefined;
  const manager = !!valid && valid.managerUserId === session.user.id;
  const canMembers = !!valid?.capabilities?.canManageMembers;
  const classRoot = XROOT + '/classes/' + classId;
  const management = !!classId && (manager || canMembers) && params.get('view') !== 'member';
  const accountSettings =
    path.startsWith(S + '/') && !['help', 'support'].includes(path.split('/').at(-1) ?? '');
  const isHomeProfile = area === 'account' && (path === P || path === S);
  const identity =
    session.user.displayName ||
    [session.user.firstName, session.user.lastName].filter(Boolean).join(' ') ||
    t('profile.account');
  const sub =
    area === 'school'
      ? role
        ? label(role)
        : loc('workspaces')
      : area === 'extra'
        ? loc(management ? 'management' : 'independent')
        : identity;
  const title =
    area === 'school'
      ? school?.organizationName || t('nav.school')
      : area === 'extra'
        ? t('nav.extra')
        : accountSettings
          ? loc('settings')
          : t('nav.profile');
  const classHome = link('extraHome', XROOT, Home);
  const extraGroups = management
    ? [
        group(
          'classSpace',
          classHome,
          link('classRole', classRoot + '?view=role', UserRound),
          link('manageClass', classRoot, Settings),
          link(
            'members',
            classRoot + '/members',
            Users,
            path.startsWith(classRoot + '/members/') || undefined,
          ),
        ),
        group(
          'lifecycle',
          ...(canMembers
            ? [
                link('inviteMember', classRoot + '/invite', Mail),
                link('joinRequests', classRoot + '/requests', Users),
              ]
            : []),
          ...(manager
            ? [link('transfer', classRoot + '/members?view=transfer', HeartHandshake)]
            : []),
          ...(valid?.capabilities?.canArchive
            ? [link('archive', classRoot + '/archive', Archive)]
            : []),
        ),
      ]
    : [
        group(
          'independent',
          classHome,
          ...(classId && valid ? [link('classRole', classRoot + '?view=role', UserRound)] : []),
          link('myClasses', XROOT + '?tab=classes', BookOpen),
          link('archived', XROOT + '?tab=classes&filter=archived', Archive),
        ),
        group(
          'requests',
          link(
            'createRequest',
            XROOT + '/requests/new?step=details',
            Plus,
            path.endsWith('/requests/new'),
          ),
          link(
            'track',
            XROOT + '?tab=requests',
            ClipboardList,
            (path.startsWith(XROOT + '/requests/') && !path.endsWith('/new')) || undefined,
          ),
        ),
      ];
  const [searchOpen, setSearchOpen] = useState(false),
    [query, setQuery] = useState('');
  const groups =
    area === 'school'
      ? schoolGroups(role, path, params.get('tab') || params.get('view'))
      : area === 'extra'
        ? extraGroups
        : accountSettings
          ? settingsGroups
          : accountGroups(mobileHome);
  const primary = groups
    .flatMap((group) => group.items)
    .find((item) => ['inviteMember', 'newTask', 'createClass', 'createRequest'].includes(item.key));
  const viewGroups =
    area === 'account' && searchOpen && query.trim()
      ? [
          group(
            'preferences',
            ...Array.from(
              new Map(
                [...groups, ...settingsGroups].flatMap((g) => g.items).map((i) => [i.href, i]),
              ).values(),
            ).filter((i) =>
              loc(i.key).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
            ),
          ),
        ]
      : groups;
  const active = (i: Item) => {
    if (i.match !== undefined) return i.match;
    const [url, search] = i.href.split('?');
    if (url !== path) return false;
    const desired = new URLSearchParams(search);
    for (const key of ['view', 'tab', 'kind', 'filter'])
      if ((desired.get(key) || '') !== (params.get(key) || '')) return false;
    return !desired.has('step') || desired.get('step') === (params.get('step') || 'details');
  };
  return (
    <div
      className={s.menu}
      data-section-navigation={area}
      data-compact={compact || undefined}
      data-profile-home={mobileHome || undefined}
    >
      {!compact && (
        <header className={isHomeProfile ? s.identityHeader : s.heading}>
          {isHomeProfile ? (
            <>
              <h2>{title}</h2>
              <Link
                href={P + '/edit'}
                className={s.identity}
                data-profile-summary
                aria-label={t('profile.edit')}
              >
                <ProfileAvatar photo={session.user.profilePhoto} name={identity} size={56} />
                <strong>
                  <bdi>{identity}</bdi>
                </strong>
                <small>
                  {[school?.organizationName, role && label(role)].filter(Boolean).join(' · ') ||
                    t('profile.account')}
                </small>
              </Link>
            </>
          ) : (
            <>
              <h2>{title}</h2>
              <p>{sub}</p>
            </>
          )}
          {area === 'account' && (
            <button
              type="button"
              className={s.searchButton}
              aria-label={t('client.searchSettings')}
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(!searchOpen);
                setQuery('');
              }}
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
          )}
        </header>
      )}
      {searchOpen && (
        <input
          autoFocus
          type="search"
          className={s.search}
          aria-label={t('client.searchSettings')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      <nav aria-label={loc('sectionMenu')} className={s.groups}>
        {viewGroups
          .filter((g) => g.items.length)
          .map((g) => (
            <section key={g.key}>
              <h3>{loc(g.key)}</h3>
              {g.items
                .filter((i) => i !== primary || mobileHome || searchOpen)
                .map((i) => {
                  const open =
                    i.key === 'workspaces'
                      ? onWorkspace
                      : i.key === 'access'
                        ? onAccess
                        : area === 'account' && i.key === 'plans'
                          ? () => setService('finance')
                          : area === 'account' && i.key === 'support'
                            ? () => setService('support')
                            : undefined;
                  if (open)
                    return (
                      <button
                        type="button"
                        className={s.item}
                        data-menu-item={i.key}
                        key={i.key}
                        onClick={open}
                        aria-haspopup="dialog"
                        aria-label={i.key === 'workspaces' ? loc('changeWorkspace') : undefined}
                      >
                        <i.icon size={20} aria-hidden="true" />
                        <span>{loc(i.key)}</span>
                        <ChevronLeft size={16} aria-hidden="true" />
                      </button>
                    );
                  return (
                    <Link
                      className={s.item}
                      data-menu-item={i.key}
                      key={i.key}
                      href={i.href}
                      onClick={onFollow}
                      aria-current={active(i) ? 'page' : undefined}
                    >
                      <i.icon size={20} aria-hidden="true" />
                      <span>{loc(i.key)}</span>
                      {active(i) ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <ChevronLeft size={16} aria-hidden="true" />
                      )}
                    </Link>
                  );
                })}
            </section>
          ))}
        {searchOpen && query && !viewGroups.some((g) => g.items.length) && (
          <p>{t('scopedSearch.noResults')}</p>
        )}
      </nav>
      {primary && !mobileHome && (
        <PanelActions>
          <PanelAction
            id={primary.key}
            label={loc(primary.key)}
            href={primary.href}
            onClick={onFollow}
            icon={<primary.icon size={22} aria-hidden="true" />}
          />
        </PanelActions>
      )}
      <Dialog
        open={service === 'finance'}
        onOpenChange={(open) => {
          if (!open) setService(null);
        }}
      >
        <DialogContent
          variant="action-card"
          scenario="PRO-PAYMENT-OPTIONS"
          title={loc('plans')}
          footer={<Button onClick={() => setService(null)}>{t('common.close')}</Button>}
        >
          <DataList>
            <DataRow
              title={accountCopy.myPayments}
              description={accountCopy.myPaymentsHint}
              href="/personal/subscription?view=payments"
              icon={<CreditCard />}
            />
            <DataRow
              title={accountCopy.restorePurchase}
              description={t('client.reviewPayment')}
              href="/personal/subscription?view=restore"
              icon={<HeartHandshake />}
            />
            <DataRow
              title={accountCopy.availablePlans}
              href="/personal/subscription"
              icon={<ClipboardList />}
            />
          </DataList>
        </DialogContent>
      </Dialog>
      {service === 'support' && (
        <SupportRequestDialog
          fromProfile
          onClose={() => setService(null)}
          onCreated={(id) => {
            setService(null);
            onFollow?.();
            router.push('/personal/settings/support?ticket=' + encodeURIComponent(id));
          }}
        />
      )}
    </div>
  );
}
