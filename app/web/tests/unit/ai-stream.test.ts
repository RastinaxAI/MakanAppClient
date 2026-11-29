import { describe, it, expect } from 'vitest';
import { aiConversationId, readAiStream } from '@/lib/api/ai-stream';
import { ApiError } from '@/lib/api/errors';
const identity = {
  requestId: 'actual-request',
  correlationId: 'actual-correlation',
  conversationId: '00000000-0000-4000-8000-000000000777',
};
const event = (name: string, value: unknown) =>
  `event: ${name}\ndata: ${JSON.stringify(value)}\n\n`;
const start = event('start', identity),
  done = event('done', { ...identity, metadata: { provenance: { kind: 'General' } } });
const delta = (sequence = 1, text = 'پاسخ واقعی') => event('delta', { sequence, text });
function response(text: string, step = 1, close = true, cancelled?: () => void) {
  const bytes = new TextEncoder().encode(text);
  return new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        for (let i = 0; i < bytes.length; i += step) c.enqueue(bytes.slice(i, i + step));
        if (close) c.close();
      },
      cancel: cancelled,
    }),
    { headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } },
  );
}
describe('adaptive POST event stream', () => {
  it('retains the actual SSE error status, request identity and non-retryable decision', async () => {
    await expect(
      readAiStream(
        response(
          start +
            event('error', {
              status: 503,
              code: 'AI_SERVICE_UNAVAILABLE',
              retryable: false,
              requestId: identity.requestId,
              correlationId: identity.correlationId,
            }),
        ),
        () => {},
      ),
    ).rejects.toMatchObject({
      status: 503,
      problem: { status: 503, retryable: false, requestId: identity.requestId },
    });
  });
  it('accepts deployed Guid N identities and start provenance without relaxing request UUID validation', async () => {
    const wireIdentity = {
      ...identity,
      conversationId: identity.conversationId.replaceAll('-', ''),
    };
    const result = await readAiStream(
      response(
        event('start', {
          ...wireIdentity,
          modelAlias: 'education-fast',
          provenance: { kind: 'General', reason: null },
        }) +
          delta(1, '۴') +
          event('done', {
            ...wireIdentity,
            metadata: { modelAlias: 'education-fast', processingTimeMs: 980 },
          }),
      ),
      () => {},
    );
    expect(result).toMatchObject({
      ...identity,
      answer: { text: '۴' },
      provenance: { kind: 'General', reason: null },
    });
    expect(aiConversationId(wireIdentity.conversationId.toUpperCase())).toBe(
      identity.conversationId,
    );
    for (const invalid of [null, '', 'not-a-guid', '../history', '0'.repeat(31), 'g'.repeat(32)])
      expect(aiConversationId(invalid)).toBeNull();
  });
  it('decodes split UTF-8 and CRLF, joins deltas once, and accepts only the terminal done', async () => {
    const progress: string[] = [];
    const text = (
      ': heartbeat\n\n' +
      start +
      delta(1, 'سلام ') +
      delta(2, 'دنیا') +
      done
    ).replaceAll('\n', '\r\n');
    const result = await readAiStream(response(text), (p) => progress.push(p.text));
    expect(progress).toEqual(['', 'سلام ', 'سلام دنیا']);
    expect(result).toMatchObject({
      ...identity,
      answer: { text: 'سلام دنیا' },
      provenance: { kind: 'General' },
    });
  });
  it('returns after done even if the server has not closed the socket and cancels the reader', async () => {
    let cancelled = false;
    const result = await readAiStream(
      response(start + delta() + done, 4096, false, () => {
        cancelled = true;
      }),
      () => {},
    );
    expect(result.answer).toEqual({ text: 'پاسخ واقعی' });
    expect(cancelled).toBe(true);
  });
  it('never accepts HTTP200 or EOF with only partial text', async () => {
    const partial: string[] = [];
    await expect(
      readAiStream(response(start + delta()), (p) => partial.push(p.text)),
    ).rejects.toMatchObject({
      problem: { code: 'AI_STREAM_INCOMPLETE', requiredAction: 'KEEP_DRAFT_NO_AUTO_RETRY' },
    });
    expect(partial.at(-1)).toBe('پاسخ واقعی');
  });
  for (const [name, text] of [
    ['delta before start', delta() + done],
    ['duplicate start', start + start + delta() + done],
    ['skipped sequence', start + delta(2) + done],
    ['duplicate sequence', start + delta() + delta() + done],
    [
      'wrong identity',
      start +
        delta() +
        event('done', { ...identity, conversationId: '00000000-0000-4000-8000-000000000778' }),
    ],
    ['empty answer', start + done],
    ['duplicate done', start + delta() + done + done],
    ['unknown event', start + event('debug', { text: 'not a delta' }) + done],
  ])
    it('rejects ' + name, async () => {
      await expect(readAiStream(response(text, 4096), () => {})).rejects.toBeInstanceOf(ApiError);
    });
  it('handles an error event as failure even after deltas and never runs done', async () => {
    await expect(
      readAiStream(
        response(
          start + delta() + event('error', { code: 'AI_PROVIDER_UNAVAILABLE' }) + done,
          4096,
        ),
        () => {},
      ),
    ).rejects.toMatchObject({ problem: { code: 'AI_PROVIDER_UNAVAILABLE' } });
  });
  it('checks account/context ownership before exposing every chunk and releases the reader', async () => {
    let current = true,
      cancelled = false;
    await expect(
      readAiStream(
        response(start + delta() + done, 1, false, () => {
          cancelled = true;
        }),
        () => {
          current = false;
        },
        () => {
          if (!current) throw new DOMException('Changed', 'AbortError');
        },
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(cancelled).toBe(true);
  });
  it('rejects non-SSE and overlarge event frames instead of pretending they completed', async () => {
    await expect(
      readAiStream(Response.json({ answer: 'not SSE' }), () => {}),
    ).rejects.toBeInstanceOf(ApiError);
    await expect(
      readAiStream(response('data: ' + 'a'.repeat(131073), 4096), () => {}),
    ).rejects.toBeInstanceOf(ApiError);
  });
});
