'use client';
import Link from 'next/link';
import { PanelActions, PanelAction } from '@/components/ui/panel-actions';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { text_589d5004f227, v7Ui } from '@/content/fa';
import {
  Archive,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesColumn,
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
  History,
  Layers,
  LayoutGrid as Home,
  Mail,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  MonitorSmartphone as Monitor,
  Palette,
  Plus,
  Search,
  School,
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
import { ProfilePanelHeader, ProfileIdentity, useAccountIdentity } from './profile-frame';
import { SchoolShortcutLink } from './school/shortcut-history';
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
const drawerIcons: Partial<Record<NavKey, LucideIcon>> = {
  classes: School,
  lessons: BookOpen,
  exams: FileText,
  report: ChartNoAxesColumn,
  official: MessagesSquare,
  myClasses: Layers,
  track: History,
};
const accountHome = link('account', P, CircleUserRound),
  workspaces = link('workspaces', W, Building2),
  invites = link('invites', '/personal/invitations', Mail);
const support = link('support', S + '/support', Headphones);
const accountDescriptions = {
  account: 'profile.panelAccountHint',
  editProfile: 'profile.editHint',
  workspaces: 'profile.workspacesHint',
  invites: 'profile.invitationsHint',
  settings: 'profile.accountSettingsDescription',
  plans: 'profile.billingHint',
  support: 'profile.supportHomeHint',
} as const satisfies Partial<Record<NavKey, string>>;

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
function accountGroups() {
  return [
    group(
      'accountAccess',
      accountHome,
      link('editProfile', P + '/edit', SquarePen),
      workspaces,
      invites,
    ),
    group('preferences', link('settings', S, Settings)),
    group('plansHelp', link('plans', '/personal/subscription', CreditCard), support),
  ];
}

function SectionItem({
  item,
  caption,
  description,
  active,
  drawer,
  onFollow,
}: {
  item: Item;
  caption: string;
  description?: string;
  active: boolean;
  drawer?: boolean;
  onFollow?: () => void;
}) {
  const Icon = (drawer && drawerIcons[item.key]) || item.icon;
  const hint = description ? 'account-brief-' + item.key : undefined;
  return (
    <Link
      className={s.item}
      data-menu-item={item.key}
      href={item.href}
      onClick={onFollow}
      aria-current={active ? 'page' : undefined}
      aria-label={description ? caption : undefined}
      aria-describedby={hint}
    >
      <Icon size={20} aria-hidden="true" />
      <span className={s.itemCopy}>
        {caption}
        {description && <small id={hint}>{description}</small>}
      </span>
      {active && !drawer ? (
        <Check size={16} aria-hidden="true" />
      ) : (
        <ChevronLeft size={16} aria-hidden="true" />
      )}
    </Link>
  );
}

export function ProfilePendingLinks() {
  const { t } = useI18n();
  return (
    <nav aria-label={t('sectionNav.sectionMenu')} className={s.groups}>
      {accountGroups().map(({ key, items }) => (
        <section key={key}>
          <h3>{t(`sectionNav.${key}`)}</h3>
          {items.map((item) => (
            <SectionItem
              key={item.key}
              item={item}
              active={item.key === 'account'}
              caption={t(
                item.key === 'workspaces' ? 'profile.schoolRoleAccess' : `sectionNav.${item.key}`,
              )}
              description={t(accountDescriptions[item.key as keyof typeof accountDescriptions])}
            />
          ))}
        </section>
      ))}
    </nav>
  );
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

export function SchoolMenuDestinations({ hasActiveChild }: { hasActiveChild: boolean }) {
  const { t } = useI18n();
  const { text_589d5004f227: menuLabel, v7Ui: schoolCopy } = useInterfaceCopy({
    text_589d5004f227,
    v7Ui,
  });
  const { session } = usePersonal();
  const path = usePathname();
  const params = useSearchParams();
  const role = session.context.workspaceType === 'Organization' ? session.context.activeRole : null;
  const items = schoolGroups(role, path, params.get('tab') || params.get('view'))
    .flatMap(({ items }) => items)
    .filter(
      (item) =>
        role !== 'Parent' ||
        hasActiveChild ||
        ['parentHome', 'child', 'official'].includes(item.key),
    );
  if (role === 'Manager') items.push(link('classes', E + '/classes', BookOpen));
  if (role) items.push(link('invites', E + '/invitations', Mail));
  const notices = role ? link('notifications', E + '/notices', Megaphone) : null;
  if (notices) items.push(notices);

  return (
    <nav className={s.schoolMenuDestinations} aria-label={menuLabel}>
      {items.map((item) => {
        const href = role === 'Parent' && item.key === 'weekly' ? E + '?view=program' : item.href;
        const [target, search] = href.split('?');
        const query = new URLSearchParams(search);
        const homeAlias = target === E && [E + '/overview', '/personal'].includes(path);
        const active =
          item.match ||
          ((path === target || homeAlias) &&
            ['view', 'tab', 'kind'].every((key) => params.get(key) === query.get(key)));
        const LeadingIcon = drawerIcons[item.key] ?? item.icon;
        return (
          <SchoolShortcutLink
            key={item.key}
            href={href}
            prefetch={false}
            aria-current={active ? 'page' : undefined}
          >
            <LeadingIcon size={20} aria-hidden="true" />
            <span>{item === notices ? schoolCopy.schoolNotices : t(`sectionNav.${item.key}`)}</span>
            <ChevronLeft size={16} aria-hidden="true" />
          </SchoolShortcutLink>
        );
      })}
    </nav>
  );
}

export function SectionNavigation({
  area,
  drawer = false,
  onFollow,
}: {
  area: ClientArea;
  drawer?: boolean;
  onFollow?: () => void;
}) {
  const { t } = useI18n(),
    path = usePathname(),
    params = useSearchParams();
  const loc = (key: NavKey) =>
    t(
      area === 'account' && key === 'workspaces' ? 'profile.schoolRoleAccess' : `sectionNav.${key}`,
    );
  const profileHome = area === 'account' && path === P;
  const account = useAccountIdentity();
  const { school, role, name: identity, user } = account;
  const classId =
    area === 'extra'
      ? path.match(/^\/personal\/extracurricular\/classes\/([\da-f-]{36})(?:\/|$)/i)?.[1]
      : undefined;
  const classInfo = usePersonalApi<components['schemas']['PersonalClassDto']>(
    '/api/v1/personal-classes/' + classId,
    { enabled: !!classId },
  );
  const valid = classInfo.data?.id === classId ? classInfo.data : undefined;
  const manager = !!valid && valid.managerUserId === user.id;
  const canMembers = !!valid?.capabilities?.canManageMembers;
  const classRoot = XROOT + '/classes/' + classId;
  const management = !!classId && (manager || canMembers) && params.get('view') !== 'member';
  const accountSettings =
    path.startsWith(S + '/') && !['help', 'support'].includes(path.split('/').at(-1) ?? '');
  const isHomeProfile =
    area === 'account' && (path === P || path === P + '/edit' || path === W || path === S);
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
  const extraDrawer = area === 'extra' && drawer && !management;
  const archived = link('archived', XROOT + '?tab=classes&filter=archived', Archive);
  const createRequest = link(
    'createRequest',
    XROOT + '/requests/new?step=details',
    Plus,
    path.endsWith('/requests/new'),
  );
  const track = link(
    'track',
    XROOT + '?tab=requests',
    ClipboardList,
    (path.startsWith(XROOT + '/requests/') && !path.endsWith('/new')) || undefined,
  );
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
          ...(extraDrawer ? [] : [archived]),
        ),
        ...(extraDrawer
          ? [group('drawerRequestManagement', track), group('drawerClassHistory', archived)]
          : [group('requests', createRequest, track)]),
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
          : accountGroups();
  const primary = groups
    .flatMap((group) => group.items)
    .find((item) => ['inviteMember', 'newTask', 'createClass'].includes(item.key));
  const drawerAction = drawer ? (extraDrawer ? createRequest : primary) : undefined;
  const viewGroups =
    area === 'account' && !profileHome && searchOpen && query.trim()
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
  function renderItem(item: Item) {
    const hint =
      area === 'account'
        ? accountDescriptions[item.key as keyof typeof accountDescriptions]
        : undefined;
    const caption =
      extraDrawer && item.key === 'archived' ? t('client.archivedClasses') : loc(item.key);
    return (
      <SectionItem
        key={item.key}
        item={item}
        caption={caption}
        description={hint ? t(hint) : undefined}
        active={active(item)}
        drawer={drawer}
        onFollow={onFollow}
      />
    );
  }
  return (
    <div
      className={extraDrawer ? `${s.menu} ${s.extraDrawer}` : s.menu}
      data-section-navigation={area}
      data-drawer={drawer || undefined}
      data-profile-panel-home={profileHome || undefined}
    >
      {!drawer && (
        <header className={isHomeProfile ? s.identityHeader : s.heading}>
          {isHomeProfile ? (
            <>
              <ProfilePanelHeader title={title} actions={profileHome} />
              <ProfileIdentity {...account} />
            </>
          ) : (
            <>
              <h2>{title}</h2>
              <p>{sub}</p>
            </>
          )}
          {area === 'account' && !profileHome && (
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
      {searchOpen && !profileHome && (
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
                .filter((i) => i !== drawerAction && (i !== primary || drawer || searchOpen))
                .map(renderItem)}
            </section>
          ))}
        {searchOpen && !profileHome && query && !viewGroups.some((g) => g.items.length) && (
          <p>{t('scopedSearch.noResults')}</p>
        )}
      </nav>
      {drawerAction && (
        <PanelActions className={s.drawerActions}>
          <PanelAction
            id={drawerAction.key}
            label={loc(drawerAction.key)}
            href={drawerAction.href}
            current={active(drawerAction)}
            icon={
              extraDrawer ? (
                <FigmaIcon name="section-drawer-create" size={24} />
              ) : (
                <drawerAction.icon size={24} aria-hidden="true" />
              )
            }
          />
        </PanelActions>
      )}
      {primary && !drawer && (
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
    </div>
  );
}
