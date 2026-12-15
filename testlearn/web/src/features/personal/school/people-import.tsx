'use client';

import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import type { CopyKey } from '@/content/translate';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { usePersonal } from '../provider';

type Result = components['schemas']['SchoolPeopleImportResult'];
const statusLabels = {
  Rejected: 'release.importRejected',
  ReadyForPerson: 'release.importReadyForPerson',
  ReadyForInvitation: 'release.importReadyForInvitation',
  PersonCreated: 'release.importPersonCreated',
  InvitationCreated: 'release.importInvitationCreated',
  AlreadyRegistered: 'release.importAlreadyRegistered',
  InvitationPending: 'release.importInvitationPending',
} as const satisfies Record<Result['rows'][number]['status'], CopyKey>;

export function PeopleImport({ onImported }: { onImported: () => void }) {
  const { t } = useI18n();
  const { call, session } = usePersonal();
  const fileId = useId();
  const lock = useRef(false);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File>();
  const [operationId, setOperationId] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState<unknown>();
  const ready = result?.rows.some(
    (row) => row.status === 'ReadyForPerson' || row.status === 'ReadyForInvitation',
  );

  function choose(next?: File) {
    setFile(next);
    setOperationId(next ? crypto.randomUUID() : '');
    setResult(undefined);
    setError(
      next && (!next.size || next.size > 64 * 1024)
        ? new ApiError(400, { code: 'SCHOOL_IMPORT_FILE_LIMIT' })
        : undefined,
    );
  }

  async function submit(execute: boolean) {
    if (
      !file ||
      !operationId ||
      !file.size ||
      file.size > 64 * 1024 ||
      lock.current ||
      (execute && !ready)
    )
      return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    const body = new FormData();
    body.set('file', file);
    if (execute) body.set('clientOperationId', operationId);
    try {
      const value = await call<Result>(
        `/api/v1/organization/people/import/${execute ? 'execute' : 'preview'}`,
        {
          method: 'POST',
          body,
        },
      );
      if (
        value.organizationId !== session.context.organizationId ||
        (execute && value.clientOperationId !== operationId)
      )
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      setResult(value);
      if (execute) onImported();
    } catch (problem) {
      setError(problem);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (lock.current) return;
        setOpen(value);
        if (!value) choose();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">{t('release.peopleImport')}</Button>
      </DialogTrigger>
      <DialogContent title={t('release.peopleImport')} description={t('release.peopleImportHelp')}>
        <code dir="ltr">clientRowId,firstName,lastName,phone,role</code>
        <label htmlFor={fileId}>{t('release.csvFile')}</label>
        <Input
          id={fileId}
          type="file"
          accept=".csv,text/csv"
          disabled={busy}
          onChange={(event) => choose(event.target.files?.[0])}
        />
        <Button
          type="button"
          disabled={!file?.size || file.size > 64 * 1024 || busy}
          onClick={() => void submit(false)}
        >
          {t('release.previewImport')}
        </Button>
        {!!error && <ErrorState error={error} />}
        {result && (
          <section aria-label={t('release.importRows')} aria-live="polite">
            <ul>
              {result.rows.map((row) => (
                <li key={row.rowNumber}>
                  {t('release.importRow', { row: row.rowNumber })} · {t(statusLabels[row.status])}
                  {row.code && (
                    <>
                      {' '}
                      · <bdi>{row.code}</bdi>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {ready && !result.clientOperationId ? (
              <Button type="button" disabled={busy} onClick={() => void submit(true)}>
                {t('release.confirmImport')}
              </Button>
            ) : !result.clientOperationId ? (
              <p>{t('release.importNoReady')}</p>
            ) : null}
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
