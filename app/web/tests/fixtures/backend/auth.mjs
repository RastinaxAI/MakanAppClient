import { randomUUID } from 'node:crypto';
import { userFor, ids, make, id } from './state.mjs';
function v6Workspaces(state, a) {
  if (!state.v6Contexts || a.user.id !== id(102)) return null;
  return [
    {
      workspaceType: 'Personal',
      organizationId: null,
      organizationName: null,
      membershipId: null,
      role: null,
      displayName: 'حساب شخصی',
      status: 'Active',
      canEnter: true,
      isVisible: false,
      isEffective: true,
    },
    ...[
      [1, 302, 'Teacher', 'آموزشگاه آفتاب'],
      [1, 506, 'Parent', 'آموزشگاه آفتاب'],
      [200, 507, 'Parent', 'آموزشگاه سپهر'],
      [200, 508, 'Teacher', 'آموزشگاه سپهر'],
    ].map(([org, member, role, name]) => {
      const active = member !== 508 && state.v6Contexts.revoked !== id(member);
      return {
        workspaceType: 'Organization',
        organizationId: id(org),
        organizationName: name,
        membershipId: id(member),
        role,
        displayName: role,
        status: active ? 'Active' : 'Suspended',
        canEnter: active,
        isVisible: true,
        isEffective: active,
        membershipStatus: active ? 'Active' : 'Suspended',
        roleStatus: active ? 'Active' : 'Ended',
        organizationStatus: 'Active',
      };
    }),
  ];
}
export function authRoute(ctx) {
  const { state, url, body, send, req } = ctx,
    p = url.pathname;
  if (p === '/api/v1/auth/otp/challenges') {
    if (!/^(?:\+98|0)9\d{9}$/.test(body.phoneNumber ?? ''))
      return send({ code: 'PHONE_INVALID' }, 400);
    return send(
      {
        challengeId: randomUUID(),
        expiresAtUtc: new Date(Date.now() + 300000).toISOString(),
        resendAvailableAtUtc: new Date().toISOString(),
      },
      202,
    );
  }
  if (p === '/api/v1/auth/otp/verify') {
    if (body.code !== '123456') return send({ code: 'OTP_INVALID' }, 400);
    const a = userFor(state, body.phoneNumber);
    a.context = make('AccessContext', {
      actorId: a.user.id,
      userId: a.user.id,
      sessionId: randomUUID(),
      workspaceType: 'Personal',
      organizationId: null,
      membershipId: null,
      activeRole: null,
      subjectOrganizationPersonId: null,
    });
    state.auth.set(a.token, a);
    const refreshToken = randomUUID();
    state.refreshTokens ??= new Map();
    state.refreshTokens.set(refreshToken, { auth: a, expiresAt: Date.now() + 30 * 86400000 });
    return send({
      accessToken: a.token,
      tokenType: 'Bearer',
      expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
      refreshToken,
      refreshExpiresAtUtc: new Date(Date.now() + 30 * 86400000).toISOString(),
      user: a.user,
    });
  }
  if (p === '/api/v1/auth/refresh' && req.method === 'POST') {
    const current = state.refreshTokens?.get(body.refreshToken);
    if (!current || current.expiresAt <= Date.now() || !state.auth.has(current.auth.token))
      return send({ code: 'SESSION_EXPIRED' }, 401);
    state.refreshTokens.delete(body.refreshToken);
    const a = current.auth;
    state.auth.delete(a.token);
    a.token = randomUUID();
    state.auth.set(a.token, a);
    const refreshToken = randomUUID();
    state.refreshTokens.set(refreshToken, { auth: a, expiresAt: Date.now() + 30 * 86400000 });
    return send({
      accessToken: a.token,
      refreshToken,
      tokenType: 'Bearer',
      expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
      refreshExpiresAtUtc: new Date(Date.now() + 30 * 86400000).toISOString(),
    });
  }
  const a = state.auth.get(req.headers.authorization?.replace(/^Bearer /, ''));
  ctx.auth = a;
  if (!a) return send({ code: 'FIXTURE_UNAUTHENTICATED' }, 401);
  if (p === '/api/v1/auth/logout') {
    state.auth.delete(a.token);
    return send(null, 204);
  }
  if (p === '/api/v1/me') return send(a.user);
  if (p.startsWith('/api/v1/support/tickets')) {
    state.supportTickets ??= new Map();
    state.supportOperations ??= new Map();
    if (p === '/api/v1/support/tickets' && req.method === 'GET') {
      const rows = [...state.supportTickets.values()].filter(
        (row) => row.ownerUserId === a.user.id,
      );
      const page = Number(url.searchParams.get('page') ?? 1),
        pageSize = Number(url.searchParams.get('pageSize') ?? 20);
      return send(
        make('SupportTicketPage', {
          items: rows.slice((page - 1) * pageSize, page * pageSize),
          total: rows.length,
          page,
          pageSize,
        }),
      );
    }
    const key = a.user.id + ':' + p + ':' + body.clientOperationId;
    if (req.method === 'POST' && state.supportOperations.has(key))
      return send(state.supportOperations.get(key), p.endsWith('/tickets') ? 201 : 200);
    const message = (version) =>
      make('SupportMessageResult', {
        id: randomUUID(),
        authorType: 'User',
        body: body.body,
        ticketVersion: version,
        createdAtUtc: new Date().toISOString(),
        fileAssetIds: [],
      });
    if (p === '/api/v1/support/tickets' && req.method === 'POST') {
      if (
        !body.clientOperationId ||
        !body.subject?.trim() ||
        !body.body?.trim() ||
        !body.category?.trim()
      )
        return send({ code: 'VALIDATION_ERROR' }, 400);
      const ticket = make('SupportTicketResult', {
        id: randomUUID(),
        subject: body.subject,
        category: body.category,
        status: 'Open',
        version: 1,
        createdAtUtc: new Date().toISOString(),
        updatedAtUtc: new Date().toISOString(),
        ownerUserId: a.user.id,
        assignedStaffUserId: null,
        messages: [message(1)],
      });
      state.supportTickets.set(ticket.id, ticket);
      state.supportOperations.set(key, ticket);
      if (state.supportOptions?.lostCreateAck) {
        state.supportOptions.lostCreateAck = false;
        return send({ code: 'UPSTREAM_UNAVAILABLE' }, 503);
      }
      return send(ticket, 201);
    }
    const match = /^\/api\/v1\/support\/tickets\/([^/]+)(\/messages)?$/.exec(p),
      ticket = match && state.supportTickets.get(match[1]);
    if (!ticket || ticket.ownerUserId !== a.user.id) return send({ code: 'NOT_FOUND' }, 404);
    if (req.method === 'GET') return send(ticket);
    if (match[2] && req.method === 'POST') {
      if (ticket.version !== body.expectedVersion)
        return send({ code: 'CONCURRENCY_CONFLICT' }, 412);
      ticket.version++;
      ticket.messages.push(message(ticket.version));
      ticket.updatedAtUtc = new Date().toISOString();
      state.supportOperations.set(key, ticket);
      if (state.supportOptions?.lostReplyAck) {
        state.supportOptions.lostReplyAck = false;
        return send({ code: 'UPSTREAM_UNAVAILABLE' }, 503);
      }
      return send(ticket);
    }
  }
  if (p === '/api/v1/me/phone-change/requests' && req.method === 'POST') {
    if (!/^09\d{9}$/.test(body.newPhoneNumber) || !body.clientOperationId)
      return send({ code: 'VALIDATION_ERROR' }, 400);
    state.phoneChanges ??= new Map();
    const previous = [...state.phoneChanges.values()].find(
      (row) => row.userId === a.user.id && row.operationId === body.clientOperationId,
    );
    if (previous) return send(previous.receipt);
    const receipt = make('PhoneChangeResult', {
      requestId: randomUUID(),
      state: 'Pending',
      expiresAtUtc: '2099-01-01T00:00:00Z',
      resendAvailableAtUtc: new Date().toISOString(),
      completedAtUtc: null,
    });
    state.phoneChanges.set(receipt.requestId, {
      userId: a.user.id,
      phone: body.newPhoneNumber,
      operationId: body.clientOperationId,
      receipt,
    });
    return send(receipt);
  }
  const phoneVerify = /^\/api\/v1\/me\/phone-change\/requests\/([^/]+)\/verify$/.exec(p);
  if (phoneVerify && req.method === 'POST') {
    const row = state.phoneChanges?.get(phoneVerify[1]);
    if (!row || row.userId !== a.user.id) return send({ code: 'NOT_FOUND' }, 404);
    if (body.code !== '123456') return send({ code: 'OTP_INVALID' }, 400);
    if (!row.receipt.completedAtUtc) {
      a.user.phoneNumber = row.phone;
      row.receipt.state = 'Completed';
      row.receipt.completedAtUtc = new Date().toISOString();
      for (const [token, session] of state.auth)
        if (session.user.id === a.user.id && token !== a.token) state.auth.delete(token);
    }
    return send(row.receipt);
  }
  if (p === '/api/v1/workspaces/current') return send(a.context);
  if (p === '/api/v1/workspaces/me' || p === '/api/v1/workspaces/snapshot') {
    let rows = [
      {
        workspaceType: 'Personal',
        organizationId: null,
        organizationName: null,
        membershipId: null,
        role: null,
        displayName: 'فضای شخصی نمونه',
        status: 'Active',
        canEnter: true,
        isVisible: !a.role,
        isEffective: true,
      },
      ...(a.role
        ? [
            {
              workspaceType: 'Organization',
              organizationId: ids.org,
              organizationName: state.design ? 'آموزشگاه آفتاب' : 'آموزشگاه نمونهٔ کیفیت',
              membershipId: a.membershipId,
              role: a.role,
              displayName: 'نقش آزمایشی',
              status: 'Active',
              canEnter: true,
              isVisible: true,
              isEffective: true,
              membershipStatus: 'Active',
              roleStatus: 'Active',
              organizationStatus: 'Active',
            },
          ]
        : []),
    ];
    if (state.profileRoles && a.role === 'Manager')
      rows.push({
        ...rows[1],
        membershipId: '00000000-0000-4000-8000-000000000505',
        role: 'Teacher',
        displayName: 'نقش مدرس مجاز',
      });
    if (state.conversationContext && rows[1]) {
      if (state.conversationContext.workspacesDisabled) rows[1].canEnter = false;
      if (state.conversationContext.unrelatedWorkspace) rows[1].organizationId = id(200);
    }
    rows = v6Workspaces(state, a) ?? rows;
    return send(
      p.endsWith('/snapshot')
        ? {
            version: 'fixture-workspaces-1',
            hasEffectiveEducationalRole: !!a.role,
            personalWorkspaceVisible: state.workspaceVisibility === 'unresolved' ? null : !a.role,
            personalVisibilityDecision:
              state.workspaceVisibility === 'unresolved'
                ? 'ProductDecisionRequired'
                : a.role
                  ? 'HiddenByEducationalRole'
                  : 'Visible',
            workspaces: rows,
          }
        : rows,
    );
  }
  if (p === '/api/v1/workspaces/select') {
    const v6 = v6Workspaces(state, a);
    const selected = v6?.find(
      (row) =>
        row.membershipId === body.membershipId &&
        row.role === body.role &&
        row.workspaceType === body.workspaceType &&
        row.canEnter &&
        row.isEffective,
    );
    if (v6 && !selected) return send({ code: 'WORKSPACE_NOT_ALLOWED' }, 403);
    if (
      !v6 &&
      body.workspaceType === 'Organization' &&
      !(
        (body.membershipId === a.membershipId && body.role === a.role) ||
        (state.profileRoles &&
          a.role === 'Manager' &&
          body.membershipId === '00000000-0000-4000-8000-000000000505' &&
          body.role === 'Teacher')
      )
    )
      return send({ code: 'WORKSPACE_NOT_ALLOWED' }, 403);
    Object.assign(a.context, {
      workspaceType: body.workspaceType,
      organizationId:
        body.workspaceType === 'Organization' ? (selected?.organizationId ?? ids.org) : null,
      membershipId: body.membershipId,
      activeRole: body.role,
      subjectOrganizationPersonId: null,
    });
    return send(a.context);
  }
  if (p === '/api/v1/me/messaging-status')
    return send(
      make('MessagingStatusResult', {
        verificationStatus: 'Verified',
        effectiveAgeCategory: 'Adult',
        nextAction: 'None',
        allowedActions: [
          'ReadExistingConversations',
          'DiscoverUsers',
          'CreateDirect',
          'CreatePersonalGroup',
          'CreatePersonalChannel',
        ],
        version: '1',
      }),
    );
  if (p === '/api/v1/me/profile') {
    if (body.dateOfBirth && body.dateOfBirth > new Date().toISOString().slice(0, 10))
      return send({ code: 'PROFILE_VALIDATION_FAILED' }, 400);
    Object.assign(a.user, Object.fromEntries(Object.entries(body).filter(([, v]) => v !== null)));
    return send(a.user);
  }
  if (p === '/api/v1/auth/sessions' || p.startsWith('/api/v1/auth/sessions/')) {
    state.sessionRows ??= new Map();
    const key = a.user.id;
    if (!state.sessionRows.has(key))
      state.sessionRows.set(key, [
        make('UserSessionResult', {
          id: id(Number(key.slice(-5)) * 10 + 1),
          deviceName: 'مرورگر فعلی',
          isCurrent: true,
          expiresAtUtc: '2099-01-01T00:00:00Z',
          absoluteExpiresAtUtc: '2099-01-01T00:00:00Z',
        }),
        make('UserSessionResult', {
          id: id(Number(key.slice(-5)) * 10 + 2),
          deviceName: 'دستگاه آزمایشی دوم',
          isCurrent: false,
          expiresAtUtc: '2099-01-01T00:00:00Z',
          absoluteExpiresAtUtc: '2099-01-01T00:00:00Z',
        }),
      ]);
    const rows = state.sessionRows.get(key);
    if (req.method === 'GET') return send(rows);
    if (p.endsWith('/revoke-others')) {
      state.sessionRows.set(
        key,
        rows.filter((row) => row.isCurrent),
      );
      return send(null, 204);
    }
    const target = p.split('/').at(-1);
    if (!rows.some((row) => row.id === target && !row.isCurrent))
      return send({ code: 'SESSION_NOT_FOUND' }, 404);
    state.sessionRows.set(
      key,
      rows.filter((row) => row.id !== target),
    );
    return send(null, 204);
  }
}
