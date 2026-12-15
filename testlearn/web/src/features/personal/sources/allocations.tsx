'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { Field, Pager } from '../school/shared';
import { usePersonal, usePersonalApi } from '../provider';
import { useResourceCommand } from '../use-resource-command';

type S = components['schemas'];
type Source = S['EducationalSourceResult'];
type Target = S['SourceAllocationTarget'];
type Context = ReturnType<typeof usePersonal>['session']['context'];
const pageSize = 25;

export function canOpenSourceAllocations(source: Source, context: Context) {
  return (
    !!context.organizationId &&
    source.organizationId === context.organizationId &&
    source.capabilities.canRead &&
    ((context.activeRole === 'Manager' && ['Organization', 'Class'].includes(source.scope)) ||
      (context.activeRole === 'Teacher' &&
        source.scope === 'Class' &&
        source.capabilities.canWrite))
  );
}

export function SourceAllocations({ source }: { source: Source }) {
  const { t } = useI18n();
  const { session } = usePersonal();
  const manager = session.context.activeRole === 'Manager';
  const path = `/api/v1/sources/${source.sourceId}/allocations`;
  const command = useResourceCommand('source-allocations:' + source.sourceId);
  const [page, setPage] = useState(1);
  const [targetPage, setTargetPage] = useState(1);
  const [target, setTarget] = useState<Target>('Class');
  const [targetId, setTargetId] = useState('');
  const [reason, setReason] = useState('');
  const allocations = usePersonalApi<S['SourceAllocationPage']>(
    `${path}?Page=${page}&PageSize=${pageSize}`,
  );
  const classes = usePersonalApi<S['ClassResult'][]>('/api/v1/academic/classes', {
    enabled: target === 'Class',
  });
  const courses = usePersonalApi<S['SchoolPageOfCourseResult']>(
    `/api/v1/academic/courses?Page=${targetPage}&PageSize=${pageSize}&status=Active`,
    { enabled: manager && target === 'Course' },
  );
  const targets =
    (target === 'Class' ? classes.data : courses.data?.items)?.filter(
      (row) =>
        row.organizationId === source.organizationId &&
        row.status === 'Active' &&
        row.id !== source.classId,
    ) ?? [];
  const targetQuery = target === 'Class' ? classes : courses;
  const rows = allocations.data?.items ?? [];
  const match = rows.find((row) => row.target === target && row.targetId === targetId);
  const canAssign =
    !!source.publishedVersion &&
    !command.busy &&
    targets.some((row) => row.id === targetId) &&
    !!reason.trim();

  async function assign(type: Target, id: string, version: string | null) {
    if (!source.publishedVersion || !reason.trim()) return;
    const body: S['SetSourceAllocationCommand'] = {
      publishedVersion: source.publishedVersion,
      expectedVersion: version,
      reason: reason.trim(),
    };
    const saved = await command.run<S['SourceAllocationResult']>(`${path}/${type}/${id}`, body, {
      method: 'PUT',
      acceptResult: (row) =>
        row.sourceId === source.sourceId &&
        row.organizationId === source.organizationId &&
        row.targetId === id &&
        row.target === type &&
        row.sourceVersion === body.publishedVersion,
      reconcileOnError: true,
    });
    if (saved) setReason('');
  }

  if (allocations.isError)
    return <ErrorState error={allocations.error} onRetry={() => void allocations.refetch()} />;
  if (allocations.isPending) return <LoadingSkeleton count={1} />;
  if (
    rows.some(
      (row) => row.sourceId !== source.sourceId || row.organizationId !== source.organizationId,
    )
  )
    return <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />;

  return (
    <Card>
      {source.publishedVersion && (
        <p>{t('release.allocationVersion', { version: source.publishedVersion })}</p>
      )}
      {manager && (
        <Field label={t('release.allocationTarget')}>
          <Select
            value={target}
            disabled={command.busy}
            onChange={(event) => {
              setTarget(event.target.value === 'Course' ? 'Course' : 'Class');
              setTargetPage(1);
              setTargetId('');
            }}
          >
            <option value="Class">{t('release.allocationClass')}</option>
            <option value="Course">{t('release.allocationCourse')}</option>
          </Select>
        </Field>
      )}
      <Field label={t(target === 'Class' ? 'release.allocationClass' : 'release.allocationCourse')}>
        <Select
          value={targetId}
          disabled={command.busy || targetQuery.isPending}
          onChange={(event) => setTargetId(event.target.value)}
        >
          <option value="">—</option>
          {targets.map((row) => (
            <option key={row.id} value={row.id}>
              {row.title}
            </option>
          ))}
        </Select>
      </Field>
      {targetQuery.isError && (
        <ErrorState error={targetQuery.error} onRetry={() => void targetQuery.refetch()} />
      )}
      {target === 'Course' &&
        courses.data &&
        (targetPage > 1 || courses.data.totalCount > pageSize) && (
          <Pager
            page={targetPage}
            size={pageSize}
            total={courses.data.totalCount}
            onChange={(next) => {
              setTargetPage(next);
              setTargetId('');
            }}
          />
        )}
      <Field label={t('release.allocationReason')}>
        <Input
          value={reason}
          maxLength={500}
          disabled={command.busy}
          onChange={(event) => setReason(event.target.value)}
        />
      </Field>
      <Button
        disabled={!canAssign}
        onClick={() => void assign(target, targetId, match?.version ?? null)}
      >
        {t('release.allocationSave')}
      </Button>
      {rows.length ? (
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              {targets.find((item) => item.id === row.targetId)?.title || <bdi>{row.targetId}</bdi>}
              {' · '}
              {t(
                row.status === 'Active' ? 'release.allocationActive' : 'release.allocationInactive',
              )}
              {' · '}
              {t('release.allocationVersion', { version: row.sourceVersion })}
              {row.status !== 'Revoked' && (
                <>
                  {source.publishedVersion && row.status === 'Superseded' && (
                    <Button
                      variant="outline"
                      disabled={command.busy || !reason.trim()}
                      onClick={() => void assign(row.target, row.targetId, row.version)}
                    >
                      {t('release.allocationUpdate')}
                    </Button>
                  )}
                  <ConfirmAction
                    title={t('release.allocationRevoke')}
                    description={t('release.allocationRevokeDescription')}
                    trigger={t('release.allocationRevoke')}
                    confirm={t('common.confirm')}
                    disabled={command.busy || !reason.trim()}
                    onConfirm={async () =>
                      !!(await command.run<S['SourceAllocationResult']>(
                        `${path}/${row.id}/revoke`,
                        {
                          expectedVersion: row.version,
                          reason: reason.trim(),
                        },
                        {
                          acceptResult: (saved) =>
                            saved.id === row.id &&
                            saved.sourceId === source.sourceId &&
                            saved.status === 'Revoked',
                          reconcileOnError: true,
                        },
                      ))
                    }
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title={t('release.allocationEmpty')} />
      )}
      {allocations.data.totalCount > pageSize && (
        <Pager page={page} size={pageSize} total={allocations.data.totalCount} onChange={setPage} />
      )}
      {command.feedback}
    </Card>
  );
}
