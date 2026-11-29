import type { paths } from '@/generated/api/schema';
import { ApiError, isJsonContentType, isProblemPayload, parseProblem } from './errors';
import { mediaPreviewKind } from '@/lib/moderation-policy';
type GetPaths = { [K in keyof paths]: paths[K] extends { get: unknown } ? K : never }[keyof paths];
type GetResult<P extends GetPaths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer T } } } };
}
  ? T
  : unknown;
export type ContextGuard = {
  revision: string;
  onContextChanged?: () => void;
  onPermissionDenied?: (path: string) => void;
  isCurrent?: () => boolean;
};
export type ResponseOptions = {
  allowEmpty?: boolean;
  allowAccepted?: boolean;
};
export async function request<T>(
  path: string,
  init: RequestInit = {},
  guard?: ContextGuard,
  options: ResponseOptions = {},
): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const ensureCurrent = () => {
    if (guard?.isCurrent && !guard.isCurrent())
      throw new DOMException('The request belongs to an earlier account or context.', 'AbortError');
  };
  ensureCurrent();
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: {
        ...(init.body && !(init.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(guard ? { 'X-Makan-Context': guard.revision } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    ensureCurrent();
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new ApiError(
      null,
      {
        code:
          error instanceof Error && error.name === 'TimeoutError'
            ? 'CLIENT_TIMEOUT'
            : 'NETWORK_ERROR',
      },
      error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network',
      method,
    );
  }
  ensureCurrent();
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
    if (response.status === 403) guard?.onPermissionDenied?.(path);
    if (
      (response.status === 401 || p.code === 'PLATFORM_OWNER_REQUIRED') &&
      typeof window !== 'undefined'
    )
      window.dispatchEvent(new Event('makan:expired'));
    throw new ApiError(response.status, p, 'http', method);
  }
  const malformed = (code: string, body?: unknown) =>
    new ApiError(
      response.status,
      {
        ...parseProblem(body, response.status, undefined, response.headers),
        ...(isProblemPayload(body) ? {} : { code }),
      },
      'invalid-response',
      method,
    );
  if (method === 'HEAD') return undefined as T;
  if (response.status === 204 || response.status === 205) {
    if (method === 'GET' && !options.allowEmpty) throw malformed('EMPTY_RESPONSE');
    return undefined as T;
  }
  const contentType = (response.headers.get('Content-Type') ?? '').toLowerCase();
  try {
    if (contentType.includes('octet-stream') || mediaPreviewKind(contentType)) {
      const blob = await response.blob();
      ensureCurrent();
      if (response.status === 202 && !options.allowAccepted)
        throw new ApiError(202, { code: 'OPERATION_ACCEPTED' }, 'pending', method);
      return blob as T;
    }
    const text = await response.text();
    ensureCurrent();
    if (!text.trim()) {
      if (!options.allowEmpty) throw malformed('EMPTY_RESPONSE');
      if (response.status === 202 && !options.allowAccepted)
        throw new ApiError(202, { code: 'OPERATION_ACCEPTED' }, 'pending', method);
      return undefined as T;
    }
    if (!isJsonContentType(contentType)) throw malformed('UNEXPECTED_CONTENT_TYPE');
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw malformed('INVALID_JSON');
    }
    if (contentType.includes('application/problem+json') || isProblemPayload(body))
      throw malformed('INVALID_RESPONSE', body);
    if (response.status === 202 && !options.allowAccepted)
      throw new ApiError(
        202,
        { ...parseProblem({}, 202, undefined, response.headers), code: 'OPERATION_ACCEPTED' },
        'pending',
        method,
      );
    return body as T;
  } catch (error) {
    ensureCurrent();
    if (error instanceof ApiError || (error instanceof Error && error.name === 'AbortError'))
      throw error;
    throw new ApiError(
      response.status,
      parseProblem({}, response.status, undefined, response.headers),
      error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network',
      method,
    );
  }
}
export function get<P extends GetPaths>(
  template: P,
  path: string,
  guard: ContextGuard,
  signal?: AbortSignal,
): Promise<GetResult<P>> {
  return request<GetResult<P>>('/api/backend' + path, { signal }, guard);
}
