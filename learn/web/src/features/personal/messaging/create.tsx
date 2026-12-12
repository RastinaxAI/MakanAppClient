'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import * as Menu from '@radix-ui/react-dropdown-menu';
import {
  Select as NativeSelect,
  Input as NativeInput,
  Textarea as NativeTextarea,
} from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import {
  Bell,
  ContactRound,
  FileText,
  MoreHorizontal,
  Users,
  Megaphone,
  ArrowLeft,
  ArrowRight,
  UserPlus,
  Search,
} from '@/components/ui/icons';
import { readCreationDraft, creationWasRejected } from './creation-draft';
import { startPersonalConversation } from './directory';
import { ProfileAvatar } from '../profile-photo';
import { ProductPage } from '@/components/layout/product-page';
import { usePageBackTarget } from '@/components/navigation/page-back';
import { isMessageRoom } from '@/config/navigation';
import { DataField, DataList, DataNote, DataRow } from '@/components/ui/data-list';
import { PageLead } from '@/components/ui/page-lead';
import d from './directory.module.css';
import { FigmaIcon } from '@/components/ui/figma-icon';
import messagingStyles from './messaging-theme.module.css';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { clientValidator } from '@/lib/api/client-contract';
import { ApiError } from '@/lib/api/errors';
import { contextSignature } from '@/lib/client-surface';
import { number } from '@/lib/formatting';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useViewState } from '@/components/hooks/use-view-state';
import { SearchField } from '@/components/ui/input';
import { inboxReturnPath, messagingReturnPath } from './inbox-model';
const ContactPhoneForm = dynamic(() =>
  import('./contact-form').then((module) => module.ContactPhoneForm),
);
const DeviceContactsDialog = dynamic(() => import('./device-contacts'));
import { useRouter, useSearchParams } from 'next/navigation';
import { RecipientWorkspace } from './recipient-workspace';
import { NewConversationActions } from './recipient-actions';
import { useEffect, useRef, useState } from 'react';
import s from '../personal.module.css';
import { usePersonal, usePersonalApi } from '../provider';
import { messagingNextLabels } from '../status-labels';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForCreateConversation = {
  liveFigmaConversation: defaultInterfaceCopy.liveFigmaConversation,
  text_07379c3f080e: defaultInterfaceCopy.text_07379c3f080e,
  text_079e2f4cd4d2: defaultInterfaceCopy.text_079e2f4cd4d2,
  text_0e1567f71aa6: defaultInterfaceCopy.text_0e1567f71aa6,
  text_12ca1a58c6ca: defaultInterfaceCopy.text_12ca1a58c6ca,
  text_185fb1725ae8: defaultInterfaceCopy.text_185fb1725ae8,
  text_20acc600bc80: defaultInterfaceCopy.text_20acc600bc80,
  text_25384e522776: defaultInterfaceCopy.text_25384e522776,
  text_2a93eb7f06ce: defaultInterfaceCopy.text_2a93eb7f06ce,
  text_398ac1b17cdd: defaultInterfaceCopy.text_398ac1b17cdd,
  text_3bd2ff842bd4: defaultInterfaceCopy.text_3bd2ff842bd4,
  text_3fb47eb71ac7: defaultInterfaceCopy.text_3fb47eb71ac7,
  text_4339e868ff4c: defaultInterfaceCopy.text_4339e868ff4c,
  text_526e310df41f: defaultInterfaceCopy.text_526e310df41f,
  text_588da4105320: defaultInterfaceCopy.text_588da4105320,
  text_671a1dcda1c2: defaultInterfaceCopy.text_671a1dcda1c2,
  text_67f771b12e76: defaultInterfaceCopy.text_67f771b12e76,
  text_6f96c570c24b: defaultInterfaceCopy.text_6f96c570c24b,
  text_78c43fe4c4d4: defaultInterfaceCopy.text_78c43fe4c4d4,
  text_88e65319d694: defaultInterfaceCopy.text_88e65319d694,
  text_903259a26e2b: defaultInterfaceCopy.text_903259a26e2b,
  text_93792447ba47: defaultInterfaceCopy.text_93792447ba47,
  text_99f51b9ca3db: defaultInterfaceCopy.text_99f51b9ca3db,
  text_9c8e4fa37d9f: defaultInterfaceCopy.text_9c8e4fa37d9f,
  text_b462d2f2ea47: defaultInterfaceCopy.text_b462d2f2ea47,
  text_c3641f8544d7: defaultInterfaceCopy.text_c3641f8544d7,
  text_c693180e811e: defaultInterfaceCopy.text_c693180e811e,
  text_ca7549e86e0e: defaultInterfaceCopy.text_ca7549e86e0e,
  text_d30d3aa840fa: defaultInterfaceCopy.text_d30d3aa840fa,
  text_d6aa12d559e9: defaultInterfaceCopy.text_d6aa12d559e9,
  text_e0318aee0f47: defaultInterfaceCopy.text_e0318aee0f47,
  text_e205d3a7a33e: defaultInterfaceCopy.text_e205d3a7a33e,
  text_e282736ca3cc: defaultInterfaceCopy.text_e282736ca3cc,
  text_ee786ae11865: defaultInterfaceCopy.text_ee786ae11865,
  text_f00bc0f210dc: defaultInterfaceCopy.text_f00bc0f210dc,
  text_f43b73d65e75: defaultInterfaceCopy.text_f43b73d65e75,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
  v71Ui: defaultInterfaceCopy.v71Ui,
};
const interfaceCopyForNewMessage1 = {
  deviceContacts: defaultInterfaceCopy.deviceContacts,
  liveFigmaConversation: defaultInterfaceCopy.liveFigmaConversation,
  text_12e9b2eceeab: defaultInterfaceCopy.text_12e9b2eceeab,
  text_3fb47eb71ac7: defaultInterfaceCopy.text_3fb47eb71ac7,
  text_88e65319d694: defaultInterfaceCopy.text_88e65319d694,
  text_c8acf4fa9c84: defaultInterfaceCopy.text_c8acf4fa9c84,
  v71Ui: defaultInterfaceCopy.v71Ui,
};

