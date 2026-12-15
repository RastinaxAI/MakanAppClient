import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contract, operationKey } from '@/lib/api/contract';
import { hasVerifiedPermission, type PermissionBinding } from '@/lib/permissions';
import permissions from '../../contracts/platform-permissions.json';

type SnapshotOperation = {
  parameters?: unknown[];
  requestBody?: { content?: Record<string, { schema: unknown }> };
  responses?: Record<string, { content?: Record<string, { schema: unknown }> }>;
  'x-platform-permissions'?: string[];
};
const snapshot = JSON.parse(
  readFileSync(new URL('../../contracts/openapi.json', import.meta.url), 'utf8'),
) as { paths: Record<string, Record<string, SnapshotOperation>> };
const bindings: Record<string, PermissionBinding> = permissions;

describe('admin contract supplied by the backend', () => {
  it('has a unique method and path for every generated operation and permission binding', () => {
    const keys = contract.operations.map(operationKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(expect.arrayContaining(Object.keys(bindings)));
  });

  it.each(contract.operations.map((operation) => [operationKey(operation), operation] as const))(
    '%s preserves schema, pagination and explicit permissions',
    (key, operation) => {
      const source = snapshot.paths[operation.path]?.[operation.method.toLowerCase()];
      expect(source, key).toBeDefined();
      expect(operation.parameters).toEqual(source.parameters ?? []);
      expect(operation.body).toEqual(
        source.requestBody?.content?.['application/json']?.schema ?? null,
      );
      const success = Object.entries(source.responses ?? {}).find(([status]) => /^2/.test(status));
      expect(operation.response).toEqual(
        success?.[1].content?.['application/json']?.schema ?? null,
      );

      const binding = bindings[key];
      const required = typeof binding === 'string' ? [binding] : binding;
      if (source['x-platform-permissions'] && operation.path !== '/api/admin/v1/me') {
        expect(required?.slice().sort()).toEqual(source['x-platform-permissions'].slice().sort());
      }
      if (!required) {
        expect(hasVerifiedPermission(bindings, ['platform.access'], key)).toBe(false);
        return;
      }
      expect(hasVerifiedPermission(bindings, required, key)).toBe(true);
      for (const omitted of required) {
        expect(
          hasVerifiedPermission(
            bindings,
            required.filter((permission) => permission !== omitted),
            key,
          ),
        ).toBe(false);
      }
    },
  );
});
