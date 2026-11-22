import { describe, it, expect, vi, afterEach } from 'vitest';
import { request } from '@/lib/api/client';
import {
  canDecideMediaReview,
  hasMediaReviewPermissions,
  isMediaReviewAction,
  mediaPreviewKind,
  redactMediaReviewDetail,
} from '@/lib/moderation-policy';
import { validator } from '@/lib/api/contract';
import { safeResponse } from '@/lib/server/backend';
import type { components } from '@/generated/api/schema';

const actor = '00000000-0000-4000-8000-000000000001';
const owner = '00000000-0000-4000-8000-000000000002';
const permissions = ['platform.moderation.review', 'platform.moderation.enforce'];
function detail() {
  return validator({ $ref: '#/components/schemas/PlatformModerationCaseDetail' }).parse({
    case: {
      caseId: actor,
      conversationId: owner,
      organization: null,
      source: 'MediaReview',
      priority: 'Normal',
      status: 'InReview',
      assignedReviewerUserId: actor,
      createdAtUtc: '2026-11-22T10:00:00Z',
      updatedAtUtc: '2026-11-22T10:00:00Z',
      version: 'opaque',
    },
    reviewStartedAtUtc: '2026-11-22T10:00:00Z',
    resolvedAtUtc: null,
    dismissedAtUtc: null,
    abuseReport: null,
    safetyIncident: {
      incidentId: actor,
      actorUserId: owner,
      clientMessageId: actor,
      contentKind: 'File',
      decision: 'ReviewRequired',
      riskLevel: 'PRIVATE',
      policyCodes: 'PRIVATE',
      contentSnapshot: 'PRIVATE',
    },
    attachments: [],
    actions: [],
    mediaReview: {
      fileAssetId: owner,
      state: 'PendingReview',
      attachmentAllowed: false,
      reviewReference: actor,
      reviewedAtUtc: null,
    },
  }) as components['schemas']['PlatformModerationCaseDetail'];
}
describe('ac9a239 manual media decisions', () => {
  it('allows only the responsible current reviewer with both published permissions', () => {
    expect(canDecideMediaReview(detail(), actor, permissions)).toBe(true);
    for (const permission of permissions) {
      expect(hasMediaReviewPermissions([permission])).toBe(false);
      expect(canDecideMediaReview(detail(), actor, [permission])).toBe(false);
    }
  });
  it('does not offer a decision for another reviewer or for self approval', () => {
    const data = detail();
    data.case.assignedReviewerUserId = owner;
    expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
    data.case.assignedReviewerUserId = actor;
    data.safetyIncident!.actorUserId = actor;
    expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
  });
  it('does not turn generic case closure, missing media data or a previous decision into approval', () => {
    for (const status of ['Pending', 'Resolved', 'Dismissed'] as const) {
      const data = detail();
      data.case.status = status;
      expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
    }
    for (const state of ['Approved', 'Rejected', 'NotRequested'] as const) {
      const data = detail();
      data.mediaReview!.state = state;
      expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
    }
    const data = detail();
    data.mediaReview = null;
    expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
    data.case.source = 'UserReport';
    expect(canDecideMediaReview(data, actor, permissions)).toBe(false);
  });
  it('distinguishes the two published media actions from ordinary moderation', () => {
    for (const action of ['MediaApproved', 'MediaRejected'])
      expect(isMediaReviewAction(action)).toBe(true);
    for (const action of [
      'Approved',
      'Rejected',
      'Resolved',
      'Warned',
      'MediaApproved/other',
      null,
    ])
      expect(isMediaReviewAction(action)).toBe(false);
  });
  it('removes raw provider details without hiding the permitted uploader or changing the source evidence', () => {
    const data = detail();
    const safe = redactMediaReviewDetail(data);
    expect(safe.safetyIncident).toMatchObject({
      actorUserId: owner,
      decision: 'ReviewRequired',
      riskLevel: null,
      policyCodes: null,
      contentSnapshot: null,
    });
    expect(data.safetyIncident!.contentSnapshot).toBe('PRIVATE');
    data.case.source = 'UserReport';
    expect(redactMediaReviewDetail(data)).toBe(data);
  });
});
describe('Evidence MIME handling', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each(['image/png', 'video/mp4', 'audio/ogg', 'application/octet-stream'])(
    'reads %s as a Blob instead of parsing its bytes as JSON',
    async (mime) => {
      const bytes = new Uint8Array([1, 2, 3]);
      const fetcher = vi
        .fn()
        .mockResolvedValue(new Response(bytes, { headers: { 'Content-Type': mime } }));
      vi.stubGlobal('fetch', fetcher);
      const blob = await request<Blob>('/api/backend/evidence');
      expect(blob).toBeInstanceOf(Blob);
      expect(new Uint8Array(await blob.arrayBuffer())).toEqual(bytes);
      expect(blob.type).toBe(mime);
      expect(fetcher).toHaveBeenCalledOnce();
    },
  );
  it('rejects a media response that completes after its account context has changed', async () => {
    let current = true;
    let finish!: (blob: Blob) => void;
    const body = new Promise<Blob>((resolve) => {
      finish = resolve;
    });
    const response = new Response(null, { headers: { 'Content-Type': 'image/png' } });
    response.blob = () => body;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const pending = request<Blob>(
      '/api/backend/evidence',
      {},
      { revision: 'r1', isCurrent: () => current },
    );
    await Promise.resolve();
    current = false;
    finish(new Blob(['private evidence']));
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
  it.each([
    'image/svg+xml',
    'text/html',
    'application/pdf',
    'image/png-invalid',
    'application/octet-stream',
  ])('never embeds active or unsupported content: %s', (mime) => {
    expect(mediaPreviewKind(mime)).toBeUndefined();
  });
  it.each([
    ['IMAGE/PNG; charset=binary', 'image'],
    ['image/jpeg', 'image'],
    ['video/mp4', 'video'],
    ['audio/ogg', 'audio'],
  ])('recognizes the safe decoder for %s', (mime, kind) => {
    expect(mediaPreviewKind(mime)).toBe(kind);
  });
  it('preserves a safe image MIME while retaining private attachment headers and the exact bytes', async () => {
    const bytes = new Uint8Array([1, 2, 3]);
    const response = await safeResponse(
      new Response(bytes, { headers: { 'Content-Type': 'image/png' } }),
    );
    expect(response.headers.get('Content-Type')).toBe('image/png');
    expect(response.headers.get('Content-Disposition')).toContain('attachment');
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });
  it.each(['image/svg+xml', 'text/html'])(
    'keeps %s as a download rather than an inline document',
    async (mime) => {
      const response = await safeResponse(
        new Response('<script>not executable</script>', { headers: { 'Content-Type': mime } }),
      );
      expect(response.headers.get('Content-Type')).toBe('application/octet-stream');
      expect(response.headers.get('Content-Disposition')).toContain('attachment');
    },
  );
});
