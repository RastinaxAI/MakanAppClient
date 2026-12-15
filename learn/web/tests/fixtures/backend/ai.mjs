// Isolated acceptance data. No provider, live backend, or billed request is used.
import { make, ids } from './state.mjs';
import { randomUUID } from 'node:crypto';
import { seedSources } from './sources.mjs';
function historyScope(state, auth) {
  const context = state.assistantContexts?.get(auth.user.id);
  return JSON.stringify(
    context
      ? [
          context.kind,
          context.organizationId,
          context.membershipId,
          context.role,
          context.subjectOrganizationPersonId,
          context.classId,
        ]
      : ['Personal', null, null, null, null, null],
  );
}
/** A successful injected result still travels over real SSE and commits only on done. */
export function overrideAiStream(ctx, value) {
  const { state, auth, body } = ctx;
  return sendAiStream(ctx, value, {}, () => {
    if (!value.answer?.text?.trim() || typeof value.conversationId !== 'string') return;
    state.aiConversations ??= new Map();
    state.aiOperations ??= new Map();
    const previous = state.aiConversations.get(value.conversationId);
    const row = previous ?? { owner: auth.user.id, scope: historyScope(state, auth), turns: [] };
    row.turns.push(
      { role: 'user', text: body.message },
      { role: 'assistant', text: value.answer.text },
    );
    state.aiConversations.set(value.conversationId, row);
    state.aiOperations.set(auth.user.id + ':adaptive:' + body.operationId, { body, value });
  });
}
export function seedAiIntegration(state, options = {}) {
  state.aiIntegration = { enabled: true, ...state.aiIntegration, ...options };
  state.aiOperations ??= new Map();
  state.knowledgeOperations ??= new Map();
  state.knowledgeStates ??= new Map();
}
export function sendAiStream({ res }, value, options = {}, completed = () => {}) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  const identity = {
    requestId: value.requestId,
    correlationId: value.correlationId ?? null,
    conversationId: value.conversationId?.replaceAll('-', ''),
    modelAlias: 'isolated-fixture',
  };
  const event = (name, data) => res.write(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`);
  event('start', { ...identity, provenance: value.provenance ?? { kind: 'General' } });
  const text = value.answer?.text ?? '',
    chunks = text.match(/.{1,24}/gs) ?? [];
  let index = 0;
  const timer = setInterval(() => {
    if (res.destroyed) return clearInterval(timer);
    if (index < chunks.length) {
      event('delta', { sequence: options.badSequence ? 7 : index + 1, text: chunks[index++] });
      if (options.partial && index === 1) {
        clearInterval(timer);
        res.end();
      }
      return;
    }
    clearInterval(timer);
    if (options.streamError)
      event('error', { code: 'AI_PROVIDER_UNAVAILABLE', requestId: identity.requestId });
    else {
      event('done', {
        ...identity,
        metadata: { modelAlias: 'isolated-fixture', processingTimeMs: 1 },
      });
      completed();
    }
    res.end();
  }, options.streamDelay ?? 4);
  res.on('close', () => clearInterval(timer));
  return true;
}
export function aiIntegrationRoute({ state, auth, url, req, res, body, send }) {
  const path = url.pathname;
  const lifecycle =
    /^\/api\/v1\/sources\/([^/]+)\/versions\/(\d+)\/knowledge\/(status|ingest|delete|supersede|reindex)$/.exec(
      path,
    );
  const knowledge = path.startsWith('/api/v1/ai/knowledge/');
  const ai = path.startsWith('/api/v1/ai/') && path !== '/api/v1/ai/sources/preflight';
  const quota = path === '/api/v1/commerce/ai/simple-text/preflight';
  if (!lifecycle && !ai && !quota) return false;
  const options = state.aiIntegration;
  state.aiConversations ??= new Map();
  const conversationScope = historyScope(state, auth);
  const history = /^\/api\/v1\/ai\/conversations\/([^/]+)\/history$/.exec(path);
  if (history && req.method === 'GET') {
    const row = state.aiConversations.get(history[1]);
    if (!row || row.owner !== auth.user.id || row.scope !== conversationScope)
      return send({ code: 'AI_CONVERSATION_NOT_FOUND' }, 404);
    const turns = row.turns.slice(-20);
    while (turns.reduce((n, t) => n + [...t.text].length, 0) > 12000) turns.shift();
    return send({ conversationId: history[1].replaceAll('-', ''), turns });
  }
  if (/^\/api\/v1\/ai\/conversations(?:\/search|\/[^/]+\/transcript)?$/.test(path))
    return send({ code: 'NOT_FOUND' }, 404);
  if (!options?.enabled)
    return send(
      {
        code: 'AI_RUNTIME_UNAVAILABLE',
        requestId: 'fixture-unavailable',
        correlationId: 'fixture-ai',
      },
      503,
    );
  if (quota)
    return send(
      make('AiQuotaPreflightDto', {
        payer: body.payer ?? 'Organization',
        ownerType: body.payer === 'Organization' ? 'Organization' : 'Individual',
        ownerId: body.payer === 'Organization' ? ids.org : auth.user.id,
        unit: 'SimpleText',
        amount: 1,
        remaining: options.quotaAllowed === false ? 0 : 30,
        allowed: options.quotaAllowed !== false,
        errorCode:
          options.quotaAllowed === false ? (options.quotaCode ?? 'AI_QUOTA_NOT_AVAILABLE') : null,
        requiresExplicitSelection: !body.payer,
        usageMode: options.usageMode ?? 'Commercial',
      }),
    );
  if (path === '/api/v1/ai/assistant-context') {
    state.assistantContexts ??= new Map();
    const current = state.assistantContexts.get(auth.user.id);
    if (req.method === 'GET') return current ? send(current) : send(null, 204);
    if (body.expectedVersion !== (current?.version ?? null))
      return send({ code: 'CONCURRENCY_CONFLICT' }, 409);
    if (
      body.kind !== 'Personal' &&
      (body.membershipId !== auth.membershipId || body.role !== auth.role)
    )
      return send({ code: 'AUTH_FORBIDDEN' }, 403);
    const next = make('AssistantContextResult', {
      kind: body.kind,
      organizationId: body.kind === 'Personal' ? null : ids.org,
      membershipId: body.membershipId ?? null,
      role: body.role ?? null,
      subjectOrganizationPersonId: body.subjectOrganizationPersonId ?? null,
      classId: body.classId ?? null,
      selectedAtUtc: new Date().toISOString(),
      version: String(Number(current?.version ?? 0) + 1),
      upstreamContextSupported: false,
      limitation: 'Fixture: provider context is unavailable.',
    });
    state.assistantContexts.set(auth.user.id, next);
    return send(next);
  }
  seedSources(state, auth);
  const sourceAllowed = (row) =>
    row &&
    row.scope !== 'Library' &&
    (row.scope === 'Personal'
      ? row.ownerUserId === auth.user.id
      : auth.context.workspaceType === 'Organization' &&
        row.organizationId === auth.context.organizationId);
  if (lifecycle) {
    const [, sourceId, versionText, action] = lifecycle,
      version = Number(versionText),
      row = state.sources.get(sourceId);
    if (!sourceAllowed(row) || row.currentVersion !== version)
      return send({ code: 'SOURCE_NOT_FOUND' }, 404);
    const key = sourceId + ':' + version;
    const status = () =>
      make('KnowledgeProcessingStatus', {
        sourceId,
        version,
        state: state.knowledgeStates.get(key) ?? options.knowledgeState ?? 'NotIngested',
        updatedAtUtc: new Date().toISOString(),
      });
    if (action === 'status' && req.method === 'GET') return send(status());
    const writer =
      row.scope === 'Personal'
        ? row.ownerUserId === auth.user.id
        : ['Teacher', 'Manager'].includes(auth.context.activeRole);
    if (!writer) return send({ code: 'AUTH_FORBIDDEN' }, 403);
    if (body.expectedVersion !== row.version) return send({ code: 'CONCURRENCY_CONFLICT' }, 412);
    const operationKey = auth.user.id + ':' + body.clientOperationId;
    const previous = state.knowledgeOperations.get(operationKey);
    if (previous)
      return previous.path === path && JSON.stringify(previous.body) === JSON.stringify(body)
        ? send(previous.value, previous.status)
        : send({ code: 'IDEMPOTENCY_CONFLICT' }, 409);
    state.knowledgeStates.set(
      key,
      action === 'delete' ? 'Deleted' : action === 'supersede' ? 'Superseded' : 'Queued',
    );
    const value = status(),
      code = ['ingest', 'reindex'].includes(action) ? 202 : 200;
    state.knowledgeOperations.set(operationKey, { path, body, value, status: code });
    return send(value, code);
  }
  if (options.status)
    return send(
      {
        code: options.code ?? 'AI_RUNTIME_UNAVAILABLE',
        requestId: 'fixture-failed',
        correlationId: 'fixture-ai',
      },
      options.status,
    );
  if (path === '/api/v1/ai/chat' || path === '/api/v1/ai/chat/stream') {
    const operation = req.headers['x-ai-operation-id'];
    if (!operation || operation !== body.operationId)
      return send({ code: 'AI_OPERATION_ID_MISMATCH' }, 400);
    const opKey = auth.user.id + ':adaptive:' + operation;
    if (state.aiOperations.has(opKey)) return send({ code: 'AI_OPERATION_ALREADY_COMPLETED' }, 409);
    let conversationId = body.conversationId;
    const previous = conversationId && state.aiConversations.get(conversationId);
    if (
      conversationId &&
      (!previous || previous.owner !== auth.user.id || previous.scope !== conversationScope)
    )
      return send({ code: 'AI_CONVERSATION_NOT_FOUND' }, 404);
    if (!conversationId) conversationId = randomUUID();
    const versions = body.selectedSources ?? [];
    const sourceRows = versions.map((v) => state.sources.get(v.sourceId));
    if (
      versions.some(
        (v, i) =>
          !sourceAllowed(sourceRows[i]) ||
          sourceRows[i].revision !== v.version ||
          !sourceRows[i].aiReady,
      )
    )
      return send({ code: 'SOURCE_ACCESS_DENIED' }, 403);
    const row = sourceRows[0],
      selected = versions[0];
    const citation = selected
      ? {
          sourceId: selected.sourceId,
          version: selected.version,
          chunkId: 'fixture-chunk-1',
          title: row.title,
          pageStart: 2,
          pageEnd: 2,
          sectionTitle: null,
          quotePreview: 'نقل مجاز از دادهٔ آزمون',
        }
      : null;
    if (citation && options.foreignCitation) citation.sourceId = options.foreignCitation;
    const value = make('AiChatResult', {
      requestId: 'fixture-business-' + operation,
      correlationId: 'fixture-ai',
      conversationId,
      answer: {
        text: selected
          ? 'پاسخ مستند آزمایشی از نسخهٔ انتخاب‌شده'
          : 'پاسخ واقعی قرارداد در محیط آزمون',
        language: 'fa',
      },
      provenance: { kind: selected ? 'KnowledgeRag' : 'General' },
      citations: citation ? [citation] : [],
    });
    const record = previous ?? { owner: auth.user.id, scope: conversationScope, turns: [] };
    const complete = () => {
      record.turns.push(
        { role: 'user', text: body.message },
        { role: 'assistant', text: value.answer.text },
      );
      state.aiConversations.set(conversationId, record);
    };
    state.aiOperations.set(opKey, { body, value });
    if (options.lostAck) {
      options.lostAck = false;
      complete();
      return send({ code: 'UPSTREAM_UNAVAILABLE' }, 503);
    }
    if (path.endsWith('/stream')) return sendAiStream({ res }, value, options, complete);
    complete();
    return send(value);
  }
  if (knowledge) {
    const allowed = (body.sources ?? []).every((source) => {
      const row = state.sources.get(source.sourceId);
      return sourceAllowed(row) && row.revision === source.version && row.aiReady;
    });
    if (!body.sources?.length || !allowed) return send({ code: 'SOURCE_ACCESS_DENIED' }, 403);
    const source = body.sources[0],
      row = state.sources.get(source.sourceId),
      citation = {
        sourceId: source.sourceId,
        version: source.version,
        chunkId: 'fixture-chunk-1',
        title: row.title,
        pageStart: 2,
        pageEnd: 2,
        sectionTitle: null,
        quotePreview: 'نقل مجاز از دادهٔ آزمون',
      };
    if (options.foreignCitation) citation.sourceId = options.foreignCitation;
    const key = auth.user.id + ':' + body.clientOperationId;
    if (state.aiOperations.has(key)) return send({ code: 'AI_OPERATION_ALREADY_COMPLETED' }, 409);
    const value = path.endsWith('/retrieve')
      ? {
          requestId: 'fixture-retrieve',
          correlationId: 'fixture-ai',
          status: 'Ok',
          results: [
            {
              ...source,
              chunkId: citation.chunkId,
              rank: 1,
              text: 'محتوای مرتبط مجاز آزمایشی',
              citation,
            },
          ],
        }
      : {
          requestId: 'fixture-rag',
          correlationId: 'fixture-ai',
          status: 'Ok',
          answer: 'پاسخ مستند آزمایشی از نسخهٔ انتخاب‌شده',
          claims: [{ text: 'ادعای آزمون', citations: [citation] }],
          citations: [citation],
        };
    state.aiOperations.set(key, { path, body, value });
    if (options.lostAck) {
      options.lostAck = false;
      return send({ code: 'UPSTREAM_UNAVAILABLE' }, 503);
    }
    return send(value);
  }
  const role = auth.context.workspaceType === 'Organization' ? auth.context.activeRole : null;
  const expectedRole = path.includes('/teachers/')
    ? 'Teacher'
    : path.includes('/managers/')
      ? 'Manager'
      : path.includes('/parents/')
        ? 'Parent'
        : path === '/api/v1/ai/chat'
          ? null
          : 'Student';
  if (expectedRole && role !== expectedRole) return send({ code: 'AUTH_FORBIDDEN' }, 403);
  const targetClass = /\/classes\/([^/]+)/.exec(path)?.[1];
  if (targetClass && targetClass !== ids.class) return send({ code: 'CLASS_NOT_FOUND' }, 404);
  if (path.includes('/parents/') && !auth.context.subjectOrganizationPersonId)
    return send({ code: 'LEARNER_NOT_FOUND' }, 404);
  const operationId = req.headers['x-ai-operation-id'];
  if (!operationId || (body.operationId && body.operationId !== operationId))
    return send({ code: 'AI_OPERATION_ID_MISMATCH' }, 400);
  const payer = req.headers['x-ai-payer'];
  if (!['Organization', 'Individual', 'FreeTrial'].includes(payer))
    return send({ code: 'AI_PAYER_SELECTION_REQUIRED' }, 400);
  const signature = JSON.stringify({ path, body, payer }),
    key =
      auth.user.id +
      ':' +
      auth.context.workspaceType +
      ':' +
      auth.context.activeRole +
      ':' +
      operationId;
  const previous = state.aiOperations.get(key);
  if (previous)
    return previous.signature === signature
      ? send(previous.value)
      : send({ code: 'AI_OPERATION_IDEMPOTENCY_CONFLICT' }, 409);
  const schema = path.endsWith('/chat')
    ? 'AiChatResult'
    : path.endsWith('/analyze')
      ? 'AiStudentAnalysisResponse'
      : path.endsWith('/study-plan')
        ? 'AiStudyPlanResponse'
        : path.endsWith('/explain')
          ? 'AiHomeworkExplanationResponse'
          : path.endsWith('/prepare')
            ? 'AiExamPreparationResponse'
            : path.endsWith('/child-summary')
              ? 'AiParentChildSummaryResponse'
              : path.endsWith('/activity-suggestions')
                ? 'AiActivitySuggestionsResponse'
                : 'AiRoleInsightResponse';
  const value = make(schema, {
    requestId: 'fixture-business-' + operationId,
    correlationId: 'fixture-ai',
    ...(schema === 'AiChatResult'
      ? {
          answer: { text: 'پاسخ واقعی قرارداد در محیط آزمون', language: 'fa' },
          conversationId: ids.chat,
        }
      : schema === 'AiHomeworkExplanationResponse'
        ? { explanation: 'راهنمای مجاز تکلیف آزمایشی' }
        : schema === 'AiParentChildSummaryResponse'
          ? { academicSummary: 'خلاصهٔ مجاز فرزند انتخاب‌شده' }
          : { summary: 'خلاصهٔ مجاز آموزشی در محیط آزمون' }),
  });
  state.aiOperations.set(key, { signature, value });
  if (options.lostAck) {
    options.lostAck = false;
    return send({ code: 'UPSTREAM_UNAVAILABLE' }, 503);
  }
  return send(value);
}
