'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { DataNote } from '@/components/ui/data-list';
import { uiClass } from '@/components/ui/classes';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import { usePersonalApi } from '@/features/personal/provider';
import { Field } from '@/features/personal/school/shared';
import { ApiError } from '@/lib/api/errors';
import { classApi, type S } from './api-model';
import { useClassCommand } from './use-class-command';

type Details = S['PersonalClassSettingsDto'];

export function ClassDetailsSettings({ id }: { id: string }) {
  const path = `${classApi}/${id}/settings/details`;
  const query = usePersonalApi<Details>(path);
  if (query.isPending) return <LoadingSkeleton count={1} />;
  if (query.isError && query.error instanceof ApiError && query.error.status === 404) return null;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (query.data.classId !== id)
    return <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />;
  return <ClassDetailsForm value={query.data} path={path} />;
}

function ClassDetailsForm({ value, path }: { value: Details; path: string }) {
  const { t } = useI18n();
  const [baseline, setBaseline] = useState(value.version);
  const [title, setTitle] = useState(value.title);
  const [purpose, setPurpose] = useState(value.purpose ?? '');
  const [description, setDescription] = useState(value.description ?? '');
  const [rules, setRules] = useState(value.rules ?? '');
  const command = useClassCommand('settings-details:' + value.classId);
  const stale = baseline !== value.version;
  const dirty =
    title.trim() !== value.title ||
    purpose.trim() !== (value.purpose ?? '') ||
    description.trim() !== (value.description ?? '') ||
    rules.trim() !== (value.rules ?? '');

  function apply(row: Details) {
    setBaseline(row.version);
    setTitle(row.title);
    setPurpose(row.purpose ?? '');
    setDescription(row.description ?? '');
    setRules(row.rules ?? '');
  }

  const disabled = !value.canEdit || command.busy;

  return (
    <form
      className={uiClass('card')}
      onSubmit={async (event) => {
        event.preventDefault();
        if (disabled || stale || !dirty || !title.trim() || !purpose.trim()) return;
        const request: S['UpdatePersonalClassSettingsCommand'] = {
          expectedVersion: baseline,
          title: title.trim(),
          purpose: purpose.trim(),
          description: description.trim() || null,
          rules: rules.trim() || null,
        };
        const saved = await command.run<Details>(path, request, {
          method: 'PUT',
          reconcileOnError: true,
          acceptResult: (row) =>
            row.classId === value.classId &&
            row.title === request.title &&
            row.purpose === request.purpose,
        });
        if (saved) apply(saved.value);
      }}
    >
      <Field label={t('release.classTitle')}>
        <Input
          disabled={disabled}
          required
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <Field label={t('release.classPurpose')}>
        <Textarea
          disabled={disabled}
          required
          maxLength={2000}
          value={purpose}
          onChange={(event) => setPurpose(event.target.value)}
        />
      </Field>
      <Field label={t('release.classDescription')}>
        <Textarea
          disabled={disabled}
          maxLength={4000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      <Field label={t('release.classRules')}>
        <Textarea
          disabled={disabled}
          maxLength={4000}
          value={rules}
          onChange={(event) => setRules(event.target.value)}
        />
      </Field>
      {stale && (
        <DataNote tone="warning">
          {t('release.classSettingsConflict')}{' '}
          <Button
            type="button"
            variant="outline"
            disabled={command.busy}
            onClick={() => apply(value)}
          >
            {t('common.retry')}
          </Button>
        </DataNote>
      )}
      {value.canEdit && (
        <Button
          type="submit"
          disabled={disabled || stale || !dirty || !title.trim() || !purpose.trim()}
        >
          {t('common.save')}
        </Button>
      )}
      {command.feedback}
    </form>
  );
}
