'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import type { components } from '@/generated/api/schema';
import { usePersonalApi } from './provider';
import { usePersonal } from './provider';
import { useEffect, useRef, useState } from 'react';
import { Info, Check } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState, ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import { visibleWorkspaces, canEnterWorkspace } from './workspace-model';
import { ApiError } from '@/lib/api/errors';
import w from './workspaces.module.css';
import { V4List, V4Row, V4Note } from '@/components/v4/page';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './personal.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForWorkspaceVisibilityNotice = {
  text_2c65dfd06215: defaultInterfaceCopy.text_2c65dfd06215,
};
const interfaceCopyForSchoolContextPicker1 = { v6Ui: defaultInterfaceCopy.v6Ui };

export function useWorkspaceSnapshot() {
  return usePersonalApi<components['schemas']['WorkspaceSnapshotResult']>(
    '/api/v1/workspaces/snapshot',
    { poll: 10000 },
  );
}
export function WorkspaceVisibilityNotice({
  snapshot,
}: {
  snapshot?: components['schemas']['WorkspaceSnapshotResult'];
}) {
  const uiText = useInterfaceCopy(interfaceCopyForWorkspaceVisibilityNotice);

  return snapshot?.personalWorkspaceVisible === null ? (
    <p className={uiClass(s.muted)} role="status">
      {uiText.text_2c65dfd06215}
    </p>
  ) : null;
}

type Workspace = components['schemas']['WorkspaceResult'];
export function workspaceKey(space: Workspace) {
  return [space.workspaceType, space.organizationId, space.membershipId, space.role].join(':');
}
export function SchoolContextPicker({
  onSelected,
  readOnly = false,
  organizationId,
  destination = '/personal/education',
  layout = 'dialog',
}: {
  onSelected?: () => void;
  readOnly?: boolean;
  organizationId?: string;
  destination?: '/personal/education' | '/personal/notifications';
  layout?: 'dialog' | 'page';
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolContextPicker1);

  const { session, selectWorkspace } = usePersonal();
  const submitting = useRef(false);
  const q = useWorkspaceSnapshot();
  const rows = q.data ? visibleWorkspaces(q.data) : [];
  const organizations = rows.filter(
    (row) =>
      row.workspaceType === 'Organization' &&
      (!organizationId || row.organizationId === organizationId),
  );
  const current = organizations.find(
    (row) =>
      row.organizationId === session.context.organizationId &&
      row.membershipId === session.context.membershipId &&
      row.role === session.context.activeRole,
  );
  const [selected, setSelected] = useState(current ? workspaceKey(current) : '');
  const currentKey = current ? workspaceKey(current) : '';
  useEffect(() => {
    if (currentKey) setSelected((value) => value || currentKey);
  }, [currentKey]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const chosen = organizations.find((row) => workspaceKey(row) === selected);
  const groups = [...new Set(organizations.map((row) => row.organizationId))].map((id) =>
    organizations.filter((row) => row.organizationId === id),
  );
  async function choose(row: Workspace | undefined) {
    if (submitting.current || readOnly || !row || !canEnterWorkspace(row)) return;
    submitting.current = true;
    setBusy(true);
    setError(undefined);
    try {
      await selectWorkspace(
        { workspaceType: row.workspaceType, membershipId: row.membershipId, role: row.role },
        row.workspaceType === 'Personal' ? '/personal/profile' : destination,
      );
      onSelected?.();
    } catch (e) {
      setError(e);
      if (e instanceof ApiError && [403, 409].includes(e.status)) void q.refetch();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (layout === 'page')
    return (
      <div className={w.picker} data-school-context-picker aria-busy={busy}>
        <V4List variant="separated">
          {rows.map((row) => (
            <V4Row
              key={workspaceKey(row)}
              title={row.organizationName ?? row.displayName}
              description={
                row.workspaceType === 'Personal'
                  ? uiText.v6Ui.personalSpace
                  : [
                      label(row.role ?? ''),
                      canEnterWorkspace(row)
                        ? uiText.v6Ui.verifiedMembership
                        : uiText.v6Ui.unavailable,
                    ].join(' · ')
              }
              icon={<FigmaIcon name="school" size={24} />}
              disabled={busy || readOnly || !canEnterWorkspace(row)}
              onClick={() => void choose(row)}
            />
          ))}
        </V4List>
        {!rows.length && <EmptyState />}
        <V4Note>{uiText.v6Ui.schoolOnly}</V4Note>
        {!!error && <ErrorState error={error} />}
      </div>
    );
  return (
    <form
      className={w.picker}
      data-school-context-picker
      onSubmit={(event) => {
        event.preventDefault();
        void choose(chosen);
      }}
    >
      <div className={w.notice}>
        <Info aria-hidden="true" />
        <p>{uiText.v6Ui.schoolOnly}</p>
      </div>
      {groups.length ? (
        groups.map((group) => (
          <section
            className={w.organization}
            aria-label={group[0].organizationName ?? group[0].displayName}
            key={group[0].organizationId}
            data-selected={group.some((row) => workspaceKey(row) === selected) || undefined}
          >
            <div className={w.organizationHeading}>
              <span className={w.avatar} aria-hidden="true">
                {group[0].organizationName?.charAt(0)}
              </span>
              <div>
                <strong>{group[0].organizationName}</strong>
                <small>
                  {group.some(canEnterWorkspace)
                    ? uiText.v6Ui.verifiedMembership
                    : uiText.v6Ui.unavailable}
                </small>
              </div>
              {group.some((row) => row === current) && (
                <span className={w.active}>{uiText.v6Ui.active}</span>
              )}
            </div>
            {group.map((row) => (
              <label className={w.choice} key={workspaceKey(row)}>
                <Input
                  type="radio"
                  name="school-context"
                  value={workspaceKey(row)}
                  checked={workspaceKey(row) === selected}
                  disabled={busy || readOnly || !canEnterWorkspace(row)}
                  onChange={() => setSelected(workspaceKey(row))}
                />
                <span>
                  <strong>{label(row.role ?? '')}</strong>
                  <small>
                    {canEnterWorkspace(row) ? uiText.v6Ui.roleScope : uiText.v6Ui.unavailable}
                  </small>
                </span>
              </label>
            ))}
          </section>
        ))
      ) : (
        <EmptyState title={uiText.v6Ui.noAccess} />
      )}
      <WorkspaceVisibilityNotice snapshot={q.data} />
      {!!error && <ErrorState error={error} />}
      {!readOnly && (
        <Button
          className={w.submit}
          type="submit"
          disabled={busy || !chosen || !canEnterWorkspace(chosen)}
          aria-busy={busy}
        >
          <Check size={20} />
          {uiText.v6Ui.enterRole}
        </Button>
      )}
      {!readOnly &&
        rows.some((row) => row.workspaceType === 'Personal' && canEnterWorkspace(row)) && (
          <Button
            className={w.personal}
            variant="ghost"
            disabled={busy}
            onClick={async () => {
              if (submitting.current) return;
              submitting.current = true;
              setBusy(true);
              setError(undefined);
              try {
                await selectWorkspace(
                  { workspaceType: 'Personal', membershipId: null, role: null },
                  '/personal/profile',
                );
                onSelected?.();
              } catch (e) {
                setError(e);
              } finally {
                submitting.current = false;
                setBusy(false);
              }
            }}
          >
            {uiText.v6Ui.personalSpace}
          </Button>
        )}
      {readOnly && <p>{uiText.v6Ui.roleUnchanged}</p>}
    </form>
  );
}
