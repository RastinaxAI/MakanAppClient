'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import type { components } from '@/generated/api/schema';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import { usePersonal } from './provider';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Info, Check } from '@/components/ui/icons';
import { useSceneFormAction } from '@/components/layout/page-slots';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState, ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import { visibleWorkspaces, canEnterWorkspace } from './workspace-model';
import { ApiError } from '@/lib/api/errors';
import w from './workspaces.module.css';
import { DataList, DataRow, DataNote } from '@/components/ui/data-list';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './personal.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForWorkspaceVisibilityNotice = {
  text_2c65dfd06215: defaultInterfaceCopy.text_2c65dfd06215,
};
const interfaceCopyForSchoolContextPicker1 = { v6Ui: defaultInterfaceCopy.v6Ui };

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
  destination?: '/personal/education' | '/personal/notifications' | '/personal/profile';
  layout?: 'dialog' | 'page';
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolContextPicker1);
  const { t } = useI18n();

  const { session, selectWorkspace } = usePersonal();
  const submitting = useRef(false);
  const q = useWorkspaceSnapshot();
  const rows = q.data ? visibleWorkspaces(q.data) : [];
  const organizations = rows.filter(
    (row) =>
      row.workspaceType === 'Organization' &&
      (!organizationId || row.organizationId === organizationId),
  );
  const choices = layout === 'page' ? rows : organizations;
  const current = choices.find(
    (row) =>
      row.workspaceType === session.context.workspaceType &&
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
  const chosen = choices.find((row) => workspaceKey(row) === selected) ?? current;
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
  const formId = useId();
  const confirmDisabled = busy || readOnly || !chosen || !canEnterWorkspace(chosen);
  const confirmLabel = t(
    destination === '/personal/education' && chosen?.workspaceType === 'Organization'
      ? 'profile.confirmEnterSchool'
      : 'profile.confirmRole',
  );
  const action = useMemo(
    () => (
      <Button form={formId} type="submit" disabled={confirmDisabled}>
        {confirmLabel}
      </Button>
    ),
    [confirmDisabled, confirmLabel, formId],
  );
  const footer = useSceneFormAction(action, layout === 'page' && q.isSuccess);
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (layout === 'page')
    return (
      <form
        className={w.picker}
        id={formId}
        data-school-context-picker
        aria-busy={busy}
        onSubmit={(event) => {
          event.preventDefault();
          void choose(chosen);
        }}
      >
        <div className={w.pageChoices} role="group" aria-label={t('profile.schoolRoleAccess')}>
          {rows.map((row) => (
            <label key={workspaceKey(row)} className={w.choice}>
              <Input
                type="radio"
                name="account-workspace"
                value={workspaceKey(row)}
                checked={row === chosen}
                disabled={busy || readOnly}
                onChange={() => setSelected(workspaceKey(row))}
              />
              <span>
                <strong>
                  {row.organizationName ?? row.displayName}
                  {row.role && ` · ${label(row.role)}`}
                </strong>
              </span>
            </label>
          ))}
        </div>
        {!organizations.length && <DataNote>{uiText.v6Ui.noAccess}</DataNote>}
        {chosen && (
          <section aria-label={t('profile.selectedRoleAccess')} data-selected-workspace-access>
            <h2>{t('profile.selectedRoleAccess')}</h2>
            <DataList variant="separated">
              <DataRow
                title={chosen.role ? label(chosen.role) : uiText.v6Ui.personalSpace}
                description={t(
                  canEnterWorkspace(chosen) ? 'profile.roleAvailable' : 'profile.roleRestricted',
                )}
                icon={<FigmaIcon name="school" size={24} />}
              />
              {chosen.membershipStatus && (
                <DataRow
                  title={t('sectionNav.membership')}
                  description={label(chosen.membershipStatus)}
                />
              )}
            </DataList>
          </section>
        )}
        <WorkspaceVisibilityNotice snapshot={q.data} />
        {!!error && <ErrorState error={error} />}
        {!footer && action}
      </form>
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
