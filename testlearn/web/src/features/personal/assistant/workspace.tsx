'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  ArrowRight,
  ChevronLeft,
  LoaderCircle,
  Menu,
  FileText,
  BookOpen,
  Paperclip,
  Plus,
  Search,
  Sparkles,
  X,
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { useAutosizeTextarea } from '@/components/hooks/use-autosize-textarea';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { useViewState } from '@/components/hooks/use-view-state';
import { uiClass } from '@/components/ui/classes';
import { PageLead } from '@/components/ui/page-lead';
import { ComposerEmoji } from '@/components/ui/composer-emoji';
import { Composer, ComposerField, ComposerSendIcon } from '@/components/ui/composer';
import { ProductPage, ProductPageHeader } from '@/components/layout/product-page';
import { usePersonal } from '@/features/personal/provider';
import { AssistantContextPanel } from './context-panel';
import {
  useAssistantSources,
  type AssistantSourceChoice,
} from '@/features/personal/sources/assistant-connection';
import type { SourceCreateTarget } from '@/features/personal/sources/catalog';
import { sourceAiSelectable, sourceIsProcessing } from '@/features/personal/sources/model';
import {
  AssistantPayer,
  AssistantQuotaNotice,
  AssistantContextPicker,
  useAssistantPolicy,
  useAssistantContext,
} from '@/features/personal/assistant/payer';
import {
  AssistantCitationNavigation,
  AssistantResult,
  AssistantText,
  CitationSource,
  citationControl,
  type Citation,
} from './result';
import { AssistantConfirmation, AssistantResetAction } from './inline-confirmation';
import { AssistantSourcePage } from './source-page';
import {
  assistantHref,
  assistantPath,
  assistantStudioPath,
  readAssistantView,
  replaceAssistantEntry,
  type AssistantView,
} from './navigation';
import { useAssistantNavigation, type AssistantPositions } from './use-assistant-navigation';
import { RecentConversations } from './recent-conversations';
import { AssistantSubscription } from './subscription';
import { AssistantLoadingWorkspace, AssistantStarter } from './starter';
import { isTransientReadError } from '../read-state';
import { useAssistantHistory } from '@/features/personal/assistant/history';
import { useAssistantRequest } from '@/features/personal/assistant/use-assistant-request';
import { checkAssistantQuota } from '@/features/personal/assistant/preflight';
import {
  assistantAnswerText,
  sourceVersions,
  validGuid,
  type AiPayer,
} from '@/features/personal/assistant/model';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { aiConversationId } from '@/lib/api/ai-stream';
import { contextSignature } from '@/lib/client-surface';

import { assistantPreparedPrompts } from '@/content/fa';
import appearance from './workspace.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssistantWorkspace = {
  common_back: defaultInterfaceCopy.common_back,
  text_313cbecb4dd3: defaultInterfaceCopy.text_313cbecb4dd3,
  text_a3dd80a69e93: defaultInterfaceCopy.text_a3dd80a69e93,
  text_c3fd8e948061: defaultInterfaceCopy.text_c3fd8e948061,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v102Ui: defaultInterfaceCopy.v102Ui,
  v6Ui: defaultInterfaceCopy.v6Ui,
  v7Ui: defaultInterfaceCopy.v7Ui,
};
const interfaceCopyForAssistantWorkspace1 = {
  adaptiveUi: defaultInterfaceCopy.adaptiveUi,
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  assistantPreparedPrompts: defaultInterfaceCopy.assistantPreparedPrompts,
  v103Ui: defaultInterfaceCopy.v103Ui,
};

const SourceCatalog = dynamic(
  () => import('@/features/personal/sources/catalog').then((module) => module.SourceCatalog),
  { loading: () => <LoadingSkeleton /> },
);
const SourceUpload = dynamic(
  () =>
    import('@/features/personal/sources/catalog').then((module) => module.AssistantSourceUpload),
  { loading: () => <LoadingSkeleton /> },
);
const AssistantBusinessStudio = dynamic(
  () => import('./business-tools').then((module) => module.AssistantBusinessStudio),
  { loading: () => <LoadingSkeleton variant="fields" /> },
);
type Prompt = { [K in keyof (typeof assistantPreparedPrompts)[number]]: string };
type Turn = {
  scope: string;
  reveal: boolean;
  question: string;
  result: Record<string, unknown>;
  receivedAt: string;
  operationId: string;
};

function sourceTarget(params: URLSearchParams): SourceCreateTarget {
  const scope = params.get('scope');
  const classId = params.get('classId');
  if (scope === 'Class' && validGuid(classId)) return { scope, classId };
  return { scope: scope === 'Organization' ? scope : 'Personal', classId: null };
}
function uploadRouteFields(
  target: SourceCreateTarget,
  kind?: 'file' | 'text',
): Record<string, string> {
  return {
    ...(kind && { kind }),
    ...(target.scope !== 'Personal' && { scope: target.scope }),
    ...(target.classId && { classId: target.classId }),
  };
}

