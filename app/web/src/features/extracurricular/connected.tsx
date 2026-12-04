'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import { Input as NativeInput, Textarea as NativeTextarea } from '@/components/ui/input';

import { ActivityRow } from '@/components/ui/activity-row';
import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useId, useRef, useState } from 'react';
import { useAutosizeTextarea } from '@/components/hooks/use-autosize-textarea';
import { Bot, UsersRound, Link2, Plus } from '@/components/ui/icons';
import { FigmaIcon } from '@/components/ui/figma-icon';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from '@/features/personal/provider';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button, buttonClass } from '@/components/ui/button';
import { ApiError } from '@/lib/api/errors';
import { resolvePersonInput } from '@/features/personal/messaging/directory';
import { draftPrefix } from '@/lib/draft-storage';
import { useClassViewState } from './frame';
import { Field, Pager } from '@/features/personal/school/shared';
import { ConnectionNotice } from '@/components/ui/connection-notice';

import { useClassCommand } from './use-class-command';
import { requestInput, validRequest, requestApi } from './api-model';

import { PageLead } from '@/components/ui/page-lead';
import { StaticConnectedFrame, useFrameActions, FrameNotice } from './frame';
import { emptyClassDraft, validateClassDraft, type ClassDraft } from './model';
import { ProductPage } from '@/components/layout/product-page';
import { DataField, DataNote, DataList, DataRow } from '@/components/ui/data-list';
import wizard from './formation-wizard.module.css';
import appearance from './connected.module.css';
import { ViewTabs } from '@/components/ui/tabs';
import { useSearchParams } from 'next/navigation';
import { ScopedSearchPanel, ScopedSearchAction } from '@/components/ui/scoped-search';
import * as defaultInterfaceCopy from '@/content/fa';
// Domain pages load when their route/tab is opened, rather than with the class list.
const FormationList = dynamic(() => import('./formation').then((m) => m.FormationList), {
  loading: () => <LoadingSkeleton />,
});
const FormationDetail = dynamic(() => import('./formation').then((m) => m.FormationDetail), {
  loading: () => <LoadingSkeleton />,
});
const ClassOverview = dynamic(() => import('./class-management').then((m) => m.ClassOverview), {
  loading: () => <LoadingSkeleton />,
});
const ClassInvitationList = dynamic(
  () => import('./class-management').then((m) => m.ClassInvitationList),
  { loading: () => <LoadingSkeleton /> },
);
const ClassManagement = dynamic(() => import('./class-management').then((m) => m.ClassManagement), {
  loading: () => <LoadingSkeleton />,
});
const IndependentLearning = dynamic(() => import('./learning').then((m) => m.IndependentLearning), {
  loading: () => <LoadingSkeleton />,
});
const interfaceCopyForExtracurricularHome = {
  navigation_extracurricular: defaultInterfaceCopy.navigation_extracurricular,
  text_00d537cc94bc: defaultInterfaceCopy.text_00d537cc94bc,
  text_15270886eadd: defaultInterfaceCopy.text_15270886eadd,
  text_2d5123fde88c: defaultInterfaceCopy.text_2d5123fde88c,
  text_35c84a68f506: defaultInterfaceCopy.text_35c84a68f506,
  text_410c47c7f8b7: defaultInterfaceCopy.text_410c47c7f8b7,
  text_4a9ad5d23452: defaultInterfaceCopy.text_4a9ad5d23452,
  text_512b7d535f79: defaultInterfaceCopy.text_512b7d535f79,
  text_740e6f513649: defaultInterfaceCopy.text_740e6f513649,
  text_74c3aeacf724: defaultInterfaceCopy.text_74c3aeacf724,
  text_763a7141dfea: defaultInterfaceCopy.text_763a7141dfea,
  text_7c552fd97407: defaultInterfaceCopy.text_7c552fd97407,
  text_7c61d113156b: defaultInterfaceCopy.text_7c61d113156b,
  text_7c8abbb43e1e: defaultInterfaceCopy.text_7c8abbb43e1e,
  text_80516c4adbbe: defaultInterfaceCopy.text_80516c4adbbe,
  text_80c38e90f3ff: defaultInterfaceCopy.text_80c38e90f3ff,
  text_8a15f3eba711: defaultInterfaceCopy.text_8a15f3eba711,
  text_9c0bec309b99: defaultInterfaceCopy.text_9c0bec309b99,
  text_9defd77e1a5d: defaultInterfaceCopy.text_9defd77e1a5d,
  text_ae57af37bd8e: defaultInterfaceCopy.text_ae57af37bd8e,
  text_d034f3bcfe7f: defaultInterfaceCopy.text_d034f3bcfe7f,
  text_d047c7316e02: defaultInterfaceCopy.text_d047c7316e02,
  text_d8fc6a9ac464: defaultInterfaceCopy.text_d8fc6a9ac464,
  text_e33b10d290c6: defaultInterfaceCopy.text_e33b10d290c6,
  text_f025323df559: defaultInterfaceCopy.text_f025323df559,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForClassRequestWizard1 = {
  serverAlignedUi: defaultInterfaceCopy.serverAlignedUi,
  text_3a6f00dc84e1: defaultInterfaceCopy.text_3a6f00dc84e1,
  text_56bfaedd15bf: defaultInterfaceCopy.text_56bfaedd15bf,
  text_7701570756c1: defaultInterfaceCopy.text_7701570756c1,
  text_b7a54e700d6f: defaultInterfaceCopy.text_b7a54e700d6f,
  v5Product: defaultInterfaceCopy.v5Product,
};
const interfaceCopyForClassRequestWizard2 = { integration80c: defaultInterfaceCopy.integration80c };
const interfaceCopyForClassLifecyclePending3 = {
  text_a0d568059d0c: defaultInterfaceCopy.text_a0d568059d0c,
  text_ac06972caa41: defaultInterfaceCopy.text_ac06972caa41,
  text_d896a143e687: defaultInterfaceCopy.text_d896a143e687,
};

const base = '/personal/extracurricular';
function useClassDraft() {
  const { session } = usePersonal(),
    key = draftPrefix + 'extracurricular:' + session.user.id;
  const [draft, setDraft] = useState(() => emptyClassDraft(session.user.id)),
    [loaded, setLoaded] = useState(false),
    [storageIssue, setStorageIssue] = useState('');
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (saved?.version === 1 && saved.draft && typeof saved.draft.title === 'string')
        setDraft({
          ...emptyClassDraft(session.user.id),
          ...saved.draft,
          managerUserId: session.user.id,
        });
    } catch {
      setStorageIssue(uiText.text_57716070bbf6);
    }
    setLoaded(true);
  }, [key, session.user.id]);
  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ version: 1, draft }));
      setStorageIssue('');
    } catch {
      setStorageIssue(uiText.text_90b8655d7cce);
    }
  }, [draft, key, loaded]);
  return { draft, setDraft, loaded, storageIssue };
}
export function ExtracurricularHome() {
  const { t: copy } = useI18n();
  const uiText = useInterfaceCopy(interfaceCopyForExtracurricularHome);

  const params = useSearchParams();
  const tab =
    params.get('tab') === 'requests'
      ? 'requests'
      : params.get('tab') === 'invitations'
        ? 'invitations'
        : 'classes';
  function changeTab(value: 'classes' | 'requests' | 'invitations') {
    const next = new URLSearchParams(params);
    next.set('tab', value);
    window.history.replaceState(null, '', base + '?' + next);
  }
  const [page, setPage] = useState(1);
  const query = usePersonalApi<components['schemas']['PersonalClassPageOfPersonalClassDto']>(
    `/api/v1/personal-classes/page?page=${page}&pageSize=30`,
  );
  const invitations = usePersonalApi<
    components['schemas']['PersonalClassPageOfPersonalClassInvitationDto']
  >('/api/v1/personal-classes/invitations/page?page=1&pageSize=30');
  const { draft } = useClassDraft(),
    { session } = usePersonal();
  const memory =
    draftPrefix + 'view:' + session.user.id + ':' + session.revision + ':extracurricular:';
  const [search, setSearch] = useClassViewState(
      memory + 'search',
      '',
      (v): v is string => typeof v === 'string' && v.length <= 200,
    ),
    [filter, setFilter] = useClassViewState(
      memory + 'filter',
      uiText.text_15270886eadd,
      (v): v is string =>
        typeof v === 'string' &&
        [uiText.text_15270886eadd, uiText.text_740e6f513649, uiText.text_512b7d535f79].includes(v),
    );
  const staleClasses =
    query.isError &&
    !!query.data &&
    query.error instanceof ApiError &&
    (query.error.status === 0 || query.error.status >= 500);
  const visibleClasses = query.isSuccess || staleClasses ? query.data : undefined;
  const items = (visibleClasses?.items ?? []).filter(
    (value) =>
      (params.get('filter') !== 'archived' || value.archived) &&
      value.title.includes(search.trim()) &&
      (filter === uiText.text_15270886eadd ||
        (filter === uiText.text_512b7d535f79
          ? value.managerUserId === session.user.id
          : value.managerUserId !== session.user.id)),
  );
  const id = query.data?.items.length ? 'MK-11' : 'MK-10';
  const archived = tab === 'classes' && params.get('filter') === 'archived';
  if (archived) {
    const archivedClasses = (query.data?.items ?? []).filter((c) => c.archived);
    return (
      <StaticConnectedFrame
        id="EXC15"
        title={copy('sectionNav.archived')}
        back={base}
        kind="list"
        actions={
          <Button asChild>
            <Link href={base}>{copy('sectionNav.backExtra')}</Link>
          </Button>
        }
      >
        <PageLead
          variant="form"
          title={copy('sectionNav.archived')}
          description={copy('sectionNav.archivedHint')}
        />
        {query.isPending ? (
          <LoadingSkeleton />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            {archivedClasses.length ? (
              <div>
                {archivedClasses.map((c) => (
                  <ActivityRow
                    key={c.id}
                    title={c.title}
                    meta={copy('sectionNav.archive')}
                    href={`${base}/classes/${c.id}`}
                  />
                ))}
              </div>
            ) : (
              <p>{copy('sectionNav.noArchived')}</p>
            )}
            {query.data && (page > 1 || query.data.totalCount > query.data.pageSize) && (
              <Pager
                page={page}
                size={query.data.pageSize}
                total={query.data.totalCount}
                onChange={setPage}
              />
            )}
          </>
        )}
      </StaticConnectedFrame>
    );
  }
  const body = (
    <>
      <ScopedSearchPanel
        scope="extra"
        title={copy('scopedSearch.extraTitle')}
        context={copy('scopedSearch.extraContext')}
        value={search}
        onChange={setSearch}
        maxLength={200}
        classHref={query.isSuccess && items[0] ? base + '/classes/' + items[0].id : undefined}
      >
        {!!visibleClasses?.items.length && (
          <div
            className={appearance.filters}
            data-ui="filters"
            role="group"
            aria-label={uiText.text_80c38e90f3ff}
          >
            {[uiText.text_15270886eadd, uiText.text_512b7d535f79, uiText.text_740e6f513649].map(
              (name) => (
                <button
                  key={name}
                  className={filter === name ? appearance.activeFilter : undefined}
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                >
                  {copy(
                    name === uiText.text_15270886eadd
                      ? 'extra.filters.all'
                      : name === uiText.text_512b7d535f79
                        ? 'extra.filters.managed'
                        : 'extra.filters.joined',
                  )}
                </button>
              ),
            )}
          </div>
        )}
        {query.isPending ? (
          <LoadingSkeleton />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <p role="status" aria-live="polite">
              {copy('scopedSearch.results', { count: items.length.toLocaleString('fa-IR') })}
            </p>
            {items.length ? (
              <DataList variant="separated">
                {items.map((value) => (
                  <DataRow
                    key={value.id}
                    href={`${base}/classes/${value.id}`}
                    title={value.title}
                  />
                ))}
              </DataList>
            ) : (
              <p>{copy('scopedSearch.noResults')}</p>
            )}
          </>
        )}
      </ScopedSearchPanel>
      {query.isError ? (
        <ErrorState
          error={query.error}
          staleDataAt={staleClasses ? new Date(query.dataUpdatedAt).toISOString() : undefined}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <ConnectionNotice cached={!!query.data} onRetry={() => void query.refetch()} />
      )}
      {query.isPending ? (
        <LoadingSkeleton />
      ) : !visibleClasses ? null : (
        <>
          <PageLead
            className={appearance.lead}
            title={copy('client.independentClasses')}
            description={copy('client.independentHint')}
          />
          <h2 className={appearance.sectionTitle}>{uiText.text_7c61d113156b}</h2>
          {!items.length ? (
            <div className={uiClass('empty')}>
              <div className={uiClass('empty-mark')}>
                <UsersRound />
              </div>
              <h3>
                {search
                  ? uiText.text_4a9ad5d23452
                  : visibleClasses?.items.length
                    ? uiText.text_00d537cc94bc
                    : uiText.v5Product.extraEmptyTitle}
              </h3>
              <p>{search ? uiText.text_e33b10d290c6 : uiText.v5Product.extraEmptyDescription}</p>
              {search && (
                <button
                  className={uiClass(buttonClass('btn secondary'))}
                  onClick={() => setSearch('')}
                >
                  {uiText.text_35c84a68f506}
                </button>
              )}
            </div>
          ) : (
            <div className={appearance.classGrid}>
              {items.map((value) => (
                <div key={value.id}>
                  <div className={appearance.classCard}>
                    <div className={appearance.classIdentity}>
                      <span className={appearance.classSymbol} aria-hidden="true">
                        <Bot size={24} />
                      </span>
                      <div>
                        <Link
                          className={appearance.classTitle}
                          href={`${base}/classes/${value.id}`}
                        >
                          <h3>{value.title}</h3>
                        </Link>
                        <span className={appearance.classRole}>
                          {value.managerUserId === session.user.id
                            ? uiText.text_d047c7316e02
                            : uiText.text_740e6f513649}
                        </span>
                      </div>
                      {value.archived && (
                        <span className={uiClass('badge neutral')}>{uiText.text_9defd77e1a5d}</span>
                      )}
                    </div>
                    <p>
                      {copy(
                        value.managerUserId === session.user.id
                          ? 'extra.managerHint'
                          : 'extra.memberHint',
                      )}
                    </p>
                    <Link
                      className={uiClass(
                        buttonClass('button button-outline'),
                        appearance.classEnter,
                      )}
                      href={`${base}/classes/${value.id}`}
                    >
                      {copy('client.viewClass')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          {query.data && items.length > 0 && (query.data.totalCount > 30 || page > 1) && (
            <Pager page={page} total={query.data.totalCount} onChange={setPage} />
          )}
          <Link className={appearance.requestCard} href={`${base}/requests/new?step=details`}>
            <span className={appearance.classSymbol} aria-hidden="true">
              <Plus size={24} />
            </span>
            <div>
              <h2>{copy('client.classRequestTitle')}</h2>
              <p>{copy('client.classRequestHint')}</p>
            </div>
          </Link>
          {
            <DataList variant="separated" className={appearance.homeLinks}>
              <DataRow
                href={`${base}?tab=requests`}
                title={uiText.text_7c552fd97407}
                description={draft.title ? uiText.text_d8fc6a9ac464 : uiText.text_f025323df559}
                icon={<FigmaIcon name="file-text" size={24} />}
                end={
                  draft.title ? (
                    <span className={uiClass('badge warn')}>{uiText.text_410c47c7f8b7}</span>
                  ) : undefined
                }
              />
              <DataRow
                href={`${base}?tab=invitations`}
                title={uiText.text_ae57af37bd8e}
                description={
                  invitations.isPending
                    ? uiText.text_80516c4adbbe
                    : invitations.isError
                      ? uiText.text_9c0bec309b99
                      : uiText.text_7c8abbb43e1e
                }
                icon={<FigmaIcon name="mail" size={24} />}
                end={
                  invitations.data?.items.some((item) => item.status === 'Pending') ? (
                    <span className={uiClass('badge')}>
                      {invitations.data.items
                        .filter((item) => item.status === 'Pending')
                        .length.toLocaleString('fa-IR')}
                    </span>
                  ) : undefined
                }
              />
            </DataList>
          }
          {!visibleClasses?.items.length && (
            <section className={uiClass('card flex')}>
              <Link2 size={24} />
              <div className={uiClass('grow')}>
                <p>{uiText.v5Product.extraInviteHint}</p>
                <small className={uiClass('muted')}>
                  {uiText.v5Product.extraInviteDescription}
                </small>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
  return (
    <StaticConnectedFrame
      id={id}
      primary
      classHome={tab === 'classes'}
      leading={tab === 'classes' ? <ScopedSearchAction scope="extra" /> : undefined}
      headerTools={
        tab === 'classes' ? (
          <>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`${base}/requests/new?step=details`} aria-label={copy('extra.request')}>
                <Plus size={22} />
              </Link>
            </Button>
          </>
        ) : undefined
      }
      title={uiText.navigation_extracurricular}
      subtitle={uiText.text_d034f3bcfe7f}
      back="/personal/education"
    >
      {tab !== 'classes' && (
        <ViewTabs
          value={tab}
          onChange={changeTab}
          prefix="extra"
          label={uiText.navigation_extracurricular}
          className={appearance.tabs}
          items={[
            { value: 'classes', label: uiText.text_7c61d113156b },
            { value: 'requests', label: uiText.v5Product.extraTabRequests },
            { value: 'invitations', label: uiText.v5Product.extraTabInvites },
          ]}
        />
      )}
      <section
        role={tab === 'classes' ? 'region' : 'tabpanel'}
        id={`extra-panel-${tab}`}
        aria-label={tab === 'classes' ? uiText.navigation_extracurricular : undefined}
        aria-labelledby={tab === 'classes' ? undefined : `extra-tab-${tab}`}
        className={uiClass(appearance.body, tab === 'classes' && appearance.classHome)}
      >
        {tab === 'requests' ? (
          <FormationList embedded />
        ) : tab === 'invitations' ? (
          <ClassInvitationList embedded />
        ) : (
          body
        )}
      </section>
    </StaticConnectedFrame>
  );
}
export function ClassRequestWizard({ step = 'details' }: { step?: string }) {
  const { t, locale } = useI18n();
  const capacityHelpId = useId();
  const uiText = useInterfaceCopy(interfaceCopyForClassRequestWizard1);
  const { integration80c: integrationCopy } = useInterfaceCopy(interfaceCopyForClassRequestWizard2);

  const frame = useFrameActions(),
    { draft, setDraft, loaded, storageIssue } = useClassDraft();
  const subjectElement = useRef<HTMLTextAreaElement | null>(null);
  const descriptionElement = useRef<HTMLTextAreaElement | null>(null);
  const subjectRef = useAutosizeTextarea(subjectElement, draft.subject);
  const descriptionRef = useAutosizeTextarea(descriptionElement, draft.description);
  const command = useClassCommand('formation-create');
  const submission = useClassCommand('formation-submit');
  const { call, session } = usePersonal();
  const receiptKey = draftPrefix + 'formation-receipt:' + session.user.id;
  const [createdId, setCreatedId, receiptReady] = useClassViewState<string | null>(
    receiptKey,
    null,
    (value): value is string | null =>
      value === null ||
      (typeof value === 'string' &&
        /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value)),
  );
  const flowLock = useRef(false);
  const busy = command.busy || submission.busy;
  const [teacherOpen, setTeacherOpen] = useState(false),
    [teacherInput, setTeacherInput] = useState(''),
    [teacherBusy, setTeacherBusy] = useState(false),
    [teacherError, setTeacherError] = useState<unknown>();
  const [errors, setErrors] = useState<Partial<Record<keyof ClassDraft, string>>>({});
  const copy = uiText.v5Product,
    v9 = uiText.serverAlignedUi;
  // The retired audience URL opens details; manager/teacher choices have their own step.
  const review = step === 'review';
  const management = step === 'management';
  const currentStep = review ? 2 : management ? 1 : 0;
  const pageTitle = t(
    review
      ? 'client.classReviewTitle'
      : management
        ? 'client.classManagerTitle'
        : 'client.classRequestTitle',
  );
  function change<K extends keyof ClassDraft>(key: K, value: ClassDraft[K]) {
    setDraft((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: '' }));
  }
  async function saveRequest(sendForReview = false) {
    if (flowLock.current || !receiptReady || !draft.acceptedRules) return;
    const details = requestInput(draft);
    if (!validRequest(details)) {
      frame.setNotice(integrationCopy.incomplete);
      return;
    }
    flowLock.current = true;
    try {
      // Recover a known server draft before creating anything else after an uncertain submission.
      const result = createdId
        ? await command.run<components['schemas']['PersonalClassRequestDto']>(
            `${requestApi}/${createdId}`,
            undefined,
            { method: 'GET' },
          )
        : await command.run<components['schemas']['PersonalClassRequestDto']>(
            requestApi,
            { details },
            { idempotent: true },
          );
      if (!result) return;
      const saved = result.value;
      if (sendForReview && saved.status === 'Draft' && saved.capabilities.canSubmit) {
        // Persist the acknowledged creation before Submit. Submit accepts only expectedVersion,
        // not a fabricated clientOperationId; a lost ACK is reconciled by GET on the next click.
        try {
          sessionStorage.setItem(receiptKey, JSON.stringify(saved.id));
          setCreatedId(saved.id);
        } catch {
          frame.router.push(`${base}/requests/${saved.id}`);
          return;
        }
        const submitted = await submission.run<components['schemas']['PersonalClassRequestDto']>(
          `${requestApi}/${saved.id}/submit`,
          { expectedVersion: saved.version },
          { reconcileOnError: true, acceptResult: (value) => value.id === saved.id },
        );
        if (!submitted) return;
      }
      try {
        sessionStorage.removeItem(receiptKey);
      } catch {}
      setCreatedId(null);
      frame.router.push(`${base}/requests/${saved.id}`);
    } finally {
      flowLock.current = false;
    }
  }
  function submit(form: HTMLFormElement) {
    if (busy || flowLock.current) return;
    const issues = validateClassDraft(
      draft,
      review ? 'review' : management ? 'management' : 'details',
    );
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (review) void saveRequest(true);
    else frame.router.push(`${base}/requests/new?step=${management ? 'review' : 'management'}`);
  }
  if (!loaded || !receiptReady)
    return (
      <div className={uiClass('bootstrap')}>
        <LoadingSkeleton />
      </div>
    );
  return (
    <>
      <ProductPage
        id={review ? 'MK-16' : management ? 'MK-15' : 'MK-13'}
        headerTools={<></>}
        desktopActionPlacement="footer"
        title={pageTitle}
        subtitle={copy.requestActiveAccounts}
        back={
          review
            ? `${base}/requests/new?step=management`
            : management
              ? `${base}/requests/new?step=details`
              : base + '/requests'
        }
        deep
        kind="form"
        contentClassName={wizard.content}
        actionsVariant="canvas"
        context={
          review ? undefined : (
            <>
              <h3>{v9.requestBeforeSend}</h3>
              <p>{copy.requestManagerPolicy}</p>
              <p>{copy.requestTeacherPolicy}</p>
              <p>{copy.requestSubmissionPolicy}</p>
            </>
          )
        }
        actions={
          <>
            <Button
              type="submit"
              disabled={busy || (review && !draft.acceptedRules)}
              aria-busy={busy}
            >
              {review
                ? copy.requestSubmitReview
                : t(management ? 'client.classReviewNext' : 'client.classManagerNext')}
            </Button>
            {review && (
              <Button
                type="button"
                variant="outline"
                disabled={busy || !draft.acceptedRules}
                onClick={() => void saveRequest()}
              >
                {integrationCopy.draft}
              </Button>
            )}
          </>
        }
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
      >
        <PageLead
          variant="form"
          title={pageTitle}
          description={t('client.classRequestStep', {
            step: (currentStep + 1).toLocaleString(locale),
            total: (3).toLocaleString(locale),
            label: review
              ? draft.title
              : t(management ? 'client.classManagerStep' : 'client.classDetailsStep'),
          })}
        />
        {!review && (
          <ol className={wizard.steps} aria-label={v9.classRequest}>
            {copy.formationSteps.map((label, index) => (
              <li
                key={label}
                aria-current={currentStep === index ? 'step' : undefined}
                className={
                  currentStep > index
                    ? wizard.done
                    : currentStep === index
                      ? wizard.current
                      : undefined
                }
              >
                <b>{label}</b>
              </li>
            ))}
          </ol>
        )}
        {createdId && <DataNote>{copy.requestReconcileDraft}</DataNote>}
        {!review ? (
          <>
            <section>
              <div className={wizard.formGrid}>
                {!management && (
                  <>
                    <DataField
                      label={copy.requestClassTitle}
                      hintPlacement="label"
                      hint={
                        <span className={wizard.counter}>
                          {draft.title.length.toLocaleString('fa-IR')}
                          {v9.titleCounterLimit}
                        </span>
                      }
                      error={errors.title}
                    >
                      <NativeInput
                        name="title"
                        aria-required="true"
                        value={draft.title}
                        maxLength={200}
                        disabled={busy || !!createdId}
                        onChange={(e) => change('title', e.target.value)}
                      />
                    </DataField>
                    <DataField
                      label={v9.requestPurpose}
                      hintPlacement="label"
                      hint={
                        <span className={wizard.counter}>
                          {draft.subject.length.toLocaleString('fa-IR')}
                          {v9.purposeCounterLimit}
                        </span>
                      }
                      error={errors.subject}
                    >
                      <NativeTextarea
                        ref={subjectRef}
                        className={wizard.longField}
                        name="subject"
                        rows={1}
                        value={draft.subject}
                        maxLength={2000}
                        disabled={busy || !!createdId}
                        aria-required="true"
                        placeholder={v9.requestPurposeHint}
                        onChange={(e) => change('subject', e.target.value)}
                      />
                    </DataField>
                    <DataField label={uiText.text_3a6f00dc84e1} error={errors.capacity}>
                      <NativeInput
                        name="capacity"
                        inputMode="numeric"
                        value={draft.capacity}
                        disabled={busy || !!createdId}
                        aria-required="true"
                        aria-describedby={capacityHelpId}
                        onChange={(e) => change('capacity', e.target.value)}
                      />
                    </DataField>
                    <DataField
                      label={v9.requestDescription}
                      hintPlacement="label"
                      hint={
                        <span className={wizard.counter}>
                          {draft.description.length.toLocaleString('fa-IR')}
                          {v9.descriptionCounterLimit}
                        </span>
                      }
                      error={errors.description}
                    >
                      <NativeTextarea
                        ref={descriptionRef}
                        className={wizard.longField}
                        name="description"
                        rows={1}
                        value={draft.description}
                        maxLength={4000}
                        disabled={busy || !!createdId}
                        onChange={(e) => change('description', e.target.value)}
                      />
                    </DataField>
                  </>
                )}
                {management && (
                  <>
                    <DataField label={v9.requestManager}>
                      <NativeInput value={frame.name} readOnly />
                    </DataField>
                    <fieldset className={wizard.choiceGroup}>
                      <legend>{v9.requestTeacher}</legend>
                      <label className={uiClass('v4-check')}>
                        <NativeInput
                          type="radio"
                          name="teacher"
                          checked={!draft.teacherUserId}
                          disabled={busy}
                          onChange={() => change('teacherUserId', '')}
                        />
                        <span>{copy.requestWithoutTeacher}</span>
                      </label>
                      <label className={uiClass('v4-check')}>
                        <NativeInput
                          type="radio"
                          name="teacher"
                          checked={!!draft.teacherUserId}
                          disabled={busy}
                          onChange={() => {
                            setTeacherError(undefined);
                            setTeacherOpen(true);
                          }}
                        />
                        <span>{copy.requestProposeTeacher}</span>
                      </label>
                    </fieldset>
                  </>
                )}
              </div>
            </section>
            <details className={wizard.help}>
              <summary>{t('client.classRequestHelp')}</summary>
              <p>{copy.requestSubmissionPolicy}</p>
              <p>{management ? v9.requestManagerHint : copy.requestManagerPolicy}</p>
              <p>{copy.requestTeacherPolicy}</p>
              {!management && <p id={capacityHelpId}>{copy.requestCapacityHint}</p>}
            </details>
          </>
        ) : (
          <>
            <section className={wizard.review}>
              <dl className={wizard.reviewDetails}>
                {[
                  [copy.requestClassTitle, draft.title],
                  [copy.requestManager, frame.name],
                  [
                    copy.requestTeacher,
                    draft.teacherUserId ? uiText.text_b7a54e700d6f : copy.requestWithoutTeacher,
                  ],
                  [uiText.text_3a6f00dc84e1, draft.capacity + uiText.text_56bfaedd15bf],
                  [v9.requestPurpose, draft.subject],
                  ...(draft.description ? [[v9.requestDescription, draft.description]] : []),
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <DataRow
                title={uiText.text_7701570756c1}
                description={t('client.classEditHint')}
                href={`${base}/requests/new?step=details`}
              />
            </section>
            <label className={uiClass('v4-check')}>
              <NativeInput
                type="checkbox"
                name="acceptedRules"
                checked={draft.acceptedRules}
                disabled={busy}
                onChange={(e) => change('acceptedRules', e.target.checked)}
              />
              <span>{copy.requestAcceptRules}</span>
            </label>
            <p className={wizard.policy}>{integrationCopy.formationHint}</p>
            {command.feedback}
            {submission.feedback}
            {createdId && (
              <Link className={uiClass('text-action')} href={`${base}/requests/${createdId}`}>
                {copy.requestSavedDraft}
              </Link>
            )}
          </>
        )}
        {storageIssue && (
          <p className={uiClass('field-error')} role="alert">
            {storageIssue}
          </p>
        )}
      </ProductPage>
      <FrameNotice message={frame.notice} close={() => frame.setNotice('')} />
      <Dialog open={teacherOpen} onOpenChange={setTeacherOpen}>
        <DialogContent title={integrationCopy.chooseTeacher}>
          <form
            className={uiClass('stack')}
            onSubmit={async (event) => {
              event.preventDefault();
              if (teacherBusy) return;
              setTeacherBusy(true);
              setTeacherError(undefined);
              try {
                const result = await call<components['schemas']['PeopleResolveResult']>(
                  '/api/v1/people/resolve',
                  { method: 'POST', body: JSON.stringify(resolvePersonInput(teacherInput)) },
                );
                if (!result.isDiscoverable || !result.profile) throw new ApiError(404);
                setDraft((old) => ({ ...old, teacherUserId: result.profile!.userId }));
                setTeacherOpen(false);
              } catch (error) {
                setTeacherError(error);
              } finally {
                setTeacherBusy(false);
              }
            }}
          >
            <p>{integrationCopy.teacherProposal}</p>
            <Field label={integrationCopy.target}>
              <NativeInput
                required
                value={teacherInput}
                onChange={(event) => setTeacherInput(event.target.value)}
              />
            </Field>
            <div data-dialog-actions>
              <Button disabled={teacherBusy}>{integrationCopy.chooseTeacher}</Button>
            </div>
            {!!teacherError && <ErrorState error={teacherError} />}
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function FormationRequests() {
  return <FormationList />;
}
export function ConnectedClassDetail({ id }: { id: string }) {
  return <ClassOverview id={id} />;
}
export function ConnectedClassInvitations() {
  return <ClassInvitationList />;
}
export function ClassLifecyclePending({ screen = 'MK-20' }: { screen?: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForClassLifecyclePending3);

  return (
    <StaticConnectedFrame id={screen} title={uiText.text_a0d568059d0c}>
      <div className={uiClass('alert warn')}>{uiText.text_d896a143e687}</div>
      <Link className={uiClass(buttonClass('btn secondary'))} href={base}>
        {uiText.text_ac06972caa41}
      </Link>
    </StaticConnectedFrame>
  );
}
export function ExtracurricularRoute({ section, step }: { section: string[]; step?: string }) {
  const [area, id, action] = section;
  if (area === 'requests' && id === 'new') return <ClassRequestWizard step={step} />;
  if (area === 'requests' && !id) return <FormationRequests />;
  if (area === 'invitations' && !id) return <ConnectedClassInvitations />;
  if (area === 'classes' && id && !action) return <ConnectedClassDetail id={id} />;
  if (area === 'requests' && id) return <FormationDetail id={id} editing={action === 'edit'} />;
  if (area === 'invitations' && id) return <ClassInvitationList id={id} />;
  if (area === 'join') return <ClassManagement id={id} section="join" />;
  if (
    area === 'classes' &&
    ['learning', 'assignments', 'exams', 'submissions', 'exam-submissions', 'evaluations'].includes(
      action,
    )
  )
    return <IndependentLearning classId={id} section={section.slice(2)} />;
  if (area === 'classes' && id)
    return <ClassManagement id={id} section={action} memberId={section[3]} />;
  const screen =
    area === 'requests'
      ? 'MK-18'
      : area === 'invitations'
        ? 'MK-27'
        : area === 'join'
          ? 'MK-28'
          : action === 'members'
            ? section[3]
              ? 'MK-31'
              : 'MK-30'
            : action === 'requests'
              ? 'MK-29'
              : action === 'invite'
                ? 'MK-26'
                : action === 'learning'
                  ? 'MK-44'
                  : action === 'assignments'
                    ? 'MK-45'
                    : action === 'exams'
                      ? 'MK-66'
                      : action === 'info'
                        ? 'MK-34'
                        : action === 'group'
                          ? 'MK-32'
                          : action === 'channel'
                            ? 'MK-33'
                            : action === 'archive'
                              ? 'MK-25'
                              : action === 'edit'
                                ? 'MK-55'
                                : 'MK-20';
  return <ClassLifecyclePending screen={screen} />;
}
