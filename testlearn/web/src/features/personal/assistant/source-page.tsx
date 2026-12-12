'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { v103Ui } from '@/content/fa';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import { usePersonalApi } from '../provider';
import { sourceAiSelectable, sourceIsProcessing, sourceScopes } from '../sources/model';
import { validGuid } from './model';
import s from './workspace.module.css';

type Source = components['schemas']['EducationalSourceResult'];

export function AssistantSourcePage({
  id,
  status,
  selected,
  disabled,
  onSelect,
  onOpen,
  onBack,
}: {
  id: string | null;
  status: boolean;
  selected: boolean;
  disabled: boolean;
  onSelect: (source: Source) => void;
  onOpen: () => void;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const { v103Ui: copy } = useInterfaceCopy({ v103Ui });
  const processing = useRef(true);
  const valid = validGuid(id);
  const query = usePersonalApi<Source>('/api/v1/sources/' + id, {
    enabled: valid,
    poll: (error) => (status && !error && processing.current ? 3000 : false),
  });
  const source = query.data;
  processing.current = !!source && sourceIsProcessing(source);
  if (!valid) return <ErrorState error={new ApiError(404)} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  if (!source) return <LoadingSkeleton variant="details" />;
  const detail = source.description ?? undefined;
  const state = sourceIsProcessing(source)
    ? t('assistant.preparingSource')
    : source.processingStatus === 'Failed'
      ? copy.sourceFailed
      : sourceAiSelectable(source)
        ? copy.sourceReady
        : copy.sourceUnavailable;
  return (
    <div className={s.pageStack} data-assistant-source-page={status ? 'status' : 'details'}>
      <PageLead
        title={status ? t('assistant.sourceStatus') : source.title}
        description={status ? source.title : detail}
        variant="form"
      />
      <div className={s.infoCard} role={status ? 'status' : undefined}>
        <strong>{state}</strong>
        {sourceIsProcessing(source) && <p>{t('assistant.sourceSavedWhileProcessing')}</p>}
        {!status && source.file?.originalFileName && <bdi>{source.file.originalFileName}</bdi>}
        <p>
          {sourceScopes[source.scope]} · {t('assistantRoutes.sourceDetails')} ·{' '}
          {number(source.revision)}
        </p>
      </div>
      {!status && sourceAiSelectable(source) && (
        <Button aria-pressed={selected} disabled={disabled} onClick={() => onSelect(source)}>
          {selected ? t('messages.removeSourceFromMessage') : t('assistantRoutes.chooseSource')}
        </Button>
      )}
      {!status && !sourceAiSelectable(source) && (
        <Button variant="outline" onClick={onOpen}>
          {t('assistant.sourceStatus')}
        </Button>
      )}
      {status && source.processingStatus === 'Failed' && (
        <Button onClick={onOpen}>{t('assistantRoutes.replaceFile')}</Button>
      )}
      <Button variant={status ? 'default' : 'outline'} onClick={onBack}>
        {t('common.back')}
      </Button>
    </div>
  );
}
