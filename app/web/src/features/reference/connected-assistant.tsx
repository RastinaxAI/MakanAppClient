'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useEffect, useId, useRef, useState, type MutableRefObject } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ChevronRight, LoaderCircle } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { useAutosizeTextarea } from '@/components/hooks/use-autosize-textarea';
import { Dialog, DialogContent, DialogStyleContext } from '@/components/ui/dialog';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { LoadingSkeleton } from '@/components/ui/states';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { useViewState } from '@/components/hooks/use-view-state';
import { useSidebarLayout } from '@/components/navigation/sidebar-layout';
import { DesktopSidebarToggle } from '@/components/navigation/sidebar-toggle';
import { ContextBackLink } from '@/components/navigation/page-back';
import { uiClass } from '@/components/v5/classes';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { SceneLead } from '@/components/ui/page-lead';
import { Composer, ComposerField } from '@/components/ui/composer';
import { V5Scene } from '@/components/v5/scene';
import { usePersonal } from '@/features/personal/provider';
import { useWorkspaceSnapshot } from '@/features/personal/workspaces';
import {
  AssistantContextPanel,
  AssistantContextDrawer,
} from '@/features/personal/assistant/context-panel';
import {
  useAssistantSources,
  type AssistantSourceChoice,
} from '@/features/personal/sources/assistant-connection';
import type { SourceCreateTarget } from '@/features/personal/sources/catalog';
import {
  AssistantPayer,
  AssistantContextPicker,
  useAssistantPolicy,
  useAssistantContext,
} from '@/features/personal/assistant/payer';
import { AssistantResult, AssistantText } from '@/features/personal/assistant/result';
import { useAssistantHistory } from '@/features/personal/assistant/history';
import { useAssistantRequest } from '@/features/personal/assistant/use-assistant-request';
import { checkAssistantQuota } from '@/features/personal/assistant/preflight';
import { sourceVersions, validGuid, type AiPayer } from '@/features/personal/assistant/model';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { aiConversationId } from '@/lib/api/ai-stream';
import { contextSignature } from '@/lib/client-surface';

import { assistantPreparedPrompts } from '@/content/fa';
import appearance from './assistant.module.css';
import frameStyles from '@/components/v5/frame.module.css';
import tokens from '../../../design/tokens.json';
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
type Prompt = (typeof assistantPreparedPrompts)[number];
type Turn = {
  scope: string;
  reveal: boolean;
  question: string;
  result: Record<string, unknown>;
  receivedAt: string;
  operationId: string;
};

