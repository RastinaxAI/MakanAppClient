// Test-only server. Never imported by the application. No real network mutations.
import http from 'node:http';
import fs from 'node:fs';
import { createECDH, randomUUID } from 'node:crypto';
const pushKeyPair = createECDH('prime256v1');
pushKeyPair.generateKeys();
const pushPublicKey = pushKeyPair.getPublicKey().toString('base64url');
const { schemas, operations } = JSON.parse(
  fs.readFileSync('src/generated/api/contract.json', 'utf8'),
);
export const ids = {
  user: '00000000-0000-4000-8000-000000000001',
  org: '00000000-0000-4000-8000-000000000002',
  otherOrg: '00000000-0000-4000-8000-000000000003',
  membership: '00000000-0000-4000-8000-000000000004',
  otherMembership: '00000000-0000-4000-8000-000000000005',
  class: '00000000-0000-4000-8000-000000000006',
};
const now = () => new Date().toISOString();
function schoolReviewError(status, startsReview, body) {
  if (status !== (startsReview ? 'Submitted' : 'UnderReview'))
    return [409, 'SCHOOL_APPLICATION_VERSION_CONFLICT'];
  if (body.decision === 'Approved' ? !body.initialManagerUserId : !!body.initialManagerUserId)
    return [400, 'SCHOOL_APPLICATION_INITIAL_MANAGER_INVALID'];
}
function sample(input, depth = 0) {
  if (!input || depth > 12) return null;
  const s = input.$ref ? schemas[input.$ref.split('/').pop()] : input;
  if (s.nullable) return null;
  if (s.oneOf) return sample(s.oneOf[0], depth + 1);
  if (s.enum) return s.enum[0];
  if (s.type === 'object')
    return Object.fromEntries(
      Object.entries(s.properties ?? {})
        .filter(([key]) => s.required?.includes(key))
        .map(([key, value]) => [key, sample(value, depth + 1)]),
    );
  if (s.type === 'array') return [];
  if (s.type === 'boolean') return true;
  if (['integer', 'number'].includes(s.type)) return 1;
  if (s.format === 'uuid') return ids.user;
  if (s.format === 'date-time') return now();
  if (s.format === 'date') return '2026-10-18';
  return 'داده آزمایشی';
}
function named(name, props = {}) {
  return { ...sample({ $ref: '#/components/schemas/' + name }), ...props };
}
let state;
function reset() {
  state = {
    otpExpiresInMs: 300000,
    otpResendDelayMs: 2000,
    pushConfigured: true,
    pushDevices: [],
    notificationRead: false,
    manager: false,
    platformRoles: ['FixtureOwner'],
    platformPermissions: [
      'platform.access',
      'fixture.manage',
      'platform.library.sources.manage',
      'platform.personal_classes.read',
      'platform.personal_classes.review',
      'platform.personal_classes.academic_permissions.manage',
      'platform.moderation.review',
      'platform.moderation.enforce',
      'platform.operations.read',
      'platform.notifications.read',
      'platform.finance.read',
      'platform.roles.read',
      'platform.roles.manage',
      'platform.users.read',
      'platform.users.manage',
      'platform.sessions.manage',
      'platform.organizations.read',
      'platform.organizations.manage',
      'platform.education.read',
      'platform.audit.read',
      'platform.school_applications.read',
      'platform.school_applications.review',
      'platform.provisioning.manage',
      'platform.support.read',
      'platform.support.manage',
      'platform.privacy_requests.read',
      'platform.privacy_requests.manage',
    ],
    platformUserId: ids.user,
    reads: [],
    readDelayMs: 0,
    activeReads: 0,
    maxConcurrentReads: 0,
    context: 'Personal',
    org: ids.org,
    refresh: 0,
    events: [],
    failPath: null,
    failMethod: null,
    status: 0,
    code: null,
    errorBody: null,
    errorHeaders: null,
    errorText: null,
    errorOnce: false,
    shortTokens: false,
    delay: 0,
    unknownEnum: false,
    masked: '0912***1234',
    provisions: [],
    provisioningStatus: 'Requested',
    draftCanPublish: true,
    draftVersion: 'draft-v1',
    planVersion: 'plan-v1',
    planAudience: 'Individual',
    commercialVersion: null,
    commercialHistory: [],
    sourceVersion: 'source-v1',
    sourceScope: 'Library',
    sourcePublished: false,
    sourceCanDownload: true,
    sourceVisibility: 'Hidden',
    financeOrder: null,
    sourceAiReady: false,
    sourceAiReadiness: null,
    sourceAiUnavailableReason: null,
    sourceCanUseForAi: false,
    operationDependencies: [{ name: 'SQL', status: 'Healthy', detail: 'اتصال برقرار است' }],
    aiIntegrationStatus: 'Configured',
    notificationOperations: {
      pendingCount: 0,
      processingCount: 0,
      deferredCount: 0,
      failedCount: 0,
      oldestQueuedAgeSeconds: null,
      pushProviderAvailability: 'NotConfigured',
      smsProviderAvailability: 'Available',
      recentFailures: [],
    },
    jobOperations: { counts: [], oldestPendingAtUtc: null, queues: [] },
    librarySources: [],
    educationExamItems: null,
    personalVersion: 'AAAAAAAAAAE=',
    personalDraftTitle: 'کلاس شخصی آزمایشی',
    personalLatestSubmittedRevisionNumber: null,
    personalHistory: null,
    membershipVersion: 'AAAAAAAAAAI=',
    membershipRole: 'Manager',
    membershipStatus: 'Active',
    membershipCanGrant: true,
    readQueries: [],
    provisionResponseLost: false,
    personalStatus: 'Submitted',
    grantVersion: null,
    grantCapabilities: 'None',
    grantIntents: {},
    accountChanges: [],
    accountCursorRequests: [],
    resyncOnce: false,
    schoolRecords: null,
    schoolAudit: [],
    schoolVersion: 1,
    schoolStatus: 'Submitted',
    schoolFeedback: null,
    schoolTotal: 1,
    schoolManagerId: null,
    schoolManagerConfirmedAtUtc: null,
    schoolProvisioned: false,
    schoolSetupResponseLost: false,
    terms: [],
    supportVersion: 3,
    supportStatus: 'Open',
    supportStaffId: null,
    supportPageSize: 2,
    supportTotal: 1,
    supportMessages: [1, 2, 3].map((v) => ({
      id: `00000000-0000-4000-8000-${String(30 + v).padStart(12, '0')}`,
      authorType: v === 2 ? 'Staff' : 'User',
      body: 'پیام پشتیبانی ' + v,
      ticketVersion: v,
      createdAtUtc: now(),
      fileAssetIds: [],
    })),
    supportIntents: {},
    schoolIntents: {},
    notificationTarget: null,
    userProfile: {},
    afterRoleMutationPermissions: null,
    afterRoleMutationRoles: null,
    moderationVersion: 'opaque-case-v1',
    evidenceJson: false,
    moderationSource: 'UserReport',
    moderationStatus: 'Pending',
    moderationReviewerId: null,
    moderationActions: [],
    mediaReviewState: 'PendingReview',
    mediaOwnerId: '00000000-0000-4000-8000-000000000099',
    mediaFileAssetId: ids.class,
    mediaSnapshotValid: true,
    mediaDecisionCaseStatus: 'Resolved',
    evidenceContentType: 'image/png',
    evidenceResponseType: null,
    evidenceDenied: false,
  };
}
reset();
function moderationDetail() {
  const media = state.moderationSource === 'MediaReview';
  return named('PlatformModerationCaseDetail', {
    case: named('PlatformModerationCaseItem', {
      caseId: ids.user,
      organization: null,
      version: state.moderationVersion,
      source: state.moderationSource,
      status: state.moderationStatus,
      assignedReviewerUserId: state.moderationReviewerId,
    }),
    mediaReview: media
      ? {
          fileAssetId: state.mediaFileAssetId,
          state: state.mediaReviewState,
          attachmentAllowed: state.mediaReviewState === 'Approved' && state.mediaSnapshotValid,
          reviewReference: ids.membership,
          reviewedAtUtc: ['Approved', 'Rejected'].includes(state.mediaReviewState) ? now() : null,
        }
      : null,
    safetyIncident: media
      ? named('PlatformSafetyIncidentEvidence', {
          incidentId: ids.org,
          clientMessageId: ids.membership,
          actorUserId: state.mediaOwnerId,
          contentKind: 'File',
          decision: 'ReviewRequired',
          riskLevel: 'INTERNAL_PROVIDER_ONLY',
          policyCodes: 'INTERNAL_PROVIDER_ONLY',
          contentSnapshot: 'INTERNAL_PROVIDER_ONLY',
        })
      : null,
    attachments: [
      {
        fileAssetId: media ? state.mediaFileAssetId : ids.class,
        fileName: media ? 'review-image.png' : 'evidence.txt',
        contentType: media ? state.evidenceContentType : 'text/plain',
        sizeBytes: media ? fs.statSync('public/icons/makan-192.png').size : 16,
      },
    ],
    actions: state.moderationActions,
  });
}
export function createMockBackend() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1:4100');
    let body = null;
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    if (chunks.length) {
      try {
        body = JSON.parse(Buffer.concat(chunks).toString());
      } catch {}
    }
    const send = (status, value, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
      res.end(status === 204 ? '' : JSON.stringify(value));
    };
    if (url.pathname === '/__control') {
      if (body?.reset) reset();
      Object.assign(state, body);
      return send(200, { ok: true });
    }
    if (url.pathname === '/__inspect') return send(200, state);
    if (req.method === 'GET') {
      state.reads.push(url.pathname);
      state.readQueries.push(url.pathname + url.search);
      const snapshot = state;
      snapshot.activeReads++;
      snapshot.maxConcurrentReads = Math.max(snapshot.maxConcurrentReads, snapshot.activeReads);
      res.once('finish', () => {
        snapshot.activeReads--;
      });
      if (snapshot.readDelayMs)
        await new Promise((resolve) => setTimeout(resolve, snapshot.readDelayMs));
    }
    if (req.method !== 'GET' && !url.pathname.startsWith('/api/v1/auth'))
      state.events.push({ method: req.method, path: url.pathname, body });
    if (
      state.failPath &&
      url.pathname.includes(state.failPath) &&
      (!state.failMethod || req.method === state.failMethod)
    ) {
      const status = state.status,
        code = state.code;
      if (state.errorOnce) state.failPath = null;
      const headers = state.errorHeaders ?? { 'Retry-After': '2' };
      if (state.errorText !== null) {
        res.writeHead(status, { 'Content-Type': 'text/html', ...headers });
        return res.end(state.errorText);
      }
      return send(
        status,
        state.errorBody ?? {
          status,
          code,
          traceId: 'fixture-trace',
          correlationId: 'fixture-correlation',
          detail: 'DO_NOT_EXPOSE_PROVIDER_SECRET',
        },
        headers,
      );
    }
    if (url.pathname === '/api/v1/auth/otp/challenges')
      return send(202, {
        challengeId: ids.user,
        expiresAtUtc: new Date(Date.now() + state.otpExpiresInMs).toISOString(),
        resendAvailableAtUtc: new Date(Date.now() + state.otpResendDelayMs).toISOString(),
      });
    const tokens = () => ({
      accessToken: 'test-access-do-not-export',
      refreshToken: 'test-refresh-do-not-export',
      tokenType: 'Bearer',
      expiresAtUtc: new Date(Date.now() + (state.shortTokens ? 1000 : 3600000)).toISOString(),
      refreshExpiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
    });
    const user = named('CurrentUserResult', {
      id: ids.user,
      phoneNumber: '09120000000',
      firstName: 'مدیر',
      lastName: 'آزمایشی',
      displayName: 'مدیر آزمایشی',
      username: 'test.admin',
      ...state.userProfile,
    });
    if (url.pathname === '/api/v1/auth/otp/verify') return send(200, { ...tokens(), user });
    if (url.pathname === '/api/v1/auth/refresh') {
      state.refresh++;
      state.shortTokens = false;
      return send(200, tokens());
    }
    if (!req.headers.authorization) return send(401, { status: 401, code: 'AUTH_REQUIRED' });
    if (url.pathname === '/api/v1/notifications/devices/web-push/configuration')
      return send(200, {
        isConfigured: state.pushConfigured,
        vapidPublicKey: state.pushConfigured ? pushPublicKey : null,
      });
    const pushId = '00000000-0000-4000-8000-000000000012';
    if (url.pathname === '/api/v1/notifications/devices/web-push' && req.method === 'POST') {
      if (!state.pushConfigured) return send(503, { code: 'PUSH_NOT_CONFIGURED' });
      if (state.pushDevices.length && body.expectedVersion !== state.pushDevices[0].version)
        return send(409, { code: 'VERSION_CONFLICT' });
      const device = {
        id: pushId,
        platform: 'Web',
        createdAtUtc: now(),
        lastSeenAtUtc: now(),
        revokedAtUtc: null,
        isActive: true,
        version: 'fixture-push-v1',
      };
      state.pushDevices = [device];
      return send(200, device);
    }
    if (url.pathname === '/api/v1/notifications/devices')
      return send(200, {
        items: state.pushDevices,
        page: 1,
        pageSize: 100,
        totalCount: state.pushDevices.length,
      });
    if (url.pathname === '/api/v1/notifications/devices/' + pushId && req.method === 'DELETE') {
      state.pushDevices = [];
      return send(204);
    }
    const notificationId = '00000000-0000-4000-8000-000000000013';
    if (url.pathname === '/api/v1/notifications/' + notificationId + '/target')
      return send(
        200,
        state.notificationTarget ?? {
          kind: 'SupportTicket',
          resourceId: ids.user,
          apiRoute: '/api/v1/support/tickets/' + ids.user,
          requiredOrganizationId: null,
        },
      );
    const notification = () => ({
      id: notificationId,
      organizationId: null,
      category: 'AccountSystem',
      type: 'AssignmentPublished',
      title: 'اعلان حساب آزمایشی',
      body: 'این اعلان برای بررسی صندوق همین حساب است.',
      resourceType: 'Assignment',
      resourceId: ids.class,
      createdAtUtc: now(),
      readAtUtc: state.notificationRead ? now() : null,
    });
    if (url.pathname === '/api/v1/notifications/unread-count')
      return send(200, { count: state.notificationRead ? 0 : 1 });
    if (
      url.pathname === '/api/v1/notifications/' + notificationId + '/read' &&
      req.method === 'POST'
    ) {
      state.notificationRead = true;
      return send(200, notification());
    }
    if (url.pathname === '/api/v1/notifications') {
      const items =
        url.searchParams.get('UnreadOnly') === 'true' && state.notificationRead
          ? []
          : [notification()];
      return send(200, { items, page: 1, pageSize: 10, totalCount: items.length });
    }
    if (url.pathname === '/api/v1/me') return send(200, user);
    if (url.pathname === '/api/v1/me/profile' && req.method === 'PATCH') {
      state.userProfile = body;
      return send(200, { ...user, ...body });
    }
    // Isolated redesign scenarios: independent records, server filtering/paging,
    // optimistic versions, idempotency, and an audit read tied to the same target.
    if (state.schoolRecords) {
      const root = '/api/admin/v1/school-applications';
      const model = (id) => {
        const record = state.schoolRecords[id];
        return named('SchoolApplicationResult', {
          id,
          kind: 'IndividualTeacher',
          status: record.status,
          version: record.version,
          revision: 1,
          data: {
            schoolName: record.name,
            legalEntityName: null,
            teachingHistory: 'ده سال تدریس',
            workSamples: 'دوره نمونه',
            degreeField: 'ریاضی',
            studentCapacity: 40,
            teacherCapacity: 5,
          },
          documents: [{ fileAssetId: ids.class, kind: 'Degree' }],
          decisions: (record.history ?? []).map((event) =>
            named('SchoolApplicationDecisionResult', {
              id: event.id,
              revision: 1,
              status: event.status,
              applicantFeedback: event.reason,
            }),
          ),
          canSubmit: false,
          submissionLimitation: null,
          applicantUserId: ids.user,
          proposedInitialManagerUserId: ids.user,
          finalInitialManagerUserId: record.initialManagerUserId ?? null,
          initialManagerConfirmedAtUtc: record.initialManagerConfirmedAtUtc ?? null,
          progress: {
            commercialState: 'Deferred',
            provisioningState: 'NotStarted',
            orderId: null,
            paymentState: null,
            provisioningRequestId: null,
            organizationId: null,
            subscriptionId: null,
          },
        });
      };
      if (url.pathname === root && req.method === 'GET') {
        const filtered = Object.keys(state.schoolRecords).filter(
          (id) =>
            !url.searchParams.get('status') ||
            state.schoolRecords[id].status === url.searchParams.get('status'),
        );
        const page = Number(url.searchParams.get('page') ?? 1),
          pageSize = Number(url.searchParams.get('pageSize') ?? 20);
        return send(200, {
          items: filtered.slice((page - 1) * pageSize, page * pageSize).map(model),
          total: filtered.length,
          page,
          pageSize,
        });
      }
      if (url.pathname.startsWith(root + '/')) {
        const [id, action] = url.pathname.slice(root.length + 1).split('/'),
          record = state.schoolRecords[id];
        if (record) {
          if (req.method === 'GET' && !action) return send(200, model(id));
          if (req.method === 'GET' && action === 'history')
            return send(200, {
              items: record.history ?? [],
              total: (record.history ?? []).length,
              page: 1,
              pageSize: 20,
            });
          if (req.method === 'POST' && ['review', 'decisions'].includes(action)) {
            const previous = record.intents?.[body.clientOperationId];
            if (previous)
              return JSON.stringify(previous) === JSON.stringify(body)
                ? send(200, model(id))
                : send(409, { code: 'IDEMPOTENCY_CONFLICT' });
            if (body.expectedVersion !== record.version)
              return send(409, { code: 'VERSION_CONFLICT' });
            const failed = schoolReviewError(record.status, action === 'review', body);
            if (failed) return send(failed[0], { code: failed[1] });
            record.intents ??= {};
            record.intents[body.clientOperationId] = body;
            const before = record.status;
            record.version++;
            record.status = action === 'review' ? 'UnderReview' : body.decision;
            if (record.status === 'Approved') {
              record.initialManagerUserId = body.initialManagerUserId;
              record.initialManagerConfirmedAtUtc = now();
            }
            const event = named('SchoolApplicationHistoryResult', {
              id: crypto.randomUUID(),
              action: record.status,
              status: record.status,
              revision: 1,
              version: record.version,
              reason: body.applicantFeedback,
              actorUserId: ids.user,
            });
            record.history ??= [];
            record.history.push(event);
            state.schoolAudit.push(
              named('AdminAuditLogItem', {
                id: event.id,
                actorUserId: ids.user,
                action: record.status,
                targetType: 'SchoolApplication',
                targetId: id,
                reason: body.applicantFeedback,
                result: 1,
                beforeSummary: before,
                afterSummary: record.status,
              }),
            );
            return send(200, model(id));
          }
        }
      }
      if (url.pathname === '/api/admin/v1/audit-logs' && req.method === 'GET') {
        const items = state.schoolAudit.filter(
          (item) =>
            !url.searchParams.get('targetId') || item.targetId === url.searchParams.get('targetId'),
        );
        return send(
          200,
          named('AdminAuditLogPage', { items, totalCount: items.length, page: 1, pageSize: 20 }),
        );
      }
    }
    const school = () =>
      named('SchoolApplicationResult', {
        id: ids.user,
        kind: 'IndividualTeacher',
        status: state.schoolStatus,
        revision: 1,
        version: state.schoolVersion,
        data: {
          schoolName: 'آموزشگاه آزمایشی سپهر',
          legalEntityName: null,
          teachingHistory: 'ده سال تدریس',
          workSamples: 'دوره نمونه',
          degreeField: 'ریاضی',
          studentCapacity: 40,
          teacherCapacity: 5,
        },
        documents: [{ fileAssetId: ids.class, kind: 'Degree' }],
        decisions: state.schoolFeedback
          ? [
              named('SchoolApplicationDecisionResult', {
                id: ids.user,
                revision: 1,
                status: state.schoolStatus,
                applicantFeedback: state.schoolFeedback,
              }),
            ]
          : [],
        canSubmit: false,
        submissionLimitation: null,
        applicantUserId: ids.user,
        proposedInitialManagerUserId: ids.user,
        finalInitialManagerUserId: state.schoolManagerId,
        initialManagerConfirmedAtUtc: state.schoolManagerConfirmedAtUtc,
        progress: {
          commercialState: 'Deferred',
          provisioningState: state.schoolProvisioned ? 'Succeeded' : 'NotStarted',
          orderId: null,
          paymentState: null,
          provisioningRequestId: null,
          organizationId: state.schoolProvisioned ? ids.org : null,
          subscriptionId: null,
          managerInvitationId: state.schoolProvisioned ? ids.membership : null,
        },
      });
    const schoolRoot = '/api/admin/v1/school-applications';
    const paged = (items, total = items.length) => ({
      items,
      total,
      page: Number(url.searchParams.get('page') ?? 1),
      pageSize: Number(url.searchParams.get('pageSize') ?? 50),
    });
    if (url.pathname === schoolRoot && req.method === 'GET')
      return send(200, paged([school()], state.schoolTotal));
    if (url.pathname === schoolRoot + '/offerings' && req.method === 'GET') return send(200, []);
    if (url.pathname === schoolRoot + '/' + ids.user && req.method === 'GET')
      return send(200, school());
    const initialManagerPath = schoolRoot + '/' + ids.user + '/initial-manager/confirm';
    const provisioningPath = schoolRoot + '/' + ids.user + '/provisioning/retry';
    if ([initialManagerPath, provisioningPath].includes(url.pathname) && req.method === 'POST') {
      const previous = state.schoolIntents[body.clientOperationId];
      if (previous)
        return JSON.stringify(previous) === JSON.stringify(body)
          ? send(200, school())
          : send(409, { code: 'IDEMPOTENCY_CONFLICT' });
      if (body.expectedVersion !== state.schoolVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
      if (state.schoolStatus !== 'Approved') return send(409, { code: 'VERSION_CONFLICT' });
      if (url.pathname === initialManagerPath) {
        if (state.schoolManagerId) return send(409, { code: 'VERSION_CONFLICT' });
        state.schoolManagerId = body.initialManagerUserId;
        state.schoolManagerConfirmedAtUtc = now();
      } else {
        if (!state.schoolManagerId) return send(409, { code: 'VERSION_CONFLICT' });
        state.schoolProvisioned = true;
      }
      state.schoolIntents[body.clientOperationId] = body;
      state.schoolVersion++;
      if (url.pathname === provisioningPath && state.schoolSetupResponseLost) {
        state.schoolSetupResponseLost = false;
        return send(503, { code: 'SERVICE_UNAVAILABLE' }, { 'Retry-After': '1' });
      }
      return send(200, school());
    }
    if (url.pathname === schoolRoot + '/' + ids.user + '/history' && req.method === 'GET')
      return send(
        200,
        paged([
          named('SchoolApplicationHistoryResult', {
            action: 'Submitted',
            status: state.schoolStatus,
            reason: state.schoolFeedback,
          }),
        ]),
      );
    if (
      [
        schoolRoot + '/' + ids.user + '/review',
        schoolRoot + '/' + ids.user + '/decisions',
      ].includes(url.pathname) &&
      req.method === 'POST'
    ) {
      const previous = state.schoolIntents[body.clientOperationId];
      if (previous)
        return JSON.stringify(previous) === JSON.stringify(body)
          ? send(200, school())
          : send(409, { code: 'IDEMPOTENCY_CONFLICT' });
      if (body.expectedVersion !== state.schoolVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
      const startsReview = url.pathname.endsWith('/review');
      const failed = schoolReviewError(state.schoolStatus, startsReview, body);
      if (failed) return send(failed[0], { code: failed[1] });
      state.schoolIntents[body.clientOperationId] = body;
      state.schoolVersion++;
      state.schoolStatus = startsReview ? 'UnderReview' : body.decision;
      if (state.schoolStatus === 'Approved') {
        state.schoolManagerId = body.initialManagerUserId;
        state.schoolManagerConfirmedAtUtc = now();
      }
      state.schoolFeedback = body.applicantFeedback;
      return send(200, school());
    }
    const supportRoot = '/api/admin/v1/support/tickets';
    const support = () => {
      const messages = state.supportMessages.filter(
        (m) => m.ticketVersion > Number(url.searchParams.get('afterMessageVersion') ?? 0),
      );
      const page = messages.slice(0, state.supportPageSize);
      return named('SupportTicketResult', {
        id: ids.user,
        subject: 'پیگیری دسترسی آموزشگاه',
        category: 'Technical',
        status: state.supportStatus,
        version: state.supportVersion,
        ownerUserId: ids.user,
        assignedStaffUserId: state.supportStaffId,
        messages: page,
        hasMoreMessages: messages.length > page.length,
        nextMessageVersion: messages.length > page.length ? page.at(-1).ticketVersion : null,
      });
    };
    if (url.pathname === supportRoot && req.method === 'GET')
      return send(200, paged([support()], state.supportTotal));
    if (url.pathname === supportRoot + '/' + ids.user && req.method === 'GET')
      return send(200, support());
    if (
      [
        supportRoot + '/' + ids.user + '/messages',
        supportRoot + '/' + ids.user + '/assign',
        supportRoot + '/' + ids.user + '/resolve',
      ].includes(url.pathname) &&
      req.method === 'POST'
    ) {
      const previous = state.supportIntents[body.clientOperationId];
      if (previous)
        return JSON.stringify(previous) === JSON.stringify(body)
          ? send(200, support())
          : send(409, { code: 'IDEMPOTENCY_CONFLICT' });
      if (body.expectedVersion !== state.supportVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
      state.supportIntents[body.clientOperationId] = body;
      state.supportVersion++;
      if (url.pathname.endsWith('/messages')) {
        state.supportMessages.push({
          id: body.clientOperationId,
          authorType: 'Staff',
          body: body.body,
          ticketVersion: state.supportVersion,
          createdAtUtc: now(),
          fileAssetIds: [],
        });
        if (state.supportStatus !== 'Resolved') state.supportStatus = 'WaitingForUser';
      }
      if (url.pathname.endsWith('/assign')) state.supportStaffId = body.assignedStaffUserId;
      if (url.pathname.endsWith('/resolve')) state.supportStatus = 'Resolved';
      return send(200, support());
    }
    const deletion = named('AccountDeletionStatusResult', {
      id: ids.user,
      status: 'Requested',
      executionEnabled: false,
      scheduledExecutionAtUtc: null,
      version: 'deletion-v1',
      safeFailureCode: null,
    });
    if (url.pathname === '/api/admin/v1/privacy/deletion-requests' && req.method === 'GET')
      return send(200, paged([{ userId: ids.user, request: deletion }]));
    if (
      url.pathname === '/api/admin/v1/privacy/deletion-requests/' + ids.user &&
      req.method === 'GET'
    )
      return send(200, { item: { userId: ids.user, request: deletion }, steps: [] });
    if (url.pathname === '/api/admin/v1/me') {
      if (state.manager) return send(403, { status: 403, code: 'FORBIDDEN' });
      return send(
        200,
        named('PlatformMeResult', {
          userId: state.platformUserId,
          displayName: 'مدیر آزمایشی',
          roles: state.platformRoles,
          permissions: state.platformPermissions,
        }),
      );
    }
    if (/^\/api\/admin\/v1\/moderation\/cases\/[^/]+\/evidence\/files\/[^/]+$/.test(url.pathname)) {
      if (state.moderationSource === 'MediaReview') {
        if (
          state.evidenceDenied ||
          url.pathname !==
            `/api/admin/v1/moderation/cases/${ids.user}/evidence/files/${state.mediaFileAssetId}`
        )
          return send(403, { code: 'AUTH_FORBIDDEN' });
        if (state.evidenceJson) return send(200, { code: 'NOT_A_FILE' });
        res.writeHead(200, {
          'Content-Type': state.evidenceResponseType ?? state.evidenceContentType,
        });
        return res.end(fs.readFileSync('public/icons/makan-192.png'));
      }
      if (state.evidenceJson) return send(200, { status: 500, code: 'NOT_A_FILE' });
      res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
      return res.end('fixture evidence');
    }
    const context = () =>
      named('AccessContext', {
        workspaceType: state.context,
        organizationId: state.context === 'Organization' ? state.org : null,
        membershipId:
          state.context === 'Organization'
            ? state.org === ids.org
              ? ids.membership
              : ids.otherMembership
            : null,
        activeRole: state.context === 'Organization' ? 'Manager' : null,
      });
    if (url.pathname === '/api/v1/workspaces/current') return send(200, context());
    if (url.pathname === '/api/v1/workspaces/me')
      return send(200, [
        named('WorkspaceResult', {
          workspaceType: 'Personal',
          organizationId: null,
          organizationName: null,
          membershipId: null,
          role: null,
          displayName: 'فضای شخصی',
          status: 'Active',
        }),
        ...[ids.org, ids.otherOrg].map((org, i) =>
          named('WorkspaceResult', {
            workspaceType: 'Organization',
            organizationId: org,
            organizationName: i ? 'سازمان دوم' : 'مدرسه آزمایشی',
            membershipId: i ? ids.otherMembership : ids.membership,
            role: 'Manager',
            displayName: 'مدیر',
            status: 'Active',
          }),
        ),
      ]);
    if (url.pathname === '/api/v1/workspaces/select') {
      state.context = body.workspaceType;
      state.org = body.membershipId === ids.otherMembership ? ids.otherOrg : ids.org;
      return send(200, context());
    }
    if (url.pathname === '/api/v1/realtime/account-inbox/changes') {
      state.accountCursorRequests.push(url.searchParams.get('cursor'));
      if (state.resyncOnce) {
        state.resyncOnce = false;
        return send(409, { code: 'REALTIME_RESYNC_REQUIRED' });
      }
      return send(200, {
        changes: state.accountChanges,
        nextCursor: 'fixture-cursor',
        hasMore: false,
        watermark: 'opaque-watermark',
        epoch: 'fixture-epoch',
        contextRevision: 'fixture-context',
        retryAfterMilliseconds: 15000,
      });
    }
    const op = operations.find(
      (o) =>
        o.method === req.method &&
        new RegExp('^' + o.path.replace(/\{[^}]+\}/g, '[^/]+') + '$').test(url.pathname),
    );
    if (url.pathname === '/api/v1/files' && req.method === 'POST')
      return send(201, named('FileAssetResult', { id: ids.user, status: 'Ready' }));
    if (!op) return send(404, { status: 404 });
    if (op.path === '/api/admin/v1/terms') {
      if (req.method === 'GET')
        return send(200, (url.searchParams.get('page') ?? '1') === '1' ? state.terms : []);
      if (state.terms.some((item) => item.termsVersion === body.termsVersion))
        return send(409, { code: 'VERSION_CONFLICT' });
      const document = { ...body, id: randomUUID(), publishedAtUtc: null };
      state.terms.unshift(document);
      return send(201, document);
    }
    if (op.path === '/api/admin/v1/terms/{id}/publish') {
      const document = state.terms.find((item) => item.id === url.pathname.split('/')[5]);
      if (!document) return send(404, { status: 404 });
      if (document.publishedAtUtc || body) return send(409, { code: 'VERSION_CONFLICT' });
      document.publishedAtUtc = now();
      return send(200, document);
    }
    let result = sample(op.response);
    if (op.path === '/api/admin/v1/operations/health')
      result = named('PlatformSystemHealth', {
        dependencies: state.operationDependencies,
        aiIntegrationStatus: state.aiIntegrationStatus,
        notifications: state.notificationOperations,
        jobs: state.jobOperations,
      });
    if (op.path === '/api/admin/v1/operations/notifications') result = state.notificationOperations;
    if (op.path === '/api/admin/v1/operations/jobs') result = state.jobOperations;
    const personalRequest = () =>
      named('PersonalClassRequestDto', {
        id: ids.user,
        requesterUserId: ids.user,
        details: {
          title: state.personalDraftTitle,
          purpose: 'آموزش مهارت',
          description: null,
          suggestedCapacity: 12,
          suggestedManagerUserId: ids.user,
          suggestedTeacherUserId: null,
        },
        status: state.personalStatus,
        version: state.personalVersion,
        latestSubmittedRevisionNumber: state.personalLatestSubmittedRevisionNumber,
        createdClassId: state.personalStatus === 'Approved' ? ids.class : null,
        progress: {
          classState: 'Provisioning',
          managerAccepted: false,
          groupState: 'Pending',
          channelState: 'Pending',
        },
        privateLearnerAnswers: ['DO_NOT_EXPOSE_PRIVATE_ANSWER'],
      });
    const personalGrant = () =>
      named('PersonalClassAcademicPermissionDto', {
        id: ids.user,
        personalClassId: ids.class,
        membershipId: ids.membership,
        parentGrantId: null,
        capabilities: state.grantCapabilities,
        version: state.grantVersion,
        isEffective: state.grantCapabilities !== 'None',
        revokedAtUtc: state.grantCapabilities === 'None' ? now() : null,
      });
    if (op.path.startsWith('/api/admin/v1/personal-class-requests')) {
      if (req.method === 'POST') {
        if (body.expectedVersion !== state.personalVersion)
          return send(409, { code: 'PERSONAL_CLASS_VERSION_CONFLICT' });
        state.personalStatus = body.decision;
        state.personalVersion = 'AAAAAAAAAAM=';
        result = personalRequest();
      } else if (op.path.endsWith('/history')) {
        const items = state.personalHistory ?? [
          named('PersonalClassDecisionDto', {
            action: state.personalStatus,
            reason: 'تصمیم آزمایشی',
          }),
        ];
        const page = Number(url.searchParams.get('page') ?? 1);
        const pageSize = Number(url.searchParams.get('pageSize') ?? 30);
        result = {
          items: items.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          totalCount: items.length,
        };
      } else if (op.path.endsWith('/{id}')) result = personalRequest();
      else
        result = {
          items: [personalRequest()],
          page: Number(url.searchParams.get('page') ?? 1),
          pageSize: Number(url.searchParams.get('pageSize') ?? 30),
          totalCount: 1,
        };
    }
    if (op.path.startsWith('/api/admin/v1/personal-classes/')) {
      if (op.path.endsWith('/memberships')) {
        const member = (overrides) =>
          named('PlatformPersonalClassMembershipDto', {
            membershipId: ids.membership,
            personalClassId: ids.class,
            userId: ids.user,
            displayName: 'مدیر آزمایشی',
            username: 'manager.test',
            localRoles: state.membershipRole,
            status: state.membershipStatus,
            endedAtUtc: null,
            membershipVersion: state.membershipVersion,
            canReceivePlatformAcademicGrant: state.membershipCanGrant,
            ...overrides,
          });
        let items = state.personalMemberships ?? [
          member({}),
          member({
            membershipId: ids.user,
            displayName: 'معلم آزمایشی',
            localRoles: 'Teacher',
            canReceivePlatformAcademicGrant: false,
          }),
          member({
            membershipId: ids.org,
            displayName: 'مدیر سابق',
            status: 'Ended',
            endedAtUtc: now(),
            canReceivePlatformAcademicGrant: false,
          }),
        ];
        const term = url.searchParams.get('search')?.trim().toLowerCase();
        const role = url.searchParams.get('role');
        if (role && role !== 'Manager' && role !== 'Teacher')
          return send(400, { code: 'PLATFORM_QUERY_INVALID' });
        items = items.filter(
          (m) =>
            (!term || (m.displayName + ' ' + m.username).toLowerCase().includes(term)) &&
            (!role ||
              m.localRoles
                .split(',')
                .map((r) => r.trim())
                .includes(role)) &&
            (url.searchParams.get('activeOnly') !== 'true' || m.status === 'Active'),
        );
        const page = Number(url.searchParams.get('page') ?? 1),
          pageSize = Number(url.searchParams.get('pageSize') ?? 30);
        result = {
          items: items.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          totalCount: items.length,
        };
      } else if (req.method === 'PUT') {
        const prior = state.grantIntents[body.clientOperationId];
        if (prior) {
          if (JSON.stringify(prior.body) !== JSON.stringify(body))
            return send(409, { code: 'PERSONAL_CLASS_REQUEST_CONFLICT' });
          return send(200, prior.result);
        }
        if (
          state.membershipRole !== 'Manager' ||
          state.membershipStatus !== 'Active' ||
          !state.membershipCanGrant
        )
          return send(409, { code: 'PERSONAL_CLASS_MANAGER_REQUIRED' });
        if (
          body.expectedMembershipVersion !== state.membershipVersion ||
          body.expectedGrantVersion !== state.grantVersion
        )
          return send(409, { code: 'PERSONAL_CLASS_VERSION_CONFLICT' });
        state.grantCapabilities = body.capabilities;
        state.grantVersion = 'AAAAAAAAAAQ=';
        result = personalGrant();
        state.grantIntents[body.clientOperationId] = { body, result };
      } else if (op.path.endsWith('/history'))
        result = {
          items: [
            named('PersonalClassHistoryItem', {
              action: 'GrantChanged',
              resourceType: 'PersonalClass',
              privateFeedback: 'DO_NOT_EXPOSE_PRIVATE_FEEDBACK',
            }),
          ],
          page: 1,
          pageSize: 30,
          totalCount: 1,
        };
      else
        result = {
          items: state.grantVersion ? [personalGrant()] : [],
          page: Number(url.searchParams.get('page') ?? 1),
          pageSize: Number(url.searchParams.get('pageSize') ?? 30),
          totalCount: state.grantVersion ? 1 : 0,
        };
    }
    const source = () =>
      named('EducationalSourceResult', {
        sourceId: ids.user,
        scope: state.sourceScope,
        version: state.sourceVersion,
        title: 'راهنمای کتابخانه',
        publicationStatus: state.sourcePublished ? 'Published' : 'Draft',
        status: 'Active',
        visibility: state.sourceVisibility,
        revision: 1,
        aiReady: state.sourceAiReady,
        aiReadiness: state.sourceAiReadiness,
        aiUnavailableReason: state.sourceAiUnavailableReason,
        capabilities: {
          canRead: true,
          canWrite: !state.sourcePublished,
          canCreateVersion: true,
          canPublish: !state.sourcePublished,
          canArchive: true,
          canDownload: state.sourceCanDownload,
          canChangeVisibility: true,
          canUseForAi: state.sourceCanUseForAi,
        },
        file: {
          fileAssetId: ids.user,
          originalFileName: 'guide.pdf',
          contentType: 'application/pdf',
          sizeBytes: 16,
          status: 'Ready',
        },
      });
    if (url.pathname === '/api/admin/v1/library/sources') {
      if (req.method === 'POST') {
        const previous = state.librarySources.find(
          (s) => s.clientOperationId === body.clientOperationId,
        );
        result = previous ?? { ...source(), ...body };
        if (!previous) state.librarySources.push(result);
      } else {
        const all = Array.from({ length: 42 }, (_, i) => ({
          ...source(),
          sourceId: i === 0 ? ids.user : `10000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
          title: i === 0 ? 'راهنمای کتابخانه' : 'منبع ' + i,
        }));
        const filtered = all.filter(
          (s) =>
            !url.searchParams.get('Search') || s.title.includes(url.searchParams.get('Search')),
        );
        const page = Number(url.searchParams.get('Page') ?? 1),
          pageSize = Number(url.searchParams.get('PageSize') ?? 20);
        result = {
          page,
          pageSize,
          totalCount: filtered.length,
          items: filtered.slice((page - 1) * pageSize, page * pageSize),
        };
      }
    }
    if (url.pathname.startsWith('/api/v1/sources/')) {
      if (req.method !== 'GET') {
        if (body.expectedVersion !== state.sourceVersion)
          return send(412, { code: 'SOURCE_VERSION_CONFLICT' });
        state.sourceVersion += '-next';
        if (url.pathname.endsWith('/publish')) state.sourcePublished = true;
      }
      if (url.pathname.endsWith('/content')) {
        res.writeHead(200, { 'Content-Type': 'application/pdf' });
        return res.end('%PDF-fixture');
      }
      result = source();
    }
    if (op.path === '/api/admin/v1/provisioning') {
      if (req.method === 'POST') {
        const previous = state.provisions.find(
          (p) => p.clientOperationId === body.clientOperationId,
        );
        const completed = state.provisioningStatus === 'Completed';
        const item =
          previous ??
          named('PlatformProvisioningItem', {
            ...body,
            id: ids.user,
            requestedByUserId: ids.user,
            status: state.provisioningStatus,
            organizationId: completed ? ids.org : null,
            subscriptionId: completed && body.planVersionId ? ids.user : null,
            managerInvitationId: completed && body.initialManagerUserId ? ids.user : null,
          });
        if (!previous) state.provisions.push(item);
        result = { request: item, replayed: !!previous };
        if (state.provisionResponseLost) {
          state.provisionResponseLost = false;
          return send(504, { code: 'TIMEOUT' });
        }
      } else {
        const items = state.provisions.filter(
          (p) =>
            (!url.searchParams.get('status') || p.status === url.searchParams.get('status')) &&
            (!url.searchParams.get('clientOperationId') ||
              p.clientOperationId === url.searchParams.get('clientOperationId').trim()),
        );
        const page = Number(url.searchParams.get('page') ?? 1),
          pageSize = Number(url.searchParams.get('pageSize') ?? 30);
        result = {
          items: items.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          totalCount: items.length,
        };
      }
    }
    if (url.pathname === '/api/admin/v1/organizations' && req.method === 'GET') {
      let orgs = Array.from({ length: 42 }, (_, i) =>
        named('PlatformOrganizationItem', {
          id: i === 0 ? ids.org : `10000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
          name: i === 0 ? 'مدرسه آزمایشی ماکان' : `سازمان آزمایشی ${i + 1}`,
          activeMemberCount: 120 + i,
          activeClassCount: 8,
          activeManagerCount: 2,
          status: state.unknownEnum ? 'FUTURE_UNKNOWN' : i % 3 === 0 ? 'Active' : 'Suspended',
          managers: [],
          subscription: null,
        }),
      );
      if (url.searchParams.get('search'))
        orgs = orgs.filter((o) => o.name.includes(url.searchParams.get('search')));
      if (url.searchParams.get('status'))
        orgs = orgs.filter((o) => o.status === url.searchParams.get('status'));
      const page = Number(url.searchParams.get('page') ?? 1),
        pageSize = Number(url.searchParams.get('pageSize') ?? 20);
      result = {
        items: orgs.slice((page - 1) * pageSize, page * pageSize),
        page,
        pageSize,
        totalCount: orgs.length,
      };
    }
    if (op.path === '/api/admin/v1/organizations/{organizationId}')
      result = named('PlatformOrganizationDetail', {
        id: ids.org,
        name: 'مدرسه آزمایشی ماکان',
        activeMemberCount: 120,
        status: 'Active',
        managers: [],
        activeRoles: [],
        subscription: null,
        version: 'opaque-org-v1',
      });
    if (op.path === '/api/admin/v1/organizations/{organizationId}/memberships')
      result = named('PlatformMembershipPage', {
        items: [
          named('PlatformMembershipItem', {
            membershipId: ids.membership,
            userId: ids.user,
            displayName: 'عضو آزمایشی',
            activeRoles: ['Manager'],
          }),
        ],
      });
    if (op.path === '/api/admin/v1/education/exams' && Array.isArray(state.educationExamItems))
      result = named('PlatformExamPage', {
        items: state.educationExamItems.map((item) =>
          named('PlatformExamItem', {
            organization: { id: ids.org, name: 'آموزشگاه آزمون' },
            classId: ids.class,
            classTitle: 'کلاس آزمون',
            status: 'Published',
            currentVersionNumber: 1,
            ...item,
          }),
        ),
        totalCount: state.educationExamItems.length,
        page: 1,
        pageSize: 30,
      });
    if (op.path === '/api/admin/v1/education/classes')
      result = named('PlatformClassPage', {
        items: [
          named('PlatformClassItem', {
            classId: ids.class,
            title: 'ریاضی هشتم',
            organization: { id: ids.org, name: 'مدرسه آزمایشی ماکان' },
          }),
        ],
      });
    if (op.path === '/api/admin/v1/education/classes/{classId}')
      result = named('PlatformClassDetail', {
        class: named('PlatformClassItem', {
          classId: ids.class,
          title: 'ریاضی هشتم',
          organization: { id: ids.org, name: 'مدرسه آزمایشی ماکان' },
        }),
        activeLearners: [
          named('PlatformClassPerson', {
            referenceId: ids.membership,
            personId: ids.user,
            userId: null,
            displayName: 'فراگیر بدون حساب',
            privateAnswer: 'DO_NOT_EXPOSE_PRIVATE_ANSWER',
          }),
        ],
        activeLearnersTruncated: true,
        activeTeachersTruncated: true,
      });
    if (op.path === '/api/admin/v1/users')
      result = named('PlatformUserPage', {
        items: [
          named('PlatformUserItem', {
            userId: ids.user,
            displayName: 'کاربر آزمایشی',
            maskedPhone: state.masked,
            platformRoles: [],
          }),
        ],
        totalCount: 280,
      });
    if (op.path === '/api/admin/v1/users/{userId}')
      result = named('PlatformUserDetail', {
        userId: ids.user,
        displayName: 'کاربر آزمایشی',
        maskedPhone: state.masked,
        memberships: [],
        sessions: [named('PlatformUserSessionSummary', { sessionId: ids.user })],
        platformRoles: [],
        administrativeHistory: [],
      });
    if (op.path === '/api/v1/organization/people') {
      if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
      result = named('OrganizationPeoplePage', {
        items: [
          named('OrganizationPersonDto', {
            id: ids.user,
            organizationId: state.org,
            displayName: state.org === ids.org ? 'فرد سازمان اول' : 'فرد سازمان دوم',
            firstName: 'نام',
            lastName: 'آزمایشی',
            isAccountLinked: false,
          }),
        ],
      });
    }
    if (op.path === '/api/v1/organization/people/{id}')
      result = named('OrganizationPersonDto', {
        id: ids.user,
        organizationId: state.org,
        displayName: 'فرد آزمایشی بدون حساب',
        isAccountLinked: false,
        rowVersion: 'opaque-person-row',
        personRowVersion: 'opaque-person',
      });
    if (op.path === '/api/admin/v1/roles')
      result = [
        named('PlatformRoleCatalogItem', {
          key: 'FixtureRole',
          displayName: 'نقش آزمایشی',
          permissions: ['fixture.manage'],
        }),
      ];
    if (op.path === '/api/admin/v1/role-assignments' && req.method === 'GET')
      result = named('PlatformRoleAssignmentPage', {
        items: [
          named('PlatformRoleAssignmentItem', {
            assignmentId: ids.user,
            displayName: 'مدیر آزمایشی',
            roleDisplayName: 'نقش آزمایشی',
          }),
        ],
      });
    if (
      op.path.startsWith('/api/admin/v1/role-assignments') &&
      ['POST', 'DELETE'].includes(req.method)
    ) {
      result = named('PlatformRoleMutationResult', {
        assignment: named('PlatformRoleAssignmentItem', {
          assignmentId: ids.user,
          userId: body?.userId ?? ids.user,
          roleKey: body?.roleKey ?? 'FixtureRole',
          displayName: 'کاربر آزمایشی',
          roleDisplayName: 'نقش آزمایشی',
          isActive: req.method === 'POST',
        }),
        replayed: false,
      });
      if (state.afterRoleMutationPermissions)
        state.platformPermissions = state.afterRoleMutationPermissions;
      if (state.afterRoleMutationRoles) state.platformRoles = state.afterRoleMutationRoles;
    }
    if (op.path === '/api/admin/v1/messaging/conversations')
      result = named('PlatformConversationMetadataPage', {
        items: [
          named('PlatformConversationMetadataItem', {
            conversationId: ids.user,
            organization: null,
            ...(state.excessConversationData
              ? {
                  title: 'گروه رسمی آزمایشی',
                  isOfficial: true,
                  officialSpace: { sourceId: ids.org },
                  messages: [{ text: 'PRIVATE_CONTENT_NOT_FOR_METADATA' }],
                  attachments: [{ fileAssetId: ids.class }],
                }
              : {}),
          }),
        ],
      });
    if (op.path === '/api/admin/v1/moderation/cases')
      result = named('PlatformModerationCasePage', {
        items: [moderationDetail().case],
      });
    if (op.path === '/api/admin/v1/moderation/cases/{caseId}') result = moderationDetail();
    if (op.path.startsWith('/api/admin/v1/moderation/cases/{caseId}/') && req.method === 'POST') {
      if (body.expectedVersion !== state.moderationVersion)
        return send(412, { code: 'VERSION_CONFLICT' });
      if (state.moderationSource === 'MediaReview') {
        if (op.path.endsWith('/start-review')) {
          state.moderationStatus = 'InReview';
          state.moderationReviewerId = state.platformUserId;
        }
        if (['MediaApproved', 'MediaRejected'].includes(body.action)) {
          if (
            !['platform.moderation.review', 'platform.moderation.enforce'].every((permission) =>
              state.platformPermissions.includes(permission),
            ) ||
            state.moderationReviewerId !== state.platformUserId ||
            state.mediaOwnerId === state.platformUserId
          )
            return send(403, { code: 'AUTH_FORBIDDEN' });
          if (
            state.moderationStatus !== 'InReview' ||
            state.mediaReviewState !== 'PendingReview' ||
            !state.mediaSnapshotValid
          )
            return send(409, { code: 'VERSION_CONFLICT' });
          if (!body.reason?.trim()) return send(400, { code: 'VALIDATION_ERROR' });
          state.mediaReviewState = body.action === 'MediaApproved' ? 'Approved' : 'Rejected';
          state.moderationStatus = state.mediaDecisionCaseStatus;
        }
        if (op.path.endsWith('/resolve')) state.moderationStatus = 'Resolved';
        if (op.path.endsWith('/dismiss')) state.moderationStatus = 'Dismissed';
        state.moderationActions.push({
          type:
            body.action ??
            (op.path.endsWith('/start-review')
              ? 'ReviewStarted'
              : op.path.endsWith('/resolve')
                ? 'Resolved'
                : 'Dismissed'),
          actorUserId: state.platformUserId,
          createdAtUtc: now(),
        });
        state.moderationVersion = `opaque-media-${state.moderationActions.length}`;
        return send(200, moderationDetail());
      }
      result = named('PlatformModerationCaseDetail', {
        case: named('PlatformModerationCaseItem', {
          caseId: ids.user,
          organization: null,
          version: state.moderationVersion,
        }),
      });
    }
    if (op.path === '/api/admin/v1/commerce/plans' && req.method === 'GET')
      result = named('PlatformPlanPage', {
        items: [named('PlatformPlanItem', { planId: ids.user, displayName: 'پلن آزمایشی' })],
      });
    if (op.path === '/api/admin/v1/commerce/plans/{planId}')
      result = named('PlatformPlanDetail', {
        planId: ids.user,
        displayName: 'پلن آزمایشی',
        audience: state.planAudience,
        catalogVisible: true,
        newPurchaseAvailable: false,
        renewalAvailable: true,
        version: state.planVersion,
        versions: [
          named('PlatformPlanVersionItem', {
            planVersionId: ids.user,
            status: 'Draft',
            priceAmount: 120000,
            currency: 'Irr',
            priceToman: 12000,
            calendar: 'Persian',
            saleTermsReference: 'terms-v1',
            warningPercent: 80,
            criticalWarningPercent: 95,
            entitlements: [
              { key: 'Academic', enabled: true },
              { key: 'Ai', enabled: false },
            ],
            quotas: [{ key: 'StorageBytes', limit: null }],
            version: state.draftVersion,
          }),
          named('PlatformPlanVersionItem', {
            planVersionId: ids.otherOrg,
            versionNumber: 2,
            status: 'Published',
            priceAmount: 150000,
            currency: 'Irr',
          }),
        ],
      });
    if (op.path === '/api/admin/v1/commerce/plans/{planId}/availability') {
      if (body.expectedVersion !== state.planVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
      state.planVersion = 'plan-v2';
      return send(200, undefined, { 'Content-Type': 'text/plain' });
    }
    if (op.path === '/api/admin/v1/commerce/plan-versions/{versionId}/draft') {
      if (body.expectedVersion !== state.draftVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
      state.draftCanPublish = true;
      state.draftVersion = 'draft-v2';
    }
    if (
      op.path.startsWith('/api/admin/v1/commerce/') &&
      (op.path.endsWith('/validation') || op.path.endsWith('/draft'))
    )
      result = {
        planVersionId: ids.user,
        missingFields: state.draftCanPublish ? [] : ['saleTermsReference'],
        canPublish: state.draftCanPublish,
        version: state.draftVersion,
      };
    if (op.path.startsWith('/api/admin/v1/commerce/') && op.path.endsWith('/publish')) {
      if (!state.draftCanPublish || body.expectedVersion !== state.draftVersion)
        return send(409, { code: 'VERSION_CONFLICT' });
    }
    if (
      /^\/api\/admin\/v1\/commerce\/(users|organizations)\/.+\/(subscription|commercial-contracts)$/.test(
        url.pathname,
      )
    ) {
      const ownerType = url.pathname.includes('/users/') ? 'Individual' : 'Organization';
      if (req.method === 'POST') {
        if (body.expectedCurrentVersion !== state.commercialVersion)
          return send(409, { code: 'VERSION_CONFLICT' });
        state.commercialVersion = 'contract-v1';
        state.commercialHistory.push(
          named('CommercialHistoryDto', {
            reason: body.reason,
            action: 'RegisterContract',
            before: null,
            after: 'Active',
          }),
        );
      }
      result = named('CommercialSummaryDto', {
        enforcementEnabled: false,
        ownerType,
        ownerId: ownerType === 'Individual' ? ids.user : ids.org,
        state: state.commercialVersion ? 'Active' : 'LegacyPendingContract',
        version: state.commercialVersion,
        migrationStatus: 'AwaitingValidContract',
        entitlements: { Academic: true, Ai: false },
        quotas: [
          named('CommercialQuotaDto', {
            key: 'AiTextRequests',
            kind: 'PeriodicConsumption',
            unit: 'requests',
            limit: 5,
            consumed: 5,
            reserved: 0,
            remaining: 0,
            isOverQuota: true,
          }),
          named('CommercialQuotaDto', {
            key: 'StorageBytes',
            kind: 'CurrentCapacity',
            unit: 'bytes',
            limit: null,
            consumed: 42,
            reserved: 3,
            remaining: null,
            isUnlimited: false,
            isUsageAvailable: false,
          }),
        ],
      });
    }
    if (op.path === '/api/admin/v1/commerce/history/{targetId}') result = state.commercialHistory;
    if (op.path.startsWith('/api/admin/v1/finance/orders')) {
      const order =
        state.financeOrder ??
        named('PlatformOrderItem', {
          orderId: ids.user,
          organization: null,
          amount: 250000,
          currency: 'Irr',
          fulfillmentState: 'NotStarted',
        });
      const items =
        !url.searchParams.get('status') || order.status === url.searchParams.get('status')
          ? [order]
          : [];
      result = op.path.endsWith('/{orderId}')
        ? order
        : named('PlatformOrderPage', {
            items,
            page: Number(url.searchParams.get('page') ?? 1),
            pageSize: Number(url.searchParams.get('pageSize') ?? 30),
            totalCount: items.length,
            reconciliationAvailability: 'Unavailable',
          });
    }
    if (op.path === '/api/v1/auth/sessions')
      result = [named('UserSessionResult', { id: ids.user, deviceName: 'مرورگر آزمایشی' })];
    if (op.path === '/api/v1/academic/classes')
      result = [
        named('ClassResult', {
          id: ids.class,
          title: 'کلاس سازمان آزمایشی',
          organizationId: state.org,
        }),
      ];
    if (op.path === '/api/v1/academic/schedule')
      result = [named('SessionResult', { id: ids.class, title: 'جلسه آزمایشی' })];
    return send(op.response ? 200 : 204, result);
  });
}
