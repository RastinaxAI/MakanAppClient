'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import {
  Textarea as NativeTextarea,
  Input as NativeInput,
  Select as NativeSelect,
  SearchField,
} from '@/components/ui/input';

import { ActivityRow } from '@/components/ui/activity-row';
import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { integration80c as t } from '@/content/fa';

import { Button, buttonClass } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { Dialog, DialogContent, useDialogFormAction } from '@/components/ui/dialog';
import { ErrorState, LoadingSkeleton, EmptyState } from '@/components/ui/states';
import { usePersonal, usePersonalApi } from '@/features/personal/provider';
import { resolvePersonInput } from '@/features/personal/messaging/directory';
import { Field, Pager } from '@/features/personal/school/shared';
import { date, number } from '@/lib/formatting';
import { ApiError } from '@/lib/api/errors';
import {
  classBase as base,
  classApi as api,
  stateLabel,
  hasFlag,
  independentLearningReleased,
  type S,
} from './api-model';
import { StaticConnectedFrame } from './frame';
import { ClassMemberWorkspace } from './class-member';
import { ClassDetailsSettings } from './class-settings-details';
import { useClassCommand } from './use-class-command';
import { useClassViewState } from './frame';
import { contextSignature } from '@/lib/client-surface';
import { DataList, DataRow, DataNote, DataField } from '@/components/ui/data-list';
import { SceneLead, PageLead } from '@/components/ui/page-lead';
import { ChoiceRail } from '@/components/ui/tabs';
import { NotificationLink } from '@/components/navigation/notification-link';
import {
  useSceneFormAction,
  useSceneContextSummary,
  useSceneMenuTools,
  SceneMenuClose,
} from '@/components/layout/page-slots';
import {
  BookOpen,
  Users,
  UserPlus,
  ClipboardList,
  MessagesSquare,
  History,
  Settings,
  SearchX,
  ArrowLeftRight,
  ArrowUpLeft,
  Megaphone,
  Bell,
} from '@/components/ui/icons';
import { readableOfficialEndpoint } from '@/features/personal/messaging/official-model';
import appearance from './connected.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForClassOverview = {
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForClassOverview1 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForVersionForm2 = { text_fa7af603d430: defaultInterfaceCopy.text_fa7af603d430 };
const interfaceCopyForVersionForm3 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForClassManagement4 = {
  v5ClassMembers: defaultInterfaceCopy.v5ClassMembers,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForClassManagement5 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForClassSpaces6 = { v6Ui: defaultInterfaceCopy.v6Ui };
const interfaceCopyForClassSpaces7 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForClassInvitationList8 = {
  integration80c: defaultInterfaceCopy.integration80c,
};
const interfaceCopyForInvitation9 = {
  text_25c0dfd543f5: defaultInterfaceCopy.text_25c0dfd543f5,
  text_45822f54a0d0: defaultInterfaceCopy.text_45822f54a0d0,
  text_ba5ec51d07a4: defaultInterfaceCopy.text_ba5ec51d07a4,
};
const interfaceCopyForInvitation10 = {
  integration80c: defaultInterfaceCopy.integration80c,
  vnext: defaultInterfaceCopy.vnext,
};
const interfaceCopyForInviteMember11 = {
  text_588da4105320: defaultInterfaceCopy.text_588da4105320,
};
const interfaceCopyForInviteMember12 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForJoinClass13 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForJoinRequests14 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForJoinDecision15 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForJoinDecision16 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForMembers17 = {
  v5ClassMembers: defaultInterfaceCopy.v5ClassMembers,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForMembers18 = {
  integration80c: defaultInterfaceCopy.integration80c,
  vnext: defaultInterfaceCopy.vnext,
};
const interfaceCopyForMemberListRow19 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForClassSettings20 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForClassSettings21 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForTransfers22 = { integration80c: defaultInterfaceCopy.integration80c };

function QueryResult({
  q,
  children,
}: {
  q: { isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };
  children: ReactNode;
}) {
  return q.isPending ? (
    <LoadingSkeleton />
  ) : q.isError ? (
    <ErrorState error={q.error} onRetry={() => void q.refetch()} />
  ) : (
    children
  );
}
export function ClassOverview({ id }: { id: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForClassOverview);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForClassOverview1);
  const { t: copy } = useI18n();

  const { session } = usePersonal();
  const params = useSearchParams();
  const router = useRouter();
  const [viewOpen, setViewOpen] = useState(false),
    [viewChoice, setViewChoice] = useState('management');
  const q = usePersonalApi<S['PersonalClassDto']>(`${api}/${id}`, { poll: 10000 });
  const manager = q.data?.managerUserId === session.user.id;
  const memberView = params.get('view') === 'member';
  const members = usePersonalApi<S['PersonalClassPageOfPersonalClassMembershipDto']>(
    `${api}/${id}/memberships?page=1&pageSize=100`,
    { enabled: q.data?.capabilities?.canManageMembers === true },
  );
  const teacher = members.data?.items.find(
    (member) => member.status === 'Active' && hasFlag(member.localRoles, 'Teacher'),
  );
  const teachersKnown =
    members.isSuccess && (!!teacher || members.data.totalCount <= members.data.items.length);
  if (params.get('view') === 'role')
    return (
      <StaticConnectedFrame
        id="EXC-04"
        title={copy('sectionNav.classRole')}
        back={base + '/classes/' + id}
        actions={
          <Button asChild>
            <Link href={base + '/classes/' + id}>{copy('sectionNav.openClass')}</Link>
          </Button>
        }
      >
        <QueryResult q={q}>
          {q.data?.id === id && (
            <>
              <PageLead
                variant="form"
                title={copy('sectionNav.classRole')}
                description={q.data.title}
              />
              <DataList variant="separated">
                <DataRow
                  title={copy('sectionNav.classRole')}
                  description={
                    manager
                      ? t.manager
                      : q.data.capabilities?.canViewOwnResults
                        ? uiText.v6Ui.membershipView
                        : uiText.v6Ui.independentClass
                  }
                  showChevron={false}
                />
                <DataRow
                  title={copy('sectionNav.lessons')}
                  href={base + '/classes/' + id + '/learning'}
                />
                <DataRow
                  title={copy('sectionNav.members')}
                  description={copy(
                    q.data.capabilities?.canManageMembers
                      ? 'sectionNav.allowedAccess'
                      : 'sectionNav.noLocalManagement',
                  )}
                  href={
                    q.data.capabilities?.canManageMembers
                      ? base + '/classes/' + id + '/members'
                      : undefined
                  }
                  showChevron={!!q.data.capabilities?.canManageMembers}
                />
              </DataList>
            </>
          )}
        </QueryResult>
      </StaticConnectedFrame>
    );
  const allowedView =
    viewChoice === 'management'
      ? manager
      : viewChoice === 'member' && q.data?.capabilities?.canViewOwnResults;
  return (
    <StaticConnectedFrame
      id={
        q.data?.archived ? 'MK-25' : q.data?.managerUserId === session.user.id ? 'MK-24' : 'MK-23'
      }
      title={
        manager && !memberView ? uiText.v6Ui.workshopManagement : (q.data?.title ?? t.independent)
      }
      actions={
        q.data && (
          <Button asChild>
            <Link href={base}>{copy('sectionNav.backExtra')}</Link>
          </Button>
        )
      }
      subtitle={uiText.v6Ui.independentClass}
      headerTools={
        <Button asChild variant="ghost" size="icon">
          <Link href="/personal/notifications" aria-label={uiText.text_9f2a436a61f3}>
            <Bell size={21} />
          </Link>
        </Button>
      }
    >
      <QueryResult q={q}>
        {q.data && (
          <>
            <PageLead
              variant="form"
              title={q.data.title}
              description={
                <>
                  {uiText.v6Ui.independentClass} · {t.manager}:{' '}
                  {q.data.managerUserId ? (
                    <MemberName userId={q.data.managerUserId} />
                  ) : (
                    copy('common.unknown')
                  )}
                </>
              }
            />
            {manager && !memberView ? (
              <div>
                <ActivityRow
                  title={copy('sectionNav.staff')}
                  description={q.data.title}
                  href={`${base}/classes/${id}/members?view=staff`}
                />
                {q.data.capabilities?.canManageMembers && (
                  <ActivityRow
                    title={copy('sectionNav.joinRequests')}
                    href={`${base}/classes/${id}/requests`}
                  />
                )}
                <ActivityRow
                  title={copy('sectionNav.transfer')}
                  href={`${base}/classes/${id}/members?view=transfer`}
                />
                {q.data.capabilities?.canArchive && (
                  <ActivityRow
                    title={copy('sectionNav.archive')}
                    href={`${base}/classes/${id}/archive`}
                  />
                )}
              </div>
            ) : (
              <>
                <DataList>
                  <DataRow title={copy('sectionNav.independent')} href={base} icon={<BookOpen />} />
                  {!manager &&
                    !q.data.isHost &&
                    !q.data.archived &&
                    q.data.acceptingJoinRequests &&
                    !q.data.capabilities?.canViewOwnResults && (
                      <DataRow title={t.join} href={base + '/join/' + id} />
                    )}
                </DataList>
                <div>
                  <ActivityRow
                    title={copy('school.classSessions')}
                    href={`${base}/classes/${id}/learning`}
                  />
                  <ActivityRow
                    title={copy('school.classResources')}
                    href={`${base}/classes/${id}/learning`}
                  />
                  <ActivityRow
                    title={copy('school.classMembers')}
                    description={copy('school.classMembersHint')}
                    href={`${base}/classes/${id}/members`}
                  />
                </div>
              </>
            )}
            <ClassSpaces value={q.data} compact />
            <details className={appearance.classSummary}>
              <summary>
                {q.data.title} · {uiText.v6Ui.independentTag}
              </summary>
              <span className={uiClass('badge')}>{uiText.v6Ui.independentTag}</span>
              <div>
                <span>{uiText.v6Ui.localRole}</span>
                <strong>{manager ? uiText.v6Ui.managerMember : uiText.v6Ui.classMember}</strong>
              </div>
              <div>
                <span>{teachersKnown ? uiText.v6Ui.teacherLabel : t.capacity}</span>
                <strong>
                  {teachersKnown ? (
                    teacher ? (
                      <MemberName userId={teacher.userId} />
                    ) : (
                      uiText.v6Ui.optionalTeacher
                    )
                  ) : (
                    (q.data.capacity?.toLocaleString('fa-IR') ?? '—')
                  )}
                </strong>
              </div>
              {q.data.archived && <p>{stateLabel(q.data.state ?? 'Unknown')}</p>}
            </details>
            {manager && (
              <Button
                variant="outline"
                onClick={() => {
                  setViewChoice(memberView ? 'member' : 'management');
                  setViewOpen(true);
                }}
              >
                <ArrowLeftRight size={20} />
                {memberView ? uiText.v6Ui.manageClassView : uiText.v6Ui.myClassView}
              </Button>
            )}
            <DataList variant="separated">
              {[
                {
                  path: 'learning',
                  title: t.learning,
                  Icon: BookOpen,
                  show: independentLearningReleased,
                },
                { path: 'members', title: t.members, Icon: Users, show: true },
                {
                  path: 'requests',
                  title: t.joins,
                  Icon: ClipboardList,
                  show: !memberView && q.data.capabilities?.canManageMembers,
                },
                {
                  path: 'invite',
                  title: t.invite,
                  Icon: UserPlus,
                  show: !memberView && q.data.capabilities?.canManageMembers,
                },
                { path: 'setup', title: t.spaces, Icon: MessagesSquare, show: true },
                { path: 'info', title: t.history, Icon: History, show: true },
                {
                  path: 'edit',
                  title: t.settings,
                  Icon: Settings,
                  show: !memberView && q.data.managerUserId === session.user.id,
                },
              ]
                .filter((item) => item.show)
                .map(({ path, title, Icon }) => (
                  <DataRow
                    key={path}
                    title={title}
                    icon={<Icon size={22} />}
                    href={`${base}/classes/${id}/${path}`}
                  />
                ))}
            </DataList>
            <p className={uiClass('policy')}>{t.grantHint}</p>
            <Dialog open={viewOpen} onOpenChange={setViewOpen}>
              <DialogContent title={uiText.v6Ui.myClassView} scenario="EXC-04">
                <form
                  className={appearance.localView}
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!allowedView) return;
                    router.replace(
                      `${base}/classes/${id}${viewChoice === 'member' ? '?view=member' : ''}`,
                    );
                    setViewOpen(false);
                  }}
                >
                  <p className={appearance.localViewHint}>{uiText.v6Ui.localClassViewHint}</p>
                  <label className={appearance.localViewChoice}>
                    <NativeInput
                      type="radio"
                      name="class-view"
                      checked={viewChoice === 'management'}
                      onChange={() => setViewChoice('management')}
                      disabled={!manager}
                    />
                    <span>{uiText.v6Ui.managementView}</span>
                  </label>
                  <label className={appearance.localViewChoice}>
                    <NativeInput type="radio" name="class-view" checked={false} disabled />
                    <span>
                      {uiText.v6Ui.teachingView}
                      <small>{uiText.v6Ui.independentTeachingOff}</small>
                    </span>
                  </label>
                  <label className={appearance.localViewChoice}>
                    <NativeInput
                      type="radio"
                      name="class-view"
                      checked={viewChoice === 'member'}
                      onChange={() => setViewChoice('member')}
                      disabled={!q.data.capabilities?.canViewOwnResults}
                    />
                    <span>{uiText.v6Ui.membershipView}</span>
                  </label>
                  <Button type="submit" disabled={!allowedView}>
                    {uiText.v6Ui.enterClassView}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        )}
      </QueryResult>
    </StaticConnectedFrame>
  );
}
function VersionForm({
  version,
  busy,
  children,
  onSubmit,
  label = t.save,
  primary = false,
  disabled = false,
  onCancel,
  reasonValue,
  onReasonChange,
  reasonLabel = t.reason,
}: {
  version: string;
  busy: boolean;
  children: ReactNode;
  onSubmit: (data: FormData, version: string) => Promise<unknown>;
  label?: string;
  primary?: boolean;
  disabled?: boolean;
  onCancel?: () => void;
  reasonValue?: string;
  onReasonChange?: (value: string) => void;
  reasonLabel?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForVersionForm2);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForVersionForm3);

  const formId = useId();
  const [committed, setCommitted] = useState(false);
  const [expected, setExpected] = useState(version),
    stale = expected !== version;
  const action = useMemo(
    () => (
      <Button
        type="submit"
        form={formId}
        disabled={disabled || busy || stale || !version}
        aria-busy={busy}
      >
        {label}
      </Button>
    ),
    [formId, disabled, busy, stale, version, label],
  );
  const lifted = useSceneFormAction(action, primary);
  const dialogActions = useMemo(
    () => (
      <div className={uiClass('confirm-actions')}>
        {action}
        <Button type="button" variant="outline" onClick={onCancel}>
          {uiText.text_fa7af603d430}
        </Button>
      </div>
    ),
    [action, onCancel],
  );
  const inDialog = useDialogFormAction(dialogActions, !!onCancel);
  useEffect(() => {
    if (committed) {
      setExpected(version);
      setCommitted(false);
    }
  }, [committed, version]);
  return (
    <form
      id={formId}
      className={uiClass(primary || onCancel ? 'v5-native-form' : 'card stack')}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!stale && !busy) {
          const result = await onSubmit(new FormData(e.currentTarget), expected);
          if (result) setCommitted(true);
        }
      }}
    >
      <fieldset
        className={uiClass(primary || onCancel ? 'v5-native-fields' : 'stack')}
        disabled={busy}
      >
        {children}
        <Field label={reasonLabel}>
          <NativeTextarea
            name="reason"
            required
            maxLength={500}
            value={reasonValue}
            onChange={onReasonChange ? (event) => onReasonChange(event.target.value) : undefined}
          />
        </Field>
      </fieldset>
      {stale && (
        <>
          <p role="alert">{t.versionConflict}</p>
          <Button type="button" variant="outline" onClick={() => setExpected(version)}>
            {t.refresh}
          </Button>
        </>
      )}
      {!lifted && !inDialog && action}
    </form>
  );
}
export function ClassManagement({
  id,
  section,
  memberId,
}: {
  id: string;
  section: string;
  memberId?: string;
}) {
  const { t: copy } = useI18n();
  const uiText = useInterfaceCopy(interfaceCopyForClassManagement4);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForClassManagement5);

  const params = useSearchParams();
  const { session } = usePersonal();
  const [emptyMemberSearch, setEmptyMemberSearch] = useState(false);
  const q = usePersonalApi<S['PersonalClassDto']>(`${api}/${id}`, { poll: 10000 });
  if (section === 'join')
    return (
      <StaticConnectedFrame id="MK-302" title={t.join} back={base + '/classes/' + id}>
        <JoinClass key={id} id={id} classInfo={q.data?.id === id ? q.data : undefined} />
      </StaticConnectedFrame>
    );
  if (section === 'members' && !memberId && params.get('view') === 'transfer')
    return (
      <StaticConnectedFrame
        id="EXC-13"
        title={copy('sectionNav.transfer')}
        back={base + '/classes/' + id}
      >
        <QueryResult q={q}>
          {q.data &&
            (q.data.id === id && q.data.managerUserId === session.user.id ? (
              <>
                <PageLead
                  variant="form"
                  title={copy('sectionNav.transfer')}
                  description={q.data.title}
                />
                <Transfers classValue={q.data} chooseMember />
              </>
            ) : (
              <ErrorState error={new ApiError(403)} />
            ))}
        </QueryResult>
      </StaticConnectedFrame>
    );
  if (section === 'members' && memberId && q.data)
    return (
      <ClassMemberWorkspace
        id={id}
        classValue={q.data}
        memberId={memberId}
        page={membershipPage(params.get('page'))}
      />
    );
  return (
    <StaticConnectedFrame
      back={
        section === 'members' && memberId
          ? `${base}/classes/${id}/members?page=${membershipPage(params.get('page'))}`
          : `${base}/classes/${id}`
      }
      id={
        section === 'archive'
          ? 'EXT06'
          : section === 'members'
            ? memberId
              ? 'MK-306'
              : emptyMemberSearch
                ? 'MK-54'
                : 'MK-305'
            : section === 'requests'
              ? 'MK-303'
              : section === 'invite'
                ? 'MK-296'
                : section === 'edit'
                  ? 'MK-293'
                  : section === 'info'
                    ? 'MK-318'
                    : 'MK-292'
      }
      title={
        section === 'archive'
          ? copy('school.archiveClass')
          : section === 'members'
            ? memberId
              ? uiText.v5Product.memberDetails
              : emptyMemberSearch
                ? uiText.v5ClassMembers.membersTitle
                : uiText.v5Product.classMembersAndRoles
            : section === 'requests'
              ? t.joins
              : section === 'invite'
                ? uiText.v5Product.inviteToClass
                : section === 'edit'
                  ? t.settings
                  : section === 'info'
                    ? uiText.v5Product.classHistory
                    : uiText.v5Product.classSpaces
      }
      subtitle={
        section === 'members' && emptyMemberSearch
          ? q.data?.title
          : q.data?.managerUserId === session.user.id
            ? uiText.v5Product.independentClassManager
            : undefined
      }
      contextTitle={q.data?.title}
      headerTools={['members', 'archive'].includes(section) ? <NotificationLink /> : undefined}
    >
      <QueryResult q={q}>
        {q.data && ['invite', 'requests', 'setup', 'edit'].includes(section) && (
          <PageLead
            variant="form"
            title={
              section === 'invite'
                ? copy('sectionNav.inviteMember')
                : section === 'requests'
                  ? copy('sectionNav.joinRequests')
                  : section === 'setup'
                    ? copy('sectionNav.setup')
                    : t.settings
            }
            description={q.data.title}
          />
        )}
        {q.data &&
          (section === 'members' ? (
            <>
              <PageLead
                variant="form"
                title={copy(
                  params.get('view') === 'staff' ? 'sectionNav.staff' : 'sectionNav.members',
                )}
                description={q.data.title}
              />
              <Members value={q.data} onEmptySearchChange={setEmptyMemberSearch} />
            </>
          ) : section === 'requests' ? (
            <JoinRequests value={q.data} />
          ) : section === 'invite' ? (
            <InviteMember value={q.data} />
          ) : section === 'archive' ? (
            <ArchiveClass value={q.data} />
          ) : section === 'edit' ? (
            <ClassSettings value={q.data} />
          ) : section === 'info' ? (
            <ClassHistory id={id} />
          ) : (
            <>
              <ClassSpaces value={q.data} />
              {section === 'setup' &&
                q.data.managerUserId === session.user.id &&
                q.data.version &&
                !q.data.archived && (
                  <Button asChild>
                    <Link href={`${base}/classes/${id}/edit`}>{t.settings}</Link>
                  </Button>
                )}
            </>
          ))}
      </QueryResult>
    </StaticConnectedFrame>
  );
}
function ClassSpaces({
  value,
  compact = false,
}: {
  value: S['PersonalClassDto'];
  compact?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForClassSpaces6);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForClassSpaces7);

  const q = usePersonalApi<S['OfficialSpacesPairResult']>(`${api}/${value.id}/spaces`, {
    poll: 5000,
  });
  const command = useClassCommand('repair:' + value.id),
    [pending, setPending] = useState(false);
  return (
    <section className={compact ? appearance.classSpaces : uiClass('card stack')} data-class-spaces>
      {!compact && <h3>{t.spaces}</h3>}
      <QueryResult q={q}>
        {q.data &&
          (q.data.sourceKind !== 'PersonalClass' ||
          q.data.sourceId !== value.id ||
          q.data.organizationId !== null ? (
            <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />
          ) : compact ? (
            <DataList variant="separated">
              {(['group', 'channel'] as const).map((kind) => {
                const space = q.data![kind];
                const readable = readableOfficialEndpoint(
                  q.data!,
                  kind === 'group' ? 'Group' : 'Channel',
                );
                return (
                  <DataRow
                    key={kind}
                    title={
                      kind === 'group' ? uiText.v6Ui.officialGroup : uiText.v6Ui.officialChannel
                    }
                    description={
                      space.state === 'Ready'
                        ? kind === 'group'
                          ? uiText.v6Ui.officialGroupHint
                          : uiText.v6Ui.officialChannelHint
                        : stateLabel(space.state)
                    }
                    icon={kind === 'group' ? <MessagesSquare size={24} /> : <Megaphone size={24} />}
                    href={readable ? `/personal/messages/${space.conversationId}` : undefined}
                    disabled={!readable}
                  />
                );
              })}
            </DataList>
          ) : (
            <div className={appearance.spacesGrid}>
              {(['group', 'channel'] as const).map((kind) => {
                const space = q.data![kind];
                return (
                  <div className={appearance.spaceCard} key={kind}>
                    <h3>
                      {kind === 'group' ? <MessagesSquare size={20} /> : <Megaphone size={20} />}
                      {kind === 'group' ? uiText.v6Ui.officialGroup : uiText.v6Ui.officialChannel}
                    </h3>
                    <p>
                      {space.state === 'Ready'
                        ? kind === 'group'
                          ? uiText.v6Ui.officialGroupHint
                          : uiText.v6Ui.officialChannelHint
                        : stateLabel(space.state)}
                    </p>
                    {readableOfficialEndpoint(q.data!, kind === 'group' ? 'Group' : 'Channel') && (
                      <Link
                        className={uiClass(buttonClass('btn secondary'))}
                        href={`/personal/messages/${space.conversationId}`}
                      >
                        <ArrowUpLeft size={20} />
                        {kind === 'group' ? uiText.v6Ui.enterGroup : uiText.v6Ui.enterChannel}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
      </QueryResult>
      {!compact && value.capabilities?.canManageSpaces && value.version && (
        <VersionForm
          version={value.version}
          busy={command.busy}
          label={t.repair}
          onSubmit={async (f, version) => {
            const r = await command.run(
              `${api}/${value.id}/spaces/repair`,
              {
                expectedVersion: version,
                reason: f.get('reason'),
              },
              { expectedStatus: 202 },
            );
            if (r) {
              setPending(true);
              void q.refetch();
            }
          }}
        >
          <p>{t.formationHint}</p>
        </VersionForm>
      )}
      {pending && <p role="status">{t.repairPending}</p>}
      {command.feedback}
    </section>
  );
}
export function ClassInvitationList({ id, embedded = false }: { id?: string; embedded?: boolean }) {
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForClassInvitationList8);

  const { session } = usePersonal();
  const [page, setPage] = useClassViewState(
    'makan:draft:view:' + session.user.id + ':account:extra-invitations:' + (id ?? 'all'),
    1,
    (v): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0,
  );
  const q = usePersonalApi<S['PersonalClassPageOfPersonalClassInvitationDto']>(
    `${api}/invitations/page?page=${page}&pageSize=30`,
    { poll: 10000 },
  );
  const content = (
    <>
      <QueryResult q={q}>
        {q.data && (
          <>
            {!q.data.items.length && <EmptyState title={t.noItems} />}{' '}
            {q.data.items
              .filter((v) => !id || v.id === id)
              .map((v) => (
                <Invitation key={v.id} value={v} />
              ))}
            <Pager page={page} total={q.data.totalCount} onChange={setPage} />
          </>
        )}
      </QueryResult>
      <Transfers />
    </>
  );
  return embedded ? (
    content
  ) : (
    <StaticConnectedFrame id="MK-297" title={t.invitations}>
      {content}
    </StaticConnectedFrame>
  );
}
function Invitation({ value }: { value: S['PersonalClassInvitationDto'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForInvitation9);
  const { integration80c: t, vnext } = useInterfaceCopy(interfaceCopyForInvitation10);

  const command = useClassCommand('invitation:' + value.id),
    router = useRouter(),
    { session } = usePersonal();
  const pending = value.status === 'Pending' && Date.parse(value.expiresAtUtc) > Date.now();
  return (
    <article className={uiClass('card stack')}>
      <h3>{value.classTitle || t.invitations}</h3>
      {value.inviter && (
        <p>
          {vnext.invitationFrom}
          {uiText.text_45822f54a0d0}
          {value.inviter.displayName}
          {value.inviter.username && (
            <bdi>
              {uiText.text_25c0dfd543f5}
              {value.inviter.username}
              {uiText.text_ba5ec51d07a4}
            </bdi>
          )}
        </p>
      )}
      <p>{stateLabel(value.status ?? (value.accepted ? 'Accepted' : 'Unknown'))}</p>
      <small>{date(value.expiresAtUtc, true)}</small>
      {pending && value.destinationUserId === session.user.id && (
        <>
          <Button
            disabled={command.busy}
            onClick={async () => {
              const r = await command.run<S['PersonalClassDto']>(
                `${api}/invitations/${value.id}/accept`,
              );
              if (r) router.push(`${base}/classes/${r.value.id}`);
            }}
          >
            {t.accept}
          </Button>
          {value.version && (
            <VersionForm
              version={value.version}
              busy={command.busy}
              label={t.decline}
              onSubmit={(f, version) =>
                command.run(`${api}/invitations/${value.id}/decline`, {
                  expectedVersion: version,
                  reason: f.get('reason'),
                })
              }
            >
              <p>{t.decline}</p>
            </VersionForm>
          )}
        </>
      )}
      {command.feedback}
    </article>
  );
}
function InviteMember({ value }: { value: S['PersonalClassDto'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForInviteMember11);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForInviteMember12);

  const formId = useId();
  const { call } = usePersonal(),
    [target, setTarget] = useState(''),
    [roles, setRoles] = useState('Learner');
  const [error, setError] = useState<unknown>(),
    [invitation, setInvitation] = useState<S['PersonalClassInvitationDto']>();
  const command = useClassCommand('invite:' + value.id),
    [resolving, setResolving] = useState(false);
  const action = useMemo(
    () => (
      <Button
        type="submit"
        form={formId}
        disabled={command.busy || resolving}
        aria-busy={command.busy || resolving}
      >
        {t.invite}
      </Button>
    ),
    [formId, command.busy, resolving],
  );
  const lifted = useSceneFormAction(action, value.capabilities?.canManageMembers === true);
  if (!value.capabilities?.canManageMembers) return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <form
        id={formId}
        className={uiClass('v5-native-form')}
        onSubmit={async (e) => {
          e.preventDefault();
          if (resolving || command.busy) return;
          setResolving(true);
          setError(undefined);
          try {
            const resolved = await call<S['PeopleResolveResult']>('/api/v1/people/resolve', {
              method: 'POST',
              body: JSON.stringify(resolvePersonInput(target)),
            });
            if (!resolved.isDiscoverable || !resolved.profile) throw new ApiError(404);
            const person = resolved.profile;
            const r = await command.run<S['PersonalClassInvitationDto']>(
              `${api}/${value.id}/invitations`,
              {
                destinationUserId: person.userId,
                localRoles: roles,
                delegatedCapabilities: 'None',
              },
              { idempotent: true },
            );
            if (r) setInvitation(r.value);
          } catch (e) {
            setError(e);
          } finally {
            setResolving(false);
          }
        }}
      >
        <Field label={t.target}>
          <NativeInput required value={target} onChange={(e) => setTarget(e.target.value)} />
        </Field>
        <Field label={t.roles}>
          <NativeSelect value={roles} onChange={(e) => setRoles(e.target.value)}>
            <option value="Learner">{t.learner}</option>
            <option value="Teacher">{t.teacher}</option>
          </NativeSelect>
        </Field>
        {!lifted && action}
        {!!error && <ErrorState error={error} />}
        {command.feedback}
      </form>
      {invitation && (
        <div className={uiClass('card')}>
          <p role="status">{t.pendingMember}</p>
          <p>
            {stateLabel(invitation.status ?? 'Unknown')}
            {uiText.text_588da4105320}
            {date(invitation.expiresAtUtc, true)}
          </p>
          {invitation.version && (
            <VersionForm
              version={invitation.version}
              busy={command.busy}
              label={t.revoke}
              onSubmit={(f, version) =>
                command.run(`${api}/invitations/${invitation.id}/revoke`, {
                  expectedVersion: version,
                  reason: f.get('reason'),
                })
              }
            >
              <p>{t.revoke}</p>
            </VersionForm>
          )}
        </div>
      )}
    </>
  );
}
function JoinClass({ id, classInfo }: { id: string; classInfo?: S['PersonalClassDto'] }) {
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForJoinClass13);
  const { t: copy } = useI18n();
  const { session } = usePersonal();
  const command = useClassCommand('join:' + id);
  const [submitted, setSubmitted] = useState<S['PersonalClassJoinDto']>();
  const entries = usePersonalApi<S['PersonalClassPageOfPersonalClassJoinDto']>(
    api + '/join-requests?classId=' + encodeURIComponent(id) + '&page=1&pageSize=30',
    { scope: 'account' },
  );
  const matches = (r: S['PersonalClassJoinDto']) =>
    r.personalClassId === id && r.userId === session.user.id;
  const receipt =
    entries.data?.items.find(
      (r) => matches(r) && (r.status === 'Pending' || r.status === 'Approved'),
    ) ?? submitted;
  const closed = classInfo?.archived || classInfo?.acceptingJoinRequests === false;
  return (
    <section className={uiClass('card stack')}>
      <PageLead
        variant="form"
        title={classInfo?.title ?? t.join}
        description={copy('client.joinReview')}
      />
      {classInfo && (
        <DataNote>
          {copy('client.classCapacity')} ·{' '}
          {classInfo.capacity == null ? '—' : number(classInfo.capacity)}
        </DataNote>
      )}
      {receipt && <p role="status">{stateLabel(receipt.status)}</p>}
      {closed && <p>{copy('client.joinClosed')}</p>}
      <Button
        disabled={command.busy || !!receipt || !!closed || entries.isPending}
        onClick={async () => {
          const r = await command.run<S['PersonalClassJoinDto']>(
            api + '/' + id + '/join-requests',
            {},
            {
              idempotent: true,
              acceptResult: (value) =>
                !!value &&
                matches(value) &&
                ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(value.status),
            },
          );
          if (r) {
            setSubmitted(r.value);
            void entries.refetch();
          }
        }}
      >
        {t.join}
      </Button>
      {receipt && (
        <Link className={uiClass('text-action')} href={base + '?tab=requests'}>
          {copy('client.followJoin')}
        </Link>
      )}
      {command.feedback}
    </section>
  );
}
function JoinRequests({ value }: { value: S['PersonalClassDto'] }) {
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForJoinRequests14);

  const [page, setPage] = useState(1);
  const q = usePersonalApi<S['PersonalClassPageOfPersonalClassJoinDto']>(
    `${api}/join-requests?classId=${value.id}&page=${page}&pageSize=30`,
    { poll: 10000 },
  );
  return (
    <QueryResult q={q}>
      {q.data && (
        <>
          {q.data.items.map((item) => (
            <JoinDecision
              key={item.id}
              value={item}
              canManage={value.capabilities?.canManageMembers === true}
            />
          ))}
          {!q.data.items.length && <EmptyState title={t.noItems} />}
          <Pager page={page} total={q.data.totalCount} onChange={setPage} />
        </>
      )}
    </QueryResult>
  );
}
function JoinDecision({
  value,
  canManage,
}: {
  value: S['PersonalClassJoinDto'];
  canManage: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForJoinDecision15);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForJoinDecision16);

  const command = useClassCommand('join-decision:' + value.id);
  const { session } = usePersonal();
  const [open, setOpen] = useState(false);
  const key =
    'makan:draft:view:' +
    session.user.id +
    ':' +
    contextSignature(session.context) +
    ':join-decision:' +
    value.id +
    ':';
  const [reason, setReason, ready] = useClassViewState(
    key + 'reason',
    '',
    (v): v is string => typeof v === 'string' && v.length <= 500,
  );
  const [decision, setDecision] = useClassViewState(
    key + 'decision',
    'Approved',
    (v): v is string => v === 'Approved' || v === 'Rejected',
  );
  return (
    <article className={uiClass('card stack')}>
      <p>
        <MemberName userId={value.userId} />
      </p>
      <p>{stateLabel(value.status)}</p>
      {canManage && value.status === 'Pending' && (
        <>
          <Button disabled={!ready || command.busy} onClick={() => setOpen(true)}>
            {uiText.v5Product.reviewJoinRequest}
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent title={uiText.v5Product.reviewJoinRequest}>
              <div className={uiClass('card')}>
                <MemberName userId={value.userId} />
                <p>{uiText.v5Product.joinReviewPolicy}</p>
              </div>
              <VersionForm
                version={value.version}
                busy={command.busy}
                label={t.action}
                reasonValue={reason}
                onReasonChange={setReason}
                onCancel={() => setOpen(false)}
                onSubmit={async (f, version) => {
                  const result = await command.run(`${api}/join-requests/${value.id}/decision`, {
                    expectedVersion: version,
                    decision: f.get('decision'),
                    reason: f.get('reason'),
                  });
                  if (result) {
                    setOpen(false);
                    setReason('');
                  }
                  return result;
                }}
              >
                <Field label={t.status}>
                  <NativeSelect
                    name="decision"
                    value={decision}
                    onChange={(event) => setDecision(event.target.value)}
                  >
                    <option value="Approved">{t.approve}</option>
                    <option value="Rejected">{t.reject}</option>
                  </NativeSelect>
                </Field>
              </VersionForm>
              {command.feedback}
            </DialogContent>
          </Dialog>
        </>
      )}
      {!open && command.feedback}
    </article>
  );
}
function Members({
  value,
  onEmptySearchChange,
}: {
  value: S['PersonalClassDto'];
  onEmptySearchChange: (empty: boolean) => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForMembers17);
  const { integration80c: t, vnext } = useInterfaceCopy(interfaceCopyForMembers18);
  const { t: copy } = useI18n();

  const { session, call } = usePersonal();
  const params = useSearchParams(),
    router = useRouter(),
    path = usePathname();
  const page = membershipPage(params.get('page'));
  const setPage = (next: number) => {
    const query = new URLSearchParams(params);
    query.set('page', String(next));
    router.replace(path + '?' + query, { scroll: false });
  };
  const q = usePersonalApi<S['PersonalClassPageOfPersonalClassMembershipDto']>(
    `${api}/${value.id}/memberships?page=${page}&pageSize=30`,
    { poll: 10000 },
  );
  const members = q.data?.items ?? [];
  // The same public-profile reads and cache keys used by member details. Only
  // the returned membership page is searched; no unregistered query is sent.
  const identities = useQueries({
    queries: members.map((member) => {
      const path = '/api/v1/people/' + member.userId;
      return {
        queryKey: ['personal', session.user.id, 'account', path],
        queryFn: async ({ signal }: { signal: AbortSignal }) => {
          const profile = await call<S['MessagingPublicProfileResult']>(path, { signal });
          if (profile.userId !== member.userId)
            throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
          return profile;
        },
        enabled: session.user.id !== member.userId,
      };
    }),
  });
  const named = members.map((member, index) => ({
    member,
    name:
      (member.userId === session.user.id
        ? session.user.displayName || session.user.firstName
        : identities[index]?.data?.displayName) || uiText.v5Product.classMember,
  }));
  const [search, setSearch, searchReady] = useClassViewState(
    session.user.id + ':' + contextSignature(session.context) + ':class-members:' + value.id,
    '',
    (s): s is string => typeof s === 'string' && s.length <= 200,
  );
  const query = searchReady ? search : '';
  const [roleFilter, setRoleFilter] = useClassViewState<'all' | 'Manager' | 'Teacher' | 'Learner'>(
    `${session.user.id}:account:class-members-role:${value.id}`,
    'all',
    (value): value is 'all' | 'Manager' | 'Teacher' | 'Learner' =>
      ['all', 'Manager', 'Teacher', 'Learner'].includes(String(value)),
  );
  const staff = params.get('view') === 'staff';
  const visible = named
    .filter(({ name }) =>
      name.toLocaleLowerCase('fa').includes(query.trim().toLocaleLowerCase('fa')),
    )
    .filter(({ member }) =>
      staff
        ? hasFlag(member.localRoles, 'Manager') || hasFlag(member.localRoles, 'Teacher')
        : roleFilter === 'all' || hasFlag(member.localRoles, roleFilter),
    );
  const identitiesPending = identities.some(
    (identity) => identity.isPending && identity.fetchStatus !== 'idle',
  );
  const emptySearch =
    q.isSuccess &&
    !!query.trim() &&
    q.data.items.length > 0 &&
    !visible.length &&
    !identitiesPending;
  useEffect(() => {
    onEmptySearchChange(emptySearch);
    return () => onEmptySearchChange(false);
  }, [emptySearch, onEmptySearchChange]);
  const [transfersOpen, setTransfersOpen] = useState(false);
  const closeMenu = useContext(SceneMenuClose);
  useSceneMenuTools(
    <Button
      variant="outline"
      onClick={() => {
        closeMenu?.();
        setTransfersOpen(true);
      }}
    >
      {t.transfer}
    </Button>,
    true,
  );
  useSceneContextSummary(
    q.isSuccess
      ? visible.slice(0, 3).map(({ member, name }) => ({
          label: name,
          value: memberDescription(member),
        }))
      : [],
    true,
  );
  return (
    <>
      <QueryResult q={q}>
        {q.data && (
          <>
            <SearchField
              aria-label={uiText.v5Product.memberName}
              placeholder={uiText.v5Product.memberName}
              maxLength={200}
              value={query}
              onChange={(event) => setSearch(event.target.value)}
              onClear={() => setSearch('')}
            />
            {staff ? (
              <Link href={`${path}?page=${page}`}>{copy('sectionNav.members')}</Link>
            ) : (
              <ChoiceRail
                label={copy('school.roleFilter')}
                value={roleFilter}
                onChange={setRoleFilter}
                items={[
                  { value: 'all', label: copy('school.activityAll') },
                  { value: 'Manager', label: copy('school.roleManager') },
                  { value: 'Teacher', label: copy('school.roleTeacher') },
                  { value: 'Learner', label: copy('school.roleMember') },
                ]}
              />
            )}
            {(page > 1 || q.data.totalCount > q.data.pageSize) && (
              <p className={uiClass('policy')}>{uiText.v5Product.memberPageSearchPolicy}</p>
            )}
            {visible.length > 0 && (
              <DataList variant="separated">
                {visible.map(({ member, name }) => (
                  <MemberListRow
                    key={member.id}
                    value={member}
                    name={name}
                    classId={value.id}
                    page={page}
                  />
                ))}
              </DataList>
            )}
            {q.data.items.length > 0 &&
              !visible.length &&
              (identitiesPending ? (
                <LoadingSkeleton variant="cards" />
              ) : (
                <>
                  <EmptyState
                    variant="v5-full"
                    icon={<SearchX />}
                    title={uiText.v5Product.noMatchingMembers}
                    description={uiText.v5ClassMembers.searchHint}
                  />
                  <Button variant="outline" onClick={() => setSearch('')}>
                    {uiText.v5Product.clearMemberSearch}
                  </Button>
                </>
              ))}
            {!!query.trim() && (
              <p className={uiClass('hint')}>{uiText.v5ClassMembers.searchPolicy}</p>
            )}
            {!q.data.items.length && (
              <EmptyState
                title={
                  page > 1 || q.data.totalCount > 0 ? uiText.v5ClassMembers.emptyPage : vnext.empty
                }
              />
            )}
            {!!q.data.items.length && !visible.length && !query.trim() && !identitiesPending && (
              <EmptyState />
            )}
            {(page > 1 || q.data.totalCount > q.data.pageSize) && (
              <Pager page={page} total={q.data.totalCount} onChange={setPage} />
            )}
          </>
        )}
      </QueryResult>
      <Dialog open={transfersOpen} onOpenChange={setTransfersOpen}>
        <DialogContent title={t.transfer}>
          {transfersOpen && <Transfers classValue={value} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
function membershipPage(value: string | null) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
function MemberListRow({
  value,
  classId,
  page,
  name,
}: {
  value: S['PersonalClassMembershipDto'];
  classId: string;
  page: number;
  name: string;
}) {
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForMemberListRow19);

  return (
    <DataRow
      testId={'membership-' + value.id}
      title={name}
      description={memberDescription(value)}
      iconClassName="avatar"
      icon={Array.from(name)[0]}
      href={`${base}/classes/${classId}/members/${value.id}?page=${page}`}
      end={
        <span className={uiClass('badge')}>
          {hasFlag(value.localRoles, 'Manager')
            ? t.manager
            : hasFlag(value.localRoles, 'Teacher')
              ? t.teacher
              : stateLabel(value.status)}
        </span>
      }
    />
  );
}
function memberDescription(value: S['PersonalClassMembershipDto']) {
  const roles = ['Learner', 'Teacher', 'Manager']
    .filter((role) => hasFlag(value.localRoles, role))
    .map((role) => ({ Learner: t.learner, Teacher: t.teacher, Manager: t.manager })[role])
    .join(' / ');
  return roles + ' · ' + stateLabel(value.status);
}
function ArchiveClass({ value }: { value: S['PersonalClassDto'] }) {
  const { t: copy } = useI18n();
  const { session } = usePersonal();
  const router = useRouter();
  const command = useClassCommand('archive:' + value.id);
  const [reason, setReason] = useClassViewState(
    `${session.user.id}:account:${value.id}:archive-reason`,
    '',
    (value): value is string => typeof value === 'string' && value.length <= 500,
  );
  const [expected, setExpected] = useState(value.version);
  const stale = expected !== value.version;
  if (!value.capabilities?.canArchive || !value.version)
    return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <SceneLead scene="EXT06" />
      <DataNote tone="warning">
        <strong>{copy('school.archiveWarningTitle')}</strong>
        <p>{copy('school.archiveWarningHint')}</p>
      </DataNote>
      <DataList variant="separated">
        <DataRow
          title={value.title}
          description={stateLabel(value.state ?? 'Unknown')}
          icon={<BookOpen size={24} />}
          showChevron={false}
        />
      </DataList>
      <DataField label={copy('school.archiveReason')}>
        <NativeTextarea
          value={reason}
          required
          maxLength={500}
          disabled={command.busy}
          onChange={(event) => setReason(event.target.value)}
        />
      </DataField>
      {stale && (
        <DataNote>
          <p>{t.versionConflict}</p>
          <Button variant="outline" onClick={() => setExpected(value.version)}>
            {t.refresh}
          </Button>
        </DataNote>
      )}
      <Button asChild variant="outline">
        <Link href={`${base}/classes/${value.id}`}>{copy('common.back')}</Link>
      </Button>
      <ConfirmAction
        title={copy('school.archiveConfirmTitle')}
        description={copy('school.archiveConfirmDescription')}
        trigger={copy('school.archiveClass')}
        triggerControl={<Button variant="destructive-soft">{copy('school.archiveClass')}</Button>}
        confirm={copy('common.confirm')}
        disabled={command.busy || stale || !reason.trim()}
        feedback={command.feedback}
        onConfirm={async () => {
          const result = await command.run<S['PersonalClassDto']>(
            `${api}/${value.id}/archive`,
            { expectedVersion: expected, reason: reason.trim() },
            {
              acceptResult: (row) =>
                row.id === value.id && (row.archived || row.state === 'Archived'),
              reconcileOnError: true,
            },
          );
          if (!result) return false;
          setReason('');
          router.replace(`${base}/classes/${value.id}`);
          return true;
        }}
      />
      {command.feedback}
    </>
  );
}
function ClassSettings({ value }: { value: S['PersonalClassDto'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForClassSettings20);
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForClassSettings21);

  const command = useClassCommand('settings:' + value.id),
    { session } = usePersonal();
  const manager = value.managerUserId === session.user.id;
  const [capacity, setCapacity] = useState(String(value.capacity ?? 1));
  const [accepting, setAccepting] = useState(value.acceptingJoinRequests);
  const [reason, setReason] = useState('');
  const [lifecycle, setLifecycle] = useState<'activate' | 'suspend' | 'archive' | null>(null);
  const [reasons, setReasons] = useState({ activate: '', suspend: '', archive: '' });
  const closeLifecycle = useCallback(() => setLifecycle(null), []);
  const closeMenu = useContext(SceneMenuClose);
  const lifecycleMenu = useMemo(
    () => (
      <div className={uiClass('stack')}>
        {(['activate', 'suspend', 'archive'] as const)
          .filter((action) => action !== 'archive' || value.capabilities?.canArchive)
          .map((action) => (
            <Button
              key={action}
              variant="outline"
              onClick={() => {
                closeMenu?.();
                setLifecycle(action);
              }}
            >
              {t[action]}
            </Button>
          ))}
        <Link
          className={uiClass(buttonClass('button button-outline'))}
          href={`${base}/classes/${value.id}/members`}
        >
          {t.transfer}
        </Link>
      </div>
    ),
    [closeMenu, value.capabilities?.canArchive, value.id],
  );
  const actionsInMenu = useSceneMenuTools(lifecycleMenu, manager && !!value.version);
  useSceneContextSummary([
    { label: t.capacity, value: capacity },
    { label: t.reason, value: reason },
  ]);
  if (!value.version || !manager) return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <div className={uiClass('card')}>
        <div className={uiClass('kv')}>
          <span className={uiClass('key')}>{uiText.v5Product.registeredTitle}</span>
          <span className={uiClass('val')}>{value.title}</span>
        </div>
      </div>
      <ClassDetailsSettings key={value.id} id={value.id} />
      <VersionForm
        primary
        version={value.version}
        busy={command.busy}
        reasonValue={reason}
        onReasonChange={setReason}
        onSubmit={(f, version) =>
          command.run(
            `${api}/${value.id}/settings`,
            {
              expectedVersion: version,
              capacity: Number(f.get('capacity')),
              acceptingJoinRequests: f.get('accepting') === 'on',
              reason: f.get('reason'),
            },
            { method: 'PUT' },
          )
        }
      >
        <Field label={t.capacity}>
          <NativeInput
            required
            name="capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
          />
        </Field>
        <label className={uiClass('v4-check v5-setting-choice')}>
          <span className={uiClass('grow')}>
            <strong>{t.accepting}</strong>
            <small>{uiText.v5Product.joinRequestsDescription}</small>
          </span>
          <NativeInput
            name="accepting"
            type="checkbox"
            aria-label={t.accepting}
            checked={accepting}
            onChange={(event) => setAccepting(event.target.checked)}
          />
        </label>
      </VersionForm>
      {!actionsInMenu && lifecycleMenu}
      {command.feedback}
      <Dialog
        open={!!lifecycle}
        onOpenChange={(open) => {
          if (!open) closeLifecycle();
        }}
      >
        {lifecycle && (
          <DialogContent
            title={t[lifecycle]}
            description={uiText.v5Product.classLifecyclePolicy[lifecycle]}
            scenario={
              lifecycle === 'suspend' ? 'MK-320' : lifecycle === 'archive' ? 'MK-322' : undefined
            }
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              document
                .querySelector<HTMLElement>(
                  '[data-v5-scene="MK-293"] .rx-head button.rx-icon-button',
                )
                ?.focus();
            }}
          >
            <VersionForm
              version={value.version}
              busy={command.busy}
              label={t[lifecycle]}
              reasonValue={reasons[lifecycle]}
              onReasonChange={(text) =>
                setReasons((current) => ({ ...current, [lifecycle]: text }))
              }
              onCancel={closeLifecycle}
              reasonLabel={lifecycle === 'archive' ? uiText.v5Product.archiveReason : t.reason}
              onSubmit={async (fields, version) => {
                const result = await command.run(`${api}/${value.id}/${lifecycle}`, {
                  expectedVersion: version,
                  reason: fields.get('reason'),
                });
                if (result) {
                  setReasons((current) => ({ ...current, [lifecycle]: '' }));
                  closeLifecycle();
                }
                return result;
              }}
            >
              {command.feedback}
            </VersionForm>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
function TransferTargets({
  id,
  currentUser,
  title,
  onChoice,
}: {
  id: string;
  currentUser: string;
  title: string;
  onChoice: (chosen: boolean) => void;
}) {
  const [page, setPage] = useState(1);
  const q = usePersonalApi<S['PersonalClassPageOfPersonalClassMembershipDto']>(
    `${api}/${id}/memberships?page=${page}&pageSize=30`,
  );
  const eligible =
    q.data?.items.filter((m) => m.status === 'Active' && m.userId !== currentUser) ?? [];
  return (
    <fieldset className={appearance.localView}>
      <legend>{title}</legend>
      <QueryResult q={q}>
        {q.data && (
          <>
            {eligible.map((m) => (
              <label key={m.id} className={appearance.localViewChoice}>
                <NativeInput
                  type="radio"
                  name="target"
                  value={m.userId}
                  required
                  onChange={() => onChoice(true)}
                />
                <MemberName userId={m.userId} />
              </label>
            ))}
            {!eligible.length && <EmptyState />}
            <Pager
              page={page}
              total={q.data.totalCount}
              onChange={(next) => {
                onChoice(false);
                setPage(next);
              }}
            />
          </>
        )}
      </QueryResult>
    </fieldset>
  );
}
function Transfers({
  classValue,
  chooseMember = false,
}: {
  classValue?: S['PersonalClassDto'];
  chooseMember?: boolean;
}) {
  const { integration80c: t } = useInterfaceCopy(interfaceCopyForTransfers22);

  const [targetChosen, setTargetChosen] = useState(false);
  const [page, setPage] = useState(1),
    { session } = usePersonal(),
    command = useClassCommand('manager-transfer:' + (classValue?.id ?? 'incoming'));
  const q = usePersonalApi<S['PersonalClassPageOfPersonalClassTransferDto']>(
    `${api}/manager-transfers?page=${page}&pageSize=30${classValue ? '&classId=' + classValue.id : ''}`,
    { poll: 10000 },
  );
  return (
    <section className={uiClass('card stack')}>
      {!chooseMember && <h3>{t.transfer}</h3>}
      {classValue?.managerUserId === session.user.id && classValue.version && (
        <VersionForm
          version={classValue.version}
          busy={command.busy}
          label={t.transfer}
          primary={chooseMember}
          disabled={chooseMember && !!classValue.capabilities?.canManageMembers && !targetChosen}
          onSubmit={async (f, version) =>
            f.get('target') &&
            command.run(
              `${api}/${classValue.id}/manager-transfers`,
              { expectedVersion: version, targetUserId: f.get('target'), reason: f.get('reason') },
              { idempotent: true },
            )
          }
        >
          {chooseMember && classValue.capabilities?.canManageMembers ? (
            <TransferTargets
              id={classValue.id}
              currentUser={session.user.id}
              onChoice={setTargetChosen}
              title={t.transferTarget}
            />
          ) : (
            <Field label={t.transferTarget}>
              <NativeInput name="target" required pattern="[a-fA-F0-9-]{36}" dir="ltr" />
            </Field>
          )}
        </VersionForm>
      )}
      <QueryResult q={q}>
        {q.data && (
          <>
            {q.data.items.map((v) => (
              <article key={v.id}>
                <p>{stateLabel(v.status)}</p>
                <p>{v.reason}</p>
                {v.status === 'Pending' &&
                  v.targetUserId === session.user.id &&
                  (['Accepted', 'Declined'] as const).map((decision) => (
                    <ConfirmAction
                      key={decision}
                      title={decision === 'Accepted' ? t.transferAccept : t.transferDecline}
                      trigger={decision === 'Accepted' ? t.transferAccept : t.transferDecline}
                      description={v.reason}
                      onConfirm={async () =>
                        !!(await command.run(`${api}/manager-transfers/${v.id}/decision`, {
                          expectedVersion: v.version,
                          decision,
                        }))
                      }
                    />
                  ))}
              </article>
            ))}
            <Pager page={page} total={q.data.totalCount} onChange={setPage} />
          </>
        )}
      </QueryResult>
      {command.feedback}
    </section>
  );
}
function ClassHistory({ id }: { id: string }) {
  const [page, setPage] = useState(1),
    q = usePersonalApi<S['PersonalClassPageOfPersonalClassHistoryItem']>(
      `${api}/${id}/history?page=${page}&pageSize=30`,
    );
  return (
    <QueryResult q={q}>
      {q.data && (
        <>
          {q.data.items.map((v) => (
            <article className={uiClass('card')} key={v.id}>
              <p>{stateLabel(v.action)}</p>
              <p>{date(v.occurredAtUtc, true)}</p>
            </article>
          ))}
          <Pager page={page} total={q.data.totalCount} onChange={setPage} />
        </>
      )}
    </QueryResult>
  );
}

function useMemberName(userId: string) {
  return useMemberIdentity(userId) || uiText.v5Product.classMember;
}
function useMemberIdentity(userId: string) {
  const { session } = usePersonal();
  const q = usePersonalApi<S['MessagingPublicProfileResult']>('/api/v1/people/' + userId, {
    enabled: !!userId && session.user.id !== userId,
  });
  return session.user.id === userId
    ? session.user.displayName || session.user.firstName
    : q.data?.userId === userId
      ? q.data.displayName
      : undefined;
}
function MemberName({ userId }: { userId: string }) {
  return <span>{useMemberName(userId)}</span>;
}
