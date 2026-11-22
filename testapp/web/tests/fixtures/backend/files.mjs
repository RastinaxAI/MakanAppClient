import { randomUUID } from 'node:crypto';
import { make, ids, id as fixtureId } from './state.mjs';
// Explicit manual-review fixture; never installed or used as a production safety provider.
export function reviewMessageFiles(state, files, send) {
  if (!state.manualMediaReview || !files.length) return false;
  for (const file of files)
    if (!file.mediaReviewState || file.mediaReviewState === 'NotRequested')
      file.mediaReviewState = 'PendingReview';
  if (files.some((file) => file.mediaReviewState !== 'Approved')) {
    send(
      {
        code: files.some((file) => file.mediaReviewState === 'Rejected')
          ? 'MESSAGE_SAFETY_BLOCKED'
          : 'MESSAGE_SAFETY_REVIEW_REQUIRED',
      },
      422,
    );
    return true;
  }
  return false;
}
export async function filesRoute({ state, req, res, url, bytes, auth, send }) {
  if (!url.pathname.startsWith('/api/v1/files')) return false;
  const personal = url.searchParams.get('workspaceScope') === 'Personal';
  if (req.method === 'POST' && !personal && auth.context.workspaceType !== 'Organization')
    return send({ code: 'WORKSPACE_NOT_ALLOWED' }, 403);
  if (url.pathname === '/api/v1/files' && req.method === 'POST') {
    const form = await new Request('http://fixture/files', {
      method: 'POST',
      headers: { 'Content-Type': req.headers['content-type'] },
      body: bytes,
    }).formData();
    const file = form.get('File');
    if (!file || typeof file === 'string') return send({ code: 'FILE_REQUIRED' }, 400);
    const id = randomUUID(),
      data = Buffer.from(await file.arrayBuffer());
    const asset = make('FileAssetResult', {
      id,
      organizationId: personal ? null : ids.org,
      uploadedByUserId: auth.user.id,
      originalFileName: file.name,
      contentType: file.type,
      sizeBytes: data.length,
      status: state.nextFileStatus ?? 'Ready',
      rowVersion: 'file-1',
      personalClassId: form.get('PersonalClassId') || null,
    });
    state.nextFileStatus = undefined;
    state.files.set(id, { asset, data });
    return send(asset, 201);
  }
  const id = url.pathname.split('/')[4],
    file = state.files.get(id);
  if (
    file?.asset.organizationId &&
    (auth.context.workspaceType !== 'Organization' ||
      auth.context.organizationId !== file.asset.organizationId)
  )
    return send({ code: 'FILE_NOT_FOUND' }, 404);
  if (url.pathname.endsWith('/messaging-review')) {
    if (!file || file.asset.uploadedByUserId !== auth.user.id)
      return send({ code: 'AUTH_FORBIDDEN' }, 403);
    const reviewState = file.mediaReviewState ?? 'NotRequested';
    return send({
      fileAssetId: id,
      state: reviewState,
      attachmentAllowed:
        reviewState === 'Approved' || (!state.manualMediaReview && reviewState === 'NotRequested'),
      reviewReference: reviewState === 'NotRequested' ? null : fixtureId(880),
      reviewedAtUtc: ['Approved', 'Rejected'].includes(reviewState) ? '2026-11-22T10:00:00Z' : null,
    });
  }
  const evaluationAttachment =
    ['Teacher', 'Manager'].includes(auth.context.activeRole) &&
    (state.assessments?.submission.attachments.some(
      (a) => a.fileAssetId === id && a.fileStatus === 'Ready',
    ) ||
      state.assessments?.grade?.questions.some((q) =>
        q.attachments?.some(
          (a) => a.fileAssetId === id && a.fileStatus === 'Ready' && a.canDownload,
        ),
      ));
  // Only the two actual fixture participants may receive a file referenced by their chat.
  // Upload ownership alone never grants another role access to private media.
  const directAttachment =
    [fixtureId(101), fixtureId(102)].includes(auth.user.id) &&
    state.messages.some(
      (message) =>
        message.conversationId === ids.chat &&
        message.attachments.some((attachment) => attachment.fileAssetId === id),
    );
  const conversationPhoto =
    state.conversationDetail?.photo?.fileAssetId === id &&
    state.conversationDetail.participants.some(
      (member) => member.status === 'Active' && member.user.userId === auth.user.id,
    );
  const assignmentAttachment = [...(state.createdAssignments?.values() ?? [])].some(
    (row) =>
      row.organizationId === auth.context.organizationId &&
      row.classId === ids.class &&
      row.attachmentFileIds?.includes(id) &&
      (['Teacher', 'Manager'].includes(auth.context.activeRole) ||
        (row.status === 'Published' &&
          auth.context.activeRole === 'Student' &&
          auth.user.id === fixtureId(101))),
  );
  if (
    !file ||
    (file.asset.uploadedByUserId !== auth.user.id &&
      !evaluationAttachment &&
      !directAttachment &&
      !conversationPhoto &&
      !assignmentAttachment)
  )
    return send({ code: 'FILE_NOT_FOUND' }, 404);
  if (url.pathname.endsWith('/content')) {
    if (file.asset.status !== 'Ready') return send({ code: 'FILE_NOT_READY' }, 409);
    res.writeHead(200, {
      'Content-Type': file.asset.contentType,
      'Content-Length': file.data.length,
      'X-Makan-Test-Fixture': 'true',
    });
    res.end(file.data);
    return true;
  }
  return send(file.asset);
}
