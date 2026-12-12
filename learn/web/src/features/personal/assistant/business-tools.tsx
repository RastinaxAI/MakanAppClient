'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import {
  Select as NativeSelect,
  Textarea as NativeTextarea,
  Input as NativeInput,
} from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, Search, Sparkles } from '@/components/ui/icons';
import { PageLead } from '@/components/ui/page-lead';
import type { components } from '@/generated/api/schema';

import { Button } from '@/components/ui/button';
import { AssistantResetAction } from './inline-confirmation';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useViewState } from '@/components/hooks/use-view-state';
import { usePersonal, usePersonalApi } from '../provider';
import { useAuthorizedChildren } from '../school/use-authorized-children';
import { ChildSelector } from '../school/child-selector';
import { ApiError } from '@/lib/api/errors';
import { AssistantResult } from './result';
import { useAssistantRequest } from './use-assistant-request';
import { businessOperations, sourceVersions, type AiPayer, type BusinessOperation } from './model';
import { useAssistantSources, type AssistantSourceChoice } from '../sources/assistant-connection';
import type { SourceCatalogNavigation } from '../sources/catalog';
import appearance from './workspace.module.css';
import { AssistantPayer, useAssistantPolicy } from './payer';

import { contextSignature } from '@/lib/client-surface';
import { checkAssistantQuota } from './preflight';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssistantBusinessStudio = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v103Ui: defaultInterfaceCopy.v103Ui,
};
const interfaceCopyForAssistantRetrievalTool1 = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v103Ui: defaultInterfaceCopy.v103Ui,
};
const interfaceCopyForBusinessForm3 = { aiIntegration: defaultInterfaceCopy.aiIntegration };

