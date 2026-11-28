import { createHash, randomUUID } from 'node:crypto';
import { serverConfig } from '@/lib/server/config';
import { sessionBackendBinding } from '@/lib/server/session';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export async function GET() {
  const requestId = randomUUID();
  const headers = { 'Cache-Control': 'no-store, private', 'X-Request-Id': requestId };
  try {
    const config = serverConfig();
    await sessionBackendBinding();
    const deploymentId = createHash('sha256')
      .update(config.origin + '\n' + config.backend)
      .digest('hex')
      .slice(0, 16);
    return Response.json(
      { schemaVersion: 1, transport: 'same-origin-bff', apiBaseUrl: '/api/client', deploymentId },
      { headers },
    );
  } catch (error) {
    console.error('Runtime configuration unavailable', {
      requestId,
      kind: error instanceof Error ? error.name : 'UnknownError',
      code: (error as NodeJS.ErrnoException)?.code,
    });
    return Response.json(
      { code: 'CONFIGURATION_UNAVAILABLE', requestId },
      { status: 503, headers },
    );
  }
}
