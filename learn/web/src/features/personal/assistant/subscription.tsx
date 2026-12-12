'use client';
import Link from 'next/link';
import { useI18n } from '@/content/i18n';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from '../provider';
import { subscriptionLabels, summaryMatches } from '../commerce-model';
import { isTransientReadError } from '../read-state';
import s from './workspace.module.css';

type S = components['schemas'];
const billing = '/personal/subscription';

export function AssistantSubscription() {
  const { session } = usePersonal();
  const { t, locale } = useI18n();
  const summary = usePersonalApi<S['CommercialSummaryDto']>(
    '/api/v1/commerce/personal/subscription',
  );
  const orders = usePersonalApi<S['OrderListResult']>('/api/v1/commerce/personal/orders?limit=20');
  const data =
    summary.data &&
    summaryMatches(summary.data, 'Individual', session.user.id) &&
    (!summary.isError || isTransientReadError(summary.error))
      ? summary.data
      : undefined;
  const knownOrders =
    !orders.isError || isTransientReadError(orders.error) ? orders.data : undefined;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const paid = (knownOrders?.items ?? [])
    .filter((item) => item.status === 'Paid')
    .sort(
      (a, b) =>
        Date.parse(b.paidAtUtc ?? b.createdAtUtc) - Date.parse(a.paidAtUtc ?? a.createdAtUtc),
    );
  const catalog = usePersonalApi<S['CommercialPlanDto'][]>(
    '/api/v1/commerce/catalog?audience=Individual',
    {
      enabled:
        !!data &&
        paid.some((item) => item.planVersionId !== data.planVersionId || !data.planDisplayName),
    },
  );
  const pending =
    data?.hasPendingPayment ||
    data?.state === 'PendingPayment' ||
    paid.some((item) => item.fulfillmentState === 'SubscriptionActivationPending');
  const shop =
    orders.isSuccess && !pending && (data?.state === 'NoSubscription' || data?.state === 'Expired');
  const summaryError =
    summary.error ??
    (summary.isSuccess && !data ? new ApiError(502, { code: 'CONTRACT_MISMATCH' }) : undefined);
  return (
    <section className={s.subscription} aria-label={t('client.personalPlan')}>
      <div>
        <h3>{t('client.personalPlan')}</h3>
        {summaryError && (
          <ErrorState
            error={summaryError}
            staleDataAt={data ? new Date(summary.dataUpdatedAt).toISOString() : undefined}
            onRetry={() => void summary.refetch()}
          />
        )}
        {summary.isPending && <LoadingSkeleton variant="details" />}
        {data && (
          <>
            <p data-subscription-state={data.state}>
              {data.planDisplayName && (
                <>
                  <bdi>{data.planDisplayName}</bdi>
                  {' · '}
                </>
              )}
              {data.state === 'NoSubscription'
                ? t('client.noActivePlan')
                : subscriptionLabels[data.state]}
            </p>
            {data.periodEndsAtUtc && (
              <small>
                {t('client.planValidUntil', { date: date.format(new Date(data.periodEndsAtUtc)) })}
              </small>
            )}
          </>
        )}
      </div>
      {data && (
        <Button asChild variant="outline">
          <Link href={billing + (pending ? '?view=payments' : shop ? '?view=plans' : '')}>
            {t(
              pending
                ? 'client.trackPayment'
                : shop
                  ? 'client.shopPlans'
                  : 'client.subscriptionPayments',
            )}
          </Link>
        </Button>
      )}
      {orders.isPending && <LoadingSkeleton count={1} />}
      {orders.isError && (
        <ErrorState
          error={orders.error}
          staleDataAt={knownOrders ? new Date(orders.dataUpdatedAt).toISOString() : undefined}
          onRetry={() => void orders.refetch()}
        />
      )}
      {paid.length > 0 && (
        <details>
          <summary>{t('client.previousPurchases')}</summary>
          <ul>
            {paid.map((item) => (
              <li key={item.orderId}>
                <Link href={billing + '?view=payments&orderId=' + encodeURIComponent(item.orderId)}>
                  <bdi>
                    {data && item.planVersionId === data.planVersionId && data.planDisplayName
                      ? data.planDisplayName
                      : (catalog.data?.find(
                          (plan) =>
                            plan.audience === 'Individual' &&
                            plan.planVersionId === item.planVersionId,
                        )?.displayName ?? t('client.planPurchase'))}
                  </bdi>
                  {' · '}
                  {date.format(new Date(item.paidAtUtc ?? item.createdAtUtc))}
                  {' · '}
                  {new Intl.NumberFormat(locale).format(item.priceToman ?? item.amount)}{' '}
                  {item.displayCurrency ?? item.currency}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={billing + '?view=payments'}>{t('client.subscriptionPayments')}</Link>
        </details>
      )}
    </section>
  );
}
