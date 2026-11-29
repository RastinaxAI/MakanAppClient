import { ApiError, isRecord, parseProblem } from './errors';

export type AiStreamProgress = {
  requestId: string;
  correlationId: string | null;
  conversationId: string;
  text: string;
};
const guid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
/** The deployed AI service returns Guid N; request paths and DTOs require Guid D. */
export function aiConversationId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (guid.test(value)) return value.toLowerCase();
  if (!/^[\da-f]{32}$/i.test(value)) return null;
  return value.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5').toLowerCase();
}
const mismatch = (headers: Pick<Headers, 'get'>) =>
  new ApiError(502, parseProblem({ code: 'CONTRACT_MISMATCH' }, 502, null, headers));

/** POST SSE: network chunks are not events. A terminal done is the sole success. */
export async function readAiStream(
  response: Response,
  onProgress: (value: AiStreamProgress) => void,
  ensureCurrent: () => void = () => {},
): Promise<Record<string, unknown>> {
  if (
    !/^text\/event-stream(?:;|$)/i.test(response.headers.get('Content-Type') ?? '') ||
    !response.body
  )
    throw mismatch(response.headers);
  const reader = response.body.getReader(),
    decoder = new TextDecoder('utf-8', { fatal: true });
  let buffer = '',
    event = '',
    data: string[] = [],
    bytes = 0,
    sequence = 0;
  let progress: AiStreamProgress | undefined;
  let provenance: unknown;
  let result: Record<string, unknown> | undefined;
  let terminal = false;
  function dispatch() {
    ensureCurrent();
    if (!data.length) {
      event = '';
      return;
    }
    if (terminal) throw mismatch(response.headers);
    let value: unknown;
    try {
      value = JSON.parse(data.join('\n'));
    } catch {
      throw mismatch(response.headers);
    }
    data = [];
    if (!isRecord(value)) throw mismatch(response.headers);
    if (event === 'error') {
      terminal = true;
      const status =
        typeof value.status === 'number' &&
        Number.isInteger(value.status) &&
        value.status >= 400 &&
        value.status <= 599
          ? value.status
          : 502;
      throw new ApiError(status, parseProblem(value, status, null, response.headers));
    }
    if (event === 'start') {
      const conversationId = aiConversationId(value.conversationId);
      if (
        progress ||
        typeof value.requestId !== 'string' ||
        !value.requestId.trim() ||
        !conversationId ||
        (value.correlationId !== null &&
          value.correlationId !== undefined &&
          typeof value.correlationId !== 'string')
      )
        throw mismatch(response.headers);
      progress = {
        requestId: value.requestId,
        correlationId: (value.correlationId as string | null) ?? null,
        conversationId,
        text: '',
      };
      provenance = value.provenance;
      onProgress({ ...progress });
    } else if (event === 'delta') {
      if (
        !progress ||
        !Number.isSafeInteger(value.sequence) ||
        value.sequence !== sequence + 1 ||
        typeof value.text !== 'string'
      )
        throw mismatch(response.headers);
      sequence++;
      progress.text += value.text;
      if (progress.text.length > 1000000) throw mismatch(response.headers);
      onProgress({ ...progress });
    } else if (event === 'done') {
      if (
        !progress ||
        !progress.text.trim() ||
        value.requestId !== progress.requestId ||
        aiConversationId(value.conversationId) !== progress.conversationId ||
        (value.correlationId ?? null) !== progress.correlationId
      )
        throw mismatch(response.headers);
      terminal = true;
      // This is a presentation adapter for the acknowledged stream, not a fabricated JSON DTO.
      const metadata = isRecord(value.metadata) ? value.metadata : value;
      result = {
        requestId: progress.requestId,
        correlationId: progress.correlationId,
        conversationId: progress.conversationId,
        answer: { text: progress.text },
        ...((metadata.provenance ?? provenance) !== undefined
          ? { provenance: metadata.provenance ?? provenance }
          : {}),
        ...(metadata.citations !== undefined ? { citations: metadata.citations } : {}),
      };
    } else throw mismatch(response.headers);
    event = '';
  }
  function lines(final = false) {
    // CR, LF and CRLF can themselves straddle network chunks.
    let match: RegExpExecArray | null;
    while ((match = /\r\n|\r|\n/.exec(buffer))) {
      const at = match.index;
      if (!final && buffer[at] === '\r' && at === buffer.length - 1) break;
      const line = buffer.slice(0, at);
      buffer = buffer.slice(at + match[0].length);
      if (!line) dispatch();
      else if (!line.startsWith(':')) {
        const colon = line.indexOf(':'),
          field = colon < 0 ? line : line.slice(0, colon);
        const value = colon < 0 ? '' : line.slice(colon + 1).replace(/^ /, '');
        if (field === 'event') event = value;
        if (field === 'data') data.push(value);
      }
      if (data.join('\n').length > 131072) throw mismatch(response.headers);
    }
    if (buffer.length > 131072) throw mismatch(response.headers);
  }
  try {
    for (;;) {
      ensureCurrent();
      if (terminal) break;
      const chunk = await reader.read();
      ensureCurrent();
      if (chunk.done) {
        buffer += decoder.decode();
        lines(true);
        break;
      }
      bytes += chunk.value.byteLength;
      if (bytes > 2097152) throw mismatch(response.headers);
      buffer += decoder.decode(chunk.value, { stream: true });
      lines();
    }
    if (!terminal || !result || buffer.trim() || data.length)
      throw new ApiError(502, {
        code: 'AI_STREAM_INCOMPLETE',
        requiredAction: 'KEEP_DRAFT_NO_AUTO_RETRY',
      });
    return result;
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
