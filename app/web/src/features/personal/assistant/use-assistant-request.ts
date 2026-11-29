'use client';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useViewState } from '@/components/hooks/use-view-state';
import { ApiError } from '@/lib/api/errors';
import { usePersonal } from '../provider';
import { contextSignature } from '@/lib/client-surface';
import { readAiStream, type AiStreamProgress } from '@/lib/api/ai-stream';
import {
  acceptAssistantResult,
  assistantRequestScope,
  isAssistantIntent,
  type AssistantIntent,
  type AssistantContextBinding,
  validGuid,
} from './model';

/** Requests may consume quota. Persist the exact intent before a single send;
 * a lost response never causes an automatic retry or a different payer. */
export function useAssistantRequest(slot: string, assistantContext?: AssistantContextBinding) {
  const { call, session } = usePersonal(),
    cache = useQueryClient();
  const key = `makan:draft:ai-request:${session.user.id}:account:${slot}`;
  const legacy = useRef(`makan:draft:ai-request:${session.user.id}:${session.revision}:${slot}`);
  const initialContext = useRef(contextSignature(session.context));
  const currentContext = useRef(initialContext.current);
  currentContext.current = contextSignature(session.context);
  const assistantBinding = useRef(assistantContext);
  assistantBinding.current = assistantContext;
  const [pending, setPending, restored] = useViewState<AssistantIntent | null>(
    key,
    null,
    (v): v is AssistantIntent | null => v === null || isAssistantIntent(v),
    legacy.current,
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(),
    [result, setResult] = useState<Record<string, unknown>>(),
    [retryAt, setRetryAt] = useState(0),
    [waiting, setWaiting] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [streamProgress, setStreamProgress] = useState<AiStreamProgress>();
  const lock = useRef(false),
    alive = useRef(true),
    controller = useRef<AbortController | null>(null);
  const activeIntent = useRef<AssistantIntent | null>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    const left = retryAt - Date.now();
    setWaiting(left > 0);
    if (left > 0) {
      const timer = window.setTimeout(() => setWaiting(false), left);
      return () => window.clearTimeout(timer);
    }
  }, [retryAt]);
  async function run(prepare: (signal: AbortSignal) => Promise<AssistantIntent>) {
    if (pending?.streamReceived) return;
    if (lock.current || !restored || retryAt > Date.now()) return;
    lock.current = true;
    setBusy(true);
    setCancelled(false);
    setError(undefined);
    setResult(undefined);
    controller.current = new AbortController();
    activeIntent.current = null;
    try {
      const begunContext = currentContext.current;
      const selectedVersion = pending
        ? assistantBinding.current?.readVersion()
        : await assistantBinding.current?.ensureSelected(controller.current.signal);
      const prepared = pending ?? (await prepare(controller.current.signal));
      if (!isAssistantIntent(prepared)) throw new ApiError(400, { code: 'VALIDATION_ERROR' });
      const contextOwner =
        prepared.contextOwner ??
        (!pending && assistantBinding.current ? ('assistant' as const) : undefined);
      const intent = {
        ...prepared,
        ...(contextOwner ? { contextOwner } : {}),
        contextKey:
          prepared.contextKey ??
          (contextOwner === 'assistant'
            ? selectedVersion
            : pending
              ? initialContext.current
              : begunContext),
      };
      const boundContext = () =>
        intent.contextOwner === 'assistant'
          ? assistantBinding.current?.readVersion()
          : currentContext.current;
      if (
        (intent.contextOwner === 'assistant' || assistantRequestScope(intent) === 'context') &&
        intent.contextKey !== boundContext()
      )
        throw new ApiError(409, { code: 'AI_CONTEXT_RESELECT_REQUIRED' });
      sessionStorage.setItem(key, JSON.stringify(intent));
      activeIntent.current = intent;
      if (!alive.current) return;
      setPending(intent);
      const knowledge = intent.path.startsWith('/api/v1/ai/knowledge/');
      const streaming = intent.path === '/api/v1/ai/chat/stream';
      setStreamProgress(undefined);
      const value = await call<unknown>(intent.path, {
        scope: assistantRequestScope(intent),
        method: 'POST',
        expectedStatus: 200,
        signal: controller.current.signal,
        ...(streaming
          ? {
              responseReader: (response: Response, ensureCurrent: () => void) =>
                readAiStream(
                  response,
                  (progress) => {
                    ensureCurrent();
                    if (intent.contextOwner === 'assistant' && intent.contextKey !== boundContext())
                      throw new DOMException('Assistant context changed.', 'AbortError');
                    if (!intent.streamReceived) {
                      intent.streamReceived = true;
                      intent.streamConversationId = progress.conversationId;
                      sessionStorage.setItem(key, JSON.stringify(intent));
                      setPending({ ...intent });
                    }
                    if (alive.current) setStreamProgress(progress);
                  },
                  ensureCurrent,
                ),
            }
          : {}),
        headers: knowledge
          ? undefined
          : { 'X-AI-Operation-Id': intent.operationId, 'X-AI-Payer': intent.payer },
        ...(intent.body ? { body: JSON.stringify(intent.body) } : {}),
      });
      controller.current.signal.throwIfAborted();
      if (intent.contextOwner === 'assistant' && intent.contextKey !== boundContext())
        throw new ApiError(409, { code: 'AI_CONTEXT_RESELECT_REQUIRED' });
      const accepted = acceptAssistantResult(intent, value);
      sessionStorage.removeItem(key);
      sessionStorage.removeItem(legacy.current);
      if (!alive.current) return;
      setPending(null);
      setStreamProgress(undefined);
      setResult(accepted);
      setRetryAt(0);
      return accepted;
    } catch (e) {
      const intent = activeIntent.current;
      if (
        intent?.path.startsWith('/api/v1/ai/chat') &&
        e instanceof ApiError &&
        [
          'AI_OPERATION_ALREADY_COMPLETED',
          'AI_OPERATION_OUTCOME_UNKNOWN',
          'AI_OPERATION_PREVIOUSLY_FAILED',
        ].includes(e.problem.code ?? '')
      ) {
        intent.streamReceived = true;
        if (validGuid(intent.body?.conversationId))
          intent.streamConversationId = intent.body.conversationId;
        sessionStorage.setItem(key, JSON.stringify(intent));
        if (alive.current) setPending({ ...intent });
      }
      if (e instanceof ApiError && [403, 409, 412].includes(e.status))
        void cache.invalidateQueries({ queryKey: ['personal', session.user.id] });
      if (alive.current && !(e instanceof Error && e.name === 'AbortError')) {
        setError(e);
        if (e instanceof ApiError && e.problem.retryAfter)
          setRetryAt(Date.now() + e.problem.retryAfter * 1000);
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  function reset() {
    if (lock.current || !restored) return;
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(legacy.current);
    setPending(null);
    setError(undefined);
    setResult(undefined);
    setCancelled(false);
    setStreamProgress(undefined);
  }
  function cancelLocal() {
    if (!lock.current) return;
    setCancelled(true);
    controller.current?.abort();
  }
  return {
    run,
    reset,
    cancelLocal,
    cancelled,
    pending,
    restored,
    busy,
    error,
    result,
    waiting,
    streamProgress,
    retryBlocked: !!pending?.streamReceived,
  };
}
