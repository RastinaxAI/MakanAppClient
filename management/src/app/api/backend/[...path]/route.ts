import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { operationFor, operationKey, resolve, validator } from '@/lib/api/contract';
import {
  checkOrigin,
  problem,
  authenticatedFetch,
  safeResponse,
  requirePlatformOwner,
} from '@/lib/server/backend';
import {
  sessionId,
  readSession,
  writeSession,
  withSessionLock,
  withSessionRead,
} from '@/lib/server/session';
import { serverConfig } from '@/lib/server/config';

import { hasVerifiedPermission } from '@/lib/permissions';
import { validPersonalClassCommand } from '@/lib/personal-class-policy';
import { libraryActionAllowed, type LibrarySource } from '@/lib/library-policy';
import type { components } from '@/generated/api/schema';
import { deferredOperation } from '@/lib/current-release';
import { isJsonContentType } from '@/lib/api/errors';
import {
  isMediaReviewAction,
  hasMediaReviewPermissions,
  redactMediaReviewDetail,
} from '@/lib/moderation-policy';
export const runtime = 'nodejs';
async function handler(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!['GET', 'HEAD'].includes(request.method) && !checkOrigin(request))
    return problem(403, 'ORIGIN_REJECTED');
  const segments = (await params).path;
  if (segments.some((s) => !s || s === '.' || s === '..' || /[\\/?#%]/.test(s)))
    return problem(404);
  const path = '/' + segments.join('/');
  if (
    path.startsWith('/api/v1/auth/otp') ||
    path === '/api/v1/auth/refresh' ||
    path === '/api/v1/auth/logout'
  )
    return problem(404);
  const op = operationFor(request.method, path);
  if (!op) {
    const allowed = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].filter((method) =>
      operationFor(method, path),
    );
    return allowed.length ? problem(405, undefined, { allow: allowed.join(', ') }) : problem(404);
  }
  const id = await sessionId();
  if (!id) return problem(401);
  try {
    return await (request.method === 'GET' ? withSessionRead : withSessionLock)(id, async () => {
      const session = await readSession(id);
      if (!session) return problem(401);
      const owner = await requirePlatformOwner(id, session);
      if (owner.error) return owner.error;
      if (request.headers.get('X-Makan-Context') !== session.revision)
        return problem(409, 'CONTEXT_CHANGED');
      if (
        (path.startsWith('/api/admin/') || path.startsWith('/api/v1/sources/')) &&
        path !== '/api/admin/v1/me'
      ) {
        const binding = serverConfig().bindings[operationKey(op)];
        if (!binding) return problem(403, 'PERMISSION_MAPPING_UNVERIFIED');
        if (
          !hasVerifiedPermission(
            serverConfig().bindings,
            owner.platform.permissions,
            operationKey(op),
          )
        )
          return problem(403, 'PERMISSION_DENIED');
      }
      const deferred = deferredOperation(request.method, path);
      if (deferred) return problem(422, deferred);
      const templateParts = op.path.split('/');
      for (const param of op.parameters.filter((p) => p.in === 'path')) {
        const value = path.split('/')[templateParts.indexOf('{' + param.name + '}')];
        const input = ['integer', 'number'].includes(resolve(param.schema).type ?? '')
          ? Number(value)
          : value;
        if (!validator(param.schema).safeParse(input).success)
          return problem(400, 'INVALID_PATH_PARAMETER');
      }
      if (
        /^\/api\/v1\/(organization\/|academic\/|reports\/manager|dashboards\/manager)/.test(path)
      ) {
        const ctx = await authenticatedFetch(
          id,
          (await readSession(id))!,
          '/api/v1/workspaces/current',
        );
        if (!ctx.response.ok) return safeResponse(ctx.response);
        const value = validator({ $ref: '#/components/schemas/AccessContext' }).safeParse(
          await ctx.response.json(),
        );
        if (!value.success) return problem(502, 'CONTRACT_MISMATCH');
        const context = value.data as { workspaceType: string; activeRole: string | null };
        if (context.workspaceType !== 'Organization' || context.activeRole !== 'Manager')
          return problem(403, 'MANAGER_CONTEXT_REQUIRED');
      }
      const inputUrl = new URL(request.url);
      const query = new URLSearchParams();
      for (const [key, value] of inputUrl.searchParams) {
        const definition = op.parameters.find((p) => p.in === 'query' && p.name === key);
        if (!definition || query.has(key)) return problem(400, 'UNKNOWN_QUERY_PARAMETER');
        const type = resolve(definition.schema).type;
        const parsedValue =
          type === 'integer' || type === 'number'
            ? value.trim()
              ? Number(value)
              : value
            : type === 'boolean'
              ? value === 'true'
                ? true
                : value === 'false'
                  ? false
                  : value
              : value;
        if (!validator(definition.schema).safeParse(parsedValue).success)
          return problem(400, 'INVALID_QUERY_PARAMETER');
        if (
          /^(page|pageNumber|pageSize)$/i.test(key) &&
          typeof parsedValue === 'number' &&
          parsedValue < 1
        )
          return problem(400, 'INVALID_PAGINATION');
        if (
          (key === 'revision' && Number(value) < 1) ||
          (key === 'afterMessageVersion' && Number(value) < 0)
        )
          return problem(400, 'INVALID_QUERY_PARAMETER');
        query.append(key, value);
      }
      for (const param of op.parameters.filter((p) => p.in === 'query' && p.required))
        if (!query.has(param.name)) return problem(400, 'MISSING_QUERY_PARAMETER');
      // Shared source routes must never become a browser for personal or school resources.
      const sourceId = /^\/api\/v1\/sources\/([^/]+)/.exec(path)?.[1];
      if (sourceId) {
        if (!validator({ type: 'string', format: 'uuid' }).safeParse(sourceId).success)
          return problem(400, 'VALIDATION_ERROR');
        const revision = query.get('revision');
        if (revision !== null && (!/^\d+$/.test(revision) || Number(revision) < 1))
          return problem(400, 'INVALID_QUERY_PARAMETER');
        const check = await authenticatedFetch(
          id,
          (await readSession(id))!,
          `/api/v1/sources/${sourceId}${revision ? '?revision=' + revision : ''}`,
        );
        if (!check.response.ok) return safeResponse(check.response);
        const parsed = validator({
          $ref: '#/components/schemas/EducationalSourceResult',
        }).safeParse(await check.response.json().catch(() => null));
        if (!parsed.success) return problem(502, 'CONTRACT_MISMATCH');
        const source = parsed.data as LibrarySource;
        if (
          source.scope !== 'Library' ||
          source.privateKind != null ||
          source.sourceId.toLowerCase() !== sourceId.toLowerCase()
        )
          return problem(404);
        if (!libraryActionAllowed(source, request.method, path))
          return problem(403, 'PERMISSION_DENIED');
        if (request.method === 'GET' && !path.endsWith('/content') && !path.endsWith('/processing'))
          return safeResponse(Response.json(source), op.response);
      }
      if (path === '/api/admin/v1/library/sources') {
        // The catalog is platform-owned; do not accept a school scope selector.
        if ((query.has('Scope') && query.get('Scope') !== 'Library') || query.has('ClassId'))
          return problem(400, 'LIBRARY_SCOPE_REQUIRED');
        if (request.method === 'GET') query.set('Scope', 'Library');
      }
      let body: string | undefined;
      if (op.body) {
        if (!isJsonContentType(request.headers.get('Content-Type'))) return problem(415);
        let input: unknown;
        try {
          input = await request.json();
        } catch {
          return problem(400, 'INVALID_JSON');
        }
        const valid = validator(op.body).safeParse(input);
        if (!valid.success)
          return problem(400, 'VALIDATION_ERROR', { errors: valid.error.flatten().fieldErrors });
        if (
          /^\/api\/admin\/v1\/moderation\/cases\/[^/]+\/actions$/.test(path) &&
          isMediaReviewAction((valid.data as Record<string, unknown>).action) &&
          !hasMediaReviewPermissions(owner.platform.permissions)
        )
          return problem(403, 'PERMISSION_DENIED');
        if (
          /^\/api\/admin\/v1\/personal-class/.test(path) &&
          !validPersonalClassCommand(path, valid.data as Record<string, unknown>)
        )
          return problem(400, 'VALIDATION_ERROR');
        if (path === '/api/admin/v1/library/sources') {
          const value = valid.data as Record<string, unknown>;
          if (value.scope !== 'Library' || value.classId !== null || value.privateKind != null)
            return problem(400, 'LIBRARY_SCOPE_REQUIRED');
        }
        if (
          path === '/api/v1/me/profile' &&
          typeof (valid.data as Record<string, unknown>).bio === 'string' &&
          ((valid.data as Record<string, unknown>).bio as string).length > 500
        )
          return problem(400, 'PROFILE_BIO_TOO_LONG');
        body = JSON.stringify(valid.data);
      }
      const latest = await readSession(id);
      if (!latest) return problem(401);
      const upstreamHeaders = new Headers(
        body ? { 'Content-Type': 'application/json' } : undefined,
      );
      if (request.method === 'GET' && !op.response) {
        for (const key of ['Range', 'If-Range']) {
          const value = request.headers.get(key);
          if (value !== null) upstreamHeaders.set(key, value);
        }
      }
      const { response } = await authenticatedFetch(
        id,
        latest,
        path + (query.size ? '?' + query : ''),
        {
          method: request.method,
          headers: upstreamHeaders,
          body,
        },
      );
      if (
        /^\/api\/admin\/v1\/moderation\/cases\/[^/]+\/evidence\/files\/[^/]+$/.test(path) &&
        response.ok &&
        response.headers.get('content-type')?.toLowerCase().includes('json')
      )
        return problem(502, 'CONTRACT_MISMATCH');
      if (path === '/api/admin/v1/library/sources' && response.ok) {
        const data = await response
          .clone()
          .json()
          .catch(() => null);
        const parsed = op.response && validator(op.response).safeParse(data);
        if (!parsed || !parsed.success) return problem(502, 'CONTRACT_MISMATCH');
        const values =
          request.method === 'GET'
            ? (parsed.data as { items: LibrarySource[] }).items
            : [parsed.data as LibrarySource];
        if (values.some((source) => source.scope !== 'Library' || source.privateKind != null))
          return problem(502, 'CONTRACT_MISMATCH');
      }
      if (path === '/api/v1/workspaces/select' && response.ok) {
        const after = await readSession(id);
        if (after) await writeSession(id, { ...after, revision: randomUUID() });
      }
      const result = await safeResponse(
        response,
        op.response,
        path === '/api/admin/v1/operations/health'
          ? (schema) =>
              validator(schema).transform((value) => {
                const health = value as components['schemas']['PlatformSystemHealth'];
                // Free-form dependency details can include physical storage paths.
                return {
                  ...health,
                  dependencies: health.dependencies.map((dependency) => ({
                    ...dependency,
                    detail: '',
                  })),
                };
              })
          : /^\/api\/admin\/v1\/moderation\/cases\/[^/]+(?:\/(?:actions|start-review|resolve|dismiss|expanded-context|enforce-content-removal))?$/.test(
                path,
              )
            ? (schema) =>
                validator(schema).transform((value) =>
                  redactMediaReviewDetail(
                    value as components['schemas']['PlatformModerationCaseDetail'],
                  ),
                )
            : validator,
      );
      result.headers.set('X-Makan-Context', (await readSession(id))?.revision ?? '');
      return result;
    });
  } catch (error) {
    return problem(
      error instanceof Error && error.name === 'TimeoutError' ? 504 : 503,
      'UPSTREAM_UNAVAILABLE',
    );
  }
}
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
export async function HEAD(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const result = await handler(request, context);
  return new NextResponse(null, { status: result.status, headers: result.headers });
}