type Command = components['schemas']['CreateManagedConversationCommand'];
export function CreateConversationPage() {
  const requested = useSearchParams().get('kind');
  const kind = requested === 'channels' ? 'channels' : 'groups';
  if (requested !== 'groups' && requested !== 'channels') return <NewMessage />;
  return <CreateConversation key={kind} kind={kind} />;
}
function CreateConversation({ kind }: { kind: 'groups' | 'channels' }) {
  const uiText = useInterfaceCopy(interfaceCopyForCreateConversation);

  const search = useSearchParams();
  const members = search.get('step') === 'members';
  const { session, call } = usePersonal(),
    router = useRouter(),
    cache = useQueryClient();
  const [title, setTitle] = useState(''),
    [description, setDescription] = useState(''),
    [visibility, setVisibility] = useState<'' | 'Private' | 'Public'>('Private'),
    [history, setHistory] = useState<'' | 'FullHistory' | 'FromJoin'>(''),
    [selected, setSelected] = useState<Set<string>>(() => new Set()),
    [page, setPage] = useState(1),
    [contactQuery, setContactQuery] = useState(''),
    [queryDraft, setQueryDraft] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(),
    [frozen, setFrozen] = useState<Command | null>(null),
    [storageReady, setStorageReady] = useState(false);
  const mutex = useRef(false);
  const key = 'makan-create:' + session.user.id + ':Personal:' + kind;
  const legacyKey = useRef(
    'makan-create:' + session.user.id + ':' + contextSignature(session.context) + ':' + kind,
  );
  const draftKey = key + ':draft:v1';
  const returnPath = messagingReturnPath(search.get('from'));
  const from = new URLSearchParams({ from: returnPath });
  const pickerUrl = '/personal/messages/new?kind=direct&' + from;
  const stepUrl = '/personal/messages/new?' + new URLSearchParams({ kind, from: returnPath });
  const status = usePersonalApi<components['schemas']['MessagingStatusResult']>(
    '/api/v1/me/messaging-status',
  );
  const contacts = usePersonalApi<components['schemas']['UserContactPageResult']>(
    '/api/v1/contacts?page=' +
      page +
      '&pageSize=20&favoritesOnly=false&q=' +
      encodeURIComponent(contactQuery),
    { enabled: storageReady && members },
  );
  const group = kind === 'groups';
  const generalGroup = status.data?.allowedActions.includes('CreatePersonalGroup') ?? false;
  const privateOnly =
    group && !generalGroup && !!status.data?.allowedActions.includes('CreatePrivatePersonalGroup');
  const allowed = group
    ? generalGroup || privateOnly
    : !!status.data?.allowedActions.includes('CreatePersonalChannel');
  const chosenVisibility = privateOnly ? 'Private' : visibility;
  useEffect(() => {
    try {
      const draft = readCreationDraft(
        sessionStorage.getItem(draftKey) ?? sessionStorage.getItem(legacyKey.current + ':draft:v1'),
      );
      if (draft) {
        setTitle(draft.title);
        setDescription(draft.description);
        setVisibility(draft.visibility);
        setHistory(draft.history);
        setSelected(new Set(draft.selected));
      }
      const raw = sessionStorage.getItem(key) ?? sessionStorage.getItem(legacyKey.current);
      if (raw) {
        const parsed = clientValidator({
          $ref: '#/components/schemas/CreateManagedConversationCommand',
        }).safeParse(JSON.parse(raw));
        if (!parsed.success) throw new Error(uiText.text_07379c3f080e);
        const value = parsed.data as Command;
        if (value.scope !== 'Personal') throw new Error(uiText.text_f00bc0f210dc);
        setFrozen(value);
        router.replace(stepUrl + '&step=members');
        setTitle(value.title);
        setDescription(value.description ?? '');
        setVisibility(value.visibility ?? '');
        setHistory(value.groupHistoryPolicy ?? '');
        setSelected(new Set(value.initialParticipantUserIds ?? []));
      }
      setStorageReady(true);
    } catch (error) {
      setError(error);
    }
  }, [key, draftKey, router, stepUrl]);
  useEffect(() => {
    if (!storageReady) return;
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ title, description, visibility, history, selected: [...selected] }),
      );
    } catch {
      setStorageReady(false);
      setError(new Error(uiText.text_f43b73d65e75));
    }
  }, [storageReady, draftKey, title, description, visibility, history, selected]);
  useEffect(() => {
    if (storageReady && members && !title.trim() && !frozen) router.replace(stepUrl);
  }, [storageReady, members, title, frozen, router, stepUrl]);
  async function submit() {
    if (mutex.current || !storageReady || !allowed) return;
    mutex.current = true;
    setBusy(true);
    setError(undefined);
    let command = frozen;
    try {
      if (!command) {
        if (!title.trim() || !chosenVisibility) return;
        command = {
          clientOperationId: crypto.randomUUID(),
          scope: 'Personal',
          title: title.trim(),
          description: description.trim() || null,
          initialParticipantUserIds: selected.size ? [...selected] : null,
          visibility: chosenVisibility,
          ...(group && history ? { groupHistoryPolicy: history } : {}),
        };
        sessionStorage.setItem(key, JSON.stringify(command));
        setFrozen(command);
      }
      const result = await call<components['schemas']['ManagedConversationResult']>(
        '/api/v1/conversations/' + kind,
        { method: 'POST', body: JSON.stringify(command), scope: 'account' },
      );
      if (result.scope !== 'Personal' || result.type !== (group ? 'Group' : 'Channel'))
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      cache.setQueryData(
        ['personal', session.user.id, 'account', 'creation-receipt', result.conversationId],
        result.initialTargets ?? [],
      );
      sessionStorage.removeItem(key);
      sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem(legacyKey.current);
      sessionStorage.removeItem(legacyKey.current + ':draft:v1');
      setStorageReady(false);
      setFrozen(null);
      await cache.invalidateQueries({
        predicate: (query) =>
          query.queryKey.some(
            (key) => typeof key === 'string' && key.startsWith('/api/v1/conversations'),
          ),
      });
      router.replace('/personal/messages/' + result.conversationId);
    } catch (error) {
      setError(error);
      if (error instanceof ApiError && creationWasRejected(error.status, error.problem.code)) {
        sessionStorage.removeItem(key);
        setFrozen(null);
      }
    } finally {
      mutex.current = false;
      setBusy(false);
    }
  }
  return (
    <ProductPage
      key={members ? 'members' : 'information'}
      id={members ? (group ? 'MK-189' : 'MK-192') : group ? 'MK-188' : 'MK-191'}
      title={
        members
          ? group
            ? uiText.liveFigmaConversation.selectGroupMembers
            : uiText.text_b462d2f2ea47
          : group
            ? uiText.liveFigmaConversation.createPersonalGroup
            : uiText.v5Product.createChannel
      }
      back={members ? stepUrl : pickerUrl}
      kind={members ? 'list' : 'form'}
      contentWidth={group ? (members ? 1184 : 780) : undefined}
      subtitle={uiText.v6Ui.personalMessenger}
      onSubmit={(event) => {
        event.preventDefault();
        if (!allowed || !storageReady) return;
        if (members) void submit();
        else if (title.trim() && chosenVisibility) router.push(stepUrl + '&step=members');
      }}
      menu={
        group ? (
          <>
            {members && (
              <>
                <p>
                  {title} · {number(selected.size)} {uiText.text_4339e868ff4c}
                </p>
                <p>{uiText.text_903259a26e2b}</p>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy || !!frozen}
                  onClick={() => router.push(stepUrl)}
                >
                  {uiText.text_d6aa12d559e9}
                </Button>
              </>
            )}
            <DataField label={uiText.text_d30d3aa840fa}>
              <NativeSelect
                value={history}
                disabled={busy || !!frozen}
                onChange={(e) => setHistory(e.target.value as typeof history)}
              >
                <option value="">{uiText.text_99f51b9ca3db}</option>
                <option value="FullHistory">{uiText.text_079e2f4cd4d2}</option>
                <option value="FromJoin">{uiText.text_c693180e811e}</option>
              </NativeSelect>
            </DataField>
          </>
        ) : undefined
      }
      actions={
        status.isSuccess && allowed ? (
          <Button
            type="submit"
            disabled={busy || !storageReady || !title.trim() || !chosenVisibility}
            aria-busy={busy}
          >
            {busy ? (
              uiText.text_25384e522776
            ) : !members ? (
              <>
                {uiText.v5Product.selectPeople}
                <ArrowLeft size={18} />
              </>
            ) : frozen ? (
              uiText.text_6f96c570c24b
            ) : group ? (
              uiText.text_9c8e4fa37d9f
            ) : (
              uiText.text_67f771b12e76
            )}
          </Button>
        ) : undefined
      }
    >
      {status.isPending ? (
        <LoadingSkeleton />
      ) : status.isError ? (
        <ErrorState error={status.error} onRetry={() => void status.refetch()} />
      ) : !allowed ? (
        <section className={uiClass(s.profileCard)}>
          <EmptyState
            title={uiText.text_3bd2ff842bd4}
            description={messagingNextLabels[status.data.nextAction]}
          />
          <Button asChild variant="outline">
            <Link href="/personal/profile">{uiText.text_e0318aee0f47}</Link>
          </Button>
        </section>
      ) : (
        <>
          {!members && (
            <fieldset
              className={uiClass(d.creationFields)}
              data-personal-group={group || undefined}
            >
              {group && (
                <PageLead
                  title={uiText.liveFigmaConversation.groupLead}
                  description={uiText.liveFigmaConversation.groupLeadHint}
                />
              )}
              <DataField label={group ? uiText.text_0e1567f71aa6 : uiText.text_e282736ca3cc}>
                <NativeInput
                  required
                  value={title}
                  disabled={busy || !!frozen}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </DataField>
              <DataField
                label={
                  group
                    ? uiText.liveFigmaConversation.groupDescription
                    : uiText.v5Product.creationDescription
                }
              >
                <NativeTextarea
                  rows={3}
                  value={description}
                  disabled={busy || !!frozen}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </DataField>
              {!group && (
                <DataField label={uiText.v5Product.creationContext}>
                  <NativeInput readOnly value={uiText.v5Product.personalContext} />
                </DataField>
              )}
              <DataField
                label={
                  group ? uiText.liveFigmaConversation.groupPrivacy : uiText.v5Product.visibility
                }
              >
                <NativeSelect
                  required
                  value={chosenVisibility}
                  disabled={busy || !!frozen || privateOnly}
                  onChange={(e) => setVisibility(e.target.value as typeof visibility)}
                >
                  <option value="" disabled>
                    {uiText.text_398ac1b17cdd}
                  </option>
                  <option value="Private">{uiText.text_e205d3a7a33e}</option>
                  <option value="Public">{uiText.text_526e310df41f}</option>
                </NativeSelect>
              </DataField>
              {group && <DataNote>{uiText.liveFigmaConversation.groupCreationHint}</DataNote>}
              {privateOnly && <p className={uiClass(s.muted)}>{uiText.text_20acc600bc80}</p>}
            </fieldset>
          )}
          {members && (
            <section
              className={uiClass(d.memberSelection)}
              data-group-recipient-picker={group || undefined}
            >
              {!group && (
                <div className={uiClass(d.creationSummary)}>
                  <span className={uiClass(d.smallAvatar)}>
                    {group ? <Users size={24} /> : <Megaphone size={24} />}
                  </span>
                  <div>
                    <strong dir="auto">{title}</strong>
                    <small>
                      {chosenVisibility === 'Private'
                        ? uiText.text_e205d3a7a33e
                        : uiText.text_526e310df41f}
                      {uiText.text_588da4105320}
                      {number(selected.size)} {uiText.text_4339e868ff4c}
                    </small>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy || !!frozen}
                    onClick={() => router.push(stepUrl)}
                  >
                    {uiText.text_d6aa12d559e9}
                  </Button>
                </div>
              )}
              {group ? (
                <SearchField
                  aria-label={uiText.text_78c43fe4c4d4}
                  placeholder={uiText.v71Ui.searchContacts}
                  value={queryDraft}
                  onChange={(event) => setQueryDraft(event.target.value)}
                  onClear={() => {
                    setQueryDraft('');
                    setContactQuery('');
                    setPage(1);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      setContactQuery(queryDraft.trim());
                      setPage(1);
                    }
                  }}
                  action={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={uiText.text_3fb47eb71ac7}
                      onClick={() => {
                        setContactQuery(queryDraft.trim());
                        setPage(1);
                      }}
                    >
                      <Search size={19} />
                    </Button>
                  }
                />
              ) : (
                <div className={uiClass(d.contactSearch)}>
                  <Search size={18} />
                  <NativeInput
                    aria-label={uiText.text_78c43fe4c4d4}
                    placeholder={uiText.text_671a1dcda1c2}
                    value={queryDraft}
                    onChange={(ev) => setQueryDraft(ev.target.value)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter') {
                        ev.preventDefault();
                        setContactQuery(queryDraft.trim());
                        setPage(1);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setContactQuery(queryDraft.trim());
                      setPage(1);
                    }}
                  >
                    {uiText.text_2a93eb7f06ce}
                  </Button>
                </div>
              )}
              {!group && (
                <p className={uiClass(s.muted)}>
                  {number(selected.size)}
                  {uiText.text_903259a26e2b}
                </p>
              )}
              {contacts.isPending ? (
                <LoadingSkeleton />
              ) : contacts.isError ? (
                <ErrorState error={contacts.error} onRetry={() => void contacts.refetch()} />
              ) : !contacts.data.items.length ? (
                <EmptyState
                  title={uiText.text_185fb1725ae8}
                  description={uiText.text_93792447ba47}
                />
              ) : (
                <div className={group ? d.groupMemberRows : uiClass(s.spaceList)}>
                  {contacts.data.items
                    .filter((item) => item.contactUserId !== session.user.id)
                    .map((contact) => (
                      <label className={d.memberChoice} key={contact.contactUserId}>
                        <NativeInput
                          type="checkbox"
                          disabled={busy || !!frozen}
                          checked={selected.has(contact.contactUserId)}
                          onChange={(event) =>
                            setSelected((previous) => {
                              const next = new Set(previous);
                              if (event.target.checked) next.add(contact.contactUserId);
                              else next.delete(contact.contactUserId);
                              return next;
                            })
                          }
                        />
                        {!group && (
                          <ProfileAvatar
                            name={contact.savedName || contact.profile.displayName}
                            photo={contact.profile.profilePhoto}
                            className={d.recipientAvatar}
                          />
                        )}
                        <span>
                          {contact.savedName || contact.profile.displayName}
                          <small>
                            <bdi dir="ltr">
                              {uiText.text_c3641f8544d7}
                              {contact.profile.username}
                            </bdi>
                          </small>
                        </span>
                      </label>
                    ))}
                </div>
              )}
              {group && <DataNote>{uiText.liveFigmaConversation.groupInviteHint}</DataNote>}
              {(page > 1 || contacts.data?.hasMore) && (
                <div className={uiClass(s.actions)}>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={page <= 1 || contacts.isFetching}
                    onClick={() => setPage(page - 1)}
                  >
                    {uiText.text_88e65319d694}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={!contacts.data?.hasMore || contacts.isFetching}
                    onClick={() => setPage(page + 1)}
                  >
                    {uiText.text_12ca1a58c6ca}
                  </Button>
                </div>
              )}
            </section>
          )}
          {!!error &&
            (error instanceof ApiError ? (
              <ErrorState error={error} />
            ) : (
              <p className={uiClass('field-error')} role="alert">
                {error instanceof Error ? error.message : uiText.text_ee786ae11865}
              </p>
            ))}
          {frozen && <p className={uiClass(s.muted)}>{uiText.text_ca7549e86e0e}</p>}
        </>
      )}
    </ProductPage>
  );
}

