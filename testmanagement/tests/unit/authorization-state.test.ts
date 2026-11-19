import { describe, it, expect } from 'vitest';
import { sameAuthorization } from '@/lib/authorization-state';

const state = {
  user: { id: '00000000-0000-4000-8000-000000000001' },
  revision: 'opaque-context',
  platform: {
    userId: '00000000-0000-4000-8000-000000000001',
    roles: ['Owner', 'Reviewer'],
    permissions: ['platform.access', 'platform.roles.read'],
  },
  capabilities: ['GET /api/admin/v1/roles', 'GET /api/admin/v1/me'],
};
describe('Authoritative permission refresh', () => {
  it('does not discard valid UI state for ordering and duplicate-key differences', () => {
    expect(
      sameAuthorization(state, {
        ...state,
        platform: {
          ...state.platform,
          roles: ['Reviewer', 'Owner', 'Owner'],
          permissions: [...state.platform.permissions].reverse(),
        },
        capabilities: [...state.capabilities].reverse(),
      }),
    ).toBe(true);
  });
  it('invalidates on lost permission, gained permission, role, identity or revision changes', () => {
    for (const changed of [
      { ...state, revision: 'next-context' },
      { ...state, user: { id: '00000000-0000-4000-8000-000000000002' } },
      { ...state, platform: null },
      { ...state, platform: { ...state.platform, roles: ['Owner'] } },
      { ...state, platform: { ...state.platform, permissions: ['platform.access'] } },
      {
        ...state,
        platform: {
          ...state.platform,
          permissions: [...state.platform.permissions, 'platform.roles.manage'],
        },
      },
      { ...state, capabilities: ['GET /api/admin/v1/me'] },
    ])
      expect(sameAuthorization(state, changed)).toBe(false);
  });
});
