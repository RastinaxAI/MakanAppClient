import { describe, expect, it } from 'vitest';
import { notificationPath } from '@/lib/notification-target';
const id = '00000000-0000-4000-8000-000000000009';
describe('reauthorized notification destinations', () => {
  it('uses the typed resource rather than opening the apiRoute as a URL', () => {
    expect(
      notificationPath({
        kind: 'Conversation',
        resourceId: id,
        requiredOrganizationId: null,
        apiRoute: 'https://untrusted.invalid/',
      }),
    ).toBe('/personal/messages/' + id);
  });
  it('does not invent a page for unsupported kinds or malformed identifiers', () => {
    expect(
      notificationPath({
        kind: 'PlatformOwner',
        resourceId: id,
        requiredOrganizationId: null,
        apiRoute: '/admin',
      }),
    ).toBeNull();
    expect(
      notificationPath({
        kind: 'Conversation',
        resourceId: '../settings',
        requiredOrganizationId: null,
        apiRoute: '/anything',
      }),
    ).toBeNull();
  });
});
