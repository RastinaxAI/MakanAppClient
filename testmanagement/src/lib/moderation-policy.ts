import type { components } from '@/generated/api/schema';

type Detail = components['schemas']['PlatformModerationCaseDetail'];
type Action = components['schemas']['ModerationActionType'];

// These action literals and their additional permission are published in the
// ac9a239 OpenAPI description for POST .../cases/{caseId}/actions.
export const mediaReviewActions = [
  'MediaApproved',
  'MediaRejected',
] as const satisfies readonly Action[];
export type MediaReviewAction = (typeof mediaReviewActions)[number];

export function isMediaReviewAction(action: unknown): action is MediaReviewAction {
  return typeof action === 'string' && mediaReviewActions.some((value) => value === action);
}

export function hasMediaReviewPermissions(permissions: readonly string[]) {
  return (
    permissions.includes('platform.moderation.review') &&
    permissions.includes('platform.moderation.enforce')
  );
}

export function canDecideMediaReview(
  detail: Detail,
  actorId: string,
  permissions: readonly string[],
) {
  return (
    hasMediaReviewPermissions(permissions) &&
    detail.case.source === 'MediaReview' &&
    detail.case.status === 'InReview' &&
    detail.case.assignedReviewerUserId?.toLowerCase() === actorId.toLowerCase() &&
    detail.mediaReview?.state === 'PendingReview' &&
    detail.mediaReview.attachmentAllowed === false &&
    detail.safetyIncident?.actorUserId.toLowerCase() !== actorId.toLowerCase()
  );
}

// A media case needs the permitted uploader/context metadata and its actual
// evidence, not provider telemetry or a raw content snapshot in the browser.
export function redactMediaReviewDetail(detail: Detail): Detail {
  if (detail.case.source !== 'MediaReview' || !detail.safetyIncident) return detail;
  return {
    ...detail,
    safetyIncident: {
      ...detail.safetyIncident,
      riskLevel: null,
      policyCodes: null,
      contentSnapshot: null,
    },
  };
}

export function mediaPreviewKind(contentType: string): 'image' | 'video' | 'audio' | undefined {
  const type = contentType.split(';')[0].trim().toLowerCase();
  if (['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(type)) return 'image';
  if (['video/mp4', 'video/webm'].includes(type)) return 'video';
  if (['audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/webm', 'audio/mp4'].includes(type))
    return 'audio';
  return undefined;
}
