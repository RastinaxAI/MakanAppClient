'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput, Select as NativeSelect } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import { ProductPage } from '@/components/layout/product-page';
import { PageBack, ContextBackLink } from '@/components/navigation/page-back';
import { ViewTabs } from '@/components/ui/tabs';
import { useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Images,
  Image as ImageIcon,
  Users,
  Settings2,
  MessageCircle,
  Shield,
  Lock,
  History,
  Link2,
  List,
  Heart,
  Hand,
  MessagesSquare,
  Bell,
  Search,
  Video,
  Files,
  BellOff,
  UserPlus,
  ChevronRight,
} from '@/components/ui/icons';
import { NotificationLink } from '@/components/navigation/notification-link';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DataList, DataRow } from '@/components/ui/data-list';
import {
  SceneMenuClose,
  useSceneMenuTools,
  useSceneContextSummary,
} from '@/components/layout/page-slots';
import { useViewState } from '@/components/hooks/use-view-state';
import { contextSignature } from '@/lib/client-surface';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useUnsavedChanges } from '@/components/hooks/use-unsaved-changes';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { date } from '@/lib/formatting';
import { usePersonal, usePersonalApi } from '../provider';
import { findConversationSummary, isManagedConversation } from './summary';
import { conversationRoleLabels, conversationTitle } from './model';
import { MessageAttachment } from './media';
import { safeImagePreview } from './media-model';
import { useMessagingLive } from './live';
import { OfficialBadge, OfficialIdentity, useOfficialConversationAccess } from './official';
import c from './conversation-pages.module.css';
import { ConversationInviteLinks } from './invite-links';
import { BlockReportDialog } from './block-report';
import { ConversationTopics } from './topics';
import { ConversationEditorAction } from './conversation-action-slot';
import { ConversationRichTools, RichToolLinks, type RichSection } from './rich-messages';
import {
  canManageMembers,
  conversationCapability,
  canManageConversation,
} from './management-policy';
import { MessagingSurface } from './messaging-surface';
import { ProfileAvatar } from '../profile-photo';
import { ConversationPhotoEditor, ConversationAvatar } from './conversation-photo';
import { MessengerSearchResults } from './search';
import {
  ConversationInfoEditor,
  AddConversationMember,
  MemberManagement,
  ConversationInteractionProvider,
} from './management';
import { SettingRow, UnavailableSetting, MuteAction } from './conversation-controls';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForConversationPageState = { common_back: defaultInterfaceCopy.common_back };
const interfaceCopyForResolvedConversationPage1 = {
  liveFigmaConversation: defaultInterfaceCopy.liveFigmaConversation,
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  navigation_messages: defaultInterfaceCopy.navigation_messages,
  text_0de00f83cacf: defaultInterfaceCopy.text_0de00f83cacf,
  text_12512b4e3543: defaultInterfaceCopy.text_12512b4e3543,
  text_52d7d84bf065: defaultInterfaceCopy.text_52d7d84bf065,
  text_563cba00d087: defaultInterfaceCopy.text_563cba00d087,
  text_692d5f61506b: defaultInterfaceCopy.text_692d5f61506b,
  text_8f421b73047d: defaultInterfaceCopy.text_8f421b73047d,
  text_9f3597ff2f66: defaultInterfaceCopy.text_9f3597ff2f66,
  text_b3fb229e6d10: defaultInterfaceCopy.text_b3fb229e6d10,
  text_c3641f8544d7: defaultInterfaceCopy.text_c3641f8544d7,
  text_cc139334bedd: defaultInterfaceCopy.text_cc139334bedd,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForDirectInfo2 = {
  liveFigmaMessaging: defaultInterfaceCopy.liveFigmaMessaging,
  text_16be3d3db4fc: defaultInterfaceCopy.text_16be3d3db4fc,
  text_563cba00d087: defaultInterfaceCopy.text_563cba00d087,
  text_db8eb8579dae: defaultInterfaceCopy.text_db8eb8579dae,
};
const interfaceCopyForConversationEditOptions3 = { v5Product: defaultInterfaceCopy.v5Product };
const interfaceCopyForManagedInfo4 = {
  text_01793b42b2ba: defaultInterfaceCopy.text_01793b42b2ba,
  text_0b9e68551045: defaultInterfaceCopy.text_0b9e68551045,
  text_1b68cebe6d65: defaultInterfaceCopy.text_1b68cebe6d65,
  text_25e26909e1ab: defaultInterfaceCopy.text_25e26909e1ab,
  text_2b09c8612d26: defaultInterfaceCopy.text_2b09c8612d26,
  text_4d3401e58f25: defaultInterfaceCopy.text_4d3401e58f25,
  text_526e310df41f: defaultInterfaceCopy.text_526e310df41f,
  text_563cba00d087: defaultInterfaceCopy.text_563cba00d087,
  text_747182bc8309: defaultInterfaceCopy.text_747182bc8309,
  text_757dc74803e0: defaultInterfaceCopy.text_757dc74803e0,
  text_7e55ad7a8ca8: defaultInterfaceCopy.text_7e55ad7a8ca8,
  text_7f018872aab1: defaultInterfaceCopy.text_7f018872aab1,
  text_88712bbe9ebc: defaultInterfaceCopy.text_88712bbe9ebc,
  text_9299c9dc14c6: defaultInterfaceCopy.text_9299c9dc14c6,
  text_a5f9af4e336a: defaultInterfaceCopy.text_a5f9af4e336a,
  text_b9eed0dd74cd: defaultInterfaceCopy.text_b9eed0dd74cd,
  text_c693180e811e: defaultInterfaceCopy.text_c693180e811e,
  text_c71a9ac02f77: defaultInterfaceCopy.text_c71a9ac02f77,
  text_c72d0ff183f6: defaultInterfaceCopy.text_c72d0ff183f6,
  text_d03ebcbee43f: defaultInterfaceCopy.text_d03ebcbee43f,
  text_e205d3a7a33e: defaultInterfaceCopy.text_e205d3a7a33e,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForManagementRows5 = {
  text_10c263e49b58: defaultInterfaceCopy.text_10c263e49b58,
  text_1b68cebe6d65: defaultInterfaceCopy.text_1b68cebe6d65,
  text_2226ed46e579: defaultInterfaceCopy.text_2226ed46e579,
  text_30b5f221253e: defaultInterfaceCopy.text_30b5f221253e,
  text_4e95f3ce6edd: defaultInterfaceCopy.text_4e95f3ce6edd,
  text_526e310df41f: defaultInterfaceCopy.text_526e310df41f,
  text_53c8f001930c: defaultInterfaceCopy.text_53c8f001930c,
  text_659615a7e539: defaultInterfaceCopy.text_659615a7e539,
  text_6e0960982174: defaultInterfaceCopy.text_6e0960982174,
  text_76c4dcda8d25: defaultInterfaceCopy.text_76c4dcda8d25,
  text_7ac728600e49: defaultInterfaceCopy.text_7ac728600e49,
  text_7d03f42270a4: defaultInterfaceCopy.text_7d03f42270a4,
  text_7d6bf52fbd3e: defaultInterfaceCopy.text_7d6bf52fbd3e,
  text_93241310d77c: defaultInterfaceCopy.text_93241310d77c,
  text_a5f9af4e336a: defaultInterfaceCopy.text_a5f9af4e336a,
  text_ab5201540315: defaultInterfaceCopy.text_ab5201540315,
  text_b2c00b4bfc07: defaultInterfaceCopy.text_b2c00b4bfc07,
  text_b9eed0dd74cd: defaultInterfaceCopy.text_b9eed0dd74cd,
  text_c693180e811e: defaultInterfaceCopy.text_c693180e811e,
  text_e205d3a7a33e: defaultInterfaceCopy.text_e205d3a7a33e,
};
const interfaceCopyForConversationMembers6 = {
  text_12ca1a58c6ca: defaultInterfaceCopy.text_12ca1a58c6ca,
  text_2714496eef16: defaultInterfaceCopy.text_2714496eef16,
  text_2c34dd61a34f: defaultInterfaceCopy.text_2c34dd61a34f,
  text_568c1cd99f89: defaultInterfaceCopy.text_568c1cd99f89,
  text_88e65319d694: defaultInterfaceCopy.text_88e65319d694,
  text_fe9630da3708: defaultInterfaceCopy.text_fe9630da3708,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForConversationMedia7 = {
  liveFigmaMessaging: defaultInterfaceCopy.liveFigmaMessaging,
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  text_102f79b3f87c: defaultInterfaceCopy.text_102f79b3f87c,
  text_12e9b2eceeab: defaultInterfaceCopy.text_12e9b2eceeab,
  text_35c84a68f506: defaultInterfaceCopy.text_35c84a68f506,
  text_3fb47eb71ac7: defaultInterfaceCopy.text_3fb47eb71ac7,
  text_648cc23ae875: defaultInterfaceCopy.text_648cc23ae875,
  text_745ae2a160df: defaultInterfaceCopy.text_745ae2a160df,
  text_80516c4adbbe: defaultInterfaceCopy.text_80516c4adbbe,
  text_85a801ba9df1: defaultInterfaceCopy.text_85a801ba9df1,
  text_8a1583a102ac: defaultInterfaceCopy.text_8a1583a102ac,
  text_972d6b378a7b: defaultInterfaceCopy.text_972d6b378a7b,
  text_d099cfd756e0: defaultInterfaceCopy.text_d099cfd756e0,
};
const interfaceCopyForConversationSettings8 = {
  text_077b680f5a66: defaultInterfaceCopy.text_077b680f5a66,
  text_0f50f4779d8f: defaultInterfaceCopy.text_0f50f4779d8f,
  text_2db356b462dd: defaultInterfaceCopy.text_2db356b462dd,
  text_360204aefeab: defaultInterfaceCopy.text_360204aefeab,
  text_364d7031b847: defaultInterfaceCopy.text_364d7031b847,
  text_526e310df41f: defaultInterfaceCopy.text_526e310df41f,
  text_5a085de59e41: defaultInterfaceCopy.text_5a085de59e41,
  text_6b8cef37f4f4: defaultInterfaceCopy.text_6b8cef37f4f4,
  text_6d2331f083cb: defaultInterfaceCopy.text_6d2331f083cb,
  text_6d85705a8779: defaultInterfaceCopy.text_6d85705a8779,
  text_747182bc8309: defaultInterfaceCopy.text_747182bc8309,
  text_774668d4acc7: defaultInterfaceCopy.text_774668d4acc7,
  text_88712bbe9ebc: defaultInterfaceCopy.text_88712bbe9ebc,
  text_8d780fc7d678: defaultInterfaceCopy.text_8d780fc7d678,
  text_aa46bc41d37e: defaultInterfaceCopy.text_aa46bc41d37e,
  text_ad01ea1c94b6: defaultInterfaceCopy.text_ad01ea1c94b6,
  text_b0faa1b686ee: defaultInterfaceCopy.text_b0faa1b686ee,
  text_b2764e825c30: defaultInterfaceCopy.text_b2764e825c30,
  text_b5ef00b1806f: defaultInterfaceCopy.text_b5ef00b1806f,
  text_c693180e811e: defaultInterfaceCopy.text_c693180e811e,
  text_cb504fe8648a: defaultInterfaceCopy.text_cb504fe8648a,
  text_e205d3a7a33e: defaultInterfaceCopy.text_e205d3a7a33e,
};
const interfaceCopyForPermissionCatalog9 = {
  text_38ec5214a232: defaultInterfaceCopy.text_38ec5214a232,
  text_4ccd6c829701: defaultInterfaceCopy.text_4ccd6c829701,
  text_a84fa232d06f: defaultInterfaceCopy.text_a84fa232d06f,
};

type S = components['schemas'];
export type ConversationSection =
  | 'info'
  | 'members'
  | 'media'
  | 'settings'
  | 'edit'
  | 'invites'
  | 'topics'
  | RichSection;
const route = (id: string) => '/personal/messages/' + id;
export function ConversationPage({ id, section }: { id: string; section: ConversationSection }) {
  const { session } = usePersonal();
  return (
    <ConversationInteractionProvider
      key={
        session.user.id +
        ':' +
        session.context.sessionId +
        ':' +
        id +
        ':' +
        (section === 'members' ? 'media' : section)
      }
    >
      <ConversationPageContent id={id} section={section} />
    </ConversationInteractionProvider>
  );
}
function ConversationPageContent({ id, section }: { id: string; section: ConversationSection }) {
  const { session, call } = usePersonal();
  const q = useQuery({
    queryKey: ['personal', session.user.id, session.revision, 'conversation-summary', id],
    queryFn: ({ signal }) =>
      findConversationSummary(
        id,
        (p) => call<S['ConversationSummaryResult']>(p, { signal }),
        signal,
      ),
    retry: false,
    refetchInterval: 15000,
  });
  if (q.isPending || q.isError)
    return (
      <ConversationPageState id={id}>
        {q.isPending ? (
          <LoadingSkeleton />
        ) : (
          <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        )}
      </ConversationPageState>
    );
  return <ResolvedConversationPage id={id} section={section} summary={q.data} />;
}
/** Keep back/retry available while the page-owned header waits for authorized data. */
function ConversationPageState({ id, children }: { id: string; children: ReactNode }) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationPageState);

  return (
    <MessagingSurface className={uiClass(c.page)}>
      <PageBack href={route(id)} />
      <Button asChild size="icon" variant="ghost">
        <ContextBackLink href={route(id)} aria-label={uiText.common_back}>
          <ChevronRight size={20} />
        </ContextBackLink>
      </Button>
      {children}
    </MessagingSurface>
  );
}
function ResolvedConversationPage({
  id,
  section,
  summary,
}: {
  id: string;
  section: ConversationSection;
  summary: S['ConversationSummaryResult'];
}) {
  const uiText = useInterfaceCopy(interfaceCopyForResolvedConversationPage1);

  const { session } = usePersonal();
  const params = useSearchParams();
  const inviteView = params.get('view');
  const [editorAction, setEditorAction] = useState<ReactNode>(null);
  const access = useOfficialConversationAccess(summary);
  const rich = ['poll-new', 'quiz-new', 'checklist-new', 'scheduled'].includes(section);
  const needsManagement = ['settings', 'edit', 'invites', 'topics'].includes(section);
  const managed = usePersonalApi<S['ManagedConversationResult']>('/api/v1/conversations/' + id, {
    enabled:
      isManagedConversation(summary.type) &&
      !rich &&
      access.ready &&
      (!needsManagement || access.canManage),
  });
  const member =
    managed.isSuccess &&
    managed.data?.conversationId === id &&
    Array.isArray(managed.data.participants)
      ? managed.data.participants.find(
          (participant) =>
            participant.user.userId === session.user.id && participant.status === 'Active',
        )
      : undefined;
  if (access.error)
    return (
      <ConversationPageState id={id}>
        <ErrorState error={access.error} onRetry={() => void access.refetch()} />
      </ConversationPageState>
    );
  if (!access.ready)
    return (
      <ConversationPageState id={id}>
        <LoadingSkeleton />
      </ConversationPageState>
    );
  if (['poll-new', 'quiz-new', 'checklist-new', 'scheduled'].includes(section))
    return <ConversationRichTools id={id} summary={summary} section={section as RichSection} />;
  const channel = summary.type === 'Channel';
  const scene =
    section === 'info'
      ? channel
        ? 'MK-197'
        : summary.type === 'Group'
          ? 'MK-194'
          : 'MK-180'
      : section === 'edit'
        ? channel
          ? 'MK-198'
          : 'MK-195'
        : section === 'members'
          ? 'MK-239'
          : section === 'media'
            ? 'MK-239'
            : section === 'invites'
              ? inviteView === 'new'
                ? 'MK-215'
                : inviteView === 'requests'
                  ? 'MK-219'
                  : 'MK-216'
              : section === 'topics'
                ? 'MK-224'
                : 'MK-200';
  const titles: Record<string, string> = {
    info: channel
      ? uiText.text_cc139334bedd
      : summary.type === 'Group'
        ? uiText.text_52d7d84bf065
        : uiText.liveFigmaConversation.conversationInfo,
    edit: channel ? uiText.text_692d5f61506b : uiText.text_b3fb229e6d10,
    members: channel ? uiText.v5Product.channelMembersTitle : uiText.v5Product.groupMembersTitle,
    media: channel
      ? uiText.v5Product.channelMediaTitle
      : summary.type === 'Group'
        ? uiText.v5Product.groupMediaTitle
        : uiText.text_563cba00d087,
    settings: channel ? uiText.v5Product.channelSettingsTitle : uiText.v5Product.groupSettingsTitle,
    invites:
      inviteView === 'new'
        ? uiText.v5Product.newInviteLinkTitle
        : inviteView === 'requests'
          ? uiText.v5Product.groupJoinRequestsTitle
          : uiText.v5Product.inviteLinksTitle,
    topics: uiText.text_0de00f83cacf,
  };
  return (
    <MessagingSurface full>
      <ConversationEditorAction.Provider value={setEditorAction}>
        <ProductPage
          id={scene}
          headerTools={
            section === 'media' || (!isManagedConversation(summary.type) && section === 'info') ? (
              <NotificationLink />
            ) : undefined
          }
          title={
            section === 'media'
              ? uiText.liveFigmaConversation.conversationMedia
              : section === 'members'
                ? uiText.messengerPdf.conversationLibrary
                : titles[section] || conversationTitle(summary)
          }
          actions={section === 'edit' ? editorAction : undefined}
          menu={
            section === 'info' ? (
              <div className={uiClass('stack')}>
                <RichToolLinks id={id} />
                <Button asChild variant="outline">
                  <Link href={route(id)}>{uiText.navigation_messages}</Link>
                </Button>
              </div>
            ) : undefined
          }
          subtitle={
            isManagedConversation(summary.type) && section !== 'media'
              ? member
                ? uiText.v5Product.conversationMemberRoles[member.role]
                : undefined
              : uiText.v6Ui.personalMessenger
          }
          contextTitle={
            isManagedConversation(summary.type) ? uiText.v5Product.myConversations : undefined
          }
          back={
            section === 'invites' && ['new', 'requests'].includes(inviteView ?? '')
              ? route(id) + '/invites'
              : section === 'info'
                ? route(id) + '?focus=info'
                : ['edit', 'members', 'media'].includes(section)
                  ? route(id) + '/info'
                  : route(id) + '/edit'
          }
        >
          <ConversationSubscription id={id} />
          {section === 'info' && <OfficialIdentity summary={summary} />}
          {section === 'info' && !isManagedConversation(summary.type) && (
            <div
              className={uiClass(
                `${c.identityCard} ${section === 'info' ? c.profileIdentity : ''}`,
              )}
            >
              <ProfileAvatar
                photo={summary.otherParticipant?.profilePhoto}
                name={conversationTitle(summary)}
                className={uiClass(c.heroAvatar)}
              />
              <div>
                <h2>{conversationTitle(summary)}</h2>
                {section === 'info' && (
                  <p className={uiClass(c.heroSubtitle)}>
                    {summary.type === 'Saved' ? (
                      uiText.text_9f3597ff2f66
                    ) : summary.otherParticipant?.username ? (
                      <bdi dir="ltr">
                        {uiText.text_c3641f8544d7}
                        {summary.otherParticipant.username}
                      </bdi>
                    ) : (
                      uiText.text_8f421b73047d
                    )}
                  </p>
                )}
                <div>
                  <OfficialBadge summary={summary} />
                </div>
              </div>
            </div>
          )}
          {section === 'members' && isManagedConversation(summary.type) && (
            <div className={c.libraryIdentity}>
              <ConversationAvatar
                id={id}
                name={conversationTitle(summary)}
                photo={managed.data?.conversationId === id ? managed.data.photo : summary.photo}
                className={c.libraryAvatar}
              />
              <div>
                <h2>{conversationTitle(summary)}</h2>
              </div>
            </div>
          )}
          {['media', 'members'].includes(section) ? (
            <ConversationMedia
              id={id}
              managed={isManagedConversation(summary.type)}
              initialTab={section === 'members' ? 'members' : 'files'}
              members={managed.data?.conversationId === id ? managed.data : undefined}
              membersError={managed.error}
              retryMembers={() => void managed.refetch()}
            />
          ) : isManagedConversation(summary.type) ? (
            ['settings', 'edit', 'invites', 'topics'].includes(section) && !access.canManage ? (
              <EmptyState title={uiText.text_12512b4e3543} />
            ) : (
              <ManagedPage id={id} section={section} summary={summary} />
            )
          ) : section === 'info' ? (
            <DirectInfo summary={summary} />
          ) : (
            <ErrorState error={new ApiError(404)} />
          )}
        </ProductPage>
      </ConversationEditorAction.Provider>
    </MessagingSurface>
  );
}
function ConversationSubscription({ id }: { id: string }) {
  const { subscribe } = useMessagingLive();
  useEffect(() => subscribe(id), [id, subscribe]);
  return null;
}
function DirectInfo({ summary }: { summary: S['ConversationSummaryResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForDirectInfo2);

  const [block, setBlock] = useState(false);
  const blockTrigger = useRef<HTMLElement | null>(null);
  return (
    <>
      <DataList>
        <DataRow
          title={uiText.text_563cba00d087}
          ariaLabel={uiText.text_563cba00d087}
          description={uiText.liveFigmaMessaging.libraryHint}
          icon={<Files />}
          href={route(summary.conversationId) + '/media'}
        />
        <MuteAction
          summary={summary}
          renderTrigger={(activate, busy) => (
            <DataRow
              title={summary.isMuted ? uiText.text_db8eb8579dae : uiText.text_16be3d3db4fc}
              description={uiText.liveFigmaMessaging.muteHint}
              icon={<BellOff />}
              disabled={busy}
              onClick={activate}
            />
          )}
        />
        <DataRow
          title={uiText.liveFigmaMessaging.addWithPhone}
          description={uiText.liveFigmaMessaging.personalContact}
          icon={<UserPlus />}
          href={
            '/personal/messages/new?kind=direct&view=add&' +
            new URLSearchParams({ from: route(summary.conversationId) + '/info' })
          }
        />
        {summary.type === 'Direct' && summary.otherParticipant && (
          <DataRow
            title={uiText.liveFigmaMessaging.blockReport}
            description={uiText.liveFigmaMessaging.blockReportHint}
            icon={<FigmaIcon name="shield-check" size={19} monochrome />}
            onClick={() => {
              blockTrigger.current = document.activeElement as HTMLElement;
              setBlock(true);
            }}
          />
        )}
      </DataList>
      {block && summary.otherParticipant && (
        <BlockReportDialog
          summary={summary}
          onClose={() => setBlock(false)}
          onCloseAutoFocus={(event) => {
            if (blockTrigger.current?.isConnected) {
              event.preventDefault();
              blockTrigger.current.focus();
            }
          }}
        />
      )}
    </>
  );
}
function ManagedPage({
  id,
  section,
  summary,
}: {
  id: string;
  section: ConversationSection;
  summary: S['ConversationSummaryResult'];
}) {
  const q = usePersonalApi<S['ManagedConversationResult']>('/api/v1/conversations/' + id, {
    poll: 5000,
  });
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (q.data.conversationId !== id || !Array.isArray(q.data.participants))
    return <ErrorState error={new ApiError(502)} />;
  return section === 'members' ? (
    <ConversationMembers id={id} value={q.data} />
  ) : section === 'edit' ? (
    <ConversationInfoEditor value={q.data}>
      <ConversationEditOptions value={q.data} />
    </ConversationInfoEditor>
  ) : section === 'invites' ? (
    <ConversationInviteLinks value={q.data} />
  ) : section === 'topics' ? (
    <ConversationTopics value={q.data} />
  ) : section === 'settings' ? (
    <ConversationSettings value={q.data} />
  ) : (
    <ManagedInfo value={q.data} summary={summary} />
  );
}
function ConversationEditOptions({ value }: { value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationEditOptions3);

  const closeMenu = useContext(SceneMenuClose);
  const [photo, setPhoto] = useState(false);
  const photoTrigger = useRef<HTMLDivElement>(null);
  const channel = value.type === 'Channel';
  const photoTitle = channel ? uiText.v5Product.channelPhoto : uiText.v5Product.groupPhoto;
  const photoAction = useMemo(
    () => (
      <DataRow
        title={photoTitle}
        description={uiText.v5Product.conversationPhotoDescription}
        icon={<ImageIcon />}
        onClick={() => {
          closeMenu?.();
          setPhoto(true);
        }}
      />
    ),
    [photoTitle, closeMenu],
  );
  const tools = useMemo(
    () => (
      <div className={uiClass('stack')}>
        <ManagementRows value={value} />
      </div>
    ),
    [value],
  );
  const inMenu = useSceneMenuTools(tools);
  return (
    <>
      {conversationCapability(value, 'canEditInfo') && (
        <div ref={photoTrigger}>
          <DataList>{photoAction}</DataList>
        </div>
      )}
      {!inMenu && tools}
      <Dialog open={photo} onOpenChange={setPhoto}>
        <DialogContent
          title={photoTitle}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            photoTrigger.current?.querySelector('button')?.focus();
          }}
        >
          <ConversationPhotoEditor value={value} />
        </DialogContent>
      </Dialog>
    </>
  );
}
function ManagedInfo({
  value,
  summary,
}: {
  value: S['ManagedConversationResult'];
  summary: S['ConversationSummaryResult'];
}) {
  const uiText = useInterfaceCopy(interfaceCopyForManagedInfo4);

  const { call, session } = usePersonal(),
    router = useRouter();
  const cache = useQueryClient();
  const owner = canManageConversation(value);
  const channel = value.type === 'Channel';
  const [notification, setNotification] = useState(false);
  const rows = [
    ...(!channel
      ? [
          {
            title: uiText.text_a5f9af4e336a,
            description: uiText.v5Product.conversationMembersDescription,
            Icon: Users,
            href: route(value.conversationId) + '/members',
          },
        ]
      : []),
    {
      title: uiText.text_563cba00d087,
      description: channel
        ? uiText.text_757dc74803e0
        : uiText.v5Product.conversationMediaDescription,
      Icon: Images,
      href: route(value.conversationId) + '/media',
    },
    ...(channel
      ? [
          {
            title: uiText.v5Product.channelNotifications,
            description: uiText.v5Product.channelNotificationsDescription,
            Icon: Bell,
            href: '',
          },
          {
            title: uiText.text_d03ebcbee43f,
            description: uiText.text_7e55ad7a8ca8,
            Icon: Users,
            href: route(value.conversationId) + '/members',
          },
        ]
      : []),
    ...(conversationCapability(value, 'canManageInvites')
      ? [
          {
            title: uiText.v5Product.conversationInvites,
            description: uiText.v5Product.conversationInvitesDescription,
            Icon: Link2,
            href: route(value.conversationId) + '/invites',
          },
        ]
      : []),
    ...(owner
      ? [
          {
            title: channel ? uiText.text_0b9e68551045 : uiText.text_c72d0ff183f6,
            description: uiText.v5Product.conversationSettingsDescription,
            Icon: Settings2,
            href: route(value.conversationId) + '/settings',
          },
        ]
      : []),
  ];
  useSceneContextSummary(rows.map((row) => ({ label: row.title, value: row.description })));
  const tools = useMemo(
    () => (
      <div className={uiClass('stack')}>
        {conversationCapability(value, 'canEditInfo') && (
          <Button asChild variant="outline">
            <Link href={route(value.conversationId) + '/edit'}>{uiText.text_7f018872aab1}</Link>
          </Button>
        )}
        <MuteAction summary={summary} />
        <p className={uiClass(c.body)} dir="auto">
          {value.description || uiText.text_4d3401e58f25}
        </p>
        <dl className={uiClass(c.details)}>
          <div>
            <Lock size={19} />
            <div>
              <dt>{channel ? uiText.text_1b68cebe6d65 : uiText.text_b9eed0dd74cd}</dt>
              <dd>
                {value.visibility === 'Public'
                  ? uiText.text_526e310df41f
                  : uiText.text_e205d3a7a33e}
              </dd>
            </div>
          </div>
          {!channel && (
            <div>
              <History size={19} />
              <div>
                <dt>{uiText.text_88712bbe9ebc}</dt>
                <dd>
                  {value.groupHistoryPolicy === 'FromJoin'
                    ? uiText.text_c693180e811e
                    : uiText.text_747182bc8309}
                </dd>
              </div>
            </div>
          )}
        </dl>
        {value.managementPolicy === 'SystemManagedAcademic' ? (
          <p className={uiClass(c.note)}>{uiText.text_01793b42b2ba}</p>
        ) : (
          <ConfirmAction
            destructive
            title={uiText.text_9299c9dc14c6}
            scenario="MK-256 MK-448"
            trigger={channel ? uiText.text_c71a9ac02f77 : uiText.text_25e26909e1ab}
            description={uiText.text_2b09c8612d26}
            confirm={uiText.text_9299c9dc14c6}
            onConfirm={async () => {
              await call('/api/v1/conversations/' + value.conversationId + '/leave', {
                method: 'POST',
              });
              void cache.invalidateQueries({
                queryKey: ['personal', session.user.id, session.revision],
              });
              router.replace('/personal/messages');
              return true;
            }}
          />
        )}
      </div>
    ),
    [value, summary, channel, call, cache, session.user.id, session.revision, router],
  );
  const inMenu = useSceneMenuTools(tools);
  return (
    <>
      <div className={c.libraryIdentity}>
        <ConversationAvatar
          id={value.conversationId}
          name={value.title}
          photo={value.photo}
          className={c.libraryAvatar}
        />
        <div>
          <h2>{value.title}</h2>
          {value.description && <p>{value.description}</p>}
        </div>
      </div>
      <ConversationMedia
        id={value.conversationId}
        managed
        initialTab="members"
        members={value}
        retryMembers={() =>
          void cache.invalidateQueries({
            queryKey: [
              'personal',
              session.user.id,
              session.revision,
              '/api/v1/conversations/' + value.conversationId,
            ],
          })
        }
      />
      {!inMenu && tools}
      <Dialog open={notification} onOpenChange={setNotification}>
        <DialogContent
          title={uiText.v5Product.channelNotifications}
          description={uiText.v5Product.channelNotificationsDescription}
        >
          <MuteAction summary={summary} />
        </DialogContent>
      </Dialog>
    </>
  );
}
function ManagementRows({ value }: { value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForManagementRows5);

  if (!canManageConversation(value)) return null;
  const base = route(value.conversationId),
    channel = value.type === 'Channel';
  return (
    <section className={uiClass(c.managementCards)} aria-label={uiText.text_76c4dcda8d25}>
      <div className={uiClass(c.rowCard)}>
        {conversationCapability(value, 'canChangeSettings') && (
          <SettingRow
            icon={channel ? MessagesSquare : Users}
            title={channel ? uiText.text_1b68cebe6d65 : uiText.text_b9eed0dd74cd}
            value={
              value.visibility === 'Public' ? uiText.text_526e310df41f : uiText.text_e205d3a7a33e
            }
            href={base + '/settings'}
          />
        )}
        {!channel && conversationCapability(value, 'canChangeSettings') && (
          <SettingRow
            icon={History}
            title={uiText.text_93241310d77c}
            value={
              value.groupHistoryPolicy === 'FromJoin'
                ? uiText.text_c693180e811e
                : uiText.text_4e95f3ce6edd
            }
            href={base + '/settings'}
          />
        )}
        {!channel && conversationCapability(value, 'canManageTopics') && (
          <SettingRow icon={List} title={uiText.text_7d6bf52fbd3e} href={base + '/topics'} />
        )}
        {channel && (
          <UnavailableSetting
            icon={MessageCircle}
            title={uiText.text_2226ed46e579}
            description={uiText.text_30b5f221253e}
          />
        )}
      </div>
      <div className={uiClass(c.rowCard)}>
        {conversationCapability(value, 'canManageInvites') && (
          <SettingRow icon={Link2} title={uiText.text_10c263e49b58} href={base + '/invites'} />
        )}
        {(conversationCapability(value, 'canManageMembers') ||
          conversationCapability(value, 'canManageAdmins')) && (
          <SettingRow icon={Shield} title={uiText.text_a5f9af4e336a} href={base + '/members'} />
        )}
        <PermissionCatalog value={value} />
      </div>
      <div className={uiClass(c.rowCard)}>
        <UnavailableSetting
          icon={Heart}
          title={uiText.text_6e0960982174}
          description={uiText.text_659615a7e539}
        />
        <UnavailableSetting
          icon={Hand}
          title={uiText.text_b2c00b4bfc07}
          description={uiText.text_53c8f001930c}
        />
        <UnavailableSetting
          icon={Video}
          title={channel ? uiText.text_7ac728600e49 : uiText.text_ab5201540315}
          description={uiText.text_7d03f42270a4}
        />
      </div>
    </section>
  );
}
function ConversationMembers({ id, value }: { id: string; value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationMembers6);

  const { session } = usePersonal();
  const owner = canManageMembers(value, session.user.id);
  const memory =
    session.user.id + ':' + contextSignature(session.context) + ':conversation-members:' + id;
  const [page, setPage] = useViewState(
    memory + ':page',
    1,
    (n): n is number => Number.isSafeInteger(n) && Number(n) > 0 && Number(n) <= 1000000,
  );
  const [search, setSearch] = useViewState(
    memory + ':search',
    '',
    (s): s is string => typeof s === 'string' && s.length <= 200,
  );
  const [admins, setAdmins] = useViewState(
    memory + ':admins',
    false,
    (s): s is boolean => typeof s === 'boolean',
  );
  const q = usePersonalApi<S['ConversationParticipantPageResult']>(
    `/api/v1/conversations/${id}/members?page=${page}&pageSize=30`,
    { poll: 5000 },
  );
  const addMember = useMemo(
    () =>
      conversationCapability(value, 'canInviteMembers') ? (
        <AddConversationMember value={value} />
      ) : null,
    [value],
  );
  const visible = (q.data?.items ?? []).filter(
    (member) =>
      (!admins || member.role !== 'Member') &&
      (member.user.displayName + ' ' + (member.user.username ?? ''))
        .toLocaleLowerCase('fa')
        .includes(search.trim().toLocaleLowerCase('fa')),
  );
  useSceneContextSummary(
    visible.slice(0, 3).map((member) => ({
      label: member.user.displayName,
      value: uiText.v5Product.conversationMemberRoles[member.role],
    })),
  );
  return (
    <section className={c.members}>
      <label className={uiClass(`search ${c.memberSearch}`)}>
        <Search size={19} />
        <NativeInput
          aria-label={uiText.v5Product.memberNameOrId}
          placeholder={uiText.v5Product.memberNameOrId}
          value={search}
          maxLength={200}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      {addMember}
      <div
        className={uiClass(c.memberFilters)}
        role="group"
        aria-label={uiText.v5Product.memberRoleFilter}
      >
        <button
          className={uiClass('chip ' + (!admins ? 'on' : ''))}
          type="button"
          aria-pressed={!admins}
          onClick={() => setAdmins(false)}
        >
          {uiText.v5Product.allMembers}
        </button>
        <button
          className={uiClass('chip ' + (admins ? 'on' : ''))}
          type="button"
          aria-pressed={admins}
          onClick={() => setAdmins(true)}
        >
          {uiText.v5Product.conversationAdmins}
        </button>
      </div>
      {(page > 1 || q.data?.hasMore) && (
        <p className={uiClass('policy')}>{uiText.v5Product.memberPageSearchPolicy}</p>
      )}
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <DataList>
            {visible.length ? (
              visible.map((m) => (
                <DataRow
                  key={m.participantId}
                  title={m.user.displayName}
                  description={
                    uiText.v5Product.conversationMemberRoles[m.role] +
                    (m.status !== 'Active'
                      ? ' · ' +
                        (m.status === 'Removed'
                          ? uiText.text_fe9630da3708
                          : uiText.text_568c1cd99f89)
                      : '')
                  }
                  iconClassName={c.memberAvatarSlot}
                  icon={
                    <ProfileAvatar
                      photo={m.user.profilePhoto}
                      name={m.user.displayName}
                      className={uiClass('avatar')}
                    />
                  }
                  end={
                    m.role === 'Owner' ? (
                      <span className={uiClass('badge')}>{uiText.v5Product.conversationOwner}</span>
                    ) : (owner || conversationCapability(value, 'canManageAdmins')) &&
                      m.status === 'Active' ? (
                      <MemberManagement
                        id={id}
                        member={m}
                        canManageAdmins={conversationCapability(value, 'canManageAdmins')}
                        canManageMembers={owner}
                      />
                    ) : (
                      <span className={uiClass('badge')}>{conversationRoleLabels[m.role]}</span>
                    )
                  }
                />
              ))
            ) : (
              <EmptyState title={uiText.text_2c34dd61a34f} />
            )}
          </DataList>
          {(page > 1 || q.data.hasMore) && (
            <div className={uiClass(c.actions)}>
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                {uiText.text_88e65319d694}
              </Button>
              <span>
                {uiText.text_2714496eef16}
                {page.toLocaleString('fa-IR')}
              </span>
              <Button
                variant="outline"
                disabled={!q.data.hasMore}
                onClick={() => setPage(page + 1)}
              >
                {uiText.text_12ca1a58c6ca}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
type LibraryTab = 'members' | 'media' | 'files' | 'pins' | 'links' | 'messages';
function ConversationMedia({
  id,
  managed = false,
  initialTab,
  members,
  membersError,
  retryMembers,
}: {
  id: string;
  managed?: boolean;
  initialTab: LibraryTab;
  members?: S['ManagedConversationResult'];
  membersError?: unknown;
  retryMembers: () => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationMedia7);

  const selectId = useId();
  const params = useSearchParams();
  const requested = params.get('library');
  const tab: LibraryTab =
    requested === 'pins' ||
    requested === 'links' ||
    requested === 'media' ||
    requested === 'files' ||
    requested === 'messages'
      ? requested
      : requested === 'members' && managed
        ? 'members'
        : initialTab;
  const [membersVisited, setMembersVisited] = useState(tab === 'members');
  useEffect(() => {
    if (tab === 'members') setMembersVisited(true);
  }, [tab]);
  const [draft, setDraft] = useState(params.get('q') ?? '');
  const query = params.get('q') ?? '';
  function update(tab: LibraryTab, query: string) {
    const next = new URLSearchParams(params);
    next.set('library', tab);
    if (query) next.set('q', query);
    else next.delete('q');
    window.history.replaceState(null, '', window.location.pathname + '?' + next);
  }
  const { session, call } = usePersonal();
  const [kind, setKind] = useState('');
  const mediaKind = tab === 'files' ? 'File' : kind;
  const q = useInfiniteQuery({
    queryKey: ['personal', session.user.id, session.revision, 'conversation-media', id, mediaKind],
    enabled: (tab === 'media' || tab === 'files') && !query,
    initialPageParam: null as number | null,
    refetchInterval: 5000,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({ limit: '30' });
      if (mediaKind) params.set('kind', mediaKind);
      if (pageParam !== null) params.set('beforeSequence', String(pageParam));
      const value = await call<S['ConversationMediaPageResult']>(
        `/api/v1/conversations/${id}/media?${params}`,
        { signal },
      );
      if (
        value.nextBeforeSequence !== null &&
        pageParam !== null &&
        value.nextBeforeSequence >= pageParam
      )
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      return value;
    },
    getNextPageParam: (last) => last.nextBeforeSequence ?? undefined,
  });
  const mediaItems =
    q.data?.pages
      .flatMap((p) => p.items)
      .filter(
        (item, i, rows) =>
          rows.findIndex(
            (x) =>
              x.sequence === item.sequence &&
              x.attachment.fileAssetId === item.attachment.fileAssetId,
          ) === i,
      ) ?? [];
  const items = mediaItems.filter((item) =>
    tab === 'files'
      ? item.attachment.kind === 'File'
      : tab === 'media' && !kind
        ? item.attachment.kind !== 'File'
        : true,
  );
  return (
    <section className={c.library}>
      <ViewTabs
        value={tab}
        onChange={(value) => update(value, query)}
        label={uiText.messengerPdf.conversationLibrary}
        prefix="conversation-library"
        className={c.libraryTabs}
        items={[
          ...(managed ? [{ value: 'members' as const, label: uiText.text_102f79b3f87c }] : []),
          ...(requested === 'messages'
            ? [{ value: 'messages' as const, label: uiText.messengerPdf.searchConversation }]
            : []),
          ...(['media', 'files', 'links', 'pins'] as const).map((value) => ({
            value,
            label: value === 'files' ? uiText.liveFigmaMessaging.files : uiText.messengerPdf[value],
          })),
        ]}
      />
      {membersVisited && managed && (
        <div
          hidden={tab !== 'members'}
          className={c.libraryPanel}
          role="tabpanel"
          id="conversation-library-panel-members"
          aria-labelledby="conversation-library-tab-members"
        >
          {members ? (
            <ConversationMembers id={id} value={members} />
          ) : membersError ? (
            <ErrorState error={membersError} onRetry={retryMembers} />
          ) : (
            <LoadingSkeleton />
          )}
        </div>
      )}
      <div
        hidden={tab === 'members'}
        className={c.libraryPanel}
        role="tabpanel"
        id={'conversation-library-panel-' + (tab === 'members' ? 'media' : tab)}
        aria-labelledby={'conversation-library-tab-' + (tab === 'members' ? 'media' : tab)}
      >
        <form
          className={c.librarySearch}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            update(tab, draft.trim());
          }}
        >
          <button type="submit" aria-label={uiText.text_3fb47eb71ac7}>
            <Search size={16} />
          </button>
          <NativeInput
            value={draft}
            aria-label={uiText.messengerPdf.searchConversation}
            placeholder={uiText.messengerPdf.searchConversation}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={100}
          />
          <button
            type="button"
            aria-label={uiText.text_35c84a68f506}
            disabled={!draft && !query}
            onClick={() => {
              setDraft('');
              update(tab, '');
            }}
          >
            <FigmaIcon name="close" size={19} />
          </button>
          {tab === 'media' && !query && (
            <details className={c.libraryFilters}>
              <summary role="button" aria-label={uiText.text_745ae2a160df}>
                <Settings2 size={16} />
              </summary>
              <label htmlFor={selectId}>
                {uiText.text_745ae2a160df}
                <NativeSelect
                  id={selectId}
                  value={kind}
                  onChange={(ev) => setKind(ev.target.value)}
                >
                  <option value="">{uiText.text_85a801ba9df1}</option>
                  <option value="Image">{uiText.text_972d6b378a7b}</option>
                  <option value="Video">{uiText.text_8a1583a102ac}</option>
                  <option value="File">{uiText.text_d099cfd756e0}</option>
                </NativeSelect>
              </label>
            </details>
          )}
        </form>
        {tab === 'members' || (tab === 'messages' && !query) ? null : (tab !== 'media' &&
            tab !== 'files') ||
          !!query ? (
          <MessengerSearchResults
            query={query}
            tab={tab === 'files' ? 'media' : tab}
            conversationId={id}
            attachmentFilter={tab === 'files' ? 'files' : tab === 'media' ? 'media' : undefined}
          />
        ) : (
          <>
            {q.isPending ? (
              <LoadingSkeleton variant={tab === 'media' ? 'media' : 'rows'} />
            ) : q.isError && !items.length ? (
              <ErrorState error={q.error} onRetry={() => void q.refetch()} />
            ) : (
              <>
                <div className={uiClass(c.mediaGrid, tab === 'files' && c.fileList)}>
                  {items.length ? (
                    items.map((item) => (
                      <article
                        key={item.sequence + ':' + item.attachment.fileAssetId}
                        data-media-tile={
                          safeImagePreview(item.attachment.contentType) ||
                          item.attachment.contentType.startsWith('video/') ||
                          undefined
                        }
                      >
                        <MessageAttachment conversationId={id} asset={item.attachment} compact />
                        <time className={c.mediaTimestamp} dateTime={item.sentAtUtc}>
                          {date(item.sentAtUtc, true)}
                        </time>
                      </article>
                    ))
                  ) : (
                    <div className={c.libraryEmpty}>
                      <EmptyState title={uiText.text_648cc23ae875} />
                    </div>
                  )}
                </div>
                {q.isError && <ErrorState error={q.error} />}
                {q.hasNextPage && (
                  <Button
                    disabled={q.isFetchingNextPage}
                    variant="outline"
                    onClick={() => void q.fetchNextPage()}
                  >
                    {q.isFetchingNextPage ? uiText.text_80516c4adbbe : uiText.text_12e9b2eceeab}
                  </Button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
function ConversationSettings({ value }: { value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationSettings8);

  const visibilityId = useId(),
    historyId = useId();
  const { session, call } = usePersonal(),
    cache = useQueryClient();
  const owner = conversationCapability(value, 'canChangeSettings');
  const [baseline, setBaseline] = useState({
      visibility: value.visibility,
      history: value.groupHistoryPolicy,
      version: value.version,
    }),
    [visibility, setVisibility] = useState(value.visibility),
    [history, setHistory] = useState(value.groupHistoryPolicy),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(),
    [success, setSuccess] = useState(false);
  const lock = useRef(false),
    dirty = visibility !== baseline.visibility || history !== baseline.history,
    stale = baseline.version !== value.version;
  useUnsavedChanges(dirty);
  if (!owner)
    return (
      <section className={uiClass(`${c.panel} ${c.settingsPanel}`)}>
        <h2>{uiText.text_ad01ea1c94b6}</h2>
        <p className={uiClass(c.note)}>{uiText.text_8d780fc7d678}</p>
      </section>
    );
  return (
    <section className={uiClass(`${c.panel} ${c.settingsPanel}`)}>
      <h2>
        {uiText.text_aa46bc41d37e}
        {value.type === 'Channel' ? uiText.text_2db356b462dd : uiText.text_774668d4acc7}
      </h2>
      <form
        onSubmit={async (ev) => {
          ev.preventDefault();
          if (lock.current || stale || !dirty) return;
          lock.current = true;
          setBusy(true);
          setError(undefined);
          setSuccess(false);
          try {
            const updated = await call<S['ManagedConversationResult']>(
              '/api/v1/conversations/' + value.conversationId + '/settings',
              {
                method: 'PATCH',
                body: JSON.stringify({
                  visibility,
                  groupHistoryPolicy: history,
                  memberCapabilities: value.memberCapabilities,
                  expectedVersion: baseline.version,
                }),
              },
            );
            if (updated.conversationId !== value.conversationId)
              throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
            const key = [
              'personal',
              session.user.id,
              session.revision,
              '/api/v1/conversations/' + value.conversationId,
            ];
            await cache.cancelQueries({ queryKey: key });
            cache.setQueryData(key, updated);
            setBaseline({
              visibility: updated.visibility,
              history: updated.groupHistoryPolicy,
              version: updated.version,
            });
            setVisibility(updated.visibility);
            setHistory(updated.groupHistoryPolicy);
            setSuccess(true);
          } catch (err) {
            setError(err);
            if (err instanceof ApiError && [409, 412].includes(err.status))
              void cache.invalidateQueries({
                queryKey: [
                  'personal',
                  session.user.id,
                  session.revision,
                  '/api/v1/conversations/' + value.conversationId,
                ],
              });
          } finally {
            setBusy(false);
            lock.current = false;
          }
        }}
      >
        <fieldset disabled={busy || stale} className={uiClass(c.form)}>
          <fieldset className={uiClass(c.choiceCard)} aria-labelledby={visibilityId}>
            <legend id={visibilityId}>{uiText.text_6d85705a8779}</legend>
            {(['Private', 'Public'] as const).map((option) => (
              <label className={uiClass(c.radioChoice)} key={option}>
                <NativeInput
                  type="radio"
                  name="visibility"
                  checked={visibility === option}
                  onChange={() => setVisibility(option)}
                />
                <span>
                  <strong>
                    {option === 'Private' ? uiText.text_e205d3a7a33e : uiText.text_526e310df41f}
                  </strong>
                  <small>
                    {option === 'Private' ? uiText.text_cb504fe8648a : uiText.text_6d2331f083cb}
                  </small>
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className={uiClass(c.choiceCard)} aria-labelledby={historyId}>
            <legend id={historyId}>{uiText.text_88712bbe9ebc}</legend>
            {(['FromJoin', 'FullHistory'] as const).map((option) => (
              <label className={uiClass(c.radioChoice)} key={option}>
                <NativeInput
                  type="radio"
                  name="history"
                  checked={history === option}
                  onChange={() => setHistory(option)}
                />
                <span>
                  <strong>
                    {option === 'FromJoin' ? uiText.text_c693180e811e : uiText.text_747182bc8309}
                  </strong>
                  <small>
                    {option === 'FromJoin' ? uiText.text_364d7031b847 : uiText.text_b0faa1b686ee}
                  </small>
                </span>
              </label>
            ))}
          </fieldset>
          <div className={uiClass(c.actions)}>
            <Button disabled={!dirty} type="submit">
              {busy ? uiText.text_b5ef00b1806f : uiText.text_0f50f4779d8f}
            </Button>
          </div>
        </fieldset>
      </form>
      {stale && (
        <div role="alert">
          <p>{uiText.text_5a085de59e41}</p>
          <ConfirmAction
            title={uiText.text_077b680f5a66}
            trigger={uiText.text_360204aefeab}
            description={uiText.text_6b8cef37f4f4}
            onConfirm={async () => {
              setVisibility(value.visibility);
              setHistory(value.groupHistoryPolicy);
              setBaseline({
                visibility: value.visibility,
                history: value.groupHistoryPolicy,
                version: value.version,
              });
              return true;
            }}
          />
        </div>
      )}
      {!!error && <ErrorState error={error} />}
      {success && <p role="status">{uiText.text_b2764e825c30}</p>}
    </section>
  );
}

function PermissionCatalog({ value }: { value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForPermissionCatalog9);

  const q = usePersonalApi<S['ConversationPermissionDescriptor'][]>(
    '/api/v1/conversations/permissions',
  );
  return (
    <details className={uiClass(c.note)}>
      <summary>{uiText.text_38ec5214a232}</summary>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <ul>
          {q.data
            .filter(
              (item) =>
                item.conversationTypes.includes(value.type) &&
                (value.managementPolicy === 'SystemManagedAcademic'
                  ? item.appliesToSystemManagedAcademic
                  : item.appliesToUserManaged),
            )
            .map((item) => (
              <li key={item.category + ':' + item.key}>
                {item.description}
                {item.officialRelationshipDerivedOnly ? uiText.text_4ccd6c829701 : ''}
              </li>
            ))}
        </ul>
      )}
      <p>{uiText.text_a84fa232d06f}</p>
    </details>
  );
}
