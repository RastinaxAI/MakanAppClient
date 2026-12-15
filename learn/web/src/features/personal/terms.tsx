'use client';

import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import type { components } from '@/generated/api/schema';
import { date } from '@/lib/formatting';
import { usePersonalApi } from './provider';
import { useAccountAction } from './use-account-action';

type TermsStatus = components['schemas']['TermsStatus'];

export function TermsPage() {
  const { t } = useI18n();
  const query = usePersonalApi<TermsStatus>('/api/v1/terms/current');
  const accept = useAccountAction();
  const document = query.data?.current;

  return (
    <ProductPage
      id="PRO-TERMS"
      title={t('release.terms')}
      back="/personal/settings"
      kind="list"
      deep
    >
      {query.isPending ? (
        <LoadingSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : document ? (
        <Card>
          <h2>{t('release.termsVersion', { version: document.termsVersion })}</h2>
          <p>{t('release.termsEffective', { date: date(document.effectiveAtUtc, true) })}</p>
          <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{document.termsText}</p>
          <h2>{t('release.privacyVersion', { version: document.privacyVersion })}</h2>
          <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{document.privacyText}</p>
          {query.data?.accepted ? (
            <p role="status">{t('release.termsAccepted')}</p>
          ) : (
            <Button
              disabled={accept.busy || query.isFetching}
              onClick={() =>
                void accept.run<TermsStatus>('/api/v1/terms/acceptances', {
                  releaseId: document.id,
                })
              }
            >
              {t('release.acceptTerms')}
            </Button>
          )}
          {!!accept.error && (
            <ErrorState error={accept.error} onRetry={() => void query.refetch()} />
          )}
        </Card>
      ) : (
        <EmptyState title={t('release.noTerms')} />
      )}
    </ProductPage>
  );
}
