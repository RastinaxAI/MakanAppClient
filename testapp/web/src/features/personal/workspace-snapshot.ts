'use client';
import type { components } from '@/generated/api/schema';
import { usePersonalApi } from './provider';

export function useWorkspaceSnapshot() {
  return usePersonalApi<components['schemas']['WorkspaceSnapshotResult']>(
    '/api/v1/workspaces/snapshot',
    { poll: 10000 },
  );
}
