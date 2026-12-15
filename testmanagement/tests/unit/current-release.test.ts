import { describe, it, expect } from 'vitest';
import { currentRelease, deferredOperation } from '@/lib/current-release';
import { adminNotificationDestination } from '@/lib/notification-target';
import { operationFor, validator } from '@/lib/api/contract';
import { hasVerifiedPermission } from '@/lib/permissions';
import bindings from '../../contracts/platform-permissions.json';
const id = '00000000-0000-4000-8000-000000000001';
describe('484e448 current release boundaries', () => {
  it('keeps AI unmetered while deferred capabilities stay closed independent of API presence', () => {
    expect(currentRelease.aiUsageMode).toBe('Unmetered');
    expect(deferredOperation('POST', '/api/v1/notifications/devices/web-push')).toBe(
      'PUSH_DEFERRED',
    );
    expect(
      deferredOperation('PUT', `/api/admin/v1/personal-classes/${id}/academic-permissions/${id}`),
    ).toBe('PERSONAL_CLASS_ACADEMICS_DEFERRED');
    expect(deferredOperation('POST', `/api/admin/v1/privacy/deletion-requests/${id}/retry`)).toBe(
      'ACCOUNT_DELETION_EXECUTION_DISABLED',
    );
    for (const path of [
      `/api/v1/school-applications/${id}/quote`,
      `/api/v1/school-applications/${id}/orders`,
    ])
      expect(deferredOperation('POST', path)).toBe('PAYMENTS_DEFERRED');
    for (const path of [
      '/api/admin/v1/finance/orders',
      `/api/admin/v1/personal-classes/${id}/academic-permissions`,
      `/api/admin/v1/privacy/deletion-requests/${id}`,
    ])
      expect(deferredOperation('GET', path)).toBeUndefined();
    expect(
      deferredOperation('POST', `/api/admin/v1/school-applications/${id}/decisions`),
    ).toBeUndefined();
    for (const action of ['initial-manager/confirm', 'provisioning/retry'])
      expect(
        deferredOperation('POST', `/api/admin/v1/school-applications/${id}/${action}`),
      ).toBeUndefined();
  });
  it('requires read and manage together for support and read and review for school decisions', () => {
    const support = 'POST /api/admin/v1/support/tickets/{id}/messages';
    expect(hasVerifiedPermission(bindings, ['platform.support.manage'], support)).toBe(false);
    expect(
      hasVerifiedPermission(
        bindings,
        ['platform.support.read', 'platform.support.manage'],
        support,
      ),
    ).toBe(true);
    const school = 'POST /api/admin/v1/school-applications/{id}/decisions';
    expect(hasVerifiedPermission(bindings, ['platform.school_applications.review'], school)).toBe(
      false,
    );
    expect(
      hasVerifiedPermission(
        bindings,
        ['platform.school_applications.review', 'platform.school_applications.read'],
        school,
      ),
    ).toBe(true);
  });
  it('keeps numeric application/ticket versions distinct from opaque deletion versions', () => {
    const command = { clientOperationId: id, expectedVersion: 7 };
    const action = validator({ $ref: '#/components/schemas/SchoolApplicationActionCommand' });
    expect(action.safeParse({ ...command, decision: null }).success).toBe(true);
    expect(action.safeParse({ ...command, expectedVersion: '7' }).success).toBe(false);
    const deletion = validator({ $ref: '#/components/schemas/RetryAccountDeletionCommand' });
    expect(deletion.safeParse({ ...command, expectedVersion: 'opaque-version' }).success).toBe(
      true,
    );
    expect(deletion.safeParse(command).success).toBe(false);
  });
  it('resolves the literal offerings path before the parameterized application detail', () => {
    expect(operationFor('GET', '/api/admin/v1/school-applications/offerings')?.path).toBe(
      '/api/admin/v1/school-applications/offerings',
    );
  });
  it('keeps public messenger, contacts, AI, checkout and phone change outside the owner proxy', () => {
    for (const path of [
      '/api/v1/conversations/account',
      '/api/v1/address-book/sync',
      '/api/v1/ai/chat',
      '/api/v1/ai/assistant-context',
      '/api/v1/me/phone-change/requests',
      `/api/v1/school-applications/${id}/orders`,
    ])
      for (const method of ['GET', 'POST', 'PUT'])
        expect(operationFor(method, path)).toBeUndefined();
  });
});
describe('Reauthorized typed notification targets', () => {
  const target = {
    kind: 'SupportTicket',
    resourceId: id,
    apiRoute: '/api/v1/support/tickets/' + id,
    requiredOrganizationId: null,
  };
  it('opens the supported admin view only with its independent read permission', () => {
    expect(adminNotificationDestination(target, () => true)).toBe('/admin/support/' + id);
    expect(adminNotificationDestination(target, () => false)).toBeUndefined();
  });
  it('rejects arbitrary routes, mismatched resources and school/private targets', () => {
    for (const other of [
      { ...target, apiRoute: 'https://external.invalid/' },
      { ...target, apiRoute: '/admin/support/' + id },
      { ...target, resourceId: '../another' },
      { ...target, requiredOrganizationId: id },
      { ...target, kind: 'Conversation', apiRoute: '/api/v1/conversations/' + id },
    ])
      expect(adminNotificationDestination(other, () => true)).toBeUndefined();
  });
});
