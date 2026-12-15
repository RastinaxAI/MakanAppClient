import { ApiError, parseProblem } from './errors';
export type ContextGuard = {
  revision: string;
  onContextChanged?: () => void;
  isCurrent?: () => boolean;
  /** Session verification owns its final 401, avoiding a recursive expiry event. */
  onUnauthorized?: () => void;
};
export type ApiRequestInit = RequestInit & {
  expectedStatus?: number | readonly number[];
  responseReader?: (response: Response, ensureCurrent: () => void) => Promise<unknown>;
};
export async function request<T>(
  path: string,
  init: ApiRequestInit = {},
  guard?: ContextGuard,
): Promise<T> {
  const { expectedStatus, responseReader, ...options } = init;
  const ensureCurrent = () => {
    if (guard?.isCurrent && !guard.isCurrent())
      throw new DOMException('The request belongs to an earlier account or context.', 'AbortError');
  };
  ensureCurrent();
  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: {
        ...(typeof options.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...(guard ? { 'X-Makan-Context': guard.revision } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    ensureCurrent();
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new ApiError(0, {
      code:
        error instanceof Error && error.name === 'TimeoutError'
          ? 'REQUEST_TIMEOUT'
          : 'NETWORK_ERROR',
    });
  }
  ensureCurrent();
  const contractMismatch = () =>
    new ApiError(502, parseProblem({ code: 'CONTRACT_MISMATCH' }, 502, null, response.headers));
  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {}
    ensureCurrent();
    const p = parseProblem(
      body,
      response.status,
      response.headers.get('Retry-After'),
      response.headers,
    );
    if (p.code === 'CONTEXT_CHANGED') guard?.onContextChanged?.();
    if (response.status === 401) {
      if (guard?.onUnauthorized) guard.onUnauthorized();
      else if (typeof window !== 'undefined') window.dispatchEvent(new Event('makan:expired'));
    }
    throw new ApiError(response.status, p);
  }
  if (
    expectedStatus !== undefined &&
    !(typeof expectedStatus === 'number'
      ? response.status === expectedStatus
      : expectedStatus.includes(response.status))
  )
    throw contractMismatch();
  if ((options.method ?? 'GET').toUpperCase() === 'HEAD' || response.status === 204)
    return undefined as T;
  if (
    response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() ===
    'application/problem+json'
  )
    throw contractMismatch();
  if (response.status === 202 && !response.headers.get('Content-Type')) return undefined as T;
  let result: unknown;
  try {
    result = responseReader
      ? await responseReader(response, ensureCurrent)
      : response.headers.get('Content-Type')?.includes('octet-stream')
        ? await response.blob()
        : await response.json();
  } catch (error) {
    ensureCurrent();
    if (error instanceof Error && error.name === 'AbortError') throw error;
    if (error instanceof ApiError) throw error;
    throw contractMismatch();
  }
  ensureCurrent();
  return result as T;
}