export function AssistantPage() {
  const { session } = usePersonal();
  const router = useRouter();
  const studio = usePathname() === assistantStudioPath;
  const params = useSearchParams();
  const queryId = params.get('conversationId') ?? params.get('conversation');
  const rawId = aiConversationId(queryId) ?? queryId;
  const acknowledgements = useRef(new Map<string, { owner: string; initialId: string | null }>());
  const positions = useRef<AssistantPositions>(new Map());
  const accountRef = useRef(session.user.id);
  if (accountRef.current !== session.user.id) {
    accountRef.current = session.user.id;
    acknowledgements.current.clear();
    positions.current.clear();
  }
  const [draftSession, setDraftSession, restored] = useViewState(
    'makan:draft:view:' + session.user.id + ':account:assistant:v103:new-session',
    0,
    (value): value is number => Number.isSafeInteger(value) && Number(value) >= 0,
  );
  const entry = useRef<(() => void) | null>(null);
  const [focusFresh, setFocusFresh] = useState(false);
  const [entryChecked, setEntryChecked] = useState(false);
  // The acknowledgement keeps an in-flight turn in its mounted workspace.
  // Reopening a conversation after leaving that workspace must read its server history.
  const acknowledged = rawId ? acknowledgements.current.get(rawId) : undefined;
  const owner = acknowledged?.owner ?? (rawId ? 'server:' + rawId : 'new:' + draftSession);
  const initialId = acknowledged ? acknowledged.initialId : rawId;
  useEffect(() => {
    for (const [id, acknowledgement] of acknowledgements.current) {
      if (acknowledgement.owner !== owner) acknowledgements.current.delete(id);
    }
  }, [owner]);
  useEffect(() => {
    if (!restored) return;
    try {
      if (sessionStorage.getItem('makan:assistant:fresh-entry') === 'true') {
        sessionStorage.removeItem('makan:assistant:fresh-entry');
        setFocusFresh(true);
        window.history.replaceState(null, '', '/personal/assistant');
        setDraftSession((value) => value + 1);
      }
    } catch {}
    setEntryChecked(true);
  }, [restored, setDraftSession]);
  useEffect(() => {
    const fresh = (event: Event) => {
      event.preventDefault();
      entry.current?.();
    };
    window.addEventListener('makan:assistant-entry', fresh);
    return () => window.removeEventListener('makan:assistant-entry', fresh);
  }, []);
  function newWorkspace(seed?: string) {
    setFocusFresh(true);
    if (seed) {
      try {
        sessionStorage.setItem(
          'makan:draft:view:' +
            session.user.id +
            ':account:assistant:v103:new:' +
            (draftSession + 1) +
            ':question',
          JSON.stringify(seed),
        );
      } catch {}
    }
    setDraftSession((value) => value + 1);
    if (studio) router.push(assistantPath, { scroll: false });
    else window.history.replaceState(null, '', assistantPath);
  }
  if (!restored || !entryChecked) {
    const view = readAssistantView(params, studio);
    return view === 'home' || view === 'chat' ? (
      <AssistantLoadingWorkspace conversation={view === 'chat'} />
    ) : (
      <LoadingSkeleton variant="fields" />
    );
  }
  // This integer owns a local draft only. It is never sent as a conversation ID
  // or listed as a server history record. Only actual GUIDs can enter the DTO.
  return (
    <AssistantWorkspace
      key={session.user.id + ':' + owner}
      owner={owner}
      initialId={initialId}
      entry={entry}
      onNew={newWorkspace}
      autoFocus={focusFresh}
      studio={studio}
      positions={positions.current}
      onAcknowledged={(id) => {
        acknowledgements.current.set(id, { owner, initialId });
        const next = new URLSearchParams(window.location.search);
        const view = readAssistantView(next, studio);
        next.delete('conversation');
        next.delete('tab');
        next.set('view', view === 'home' ? 'chat' : view);
        next.set('conversationId', id);
        replaceAssistantEntry(window.location.pathname + '?' + next);
      }}
    />
  );
}

