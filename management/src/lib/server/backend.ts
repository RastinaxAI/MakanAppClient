import 'server-only';
import { randomUUID } from 'node:crypto';
import { isSessionRead, ExclusiveSessionRequired } from './session-lock';
import { NextResponse } from 'next/server';
import { serverConfig } from './config';
import {
  readSession,
  writeSession,
  removeSession,
  cookieOptions,
  COOKIE,
  type Session,
} from './session';
import { ApiError, isProblemPayload, parseProblem, type Problem } from '@/lib/api/errors';
import { contract, validator } from '@/lib/api/contract';
import { hasVerifiedPermission } from '@/lib/permissions';
import { isPlatformOwner, ownerPolicyConfigured } from '@/lib/owner-policy';
import type { components } from '@/generated/api/schema';
import { deferredOperation } from '@/lib/current-release';
import { mediaPreviewKind } from '@/lib/moderation-policy';
const frameworkCodes: Record<number, string> = {
  400: 'REQUEST_INVALID',
  401: 'AUTH_REQUIRED',
  403: 'AUTH_FORBIDDEN',
  404: 'RESOURCE_NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  412: 'CONCURRENCY_CONFLICT',
  413: 'REQUEST_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  500: 'UNEXPECTED_ERROR',
};
export function problem(
  status: number,
  code?: string,
  extensions: Problem = {},
  upstreamHeaders?: HeadersInit,
) {
  const headers = new Headers(upstreamHeaders);
  const value = parseProblem(
    { ...extensions, code: code ?? extensions.code ?? frameworkCodes[status] },
    status,
    undefined,
    headers,
  );
  const localId = randomUUID();
  value.correlationId ??= localId;
  value.traceId ??= localId;
  headers.set('Cache-Control', 'no-store, private');
  headers.set('Content-Type', 'application/problem+json');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Correlation-ID', value.correlationId);
  if (value.allow) headers.set('Allow', value.allow);
  if (value.retryAfter !== undefined && !headers.has('Retry-After'))
    headers.set('Retry-After', String(value.retryAfter));
  return NextResponse.json(value, { status, headers });
}
export function checkOrigin(request: Request) {
  const expected = new URL(serverConfig().origin);
  return (
    request.headers.get('origin') === expected.origin &&
    request.headers.get('host') === expected.host
  );
}
export async function backendFetch(path: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(new URL(path, serverConfig().backend), {
    ...init,
    headers,
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    signal: init.signal
      ? AbortSignal.any([AbortSignal.timeout(25000), init.signal])
      : AbortSignal.timeout(25000),
  });
}
export async function authenticatedFetch(
  id: string,
  session: Session,
  path: string,
  init: RequestInit = {},
) {
  let current = session;
  async function refresh() {
    const response = await backendFetch('/api/v1/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    });
    if (!response.ok) {
      if (response.status === 400 || response.status === 401) {
        await removeSession(id);
      }
      return response;
    }
    const value = validator({ $ref: '#/components/schemas/RefreshSessionResult' }).safeParse(
      await response.json().catch(() => null),
    );
    if (!value.success) return problem(502, 'CONTRACT_MISMATCH');
    const tokens = value.data as {
      accessToken: string;
      refreshToken: string;
      expiresAtUtc: string;
      refreshExpiresAtUtc: string;
    };
    current = { ...current, ...tokens };
    await writeSession(id, current);
    return null;
  }
  if (Date.parse(current.expiresAtUtc) <= Date.now() + 15000) {
    if (isSessionRead(id)) throw new ExclusiveSessionRequired();
    const error = await refresh();
    if (error) return { response: error, session: current };
  }
  const response = await backendFetch(path, init, current.accessToken);
  // Refresh once on 401 only. Retry reads only: never automatically replay a mutation.
  if (response.status === 401) {
    if (isSessionRead(id)) throw new ExclusiveSessionRequired();
    const error = await refresh();
    if (error) return { response: error, session: current };
    if ((init.method ?? 'GET') === 'GET')
      return { response: await backendFetch(path, init, current.accessToken), session: current };
    return { response: problem(409, 'REAUTHENTICATED_REVIEW_ACTION'), session: current };
  }
  return { response, session: current };
}
export async function safeResponse(
  response: Response,
  schema: Parameters<typeof validator>[0] | null = null,
  validate: typeof validator = validator,
) {
  const headers = new Headers({ 'Cache-Control': 'no-store, private', Vary: 'Cookie' });
  headers.set('X-Content-Type-Options', 'nosniff');
  for (const key of [
    'Retry-After',
    'Allow',
    'X-Correlation-ID',
    'X-Request-ID',
    'Content-Range',
    'Accept-Ranges',
  ]) {
    const value = response.headers.get(key);
    if (value !== null) headers.set(key, value);
  }
  const errorResponse = (body: unknown) => {
    const value = parseProblem(body, response.status, undefined, response.headers);
    value.correlationId ??= randomUUID();
    if (!headers.has('X-Correlation-ID')) headers.set('X-Correlation-ID', value.correlationId);
    headers.set('Content-Type', 'application/problem+json');
    return NextResponse.json(value, { status: response.status, headers });
  };
  if (!response.ok) {
    if (response.status === 416 && !response.headers.get('Content-Type')?.includes('json')) {
      const content = response.headers.get('Content-Type');
      if (content) headers.set('Content-Type', content);
      return new NextResponse(response.body, { status: 416, headers });
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {}
    return errorResponse(body);
  }
  if (response.status === 204)
    return schema
      ? problem(502, 'CONTRACT_MISMATCH', {}, headers)
      : new NextResponse(null, { status: 204, headers });
  const content = response.headers.get('content-type') ?? '';
  if (!schema && !content.includes('json') && !content.includes('octet-stream')) {
    const body = await response.arrayBuffer();
    if (!body.byteLength) return new NextResponse(null, { status: response.status, headers });
    headers.set(
      'Content-Type',
      mediaPreviewKind(content)
        ? content.split(';')[0].trim().toLowerCase()
        : 'application/octet-stream',
    );
    headers.set('Content-Disposition', 'attachment; filename="evidence.bin"');
    return new NextResponse(body, { status: response.status, headers });
  }
  if (content.includes('json') || schema) {
    let body: unknown;
    try {
      const text = await response.text();
      if (!text.trim() && !schema)
        return new NextResponse(null, { status: response.status, headers });
      body = JSON.parse(text);
    } catch {
      return problem(502, 'INVALID_JSON', {}, headers);
    }
    if (content.toLowerCase().includes('application/problem+json') || isProblemPayload(body))
      return errorResponse(body);
    if (schema) {
      const parsed = validate(schema).safeParse(body);
      if (!parsed.success) return problem(502, 'CONTRACT_MISMATCH', {}, headers);
      body = parsed.data;
    }
    return NextResponse.json(body, { status: response.status, headers });
  }
  headers.set('Content-Type', 'application/octet-stream');
  headers.set('Content-Disposition', 'attachment; filename="evidence.bin"');
  return new NextResponse(response.body, { status: response.status, headers });
}
export async function validateOwnerResponse(response: Response, userId: string | undefined) {
  if (!response.ok) {
    const normalized = await safeResponse(response);
    const metadata = await normalized
      .clone()
      .json()
      .catch(() => ({}));
    return {
      error:
        response.status === 401
          ? problem(401, 'AUTH_REQUIRED', metadata, normalized.headers)
          : [403, 404].includes(response.status)
            ? problem(403, 'PLATFORM_OWNER_REQUIRED', metadata, normalized.headers)
            : normalized,
    };
  }
  if (!ownerPolicyConfigured(serverConfig().ownerRoleKeys))
    return { error: problem(503, 'OWNER_ACCESS_NOT_CONFIGURED') };
  const parsed = validator({ $ref: '#/components/schemas/PlatformMeResult' }).safeParse(
    await response.json().catch(() => null),
  );
  if (!parsed.success)
    return {
      error: problem(502, 'CONTRACT_MISMATCH', parseProblem({}, 502, undefined, response.headers)),
    };
  const platform = parsed.data as components['schemas']['PlatformMeResult'];
  if (
    !userId ||
    platform.userId.toLowerCase() !== userId.toLowerCase() ||
    !isPlatformOwner(platform, serverConfig().ownerRoleKeys)
  )
    return { error: problem(403, 'PLATFORM_OWNER_REQUIRED') };
  return { platform };
}
// Recheck the authoritative platform identity on every protected request. No cached owner flag.
// Caller holds the session lock, including any token refresh performed here.
export async function requirePlatformOwner(id: string, session: Session) {
  if (!ownerPolicyConfigured(serverConfig().ownerRoleKeys))
    return { error: problem(503, 'OWNER_ACCESS_NOT_CONFIGURED') };
  const me = await authenticatedFetch(id, session, '/api/admin/v1/me');
  const result = await validateOwnerResponse(me.response, session.userId);
  if (result.error && [401, 403].includes(result.error.status)) {
    if (isSessionRead(id)) throw new ExclusiveSessionRequired();
    await removeSession(id);
    result.error.cookies.set(COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  }
  return result;
}
export async function getAuthorizedState(id: string) {
  const initial = await readSession(id);
  if (!initial) return null;
  const owner = await requirePlatformOwner(id, initial);
  if (owner.error) {
    const body = await owner.error.json();
    throw new ApiError(owner.error.status, body);
  }
  const me = await authenticatedFetch(id, (await readSession(id))!, '/api/v1/me');
  if (!me.response.ok) {
    if (me.response.status === 401) return null;
    const normalized = await safeResponse(me.response);
    throw new ApiError(me.response.status, await normalized.json());
  }
  const user = validator({ $ref: '#/components/schemas/CurrentUserResult' }).safeParse(
    await me.response.json().catch(() => null),
  );
  if (!user.success)
    throw new ApiError(502, {
      ...parseProblem({}, 502, undefined, me.response.headers),
      code: 'CONTRACT_MISMATCH',
    });
  const latest = await readSession(id);
  if (!latest) return null;
  const platform = owner.platform;
  const capabilities = Object.entries(serverConfig().bindings)
    .filter(
      ([operation]) =>
        !deferredOperation(operation.split(' ')[0], operation.split(' ')[1]) &&
        hasVerifiedPermission(serverConfig().bindings, platform?.permissions ?? [], operation),
    )
    .map(([operation]) => operation);
  return {
    user: user.data,
    platform,
    context: null,
    revision: (await readSession(id))?.revision ?? latest.revision,
    capabilities,
    unboundOperationCount: contract.operations.filter(
      (o) => o.path.startsWith('/api/admin/') && !serverConfig().bindings[`${o.method} ${o.path}`],
    ).length,
  };
}
