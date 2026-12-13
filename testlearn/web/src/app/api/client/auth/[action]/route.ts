import { readBoundedJson } from '@/lib/server/bounded-json';
import { ApiError } from '@/lib/api/errors';
import { network } from '@/config/network';
import { randomUUID } from 'node:crypto';
import { AUTH_RETURN_COOKIE } from '@/lib/auth-return';
import { NextResponse } from 'next/server';
import {
  backendFetch,
  authenticatedFetch,
  checkOrigin,
  problem,
  safeResponse,
} from '@/lib/server/backend';
import {
  readSession,
  writeSession,
  removeSession,
  withSessionLock,
  cookieOptions,
} from '@/lib/server/session';
import { CLIENT_COOKIE, clientSessionId } from '@/lib/server/client-session';
import { validator } from '@/lib/api/contract';
import { phoneInputSchema, otpInputSchema } from '@/lib/auth-input';
export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  if (!checkOrigin(request)) return problem(403, 'ORIGIN_REJECTED');
  const { action } = await params;
  if (!['challenge', 'verify', 'logout', 'reset-local-session'].includes(action))
    return problem(404);
  // The challenge includes the provider's send budget as well as database work.
  const timeout =
    action === 'challenge' ? network.timeouts.otpChallenge : network.timeouts.authentication;
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(timeout)]);
  const started = performance.now();
  const correlationId = randomUUID();
  let upstreamPath: string | undefined;
  try {
    if (action === 'logout' || action === 'reset-local-session') {
      const id = await clientSessionId();
      if (id)
        await withSessionLock(id, async () => {
          const session = action === 'logout' ? await readSession(id) : null;
          if (session && action === 'logout')
            await authenticatedFetch(id, session, '/api/v1/auth/logout', {
              method: 'POST',
              signal: AbortSignal.timeout(network.timeouts.cleanup),
            }).catch(() => {});
          await removeSession(id);
        });
      const result = new NextResponse(null, { status: 204 });
      result.cookies.set(CLIENT_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      result.cookies.set(AUTH_RETURN_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      return result;
    }
    const body = await readBoundedJson(request, network.limits.authJsonBytes, signal);
    const parsed = validator({
      $ref: `#/components/schemas/${action === 'challenge' ? 'RequestOtpCommand' : 'VerifyOtpCommand'}`,
    }).safeParse(body);
    if (!parsed.success) return problem(400, 'VALIDATION_ERROR');
    const input = parsed.data as Record<string, unknown>;
    const phone = phoneInputSchema.safeParse(input.phoneNumber);
    if (!phone.success) return problem(400, 'VALIDATION_ERROR');
    const otp = action === 'verify' ? otpInputSchema.safeParse(input.code) : null;
    if (otp && !otp.success) return problem(400, 'VALIDATION_ERROR');
    upstreamPath =
      action === 'challenge' ? '/api/v1/auth/otp/challenges' : '/api/v1/auth/otp/verify';
    const response = await backendFetch(upstreamPath, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'X-Correlation-ID': correlationId },
      body: JSON.stringify({
        ...input,
        phoneNumber: phone.data,
        ...(otp?.success ? { code: otp.data } : {}),
      }),
    });
    if (!response.ok || action === 'challenge') {
      const result = await safeResponse(
        response,
        action === 'challenge' ? { $ref: '#/components/schemas/RequestOtpResult' } : null,
      );
      signal.throwIfAborted();
      return result;
    }
    const tokens = validator({ $ref: '#/components/schemas/VerifyOtpResult' }).safeParse(
      await response.json().catch(() => null),
    );
    signal.throwIfAborted();
    if (!tokens.success) return problem(502, 'CONTRACT_MISMATCH');
    const value = tokens.data as {
      accessToken: string;
      refreshToken: string;
      expiresAtUtc: string;
      refreshExpiresAtUtc: string;
      user: { id: string };
    };
    let accepted = false;
    let createdSessionId: string | undefined;
    try {
      upstreamPath = '/api/v1/me';
      const me = await backendFetch(
        upstreamPath,
        { signal, headers: { 'X-Correlation-ID': correlationId } },
        value.accessToken,
      );
      if (!me.ok) {
        const result = await safeResponse(me);
        signal.throwIfAborted();
        return result;
      }
      const identity = validator({ $ref: '#/components/schemas/CurrentUserResult' }).safeParse(
        await me.json().catch(() => null),
      );
      signal.throwIfAborted();
      upstreamPath = undefined;
      if (
        !identity.success ||
        (identity.data as { id: string }).id.toLowerCase() !== value.user.id.toLowerCase()
      )
        return problem(502, 'CONTRACT_MISMATCH');
      const id = randomUUID();
      await writeSession(id, {
        accessToken: value.accessToken,
        refreshToken: value.refreshToken,
        expiresAtUtc: value.expiresAtUtc,
        refreshExpiresAtUtc: value.refreshExpiresAtUtc,
        userId: value.user.id,
        revision: randomUUID(),
        lastActivityAtUtc: new Date().toISOString(),
      });
      createdSessionId = id;
      const old = await clientSessionId();
      if (old) await withSessionLock(old, () => removeSession(old));
      const result = NextResponse.json(
        { authenticated: true },
        { headers: { 'Cache-Control': 'no-store, private' } },
      );
      result.cookies.set(CLIENT_COOKIE, id, cookieOptions(value.refreshExpiresAtUtc));
      result.cookies.set(AUTH_RETURN_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      accepted = true;
      return result;
    } finally {
      if (!accepted) {
        if (createdSessionId) await removeSession(createdSessionId).catch(() => {});
        await backendFetch(
          '/api/v1/auth/logout',
          { method: 'POST', signal: AbortSignal.timeout(network.timeouts.cleanup) },
          value.accessToken,
        ).catch(() => {});
      }
    }
  } catch (error) {
    if (error instanceof ApiError) return problem(error.status, error.problem);
    const status =
      error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name) ? 504 : 503;
    if (!upstreamPath || request.signal.aborted) return problem(status, 'UPSTREAM_UNAVAILABLE');
    console.warn('[Makan auth] Upstream request failed', {
      correlationId,
      path: upstreamPath,
      status,
      elapsedMs: Math.round(performance.now() - started),
    });
    return problem(status, { code: 'UPSTREAM_UNAVAILABLE', correlationId });
  }
}
