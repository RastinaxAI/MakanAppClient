// Public identity probe: no sessions, backend requests or page rendering.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    { application: 'makan-client', status: 'ok' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