type S = components['schemas'];
const SourceCatalog = dynamic(
  () => import('../sources/catalog').then((module) => module.SourceCatalog),
  { loading: () => <LoadingSkeleton /> },
);
type Fields = {
  question: string;
  goals: string;
  minutes: string;
  notes: string;
  objective: string;
  materials: string;
};
const empty: Fields = {
  question: '',
  goals: '',
  minutes: '',
  notes: '',
  objective: '',
  materials: '',
};
export type AssistantToolStatus = { busy: boolean; pendingPayer: AiPayer | null };
export function AssistantBusinessStudio({
  tool,
  onTool,
  onChat,
  catalogNavigation,
}: {
  tool: string | null;
  onTool: (tool: string) => void;
  onChat: () => void;
  catalogNavigation: SourceCatalogNavigation;
}) {
  const { aiIntegration: t } = useInterfaceCopy(interfaceCopyForAssistantBusinessStudio);
  const { t: translate } = useI18n();
  const { session } = usePersonal();
  const policy = useAssistantPolicy();
  const [status, setStatus] = useState<AssistantToolStatus>({ busy: false, pendingPayer: null });
  const [payer, setPayer] = useViewState<AiPayer | ''>(
    'makan:draft:view:' +
      session.user.id +
      ':account:assistant:payer:' +
      contextSignature(session.context),
    '',
    (value): value is AiPayer | '' =>
      ['', 'Individual', 'Organization', 'FreeTrial'].includes(String(value)),
  );
  const operations = (Object.keys(businessOperations) as BusinessOperation[]).filter(
    (key) =>
      key !== 'chat' &&
      session.context.workspaceType === 'Organization' &&
      businessOperations[key].role === session.context.activeRole,
  );
  const operation = operations.find((kind) => kind === tool);
  const retrieve = tool === 'retrieve';
  const restricted = !!tool && !retrieve && !operation;
  const blocked = status.busy || !!status.pendingPayer;
  const selected = status.pendingPayer ?? (policy.unmetered ? 'Individual' : payer);
  const props = {
    payer: selected,
    disabled: policy.isPending || policy.isError,
    onStatus: setStatus,
  };
  return (
    <div className={appearance.pageStack} data-assistant-studio>
      <PageLead
        title={
          operation
            ? t.operations[operation]
            : retrieve
              ? t.retrieval
              : translate('assistantRoutes.tools')
        }
        description={!tool ? translate('assistantRoutes.toolsHint') : undefined}
      />
      {restricted ? (
        <ErrorState error={new ApiError(403)} />
      ) : tool ? (
        <>
          {policy.isPending && <LoadingSkeleton count={1} />}
          {policy.isError && (
            <ErrorState error={policy.error} onRetry={() => void policy.refetch()} />
          )}
          {!policy.isPending && !policy.isError && !policy.unmetered && (
            <AssistantPayer rows value={selected} onChange={setPayer} disabled={blocked} />
          )}
          {retrieve ? (
            <AssistantRetrievalTool {...props} catalogNavigation={catalogNavigation} />
          ) : operation === 'child' ? (
            <ParentTool key={session.revision} {...props} selectionDisabled={blocked} />
          ) : (
            operation && <BusinessForm key={operation} kind={operation} {...props} />
          )}
        </>
      ) : (
        <div className={appearance.addChoices}>
          {operations.map((kind) => (
            <button
              type="button"
              key={kind}
              data-assistant-control={'tool-' + kind}
              onClick={() => onTool(kind)}
            >
              <Sparkles size={22} />
              <span>{t.operations[kind]}</span>
              <ChevronLeft size={18} />
            </button>
          ))}
          <button
            type="button"
            data-assistant-control="tool-retrieve"
            onClick={() => onTool('retrieve')}
          >
            <Search size={22} />
            <span>{t.retrieval}</span>
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={onChat}>
            <Sparkles size={22} />
            <span>{t.operations.chat}</span>
            <ChevronLeft size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
type ToolProps = {
  payer: AiPayer | '';
  disabled?: boolean;
  onStatus: (status: AssistantToolStatus) => void;
};
/** The existing retrieval operation stays outside the new text-only prompt picker. */
function AssistantRetrievalTool({
  payer: chosenPayer,
  disabled,
  onStatus,
  catalogNavigation,
}: ToolProps & { catalogNavigation: SourceCatalogNavigation }) {
  const { v103Ui, aiIntegration: t } = useInterfaceCopy(interfaceCopyForAssistantRetrievalTool1);

  const { session, call } = usePersonal();
  const [sources, setSources] = useViewState<AssistantSourceChoice[]>(
    'makan:draft:view:' + session.user.id + ':' + session.revision + ':assistant:retrieval-sources',
    [],
    (value): value is AssistantSourceChoice[] =>
      Array.isArray(value) &&
      value.length <= 32 &&
      value.every((item) => item && typeof item.id === 'string' && typeof item.title === 'string'),
  );
  const [notice, setNotice] = useState(false);
  const request = useAssistantRequest('source-retrieval');
  const blocked = request.busy || !!request.pending;
  const library = useAssistantSources(sources, setSources, () => setNotice(true), blocked);
  const [question, setQuestion] = useViewState(
    'makan:draft:view:' + session.user.id + ':account:assistant:retrieve:question',
    '',
    (value): value is string => typeof value === 'string' && value.length <= 4000,
  );
  const payer = request.pending?.payer ?? chosenPayer;
  const pendingPayer = request.pending?.payer ?? null;
  useEffect(
    () => onStatus({ busy: request.busy, pendingPayer }),
    [onStatus, request.busy, pendingPayer],
  );
  async function send() {
    await request.run(async (signal) => {
      if (!payer) throw new ApiError(400, { code: 'AI_PAYER_SELECTION_REQUIRED' });
      if (!question.trim() || !sources.length)
        throw new ApiError(400, { code: 'AI_RESOURCE_SELECTION_REQUIRED' });
      await library.validateSelection(signal);
      const preflight = await call<S['AiSourcePreflightResult']>('/api/v1/ai/sources/preflight', {
        method: 'POST',
        signal,
        expectedStatus: 200,
        body: JSON.stringify({
          operation: 'Chat',
          selectedSourceIds: sources.map((item) => item.id),
        }),
      });
      const versions = sourceVersions(
        preflight,
        sources.map((item) => item.id),
      );
      const operationId = crypto.randomUUID();
      return {
        path: '/api/v1/ai/knowledge/retrieve',
        operationId,
        payer,
        sources: versions,
        body: {
          clientOperationId: operationId,
          query: question.trim(),
          sources: versions,
          maxResults: 8,
          includeQuotePreview: true,
          language: 'fa',
          payer,
        },
      };
    });
  }
  return (
    <section className={uiClass('v5-native-form')} data-assistant-retrieval>
      <SourceCatalog
        embedded
        {...catalogNavigation}
        selection={{ items: sources, onChange: setSources, disabled: disabled || blocked }}
      />
      {notice && <p role="status">{v103Ui.sourceRemoved}</p>}
      <form
        className={uiClass('v5-native-form')}
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label className={uiClass('field')}>
          {t.question}
          <NativeTextarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxLength={4000}
            disabled={disabled || blocked}
          />
        </label>
        <Button
          type="submit"
          disabled={
            disabled ||
            request.busy ||
            request.waiting ||
            !request.restored ||
            (!request.pending && (!sources.length || !question.trim()))
          }
          aria-busy={request.busy}
        >
          {request.busy ? t.sending : request.pending ? t.retry : t.send}
        </Button>
        {request.pending && !request.busy && (
          <AssistantResetAction
            title={t.newRequest}
            label={t.newRequest}
            description={t.uncertain}
            onReset={request.reset}
          />
        )}
      </form>
      {!!request.error && <ErrorState error={request.error} />}
      {request.result && <AssistantResult value={request.result} />}
    </section>
  );
}
function ParentTool({ selectionDisabled, ...props }: ToolProps & { selectionDisabled: boolean }) {
  const child = useAuthorizedChildren();
  return (
    <>
      <ChildSelector
        children={child.scoped}
        active={child.active}
        pendingId={child.pendingId}
        busy={child.busy || selectionDisabled || !!props.disabled}
        loading={child.children.isPending}
        error={child.error}
        onRetry={child.retry}
        onSelect={(id) => void child.select(id)}
      />
      <BusinessForm
        key={child.active?.learnerOrganizationPersonId ?? 'none'}
        kind="child"
        childReady={!!child.active && !child.busy && !child.children.isError}
        {...props}
      />
    </>
  );
}
function BusinessForm({
  kind,
  childReady = false,
  payer: chosenPayer,
  disabled = false,
  onStatus,
}: {
  kind: BusinessOperation;
  childReady?: boolean;
} & ToolProps) {
  const { aiIntegration: t } = useInterfaceCopy(interfaceCopyForBusinessForm3);

  const { session, call } = usePersonal(),
    request = useAssistantRequest('tool:' + kind);
  const [values, setValues, loaded] = useViewState<Fields>(
    `makan:draft:ai-fields:${session.user.id}:${session.revision}:${kind}`,
    empty,
    (v): v is Fields =>
      !!v &&
      typeof v === 'object' &&
      Object.keys(empty).every((key) => typeof (v as Fields)[key as keyof Fields] === 'string'),
  );
  const memory = `makan:draft:ai-selection:${session.user.id}:${session.revision}:${kind}:`;
  const payer = request.pending?.payer ?? chosenPayer;
  const [classId, setClass] = useViewState(
    memory + 'class',
    '',
    (v): v is string => typeof v === 'string',
  );
  const [resourceId, setResource] = useViewState(
    memory + 'resource',
    '',
    (v): v is string => typeof v === 'string',
  );
  const needsClass = ['teacherClass', 'activities', 'managerClass', 'homework'].includes(kind);
  const classes = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes', {
    enabled: needsClass,
  });
  const scopedClasses =
    classes.data?.filter((c) => c.organizationId === session.context.organizationId) ?? [];
  const classroom = scopedClasses.find((c) => c.id === classId);
  const assignments = usePersonalApi<S['AssignmentResult'][]>(
    `/api/v1/academic/classes/${classId}/assignments`,
    { enabled: kind === 'homework' && !!classroom },
  );
  const exams = usePersonalApi<S['StudentExamSummary'][]>('/api/v1/academic/exams', {
    enabled: kind === 'exam',
  });
  const resources =
    kind === 'homework'
      ? assignments.data?.filter(
          (a) =>
            a.classId === classId &&
            a.organizationId === session.context.organizationId &&
            a.status === 'Published',
        )
      : exams.data?.filter((e) => e.classRef?.kind !== 'PersonalClass');
  const blocked = request.busy || !!request.pending;
  const pendingPayer = request.pending?.payer ?? null;
  useEffect(() => {
    onStatus({ busy: request.busy, pendingPayer });
  }, [onStatus, request.busy, pendingPayer]);
  const set = (key: keyof Fields, value: string) => setValues((old) => ({ ...old, [key]: value }));
  const lines = (value: string) =>
    value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  async function submit() {
    await request.run(async (signal) => {
      if (!payer) throw new ApiError(400, { code: 'AI_PAYER_SELECTION_REQUIRED' });
      if (
        (needsClass && !classroom) ||
        (['homework', 'exam'].includes(kind) && !resources?.some((r) => r.id === resourceId))
      )
        throw new ApiError(400, { code: 'AI_RESOURCE_SELECTION_REQUIRED' });
      if (kind === 'child' && !childReady)
        throw new ApiError(400, { code: 'AI_CHILD_SELECTION_REQUIRED' });
      if (
        (['chat', 'homework'].includes(kind) && !values.question.trim()) ||
        (kind === 'plan' && !lines(values.goals).length) ||
        (kind === 'activities' && !values.objective.trim())
      )
        throw new ApiError(400);
      const minutes = values.minutes.trim() ? Number(values.minutes) : null;
      if (minutes !== null && (!Number.isSafeInteger(minutes) || minutes < 1))
        throw new ApiError(400);
      await checkAssistantQuota(call, session, payer, signal);
      const operationId = crypto.randomUUID();
      const path = businessOperations[kind].path
        .replace('{classId}', classId)
        .replace('{assignmentId}', resourceId)
        .replace('{examId}', resourceId);
      const body =
        kind === 'chat'
          ? {
              message: values.question.trim(),
              conversationId: null,
              operationId,
              mode: 'General',
              sourceIntent: 'General',
            }
          : kind === 'plan'
            ? {
                goals: lines(values.goals),
                availableMinutes: minutes,
                notes: values.notes.trim() || null,
                operationId,
              }
            : kind === 'homework'
              ? { question: values.question.trim(), operationId }
              : kind === 'activities'
                ? {
                    objective: values.objective.trim(),
                    availableMinutes: minutes,
                    materials: lines(values.materials),
                    notes: values.notes.trim() || null,
                    operationId,
                  }
                : undefined;
      return { path, operationId, payer, body };
    });
  }
  const query = kind === 'exam' ? exams : kind === 'homework' ? assignments : undefined;
  return (
    <form
      className={uiClass('v5-native-form')}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <fieldset
        className={uiClass('v5-native-fields')}
        data-fields-layout="page"
        disabled={disabled || blocked || !loaded || (kind === 'child' && !childReady)}
      >
        {needsClass && (
          <>
            {classes.isPending ? (
              <LoadingSkeleton />
            ) : classes.isError ? (
              <ErrorState error={classes.error} onRetry={() => void classes.refetch()} />
            ) : (
              <label className={uiClass('field')}>
                {t.class}
                <NativeSelect
                  value={classId}
                  onChange={(e) => {
                    setClass(e.target.value);
                    setResource('');
                  }}
                >
                  <option value="">{t.chooseClass}</option>
                  {scopedClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </NativeSelect>
              </label>
            )}
          </>
        )}
        {['homework', 'exam'].includes(kind) && (
          <>
            {query?.isError ? (
              <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            ) : (
              <label className={uiClass('field')}>
                {kind === 'exam' ? t.exam : t.assignment}
                <NativeSelect
                  value={resourceId}
                  disabled={query?.isFetching || (kind === 'homework' && !classroom)}
                  onChange={(e) => setResource(e.target.value)}
                >
                  <option value="">{kind === 'exam' ? t.chooseExam : t.chooseAssignment}</option>
                  {resources?.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </NativeSelect>
              </label>
            )}
          </>
        )}
        {['chat', 'homework'].includes(kind) && (
          <label className={uiClass('field')}>
            {t.question}
            <NativeTextarea
              required
              aria-label={t.question}
              value={values.question}
              maxLength={20000}
              onChange={(e) => set('question', e.target.value)}
            />
          </label>
        )}
        {kind === 'plan' && (
          <label className={uiClass('field')}>
            {t.goals}
            <NativeTextarea
              required
              aria-label={t.goals}
              value={values.goals}
              maxLength={20000}
              onChange={(e) => set('goals', e.target.value)}
            />
          </label>
        )}
        {kind === 'activities' && (
          <>
            <label className={uiClass('field')}>
              {t.objective}
              <NativeTextarea
                required
                aria-label={t.objective}
                value={values.objective}
                maxLength={20000}
                onChange={(e) => set('objective', e.target.value)}
              />
            </label>
            <label className={uiClass('field')}>
              {t.materials}
              <NativeTextarea
                aria-label={t.materials}
                value={values.materials}
                maxLength={20000}
                onChange={(e) => set('materials', e.target.value)}
              />
            </label>
          </>
        )}
        {['plan', 'activities'].includes(kind) && (
          <>
            <label className={uiClass('field')}>
              {t.minutes}
              <NativeInput
                type="number"
                min="1"
                step="1"
                aria-label={t.minutes}
                value={values.minutes}
                onChange={(e) => set('minutes', e.target.value)}
              />
            </label>
            <label className={uiClass('field')}>
              {t.notes}
              <NativeTextarea
                aria-label={t.notes}
                value={values.notes}
                maxLength={20000}
                onChange={(e) => set('notes', e.target.value)}
              />
            </label>
          </>
        )}
      </fieldset>
      <Button
        type="submit"
        disabled={
          disabled ||
          request.busy ||
          request.waiting ||
          !request.restored ||
          !loaded ||
          (kind === 'child' && !childReady)
        }
        aria-busy={request.busy}
      >
        {request.busy ? t.sending : request.pending ? t.retry : t.send}
      </Button>
      {request.pending && !request.busy && (
        <>
          <p role="status">{t.uncertain}</p>
          <AssistantResetAction
            title={t.newRequest}
            label={t.newRequest}
            description={t.uncertain}
            onReset={request.reset}
          />
        </>
      )}
      {request.waiting && <p role="status">{t.wait}</p>}
      {!!request.error && <ErrorState error={request.error} />}
      {request.result && <AssistantResult value={request.result} />}
    </form>
  );
}