function AssistantWorkspace({
  owner,
  initialId,
  entry,
  onNew,
  autoFocus,
  onAcknowledged,
  studio,
  positions,
}: {
  owner: string;
  initialId: string | null;
  entry: MutableRefObject<(() => void) | null>;
  onNew: (seed?: string) => void;
  autoFocus: boolean;
  onAcknowledged: (id: string) => void;
  studio: boolean;
  positions: AssistantPositions;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAssistantWorkspace);
  const { t: translate } = useI18n();
  const {
    v103Ui: t,
    aiIntegration: ai,
    assistantPreparedPrompts,
    adaptiveUi,
  } = useInterfaceCopy(interfaceCopyForAssistantWorkspace1);

  const { session, call } = usePersonal();
  const params = useSearchParams();
  const pathname = usePathname();
  const view = readAssistantView(params, studio);
  const recentOpen = view === 'history';
  const sourcesPage = view === 'sources';
  const promptsOpen = view === 'prompts';
  const conversationView = view === 'home' || view === 'chat';
  const sourceId = params.get('sourceId');
  const addKind =
    view === 'add-source' && (params.get('kind') === 'file' || params.get('kind') === 'text')
      ? (params.get('kind') as 'file' | 'text')
      : null;
  const policy = useAssistantPolicy();
  const assistantContext = useAssistantContext(policy.unmetered);
  const contextKey = contextSignature(session.context);
  const memory = 'makan:draft:view:' + session.user.id + ':account:assistant:v103:' + owner + ':';
  const [draft, setDraft] = useViewState(
    memory + 'question',
    '',
    (value): value is string => typeof value === 'string' && value.length <= 20000,
    owner === 'new:0'
      ? 'makan:draft:view:' + session.user.id + ':account:assistant:question'
      : undefined,
  );
  const [sources, setSources, sourcesRestored] = useViewState<AssistantSourceChoice[]>(
    memory + 'sources',
    [],
    (value): value is AssistantSourceChoice[] =>
      Array.isArray(value) &&
      value.length <= 32 &&
      value.every(
        (item) =>
          item &&
          typeof item === 'object' &&
          validGuid(item.id) &&
          typeof item.title === 'string' &&
          item.title.length <= 1000,
      ),
  );
  const [turns, setTurns] = useState<Turn[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationContext, setConversationContext] = useState('');
  const request = useAssistantRequest(
    owner === 'new:0' ? 'conversation' : 'conversation:' + owner,
    assistantContext.requestBinding,
  );
  const blocked = request.busy || !!request.pending;
  const discoveryPending =
    !sourcesRestored || policy.isPending || (policy.unmetered && assistantContext.isPending);
  const [notice, setNotice] = useState('');
  const library = useAssistantSources(
    sources,
    setSources,
    () => setNotice(t.sourceRemoved),
    blocked,
  );
  const [retainedUploadKind, setRetainedUploadKind] = useState<'file' | 'text' | null>(addKind);
  const [uploadAttempt, setUploadAttempt] = useState(0);
  const [retainedTarget, setRetainedTarget] = useState(() => sourceTarget(params));
  const addTarget = view === 'add-source' ? sourceTarget(params) : retainedTarget;
  const [uploadDirty, setUploadDirty] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [discardUpload, setDiscardUpload] = useState<'clear' | 'back' | null>(null);
  const discardSource = useRef<(() => void) | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<Prompt | null>(null);
  const promptOrigin = useRef<string | undefined>(undefined);
  const composerUpload = useRef(false);
  const [newConfirm, setNewConfirm] = useState(false);
  const citations = useRef(new Map<string, Citation>());
  const citation = citations.current.get(params.get('citation') ?? '');
  const [showSourcesInContext, setShowSourcesInContext] = useState(false);
  useEffect(() => {
    if (addKind) setRetainedUploadKind(addKind);
  }, [addKind]);
  useEffect(() => {
    if (view === 'add-source') setRetainedTarget(sourceTarget(params));
  }, [params, view]);
  useEffect(() => {
    setPendingPrompt(null);
    setNewConfirm(false);
    setDiscardUpload(null);
  }, [view]);
  const [waitingQuestion, setWaitingQuestion] = useState<string | null>(null);
  useEffect(() => {
    if (view !== 'payer') setWaitingQuestion(null);
  }, [view]);
  const [payer, setPayer] = useViewState<AiPayer | ''>(
    'makan:draft:view:' + session.user.id + ':account:assistant:payer:' + contextKey,
    '',
    (value): value is AiPayer | '' =>
      ['', 'Individual', 'Organization', 'FreeTrial'].includes(String(value)),
  );
  const [selectedContext, setSelectedContext] = useViewState<string | null>(
    memory + 'source-context',
    null,
    (value): value is string | null => value === null || typeof value === 'string',
  );
  const selectedPayer = request.pending?.payer ?? (policy.unmetered ? 'Individual' : payer);
  const activeContext = assistantContext.data;
  const historyScope = policy.unmetered
    ? JSON.stringify([
        activeContext?.kind ?? 'Personal',
        activeContext?.organizationId,
        activeContext?.membershipId,
        activeContext?.role,
        activeContext?.subjectOrganizationPersonId,
        activeContext?.classId,
      ])
    : contextKey;
  const history = useAssistantHistory(initialId, historyScope, !discoveryPending);
  const visibleTurns = turns.filter(
    (turn) =>
      turn.scope === historyScope && (turn.result.conversationId ?? null) === conversationId,
  );
  const contextMismatch =
    !policy.unmetered &&
    !!selectedContext &&
    selectedContext !== contextKey &&
    (selectedPayer === 'Organization' || sources.length > 0);
  const deepLinkBlocked =
    initialId !== null && (!validGuid(initialId) || !history.data || history.isError);
  const historyVisible =
    !!history.data && (!history.isError || isTransientReadError(history.error));
  const historyPending =
    validGuid(initialId) && history.isPending && !policy.isError && !assistantContext.isError;
  useEffect(() => {
    if (history.data) {
      setConversationId(history.data.conversationId);
      setConversationContext(historyScope);
    }
  }, [history.data, historyScope]);
  useEffect(() => {
    if (!conversationId) return;
    try {
      sessionStorage.setItem(
        'makan:draft:view:' +
          session.user.id +
          ':account:assistant:v103:server:' +
          conversationId +
          ':question',
        JSON.stringify(draft),
      );
      sessionStorage.setItem(
        'makan:draft:view:' +
          session.user.id +
          ':account:assistant:v103:server:' +
          conversationId +
          ':sources',
        JSON.stringify(sources),
      );
    } catch {}
  }, [conversationId, draft, sources, session.user.id]);
  const container = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const compose = useRef<HTMLTextAreaElement>(null);
  const composeRef = useAutosizeTextarea(compose, draft);
  const focusAfterSend = useRef(0);
  useEffect(() => () => cancelAnimationFrame(focusAfterSend.current), []);
  useEffect(() => {
    if (autoFocus && request.restored) compose.current?.focus({ preventScroll: true });
  }, [autoFocus, request.restored]);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigation = useAssistantNavigation({
    view,
    conversationId: conversationId ?? initialId,
    positions,
    scroll,
    workspace: container,
    heading,
    onChatBack: startNew,
  });
  const followResponse = useRef(true);
  const lastReveal = useRef('');
  function focusControl(key: string) {
    requestAnimationFrame(() => {
      const match = [
        ...(container.current?.querySelectorAll<HTMLElement>('[data-assistant-control]') ?? []),
      ].find(
        (element) => element.dataset.assistantControl === key && element.getClientRects().length,
      );
      (match ?? heading.current)?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    const current = turns.filter(
      (turn) =>
        turn.scope === historyScope && (turn.result.conversationId ?? null) === conversationId,
    );
    const last = current[current.length - 1];
    if (!conversationView || !last || lastReveal.current === last.operationId) return;
    if (!last.reveal) {
      lastReveal.current = last.operationId;
      return;
    }
    const frame = requestAnimationFrame(() => {
      if (!scroll.current) return;
      if (current.length === 1 && !history.data?.turns.length) scroll.current.scrollTop = 0;
      else
        scroll.current
          .querySelector<HTMLElement>('[data-assistant-turn]:last-of-type')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      lastReveal.current = last.operationId;
    });
    return () => cancelAnimationFrame(frame);
  }, [conversationView, turns, historyScope, conversationId, history.data?.turns.length]);
  useEffect(() => {
    if (!request.streamProgress || !conversationView || !followResponse.current) return;
    const frame = requestAnimationFrame(() => {
      if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [request.streamProgress, conversationView]);
  const chooseSources = (items: AssistantSourceChoice[]) => {
    setSources(items);
    if (items.length || selectedPayer === 'Organization') setSelectedContext(contextKey);
    else setSelectedContext(null);
  };
  const openChat = (focus?: string) =>
    navigation.open(conversationId || initialId ? 'chat' : 'home', undefined, { focus });
  function startNew() {
    if (blocked || uploadBusy) {
      setNotice(t.requestBusy);
      return;
    }
    if (draft.trim() || uploadDirty) setNewConfirm(true);
    else onNew();
  }
  entry.current = startNew;
  function applyPrompt(prompt: Prompt) {
    const active = document.activeElement;
    promptOrigin.current =
      active instanceof HTMLElement ? active.dataset.assistantControl : undefined;
    if (draft.trim() && draft !== prompt.text) {
      setPendingPrompt(prompt);
      return;
    }
    fillPrompt(prompt);
  }
  function fillPrompt(prompt: Prompt) {
    setDraft(prompt.text);
    setPendingPrompt(null);
    if (!conversationView) openChat('question');
    else compose.current?.focus({ preventScroll: true });
  }
  function openAdd(
    target: SourceCreateTarget = { scope: 'Personal', classId: null },
    fromComposer = false,
  ) {
    composerUpload.current = fromComposer;
    navigation.open(
      'add-source',
      uploadRouteFields(
        uploadDirty || uploadBusy ? retainedTarget : target,
        fromComposer ? 'file' : undefined,
      ),
      { path: pathname },
    );
  }
  function closeAdd() {
    if (uploadBusy) return;
    if (uploadDirty) setDiscardUpload('back');
    else navigation.back();
  }
  function discardFile() {
    discardSource.current?.();
    setDiscardUpload(null);
    setUploadDirty(false);
    setUploadAttempt((value) => value + 1);
    if (discardUpload === 'back') navigation.back();
    else focusControl('file-form');
  }
  function onHistorySelect(id: string) {
    if (!blocked) navigation.open('chat', undefined, { id });
  }
  function openCitation(value: Citation) {
    const key = citationControl(value);
    citations.current.set(key, value);
    navigation.open(
      'source',
      { sourceId: value.sourceId, citation: key },
      {
        path: pathname === assistantStudioPath ? assistantStudioPath : assistantPath,
        returnFocus: key,
      },
    );
  }
  async function send() {
    if (deepLinkBlocked || discoveryPending || !request.restored || request.busy || request.waiting)
      return;
    const frozen = request.pending?.body;
    const question =
      typeof frozen?.message === 'string'
        ? frozen.message
        : typeof frozen?.query === 'string'
          ? frozen.query
          : draft.trim();
    if (!request.pending && (!question || question.length > 4000)) return;
    const billing = policy.unmetered ? 'Individual' : payer;
    if (!request.pending && !billing) {
      setWaitingQuestion(question);
      navigation.open('payer');
      return;
    }
    const editorAtSend = compose.current;
    const originAtSend = document.activeElement;
    const initiatedHere = !!originAtSend && !!container.current?.contains(originAtSend);
    const routeAtSend = window.location.pathname + window.location.search;
    let expectedFocusRoute = routeAtSend;
    if (scroll.current)
      followResponse.current =
        !visibleTurns.length ||
        scroll.current.scrollHeight - scroll.current.scrollTop - scroll.current.clientHeight < 96;
    let operationId = request.pending?.operationId ?? '';
    const value = await request.run(async (signal) => {
      if (!billing) throw new ApiError(400, { code: 'AI_PAYER_SELECTION_REQUIRED' });
      if (contextMismatch) throw new ApiError(409, { code: 'AI_CONTEXT_RESELECT_REQUIRED' });
      if (sources.length) {
        await library.validateSelection(signal);
        const preflight = await call<components['schemas']['AiSourcePreflightResult']>(
          '/api/v1/ai/sources/preflight',
          {
            method: 'POST',
            signal,
            expectedStatus: 200,
            body: JSON.stringify({
              operation: 'Chat',
              selectedSourceIds: sources.map((item) => item.id),
            }),
          },
        );
        const versions = sourceVersions(
          preflight,
          sources.map((item) => item.id),
        );
        await checkAssistantQuota(call, session, billing, signal);
        operationId = crypto.randomUUID();
        return {
          path: '/api/v1/ai/chat',
          operationId,
          payer: billing,
          sources: versions,
          body: {
            operationId,
            message: question,
            conversationId: conversationContext === historyScope ? conversationId : null,
            mode: 'SourcesOnly',
            sourceIntent: 'SourceFocused',
            selectedSourceIds: sources.map((item) => item.id),
            selectedSources: versions,
          },
        };
      }
      await checkAssistantQuota(call, session, billing, signal);
      operationId = crypto.randomUUID();
      return {
        path: '/api/v1/ai/chat/stream',
        operationId,
        payer: billing,
        body: {
          message: question,
          conversationId:
            conversationContext === historyScope
              ? conversationId
              : !deepLinkBlocked && validGuid(initialId)
                ? initialId
                : null,
          selectedSourceIds: [],
          mode: 'General',
          sourceIntent: 'General',
          operationId,
        },
      };
    });
    if (value) {
      setTurns((previous) =>
        previous.some((turn) => turn.operationId === operationId)
          ? previous
          : [
              ...previous,
              {
                scope: historyScope,
                reveal: followResponse.current,
                question,
                result: value,
                operationId,
                receivedAt: new Date().toISOString(),
              },
            ],
      );
      setDraft((current) => (current.trim() === question.trim() ? '' : current));
      if ('conversationId' in value) {
        setConversationId(validGuid(value.conversationId) ? value.conversationId : null);
        setConversationContext(historyScope);
        if (validGuid(value.conversationId)) {
          history.remember(value.conversationId, {
            title: question,
            preview: assistantAnswerText(value),
          });
          onAcknowledged(value.conversationId);
          const acknowledgedRoute = new URL(routeAtSend, window.location.origin);
          acknowledgedRoute.searchParams.set('conversationId', value.conversationId);
          if (readAssistantView(acknowledgedRoute.searchParams) === 'home')
            acknowledgedRoute.searchParams.set('view', 'chat');
          expectedFocusRoute = acknowledgedRoute.pathname + acknowledgedRoute.search;
        }
      }
      if (initiatedHere && editorAtSend) {
        cancelAnimationFrame(focusAfterSend.current);
        focusAfterSend.current = requestAnimationFrame(() => {
          focusAfterSend.current = 0;
          const active = document.activeElement;
          const focusLost =
            active === document.body ||
            (active === originAtSend &&
              originAtSend instanceof HTMLElement &&
              originAtSend.matches(':disabled'));
          if (
            compose.current === editorAtSend &&
            editorAtSend.isConnected &&
            expectedFocusRoute === window.location.pathname + window.location.search &&
            focusLost
          )
            editorAtSend.focus({ preventScroll: true });
        });
      }
    }
  }
  async function recoverHistory() {
    const id = request.pending?.streamConversationId;
    if (request.busy || !validGuid(id)) return;
    if (id === initialId) {
      const result = await history.refetch();
      if (result.isSuccess) {
        setTurns([]);
        request.reset();
      }
    } else {
      try {
        sessionStorage.setItem(
          'makan:draft:view:' +
            session.user.id +
            ':account:assistant:v103:server:' +
            id +
            ':question',
          JSON.stringify(draft),
        );
      } catch {}
      onHistorySelect(id);
    }
  }
  function choosePayer(value: AiPayer | '') {
    setPayer(value);
    if (value === 'Organization' || sources.length) setSelectedContext(contextKey);
  }
  const contextProps = {
    view,
    onNavigate: (destination: AssistantView) => navigation.open(destination),
    onNew: startNew,
    history,
    conversationId: conversationId ?? initialId,
    onHistorySelect,
    disabled: blocked,
  };
  const quotaRefused =
    request.error instanceof ApiError &&
    ['AI_QUOTA_NOT_AVAILABLE', 'SUBSCRIPTION_INACTIVE', 'QUOTA_EXCEEDED'].includes(
      request.error.problem.code ?? '',
    );
  const canSend =
    !blocked &&
    !deepLinkBlocked &&
    !!draft.trim() &&
    draft.trim().length <= 4000 &&
    request.restored &&
    !request.waiting &&
    !discoveryPending;
  const routeTitle: Record<AssistantView, string> = {
    home: translate('nav.assistant'),
    chat: translate('assistantRoutes.chat'),
    menu: translate('assistantRoutes.menu'),
    history: translate('client.allThreads'),
    prompts: translate('assistantRoutes.prepared'),
    sources: translate('client.mySources'),
    context: translate('assistantRoutes.context'),
    'add-source':
      addKind === 'file'
        ? translate('assistantRoutes.file')
        : addKind === 'text'
          ? translate('assistantRoutes.note')
          : t.addSource,
    'source-status': translate('assistant.sourceStatus'),
    source: params.has('citation')
      ? translate('assistantRoutes.citation')
      : translate('assistantRoutes.sourceDetails'),
    status: translate('assistantRoutes.service'),
    payer: translate('assistantRoutes.payer'),
    studio: translate('assistantRoutes.tools'),
  };
  const uploadKind = addKind ?? retainedUploadKind;
  const showUpload = view === 'add-source' && addKind !== null;
  const showMenu = view === 'menu';
  return (
    <AssistantCitationNavigation.Provider value={openCitation}>
      <ProductPage
        id={
          recentOpen
            ? 'AST-06'
            : sourcesPage
              ? 'AST-04'
              : promptsOpen
                ? 'AST-24'
                : view === 'chat'
                  ? 'AST-02'
                  : 'AST-01'
        }
        title={routeTitle[view]}
        back={assistantPath}
        header={<></>}
        deep={false}
        layout="messenger"
        suppressDefaultMenu
      >
        <div
          className={appearance.workspace}
          ref={container}
          data-assistant-workspace-root
          data-assistant-view={view}
        >
          {!showMenu && (
            <aside
              className={appearance.contextPane}
              aria-label={translate('assistantRoutes.menu')}
              data-assistant-context-pane
            >
              <AssistantContextPanel {...contextProps} />
            </aside>
          )}
          <div
            className={appearance.chatPane}
            data-assistant-chat-pane
            dir={conversationView ? 'rtl' : undefined}
          >
            <ProductPageHeader
              className={appearance.header}
              webPage="assistant"
              leading={
                view === 'home' ? (
                  <>
                    <Button
                      className={appearance.mobileMenu}
                      variant="ghost"
                      size="icon"
                      aria-label={translate('assistantRoutes.menu')}
                      data-assistant-control="menu"
                      onClick={() => navigation.open('menu')}
                    >
                      <Menu size={21} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={translate('client.threadSearch')}
                      data-assistant-control="search-threads"
                      onClick={() =>
                        navigation.open('history', undefined, { focus: 'history-search' })
                      }
                    >
                      <Search size={21} />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={uiText.common_back}
                    data-assistant-control="back"
                    onClick={showUpload ? closeAdd : navigation.back}
                  >
                    <ArrowRight size={20} />
                  </Button>
                )
              }
              tools={
                view === 'home' ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t.newConversation}
                    data-assistant-control="start-question"
                    onClick={() => compose.current?.focus({ preventScroll: true })}
                  >
                    <Plus size={21} />
                  </Button>
                ) : (
                  !showMenu && (
                    <Button
                      className={appearance.mobileMenu}
                      variant="ghost"
                      size="icon"
                      aria-label={translate('assistantRoutes.menu')}
                      data-assistant-control="menu"
                      onClick={() => navigation.open('menu')}
                    >
                      <Menu size={21} />
                    </Button>
                  )
                )
              }
            >
              <h1 ref={heading} tabIndex={-1}>
                {routeTitle[view]}
              </h1>
            </ProductPageHeader>
            {showMenu && <AssistantContextPanel {...contextProps} directory />}
            <div
              ref={scroll}
              className={uiClass(appearance.body, conversationView && appearance.conversationBody)}
              hidden={showMenu}
              tabIndex={conversationView ? 0 : undefined}
              data-assistant-workspace
              onWheel={() => {
                followResponse.current = false;
              }}
              onTouchMove={() => {
                followResponse.current = false;
              }}
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) followResponse.current = false;
              }}
              onKeyDown={(event) => {
                if (
                  ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)
                )
                  followResponse.current = false;
              }}
              onScroll={(event) => {
                if (conversationView) {
                  const node = event.currentTarget;
                  if (!request.busy || !followResponse.current)
                    followResponse.current =
                      node.scrollHeight - node.scrollTop - node.clientHeight < 96;
                }
              }}
            >
              {policy.unmetered && conversationView && (
                <p className={uiClass('sr-only')} role="status" data-assistant-unmetered>
                  {uiText.v101Ui.unmetered}
                </p>
              )}
              {!!turns.length && (
                <p className={uiClass('sr-only')} role="status" data-assistant-response-status>
                  {t.answerReady(turns.length)}
                </p>
              )}
              {recentOpen ? (
                <section className={appearance.recentPage} data-assistant-history-page>
                  <PageLead
                    title={routeTitle.history}
                    description={translate('assistantRoutes.historyHint')}
                  />
                  <RecentConversations
                    full
                    history={history}
                    selected={conversationId}
                    onSelect={onHistorySelect}
                    disabled={blocked}
                  />
                  <AssistantSubscription />
                </section>
              ) : sourcesPage ? (
                <section
                  className={appearance.recentPage}
                  data-assistant-sources-page
                  aria-label={translate('client.mySources')}
                >
                  <PageLead
                    title={routeTitle.sources}
                    description={translate('assistantRoutes.sourceHint')}
                  />
                  <SourceCatalog
                    embedded
                    selection={{ items: sources, onChange: chooseSources, disabled: blocked }}
                    onCreate={openAdd}
                    sourceHref={(source) =>
                      assistantHref(
                        sourceIsProcessing(source) ? 'source-status' : 'source',
                        conversationId ?? initialId,
                        { sourceId: source.sourceId },
                      )
                    }
                    onSourceOpen={(source) =>
                      navigation.open(
                        sourceIsProcessing(source) ? 'source-status' : 'source',
                        { sourceId: source.sourceId },
                        { returnFocus: 'source-' + source.sourceId },
                      )
                    }
                  />
                </section>
              ) : promptsOpen ? (
                <section className={appearance.prepared} data-assistant-prompts>
                  <PageLead
                    title={routeTitle.prompts}
                    description={translate('assistantRoutes.promptsHint')}
                  />
                  <div className={appearance.promptGrid}>
                    {assistantPreparedPrompts.map((prompt) => (
                      <button
                        className={appearance.promptCard}
                        key={prompt.id}
                        type="button"
                        data-assistant-control={'prompt-' + prompt.id}
                        onClick={() => applyPrompt(prompt)}
                      >
                        <span>
                          <strong>{prompt.title}</strong>
                          <FigmaIcon name="v103-sparkles" size={24} />
                        </span>
                        <small>{prompt.description}</small>
                      </button>
                    ))}
                  </div>
                </section>
              ) : conversationView ? (
                <>
                  {!initialId && !visibleTurns.length && !request.waiting && !request.error && (
                    <AssistantStarter
                      pending={discoveryPending && !policy.isError && !assistantContext.isError}
                      onChoose={(id, label, text) =>
                        applyPrompt({ id, title: label, description: label, text })
                      }
                    />
                  )}
                  {historyPending && (
                    <LoadingSkeleton variant="answer" count={2} className={appearance.turn} />
                  )}
                  {initialId && deepLinkBlocked && !historyPending && (
                    <div role="status" data-history-unavailable className={appearance.notice}>
                      <p>{adaptiveUi.historyFailed}</p>
                      {history.isError && (
                        <Button onClick={() => void history.refetch()}>{ai.retry}</Button>
                      )}
                      <Button onClick={startNew}>{t.newConversation}</Button>
                    </div>
                  )}
                  {historyVisible &&
                    history.data?.turns.map((turn, index) =>
                      turn.role.toLowerCase() === 'user' ? (
                        <div
                          className={appearance.turn}
                          key={'history-' + index}
                          data-assistant-history-turn="user"
                        >
                          <div className="bubble mine" data-assistant-question>
                            <b className={appearance.you}>{uiText.v102Ui.you}</b>
                            <p className="message" dir="auto">
                              {turn.text}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={appearance.turn}
                          key={'history-' + index}
                          data-assistant-history-turn="assistant"
                        >
                          <section className="bubble v5-native-form" data-assistant-result>
                            <header data-assistant-response-header>
                              <Sparkles size={23} aria-hidden="true" />
                              <b>{translate('assistant.title')}</b>
                            </header>
                            <AssistantText text={turn.text} />
                          </section>
                        </div>
                      ),
                    )}
                  {policy.isError && <p role="status">{ai.creditCheckFailed}</p>}
                  {draft.trim().length > 4000 && <p role="status">{adaptiveUi.questionTooLong}</p>}
                  {contextMismatch && <p role="status">{uiText.v6Ui.assistantSchoolContext}</p>}
                  {visibleTurns.map((turn) => (
                    <div className={appearance.turn} key={turn.operationId} data-assistant-turn>
                      <div className="bubble mine" data-assistant-question>
                        <b className={appearance.you}>{uiText.v102Ui.you}</b>
                        <p className="message" dir="auto">
                          {turn.question}
                        </p>
                        <time
                          className={appearance.answerTime}
                          dateTime={turn.receivedAt}
                          title={uiText.v102Ui.responseReceivedAt}
                        >
                          <FigmaIcon name="message-check" size={14} />
                          {new Intl.DateTimeFormat('fa-IR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            timeZone: 'Asia/Tehran',
                          }).format(new Date(turn.receivedAt))}
                        </time>
                      </div>
                      <AssistantResult value={turn.result} question={turn.question} conversation />
                    </div>
                  ))}
                  {request.busy && (
                    <div role="status" className={appearance.notice}>
                      <p>{ai.sending}</p>
                      <Button variant="outline" onClick={request.cancelLocal}>
                        {uiText.v7Ui.stopReceiving}
                      </Button>
                    </div>
                  )}
                  {request.busy && !request.streamProgress?.text && (
                    <LoadingSkeleton
                      variant="answer"
                      announce={false}
                      className={appearance.turn}
                    />
                  )}
                  {!!request.streamProgress?.text && (
                    <section
                      className="bubble v5-native-form"
                      data-assistant-partial
                      aria-label={adaptiveUi.receiving}
                    >
                      <AssistantText text={request.streamProgress.text} />
                      <p role="status">
                        {request.busy ? adaptiveUi.receiving : adaptiveUi.interrupted}
                      </p>
                    </section>
                  )}
                  {request.retryBlocked && !request.busy && !request.streamProgress?.text && (
                    <p role="status">{adaptiveUi.interrupted}</p>
                  )}
                  {!!request.error && (
                    <div role="alert" className={appearance.notice}>
                      <p>
                        {request.error instanceof Error
                          ? request.error.message
                          : ai.serviceUnavailable}
                      </p>
                    </div>
                  )}
                  {request.cancelled && <p role="status">{uiText.v7Ui.locallyStopped}</p>}
                  {(request.pending || request.error) && !request.busy && (
                    <div className={appearance.recovery}>
                      {request.retryBlocked && validGuid(request.pending?.streamConversationId) && (
                        <Button variant="outline" onClick={() => void recoverHistory()}>
                          {adaptiveUi.recoverHistory}
                        </Button>
                      )}
                      {request.pending && (
                        <>
                          <p>{t.previousRequest}</p>
                          <p dir="auto">
                            {String(
                              request.pending.body?.message ?? request.pending.body?.query ?? '',
                            )}
                          </p>
                        </>
                      )}
                      <Button
                        disabled={
                          request.retryBlocked ||
                          request.waiting ||
                          discoveryPending ||
                          deepLinkBlocked
                        }
                        onClick={() => void send()}
                      >
                        {ai.retry}
                      </Button>
                      {request.pending ? (
                        <AssistantResetAction
                          title={ai.newRequest}
                          label={ai.editQuestion}
                          description={ai.changeRequest}
                          disabled={!request.restored}
                          onReset={request.reset}
                        />
                      ) : (
                        <Button variant="outline" onClick={request.reset}>
                          {ai.editQuestion}
                        </Button>
                      )}
                      {quotaRefused &&
                        (selectedPayer !== 'Organization' ||
                          session.context.activeRole === 'Manager') && (
                          <a
                            href={
                              selectedPayer === 'Organization'
                                ? '/personal/subscription?scope=organization'
                                : '/personal/subscription?view=plans'
                            }
                          >
                            {ai.credit}
                          </a>
                        )}
                    </div>
                  )}
                </>
              ) : (
                view !== 'menu' &&
                view !== 'add-source' && (
                  <section className={appearance.pageStack} data-assistant-subpage={view}>
                    {view === 'context' && (
                      <>
                        <PageLead
                          title={routeTitle.context}
                          description={translate('assistant.contextSourcesHint')}
                        />
                        {policy.isPending ? (
                          <LoadingSkeleton variant="fields" />
                        ) : policy.isError ? (
                          <ErrorState error={policy.error} onRetry={() => void policy.refetch()} />
                        ) : policy.unmetered ? (
                          <AssistantContextPicker
                            disabled={blocked}
                            onClose={navigation.back}
                            onSelected={() => {
                              setConversationContext('');
                              setSelectedContext(null);
                              if (conversationId || initialId) {
                                onNew(draft);
                                return true;
                              }
                            }}
                          />
                        ) : (
                          <div className={appearance.infoCard}>
                            <p>{uiText.v6Ui.assistantSchoolContext}</p>
                            {contextMismatch && (
                              <Button
                                disabled={blocked}
                                onClick={() => setSelectedContext(contextKey)}
                              >
                                {uiText.v6Ui.assistantUseCurrent}
                              </Button>
                            )}
                          </div>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          aria-expanded={showSourcesInContext}
                          data-assistant-control="quick-sources"
                          onClick={() => setShowSourcesInContext((value) => !value)}
                        >
                          {translate('client.selectSources')}
                        </Button>
                        {showSourcesInContext && (
                          <SourceCatalog
                            embedded
                            selection={{
                              items: sources,
                              onChange: chooseSources,
                              disabled: blocked,
                            }}
                            onCreate={openAdd}
                            sourceHref={(source) =>
                              assistantHref('source', conversationId ?? initialId, {
                                sourceId: source.sourceId,
                              })
                            }
                            onSourceOpen={(source) =>
                              navigation.open(
                                'source',
                                { sourceId: source.sourceId },
                                { returnFocus: 'source-' + source.sourceId },
                              )
                            }
                          />
                        )}
                        <Button
                          variant="outline"
                          data-assistant-control="payer"
                          onClick={() => navigation.open('payer')}
                        >
                          {ai.chooseQuota}
                        </Button>
                      </>
                    )}
                    {view === 'payer' && (
                      <>
                        <PageLead title={routeTitle.payer} description={ai.payerPolicy} />
                        <AssistantPayer
                          rows
                          value={selectedPayer}
                          onChange={choosePayer}
                          disabled={blocked}
                          checkQuota={!request.pending}
                        />
                        {waitingQuestion !== null && !selectedPayer && (
                          <p role="status">{ai.payerRequired}</p>
                        )}
                        <Button
                          disabled={request.busy || (!selectedPayer && !policy.unmetered)}
                          onClick={() => {
                            const shouldSend =
                              waitingQuestion !== null && waitingQuestion === draft.trim();
                            setWaitingQuestion(null);
                            navigation.back();
                            if (shouldSend) void send();
                          }}
                        >
                          {waitingQuestion !== null
                            ? ai.send
                            : translate('assistantRoutes.continueToChat')}
                        </Button>
                      </>
                    )}
                    {view === 'status' && (
                      <>
                        <PageLead title={routeTitle.status} />
                        <AssistantSubscription />
                        {policy.isPending ? (
                          <LoadingSkeleton count={1} />
                        ) : policy.isError ? (
                          <ErrorState error={policy.error} onRetry={() => void policy.refetch()} />
                        ) : selectedPayer && !policy.unmetered ? (
                          <AssistantQuotaNotice payer={selectedPayer} />
                        ) : null}
                        <Button
                          variant="outline"
                          data-assistant-control="payer"
                          onClick={() => navigation.open('payer')}
                        >
                          {ai.chooseQuota}
                        </Button>
                      </>
                    )}
                    {view === 'studio' && (
                      <AssistantBusinessStudio
                        tool={params.get('tool')}
                        onTool={(tool) => navigation.open('studio', { tool })}
                        onChat={() => openChat()}
                        catalogNavigation={{
                          onCreate: openAdd,
                          sourceHref: (source) =>
                            assistantHref(
                              'source',
                              conversationId ?? initialId,
                              { sourceId: source.sourceId },
                              assistantStudioPath,
                            ),
                          onSourceOpen: (source) =>
                            navigation.open(
                              'source',
                              { sourceId: source.sourceId },
                              {
                                path: assistantStudioPath,
                                returnFocus: 'source-' + source.sourceId,
                              },
                            ),
                        }}
                      />
                    )}
                    {view === 'source' && citation && (
                      <>
                        <CitationSource
                          citation={citation}
                          sourceHref={assistantHref('source', conversationId ?? initialId, {
                            sourceId: citation.sourceId,
                          })}
                          onOpenSource={() =>
                            navigation.open(
                              'source',
                              { sourceId: citation.sourceId },
                              { path: pathname },
                            )
                          }
                        />
                        <Button onClick={navigation.back}>
                          {translate('assistant.returnToAnswer')}
                        </Button>
                      </>
                    )}
                    {(view === 'source-status' || (view === 'source' && !citation)) && (
                      <>
                        {params.has('citation') && (
                          <p role="status">{translate('assistantRoutes.citationUnavailable')}</p>
                        )}
                        <AssistantSourcePage
                          key={sourceId}
                          id={sourceId}
                          status={view === 'source-status'}
                          selected={sources.some((item) => item.id === sourceId)}
                          disabled={
                            blocked ||
                            (sources.length >= 32 && !sources.some((item) => item.id === sourceId))
                          }
                          onSelect={(source) =>
                            chooseSources(
                              sources.some((item) => item.id === source.sourceId)
                                ? sources.filter((item) => item.id !== source.sourceId)
                                : [...sources, { id: source.sourceId, title: source.title }],
                            )
                          }
                          onOpen={() =>
                            view === 'source-status'
                              ? openAdd()
                              : sourceId && navigation.open('source-status', { sourceId })
                          }
                          onBack={navigation.back}
                        />
                      </>
                    )}
                  </section>
                )
              )}
              {view === 'add-source' && !addKind && (
                <section className={appearance.pageStack}>
                  <PageLead
                    title={routeTitle['add-source']}
                    description={translate('assistantRoutes.addHint')}
                  />
                  <div className={appearance.addChoices}>
                    <button
                      type="button"
                      data-assistant-control="add-file"
                      onClick={() =>
                        navigation.open('add-source', uploadRouteFields(addTarget, 'file'), {
                          path: pathname,
                        })
                      }
                    >
                      <Paperclip size={22} />
                      <span>
                        <b>{translate('assistantRoutes.file')}</b>
                        <small>{t.pdfHint}</small>
                      </span>
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      data-assistant-control="add-note"
                      onClick={() =>
                        navigation.open('add-source', uploadRouteFields(addTarget, 'text'), {
                          path: pathname,
                        })
                      }
                    >
                      <FileText size={22} />
                      <span>
                        <b>{translate('assistantRoutes.note')}</b>
                        <small>{t.textHint}</small>
                      </span>
                      <ChevronLeft size={18} />
                    </button>
                  </div>
                </section>
              )}
              {uploadKind && (
                <section
                  className={appearance.pageStack}
                  hidden={!showUpload}
                  aria-label={routeTitle['add-source']}
                  data-assistant-upload-page={showUpload ? uploadKind : undefined}
                >
                  <PageLead
                    title={routeTitle['add-source']}
                    description={translate(
                      uploadKind === 'file'
                        ? 'assistantRoutes.fileHint'
                        : 'assistantRoutes.noteHint',
                    )}
                  />
                  <SourceUpload
                    key={
                      uploadKind +
                      ':' +
                      uploadAttempt +
                      ':' +
                      addTarget.scope +
                      ':' +
                      addTarget.classId
                    }
                    target={addTarget}
                    kind={uploadKind}
                    draftScope={owner}
                    discardRef={discardSource}
                    onDirtyChange={(dirty, busy) => {
                      setUploadDirty(dirty);
                      setUploadBusy(busy);
                    }}
                    onSaved={async (source) => {
                      const attaching = composerUpload.current && uploadKind === 'file';
                      const processing = sourceIsProcessing(source);
                      const canAttach =
                        attaching &&
                        !processing &&
                        sourceAiSelectable(source) &&
                        !blocked &&
                        (sources.some((item) => item.id === source.sourceId) ||
                          sources.length < 32);
                      if (canAttach && !sources.some((item) => item.id === source.sourceId))
                        chooseSources([...sources, { id: source.sourceId, title: source.title }]);
                      await library.refetch();
                      setUploadDirty(false);
                      setUploadBusy(false);
                      setUploadAttempt((value) => value + 1);
                      setNotice(
                        translate(
                          canAttach
                            ? 'assistant.sourceAttached'
                            : processing
                              ? 'assistant.sourceSavedWhileProcessing'
                              : 'messages.sourceSavedSeparately',
                        ),
                      );
                      const current = new URLSearchParams(window.location.search);
                      if (
                        readAssistantView(current) !== 'add-source' ||
                        current.get('kind') !== uploadKind
                      )
                        return;
                      if (processing)
                        navigation.open(
                          'source-status',
                          { sourceId: source.sourceId },
                          { replace: true, path: pathname },
                        );
                      else navigation.back();
                    }}
                  />
                  {uploadDirty && !discardUpload && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploadBusy}
                      data-assistant-control="discard-file"
                      onClick={() => setDiscardUpload('clear')}
                    >
                      {translate(
                        uploadKind === 'file' ? 'assistantRoutes.discardFile' : 'common.cancel',
                      )}
                    </Button>
                  )}
                  {discardUpload && (
                    <AssistantConfirmation
                      title={t.leaveUpload}
                      description={t.leaveUploadHint}
                      confirm={translate('assistantRoutes.discardFile')}
                      onCancel={() => {
                        setDiscardUpload(null);
                        focusControl('discard-file');
                      }}
                      onConfirm={discardFile}
                    />
                  )}
                </section>
              )}
              {pendingPrompt && (
                <AssistantConfirmation
                  title={t.replaceDraft}
                  description={t.replaceDraftHint}
                  confirm={t.replaceDraft}
                  cancel={t.keepDraft}
                  onConfirm={() => fillPrompt(pendingPrompt)}
                  onCancel={() => {
                    setPendingPrompt(null);
                    if (promptOrigin.current) focusControl(promptOrigin.current);
                  }}
                />
              )}
              {newConfirm && !showMenu && (
                <AssistantConfirmation
                  title={t.newConfirm}
                  description={t.newConfirmHint}
                  confirm={t.newConversation}
                  onCancel={() => {
                    setNewConfirm(false);
                    focusControl('new');
                  }}
                  onConfirm={() => onNew()}
                />
              )}
            </div>
            {newConfirm && showMenu && (
              <AssistantConfirmation
                title={t.newConfirm}
                description={t.newConfirmHint}
                confirm={t.newConversation}
                onCancel={() => {
                  setNewConfirm(false);
                  focusControl('new');
                }}
                onConfirm={() => onNew()}
              />
            )}
            {!!notice && (
              <p className={appearance.toast} role="status">
                <span>{notice}</span>
                <button
                  type="button"
                  aria-label={uiText.text_313cbecb4dd3}
                  onClick={() => setNotice('')}
                >
                  <FigmaIcon name="close" size={21} />
                </button>
              </p>
            )}
            {conversationView && sources.length > 0 && (
              <div
                className={appearance.attachedSources}
                aria-label={translate('client.mySources')}
                role="group"
              >
                {sources.map((source) => (
                  <button
                    type="button"
                    key={source.id}
                    disabled={blocked}
                    aria-label={translate('messages.removeSourceFromMessage') + ' ' + source.title}
                    onClick={() => chooseSources(sources.filter((item) => item.id !== source.id))}
                  >
                    <FileText size={16} />
                    <bdi>{source.title}</bdi>
                    <X size={15} />
                  </button>
                ))}
              </div>
            )}
            {conversationView && (
              <div className={appearance.composeDock} data-assistant-composer-row>
                <Composer
                  className={appearance.composer}
                  dir="rtl"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void send();
                  }}
                  aria-busy={request.busy}
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    data-assistant-control="attach"
                    aria-label={t.addSource}
                    title={t.addSource}
                    disabled={blocked || discoveryPending || deepLinkBlocked}
                    onClick={() => openAdd(undefined, true)}
                  >
                    <Paperclip size={20} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    data-assistant-control="composer-sources"
                    aria-label={translate('assistant.previousSources')}
                    title={translate('client.selectSources')}
                    onClick={() => navigation.open('sources')}
                  >
                    <BookOpen size={22} aria-hidden="true" />
                  </Button>
                  <ComposerField
                    ref={composeRef}
                    dir="rtl"
                    placeholder={translate('assistant.write')}
                    rows={1}
                    enterKeyHint="enter"
                    className={appearance.composeInput}
                    value={draft}
                    maxLength={4000}
                    disabled={deepLinkBlocked || !request.restored}
                    aria-label={uiText.text_c3fd8e948061}
                    data-assistant-control="question"
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <ComposerEmoji
                    textarea={compose}
                    disabled={deepLinkBlocked || !request.restored}
                    onChange={setDraft}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className={appearance.send}
                    aria-label={uiText.text_a3dd80a69e93}
                    disabled={!canSend}
                  >
                    {request.busy ? (
                      <LoaderCircle size={22} className="spinner" />
                    ) : (
                      <ComposerSendIcon />
                    )}
                  </Button>
                  <p className={uiClass('sr-only')}>{t.optionalSources}</p>
                </Composer>
              </div>
            )}
          </div>
        </div>
      </ProductPage>
    </AssistantCitationNavigation.Provider>
  );
}