function PickerNavigation({ from, focusContacts }: { from: string; focusContacts: () => void }) {
  const { t } = useI18n();
  const returnQuery = new URLSearchParams({ from });
  const icon = <FileText size={22} />;
  return (
    <nav aria-label={t('nav.messages')}>
      <div className={d.pickerRailTitle}>{t('nav.messages')}</div>
      <div className={d.pickerRailLead}>
        <span>
          <FigmaIcon name="tab-messages" size={24} navigationState="selected" />
        </span>
        {t('nav.messages')}
      </div>
      <DataList className={d.pickerRailLinks}>
        <DataRow title={t('messages.inboxDestination')} href={from} icon={icon} />
        <DataRow
          title={t('client.officialSpaces')}
          href="/personal/messages?view=official"
          icon={icon}
        />
        <DataRow title={t('client.contacts')} onClick={focusContacts} icon={icon} />
        <DataRow
          title={t('messages.inboxFolders')}
          href={'/personal/messages/folders?' + returnQuery}
          icon={icon}
        />
        <DataRow
          title={t('messages.inboxArchive')}
          href="/personal/messages?filter=Archived"
          icon={icon}
        />
      </DataList>
    </nav>
  );
}

/** Only saved account contacts are searched here; public usernames stay in MSG-02. */
function NewMessage() {
  const uiText = useInterfaceCopy(interfaceCopyForNewMessage1);
  const { t, direction } = useI18n();

  const { session, call } = usePersonal();
  const router = useRouter(),
    search = useSearchParams();
  const cache = useQueryClient();
  const [picker, setPicker, ready] = useViewState(
    'makan:draft:new-message:' + session.user.id,
    { draft: '', query: '', page: 1 },
    (value): value is { draft: string; query: string; page: number } => {
      if (!value || typeof value !== 'object') return false;
      const item = value as Record<string, unknown>;
      return (
        typeof item.draft === 'string' &&
        item.draft.length <= 100 &&
        typeof item.query === 'string' &&
        item.query.length <= 100 &&
        typeof item.page === 'number' &&
        Number.isInteger(item.page) &&
        item.page > 0
      );
    },
  );
  const searchInput = useRef<HTMLInputElement>(null);
  const { draft, query, page } = picker;
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  const lock = useRef(false);
  const [deviceContactsOpen, setDeviceContactsOpen] = useState(false);
  const returnPath = messagingReturnPath(search.get('from'));
  const origin = usePageBackTarget(returnPath);
  const fromInbox = inboxReturnPath(search.get('from'));
  const returnToRoom = isMessageRoom(origin.split('?')[0]);
  const from = new URLSearchParams({ from: returnPath });
  const pickerUrl = '/personal/messages/new?kind=direct&' + from;
  const status = usePersonalApi<components['schemas']['MessagingStatusResult']>(
    '/api/v1/me/messaging-status',
  );
  const contacts = usePersonalApi<components['schemas']['UserContactPageResult']>(
    '/api/v1/contacts?' +
      new URLSearchParams({ page: String(page), pageSize: '30', favoritesOnly: 'false', q: query }),
    { enabled: ready },
  );
  const rows = contacts.data?.items
    .map((contact) => ({
      name: contact.savedName || contact.profile.displayName,
      profile: contact.profile,
    }))
    .filter((row) => row.profile.userId !== session.user.id)
    .sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  const canStart = status.data?.allowedActions.some(
    (action) => action === 'CreateDirect' || action === 'CreateDirectWithAuthorizedRelationship',
  );
  async function start(profile: components['schemas']['MessagingPublicProfileResult']) {
    if (lock.current || !canStart) return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const receipt = await startPersonalConversation(call, profile.userId);
      await cache.invalidateQueries({ queryKey: ['personal', session.user.id, 'account'] });
      router.push('/personal/messages/' + receipt.conversationId + '?' + from);
    } catch (cause) {
      setError(cause);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  if (search.get('view') === 'add')
    return (
      <ContactPhoneForm
        onBack={() => router.replace(pickerUrl, { scroll: false })}
        onSaved={async () => {
          await cache.invalidateQueries({
            predicate: (entry) =>
              entry.queryKey[0] === 'personal' &&
              entry.queryKey[1] === session.user.id &&
              entry.queryKey[2] === 'account' &&
              String(entry.queryKey[3]).startsWith('/api/v1/contacts'),
          });
          router.replace(pickerUrl, { scroll: false });
        }}
      />
    );
  const showActions = !query && !draft;
  return (
    <RecipientWorkspace
      navigation={
        <PickerNavigation from={returnPath} focusContacts={() => searchInput.current?.focus()} />
      }
    >
      <ProductPage
        id="MSG-03"
        contentClassName={d.pickerContent}
        title={uiText.v71Ui.newMessage}
        subtitle={uiText.liveFigmaConversation.accountContacts}
        back={returnPath}
        preferBackHref={!!fromInbox && !returnToRoom}
        headerClassName={d.pickerHeader}
        backContent={
          <>
            <ArrowRight size={20} aria-hidden="true" />
            <span className={d.pickerBackCaption} aria-hidden="true">
              {t('common.back')}
            </span>
          </>
        }
        kind="list"
        deep
        contentWidth={560}
        headerTools={
          <Menu.Root dir={direction}>
            <Menu.Trigger asChild>
              <Button variant="ghost" size="icon" aria-label={t('messages.recipientOptions')}>
                <MoreHorizontal size={22} aria-hidden="true" />
              </Button>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content
                className={`${messagingStyles.theme} ${messagingStyles.menu}`}
                align="end"
                sideOffset={4}
              >
                <Menu.Item onSelect={() => setDeviceContactsOpen(true)}>
                  <ContactRound size={20} aria-hidden="true" />
                  {uiText.deviceContacts.title}
                </Menu.Item>
                <Menu.Item asChild>
                  <Link href="/personal/notifications">
                    <Bell size={20} aria-hidden="true" />
                    {t('client.notifications')}
                  </Link>
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        }
      >
        <section
          className={d.recipientPicker}
          data-recipient-picker
          data-show-creation={showActions || undefined}
        >
          <form
            className={d.recipientSearch}
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              setPicker((previous) => ({ ...previous, query: previous.draft.trim(), page: 1 }));
            }}
          >
            <SearchField
              ref={searchInput}
              aria-label={uiText.v71Ui.searchContacts}
              placeholder={t('messages.recipientSearchPlaceholder')}
              showEmptyClear={false}
              value={draft}
              maxLength={100}
              onChange={(event) =>
                setPicker((previous) => ({ ...previous, draft: event.target.value }))
              }
              onClear={() => setPicker({ draft: '', query: '', page: 1 })}
              action={
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  aria-label={uiText.text_3fb47eb71ac7}
                >
                  <Search size={20} aria-hidden="true" />
                </Button>
              }
            />
          </form>
          <div className={d.composeWorkspace}>
            {showActions && (
              <aside className={d.composeTools} aria-label={uiText.v71Ui.newMessage}>
                <NewConversationActions from={returnPath} inPicker />
              </aside>
            )}
            <div className={d.composeContacts}>
              <h2 className={d.contactHeading}>{t('messages.accountContacts')}</h2>
              {!!error && <ErrorState error={error} />}
              {status.isError ? (
                <ErrorState error={status.error} onRetry={() => void status.refetch()} />
              ) : status.data && !canStart ? (
                <p role="status">{messagingNextLabels[status.data.nextAction]}</p>
              ) : null}
              {contacts.isPending ? (
                <LoadingSkeleton />
              ) : contacts.isError ? (
                <ErrorState error={contacts.error} onRetry={() => void contacts.refetch()} />
              ) : !rows?.length ? (
                <>
                  <EmptyState title={uiText.text_c8acf4fa9c84} />
                  <Button variant="outline" asChild>
                    <Link href={pickerUrl + '&view=add'}>
                      <UserPlus size={20} />
                      {uiText.v71Ui.newContact}
                    </Link>
                  </Button>
                </>
              ) : (
                <DataList className={d.contactGroup}>
                  {rows.map((row) => (
                    <DataRow
                      key={row.profile.userId}
                      title={row.name}
                      description={
                        row.profile.username ? (
                          <bdi dir="ltr">@{row.profile.username}</bdi>
                        ) : undefined
                      }
                      copyAlignment="identity"
                      iconClassName={d.recipientAvatar}
                      icon={
                        <ProfileAvatar
                          name={row.name}
                          photo={row.profile.profilePhoto}
                          className={d.recipientAvatar}
                        />
                      }
                      showChevron={false}
                      disabled={busy || !canStart}
                      onClick={() => void start(row.profile)}
                    />
                  ))}
                </DataList>
              )}
              <div className={d.recipientPaging}>
                {page > 1 && (
                  <Button
                    variant="ghost"
                    disabled={contacts.isFetching}
                    onClick={() =>
                      setPicker((previous) => ({ ...previous, page: previous.page - 1 }))
                    }
                  >
                    {uiText.text_88e65319d694}
                  </Button>
                )}
                {contacts.data?.hasMore && (
                  <Button
                    variant="ghost"
                    disabled={contacts.isFetching}
                    onClick={() =>
                      setPicker((previous) => ({ ...previous, page: previous.page + 1 }))
                    }
                  >
                    {uiText.text_12e9b2eceeab}
                  </Button>
                )}
              </div>
            </div>
          </div>
          {deviceContactsOpen && (
            <DeviceContactsDialog
              onClose={() => setDeviceContactsOpen(false)}
              onAddManually={() => router.push(pickerUrl + '&view=add')}
            />
          )}
        </section>
      </ProductPage>
    </RecipientWorkspace>
  );
}