export function ReferenceAssistant() {
  const { session } = usePersonal();
  const params = useSearchParams();
  const queryId = params.get('conversationId') ?? params.get('conversation');
  const rawId = aiConversationId(queryId) ?? queryId;
  const localAck = useRef<{ id: string; owner: string; initialId: string | null } | null>(null);
  const [draftSession, setDraftSession, restored] = useViewState(
    'makan:draft:view:' + session.user.id + ':account:assistant:v103:new-session',
    0,
    (value): value is number => Number.isSafeInteger(value) && Number(value) >= 0,
  );
  const entry = useRef<(() => void) | null>(null);
  const [focusFresh, setFocusFresh] = useState(false);
  const [entryChecked, setEntryChecked] = useState(false);
  useEffect(() => {
    if (!restored) return;
    try {
      if (sessionStorage.getItem('makan:assistant:fresh-entry') === 'true') {
        sessionStorage.removeItem('makan:assistant:fresh-entry');
        localAck.current = null;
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
  function newWorkspace() {
    localAck.current = null;
    setFocusFresh(true);
    window.history.replaceState(null, '', '/personal/assistant');
    setDraftSession((value) => value + 1);
  }
  if (!restored || !entryChecked) return <LoadingSkeleton />;
  // This integer owns a local draft only. It is never sent as a conversation ID
  // or listed as a server history record. Only actual GUIDs can enter the DTO.
  const acknowledged = rawId && localAck.current?.id === rawId ? localAck.current : null;
  const owner = acknowledged?.owner ?? (rawId ? 'server:' + rawId : 'new:' + draftSession);
  const initialId = acknowledged ? acknowledged.initialId : rawId;
  return (
    <AssistantWorkspace
      key={session.user.id + ':' + owner}
      owner={owner}
      initialId={initialId}
      entry={entry}
      onNew={newWorkspace}
      autoFocus={focusFresh}
      onAcknowledged={(id) => {
        localAck.current = { id, owner, initialId };
        const next = new URLSearchParams(params);
        next.set('conversationId', id);
        window.history.replaceState(null, '', '/personal/assistant?' + next);
      }}
      onHistorySelect={(id) => {
        localAck.current = null;
        setFocusFresh(false);
        const next = new URLSearchParams(params);
        next.delete('tab');
        next.set('view', 'chat');
        next.set('conversationId', id);
        window.history.replaceState(null, '', '/personal/assistant?' + next);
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
  onHistorySelect,
}: {
  owner: string;
  initialId: string | null;
  entry: MutableRefObject<(() => void) | null>;
  onNew: () => void;
  autoFocus: boolean;
  onAcknowledged: (id: string) => void;
  onHistorySelect: (id: string) => void;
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
  const promptsOpen = params.get('view') === 'prompts' || params.get('tab') === 'outputs';
  const policy = useAssistantPolicy();
  const assistantContext = useAssistantContext(policy.unmetered);
  const spaces = useWorkspaceSnapshot();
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
  const requestedSourceDrawer = params.get('tab') === 'sources';
  const [drawerOpen, setDrawerOpen] = useState(
    params.get('view') === 'history' || params.get('tab') === 'sources',
  );
  const [browseOpen, setBrowseOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addKind, setAddKind] = useState<'file' | 'text' | null>(null);
  const [addTarget, setAddTarget] = useState<SourceCreateTarget>({
    scope: 'Personal',
    classId: null,
  });
  const [uploadDirty, setUploadDirty] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [discardUpload, setDiscardUpload] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<Prompt | null>(null);
  const promptOrigin = useRef<HTMLElement | null>(null);
  const promptApplied = useRef(false);
  const uploadOrigin = useRef<HTMLElement | null>(null);
  const [newConfirm, setNewConfirm] = useState(false);
  const [options, setOptions] = useState(false);
  const [waitingQuestion, setWaitingQuestion] = useState<string | null>(null);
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
    } catch {}
  }, [conversationId, draft, session.user.id]);
  const container = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const compose = useRef<HTMLTextAreaElement>(null);
  const composeRef = useAutosizeTextarea(compose, draft);
  const focusAfterSend = useRef(0);
  useEffect(() => () => cancelAnimationFrame(focusAfterSend.current), []);
  useEffect(() => {
    if (autoFocus && request.restored) compose.current?.focus({ preventScroll: true });
  }, [autoFocus, request.restored]);
  const contextTrigger = useRef<HTMLButtonElement>(null);
  const contextTitle = useRef<HTMLButtonElement>(null);
  const followResponse = useRef(true);
  const lastReveal = useRef('');
  const readPosition = useRef(0);
  const [bounds, setBounds] = useState({ top: 64, left: 0, width: 0, height: 0 });
  const { preferences, toggle, isDesktop } = useSidebarLayout();
  const contextPaneId = useId();
  const contextWidth = isDesktop ? tokens.layout.desktopContext : tokens.layout.tabletContext;
  const workspaceGap = tokens.layout.featureGap;
  const splitViewport = useMediaQuery('(min-width: 820px)');
  const canInline =
    splitViewport && bounds.width >= contextWidth + workspaceGap + tokens.layout.chatMinWidth;
  const inlinePanel = canInline && (!isDesktop || preferences.assistantContextExpanded);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const measure = () => {
      const r = node.getBoundingClientRect();
      setBounds({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, []);
  useEffect(() => {
    if (canInline && !requestedSourceDrawer) setDrawerOpen(false);
  }, [canInline, requestedSourceDrawer]);
  useEffect(() => {
    const current = turns.filter(
      (turn) =>
        turn.scope === historyScope && (turn.result.conversationId ?? null) === conversationId,
    );
    const last = current[current.length - 1];
    if (promptsOpen || !last || lastReveal.current === last.operationId) return;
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
  }, [promptsOpen, turns, historyScope, conversationId, history.data?.turns.length]);
  useEffect(() => {
    if (!promptsOpen && scroll.current) scroll.current.scrollTop = readPosition.current;
  }, [promptsOpen]);
  useEffect(() => {
    if (!request.streamProgress || promptsOpen || !followResponse.current) return;
    const frame = requestAnimationFrame(() => {
      if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [request.streamProgress, promptsOpen]);
  const chooseSources = (items: AssistantSourceChoice[]) => {
    setSources(items);
    if (items.length || selectedPayer === 'Organization') setSelectedContext(contextKey);
    else setSelectedContext(null);
  };
  const switchView = (prompts: boolean) => {
    if (scroll.current && !promptsOpen) readPosition.current = scroll.current.scrollTop;
    const next = new URLSearchParams(params);
    next.delete('tab');
    next.set('view', prompts ? 'prompts' : 'chat');
    window.history.replaceState(null, '', '/personal/assistant?' + next);
  };
  function startNew() {
    if (blocked) {
      setNotice(t.requestBusy);
      return;
    }
    if (draft.trim()) setNewConfirm(true);
    else onNew();
  }
  entry.current = startNew;
  function applyPrompt(prompt: Prompt) {
    promptOrigin.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    promptApplied.current = false;
    if (draft.trim() && draft !== prompt.text) {
      setPendingPrompt(prompt);
      return;
    }
    fillPrompt(prompt);
  }
  function fillPrompt(prompt: Prompt) {
    promptApplied.current = true;
    setDraft(prompt.text);
    setPendingPrompt(null);
    switchView(false);
    requestAnimationFrame(() => compose.current?.focus({ preventScroll: true }));
  }
  const openAdd = (target: SourceCreateTarget = { scope: 'Personal', classId: null }) => {
    uploadOrigin.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setAddTarget(target);
    setAddKind(null);
    setUploadDirty(false);
    setUploadBusy(false);
    setAddOpen(true);
  };
  const closeAdd = () => {
    if (uploadBusy) return;
    if (uploadDirty) setDiscardUpload(true);
    else setAddOpen(false);
  };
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
      setOptions(true);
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
          history.remember(value.conversationId);
          onAcknowledged(value.conversationId);
          const acknowledgedRoute = new URL(routeAtSend, window.location.origin);
          acknowledgedRoute.searchParams.set('conversationId', value.conversationId);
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
            focusLost &&
            !document.querySelector('[role="dialog"][data-state="open"]')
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
  const contextControl = isDesktop ? (
    <DesktopSidebarToggle
      pane="assistant"
      controls={contextPaneId}
      expanded={preferences.assistantContextExpanded}
      label={preferences.assistantContextExpanded ? t.collapseContext : t.expandContext}
      onToggle={() => toggle('assistantContextExpanded')}
    />
  ) : null;
  const contextProps = {
    library,
    selected: sources,
    onChange: chooseSources,
    disabled: blocked,
    onNew: startNew,
    onAdd: () => openAdd(),
    onBrowse: () => setBrowseOpen(true),
    history,
    conversationId: conversationId ?? initialId,
    onHistorySelect,
    collapseControl: preferences.assistantContextExpanded ? contextControl : null,
  };
  const quotaRefused =
    request.error instanceof ApiError &&
    ['AI_QUOTA_NOT_AVAILABLE', 'SUBSCRIPTION_INACTIVE', 'QUOTA_EXCEEDED'].includes(
      request.error.problem.code ?? '',
    );
  const contextName =
    policy.unmetered && assistantContext.data?.kind !== 'Personal'
      ? (spaces.data?.workspaces.find(
          (space) =>
            space.membershipId === assistantContext.data?.membershipId &&
            space.role === assistantContext.data?.role,
        )?.organizationName ?? uiText.v101Ui.schoolAssistant)
      : uiText.v101Ui.personalAssistant;
  const canSend =
    !blocked &&
    !deepLinkBlocked &&
    !!draft.trim() &&
    draft.trim().length <= 4000 &&
    request.restored &&
    !request.waiting &&
    !discoveryPending;
  const header = (
    <header
      className={uiClass(appearance.header, frameStyles.webHeader)}
      data-web-page-header="assistant"
      role="banner"
    >
      {promptsOpen ? (
        <button
          type="button"
          className={uiClass(frameStyles.webHeaderBack, frameStyles.webOnly)}
          aria-label={uiText.common_back}
          onClick={() => switchView(false)}
        >
          <ChevronRight size={22} />
        </button>
      ) : (
        <ContextBackLink
          href="/personal/assistant?view=chat"
          className={uiClass(frameStyles.webHeaderBack, frameStyles.webOnly)}
          aria-label={uiText.common_back}
        >
          <ChevronRight size={22} />
        </ContextBackLink>
      )}
      {!preferences.assistantContextExpanded && contextControl}
      {!canInline && (
        <Button
          ref={contextTrigger}
          variant="secondary"
          size="icon"
          className={appearance.contextTrigger}
          aria-label={t.openContext}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <FigmaIcon name="composer-context" size={22} />
        </Button>
      )}
      <h1 className={frameStyles.webHeaderTitle} aria-label={t.title}>
        <button
          ref={contextTitle}
          type="button"
          onClick={() => setOptions(true)}
          aria-label={policy.unmetered ? uiText.v101Ui.assistantContext : ai.chooseQuota}
          title={contextName}
        >
          {t.title}
        </button>
      </h1>
      <Button
        variant="secondary"
        className={appearance.promptAction}
        onClick={() => switchView(!promptsOpen)}
      >
        <span>{promptsOpen ? t.backToChat : t.prompts}</span>
      </Button>
    </header>
  );
  return (
    <DialogStyleContext.Provider value={{ content: 'scope', overlay: '' }}>
      <V5Scene
        id={
          promptsOpen
            ? 'AST-24'
            : visibleTurns.length || history.data?.turns.length
              ? 'AST-02'
              : 'AST-01'
        }
        title={t.title}
        back="/personal"
        header={<></>}
        deep={false}
        layout="messenger"
        suppressDefaultMenu
      >
        <div
          className={appearance.workspace}
          ref={container}
          data-assistant-workspace-root
          data-inline-context={inlinePanel || undefined}
        >
          <aside
            id={contextPaneId}
            className={appearance.contextPane}
            aria-label={t.context}
            aria-hidden={!inlinePanel || undefined}
            inert={!inlinePanel}
            data-assistant-context-pane
            data-expanded={inlinePanel || undefined}
          >
            {canInline && <AssistantContextPanel {...contextProps} />}
          </aside>
          <div className={appearance.chatPane}>
            {header}
            <div
              ref={scroll}
              className={uiClass(appearance.body, promptsOpen && appearance.promptBody)}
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
                if (!promptsOpen) {
                  const node = event.currentTarget;
                  readPosition.current = node.scrollTop;
                  if (!request.busy || !followResponse.current)
                    followResponse.current =
                      node.scrollHeight - node.scrollTop - node.clientHeight < 96;
                }
              }}
            >
              {policy.unmetered && (
                <p className={uiClass('sr-only')} role="status" data-assistant-unmetered>
                  {uiText.v101Ui.unmetered}
                </p>
              )}
              {!!turns.length && (
                <p className={uiClass('sr-only')} role="status" data-assistant-response-status>
                  {t.answerReady(turns.length)}
                </p>
              )}
              {promptsOpen ? (
                <section className={appearance.prepared} data-assistant-prompts>
                  <SceneLead scene="AST03" />
                  <div className={appearance.promptGrid}>
                    {assistantPreparedPrompts.map((prompt) => (
                      <button
                        className={appearance.promptCard}
                        key={prompt.id}
                        type="button"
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
              ) : (
                <>
                  {!initialId && !visibleTurns.length && !request.waiting && !request.error && (
                    <section className={appearance.startHint} data-assistant-start-hint>
                      <h2>{uiText.v102Ui.startTitle}</h2>
                      <p>{uiText.v102Ui.startHint}</p>
                    </section>
                  )}
                  {initialId && deepLinkBlocked && (
                    <div role="status" data-history-unavailable className={appearance.notice}>
                      <p>
                        {history.isFetching ? adaptiveUi.historyLoading : adaptiveUi.historyFailed}
                      </p>
                      {history.isError && (
                        <Button onClick={() => void history.refetch()}>{ai.retry}</Button>
                      )}
                      <Button onClick={startNew}>{t.newConversation}</Button>
                    </div>
                  )}
                  {!deepLinkBlocked &&
                    history.data?.turns.map((turn, index) =>
                      turn.role.toLowerCase() === 'user' ? (
                        <div
                          className={appearance.turn}
                          key={'history-' + index}
                          data-assistant-history-turn="user"
                        >
                          <div className="bubble mine">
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
                              <FigmaIcon name="assistant-response" size={21} />
                              <b>{uiText.v102Ui.assistantAnswer}</b>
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
                      <div className="bubble mine">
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
                        <ConfirmAction
                          title={ai.newRequest}
                          trigger={ai.editQuestion}
                          description={ai.changeRequest}
                          disabled={!request.restored}
                          onConfirm={async () => {
                            request.reset();
                            return true;
                          }}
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
                                : '/personal/subscription'
                            }
                          >
                            {ai.credit}
                          </a>
                        )}
                    </div>
                  )}
                </>
              )}
            </div>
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
            <div className={appearance.composeDock}>
              <Composer
                className={appearance.composer}
                data-ui="composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  void send();
                }}
                aria-busy={request.busy}
              >
                <ComposerField
                  ref={composeRef}
                  placeholder={translate('assistant.write')}
                  rows={1}
                  enterKeyHint="enter"
                  className={appearance.composeInput}
                  value={draft}
                  maxLength={4000}
                  disabled={deepLinkBlocked || !request.restored}
                  aria-label={uiText.text_c3fd8e948061}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <div className={appearance.composeControls}>
                  <p className={uiClass('sr-only')}>{t.optionalSources}</p>
                  <span className={appearance.composeSpacer} aria-hidden="true" />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label={t.addSource}
                    onClick={() => openAdd()}
                  >
                    <FigmaIcon name="composer-plus" size={22} />
                  </Button>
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
                      <FigmaIcon name="composer-send" size={22} />
                    )}
                  </Button>
                </div>
              </Composer>
            </div>
          </div>
        </div>
      </V5Scene>
      {(!canInline || requestedSourceDrawer) && (
        <AssistantContextDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          returnFocus={() => (contextTrigger.current ?? contextTitle.current)?.focus()}
        >
          <AssistantContextPanel
            {...contextProps}
            close={
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label={t.closeContext}>
                  <FigmaIcon name="v103-close" size={22} />
                </Button>
              </DialogPrimitive.Close>
            }
          />
        </AssistantContextDrawer>
      )}
      <Dialog open={browseOpen} onOpenChange={setBrowseOpen}>
        <DialogContent title={t.browseSources} className={appearance.catalogDialog}>
          <SourceCatalog
            embedded
            selection={{ items: sources, onChange: chooseSources, disabled: blocked }}
            onCreate={(target) => {
              setBrowseOpen(false);
              openAdd(target);
            }}
          />
        </DialogContent>
      </Dialog>
      <DialogStyleContext.Provider
        value={{
          content: 'scope',
          overlay: appearance.sourceOverlay,
        }}
      >
        <Dialog
          open={addOpen}
          onOpenChange={(open) => {
            if (!open) closeAdd();
          }}
        >
          <DialogContent
            title={t.addSource}
            description={!addKind ? t.addSourceHint : undefined}
            className={appearance.addDialog}
            closeIcon={<FigmaIcon name="v103-close" size={22} />}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (uploadOrigin.current?.isConnected)
                uploadOrigin.current.focus({ preventScroll: true });
              else compose.current?.focus({ preventScroll: true });
            }}
          >
            {!addKind ? (
              <div className={appearance.addChoices}>
                <button type="button" onClick={() => setAddKind('file')}>
                  <FigmaIcon name="v103-picker-pdf" size={24} />
                  <span>
                    <b>{t.pdf}</b>
                    <small>{t.pdfHint}</small>
                  </span>
                  <FigmaIcon name="v103-chevron-left" size={18} />
                </button>
                <button type="button" onClick={() => setAddKind('text')}>
                  <FigmaIcon name="v103-picker-text" size={24} />
                  <span>
                    <b>{t.text}</b>
                    <small>{t.textHint}</small>
                  </span>
                  <FigmaIcon name="v103-chevron-left" size={18} />
                </button>
              </div>
            ) : (
              <SourceUpload
                target={addTarget}
                kind={addKind}
                onDirtyChange={(dirty, busy) => {
                  setUploadDirty(dirty);
                  setUploadBusy(busy);
                }}
                onSaved={async () => {
                  await library.refetch();
                  setUploadDirty(false);
                  setUploadBusy(false);
                  setAddOpen(false);
                  setNotice(t.addedSource);
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      </DialogStyleContext.Provider>
      <ConfirmAction
        title={t.leaveUpload}
        description={t.leaveUploadHint}
        trigger={t.leaveUpload}
        hideTrigger
        open={discardUpload}
        onOpenChange={setDiscardUpload}
        onConfirm={async () => {
          setDiscardUpload(false);
          setUploadDirty(false);
          setAddOpen(false);
          return true;
        }}
      />
      <ConfirmAction
        title={t.replaceDraft}
        description={t.replaceDraftHint}
        trigger={t.replaceDraft}
        confirm={t.replaceDraft}
        hideTrigger
        open={!!pendingPrompt}
        onOpenChange={(open) => {
          if (!open) setPendingPrompt(null);
        }}
        onConfirm={async () => {
          if (pendingPrompt) fillPrompt(pendingPrompt);
          return true;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (promptApplied.current || !promptOrigin.current?.isConnected)
            compose.current?.focus({ preventScroll: true });
          else promptOrigin.current.focus({ preventScroll: true });
        }}
      />
      <ConfirmAction
        title={t.newConfirm}
        description={t.newConfirmHint}
        trigger={t.newConversation}
        hideTrigger
        open={newConfirm}
        onOpenChange={setNewConfirm}
        onConfirm={async () => {
          setNewConfirm(false);
          onNew();
          return true;
        }}
      />
      <Dialog
        open={options}
        onOpenChange={(open) => {
          setOptions(open);
          if (!open) setWaitingQuestion(null);
        }}
      >
        <DialogContent
          title={policy.unmetered ? uiText.v101Ui.assistantContext : ai.chooseQuota}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            contextTitle.current?.focus({ preventScroll: true });
          }}
        >
          <div className="v5-native-form">
            {policy.unmetered ? (
              <AssistantContextPicker
                disabled={blocked}
                onSelected={() => {
                  setConversationId(null);
                  setSelectedContext(null);
                }}
              />
            ) : (
              <AssistantPayer
                value={selectedPayer}
                onChange={(value) => {
                  setPayer(value);
                  if (value === 'Organization' || sources.length) setSelectedContext(contextKey);
                }}
                disabled={blocked}
                checkQuota={!request.pending}
              />
            )}
            {contextMismatch && (
              <Button
                variant="outline"
                disabled={blocked}
                onClick={() => setSelectedContext(contextKey)}
              >
                {uiText.v6Ui.assistantUseCurrent}
              </Button>
            )}
            {waitingQuestion !== null && <p role="alert">{ai.payerRequired}</p>}
            <p>{ai.privacy}</p>
            <Link href="/personal/assistant/studio">{t.legacyTools}</Link>
            <Button
              disabled={request.busy || (waitingQuestion !== null && !selectedPayer)}
              onClick={() => {
                const waiting = waitingQuestion;
                setWaitingQuestion(null);
                setOptions(false);
                if (waiting !== null) void send();
              }}
            >
              {waitingQuestion !== null ? ai.send : ai.done}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DialogStyleContext.Provider>
  );
}
