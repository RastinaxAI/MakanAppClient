'use client';
import type { ReactNode } from 'react';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import { SceneLead } from '@/components/ui/page-lead';
import { Select as NativeSelect, Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { ErrorState, LoadingSkeleton, EmptyState, label } from '@/components/ui/states';
import { useUnsavedChanges } from '@/components/hooks/use-unsaved-changes';
import { useViewState } from '@/components/hooks/use-view-state';
import { ProductPage } from '@/components/layout/product-page';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { date } from '@/lib/formatting';
import { contextSignature } from '@/lib/client-surface';
import { DataList, DataRow, DataNote } from '@/components/ui/data-list';
import { Receipt, RotateCcw, ChevronLeft } from '@/components/ui/icons';
import { usePersonal, usePersonalApi } from './provider';
import { useAccountAction } from './use-account-action';
import { OrderPayment } from './order-payment';
import { validPaymentId } from './payment-model';
import { acceptOrder } from './payment-model';
import { clientValidator } from '@/lib/api/client-contract';
import {
  quotaLabels,
  quotaRemaining,
  subscriptionLabels,
  summaryMatches,
  quoteAllowsPurchase,
} from './commerce-model';
import s from './service-layout.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForCommerce = {
  messagingMediaReview: defaultInterfaceCopy.messagingMediaReview,
  paymentCopy: defaultInterfaceCopy.paymentCopy,
  serverAlignedUi: defaultInterfaceCopy.serverAlignedUi,
  text_06e54bf7afe6: defaultInterfaceCopy.text_06e54bf7afe6,
  text_0c2133fae476: defaultInterfaceCopy.text_0c2133fae476,
  text_13877f13269f: defaultInterfaceCopy.text_13877f13269f,
  text_16d1d8fb88d8: defaultInterfaceCopy.text_16d1d8fb88d8,
  text_194fed9c2345: defaultInterfaceCopy.text_194fed9c2345,
  text_257b66a50f43: defaultInterfaceCopy.text_257b66a50f43,
  text_2a70b317c5f5: defaultInterfaceCopy.text_2a70b317c5f5,
  text_2ae205425d42: defaultInterfaceCopy.text_2ae205425d42,
  text_2b18443f7114: defaultInterfaceCopy.text_2b18443f7114,
  text_2b1bf830baea: defaultInterfaceCopy.text_2b1bf830baea,
  text_2f1247d5894e: defaultInterfaceCopy.text_2f1247d5894e,
  text_3225fab3cd96: defaultInterfaceCopy.text_3225fab3cd96,
  text_353836470669: defaultInterfaceCopy.text_353836470669,
  text_4097df6f7123: defaultInterfaceCopy.text_4097df6f7123,
  text_588da4105320: defaultInterfaceCopy.text_588da4105320,
  text_5adab0015a6e: defaultInterfaceCopy.text_5adab0015a6e,
  text_5de725f5f494: defaultInterfaceCopy.text_5de725f5f494,
  text_6ff6f7651ca5: defaultInterfaceCopy.text_6ff6f7651ca5,
  text_6ff723ebc69c: defaultInterfaceCopy.text_6ff723ebc69c,
  text_7168a3799fbf: defaultInterfaceCopy.text_7168a3799fbf,
  text_7341b0ece9cc: defaultInterfaceCopy.text_7341b0ece9cc,
  text_7ed97f2495a5: defaultInterfaceCopy.text_7ed97f2495a5,
  text_82752778baed: defaultInterfaceCopy.text_82752778baed,
  text_86a2d2d4def4: defaultInterfaceCopy.text_86a2d2d4def4,
  text_8731cd667f6e: defaultInterfaceCopy.text_8731cd667f6e,
  text_9abd6e4940e3: defaultInterfaceCopy.text_9abd6e4940e3,
  text_9ae95d6b5b73: defaultInterfaceCopy.text_9ae95d6b5b73,
  text_a1dbc531a2cd: defaultInterfaceCopy.text_a1dbc531a2cd,
  text_a5ebe3e6fe5e: defaultInterfaceCopy.text_a5ebe3e6fe5e,
  text_a92c3461295f: defaultInterfaceCopy.text_a92c3461295f,
  text_ab67aa4d93be: defaultInterfaceCopy.text_ab67aa4d93be,
  text_b15663c9902c: defaultInterfaceCopy.text_b15663c9902c,
  text_bae7e088f1e1: defaultInterfaceCopy.text_bae7e088f1e1,
  text_bca8396dc77f: defaultInterfaceCopy.text_bca8396dc77f,
  text_c47e8cf0803f: defaultInterfaceCopy.text_c47e8cf0803f,
  text_c71eb9b208c8: defaultInterfaceCopy.text_c71eb9b208c8,
  text_cdc6409eb6a5: defaultInterfaceCopy.text_cdc6409eb6a5,
  text_d2160f8eb18d: defaultInterfaceCopy.text_d2160f8eb18d,
  text_d86b9666ec8d: defaultInterfaceCopy.text_d86b9666ec8d,
  text_d9772fd00176: defaultInterfaceCopy.text_d9772fd00176,
  text_dc39ddb24c12: defaultInterfaceCopy.text_dc39ddb24c12,
  text_e2229ea0cb31: defaultInterfaceCopy.text_e2229ea0cb31,
  text_ed47f8b6e65c: defaultInterfaceCopy.text_ed47f8b6e65c,
  text_f22a3f010537: defaultInterfaceCopy.text_f22a3f010537,
  text_f596b5c9d314: defaultInterfaceCopy.text_f596b5c9d314,
  v6Ui: defaultInterfaceCopy.v6Ui,
  vnext: defaultInterfaceCopy.vnext,
};
const interfaceCopyForOrders1 = {
  text_588da4105320: defaultInterfaceCopy.text_588da4105320,
  text_efb1be1f18cb: defaultInterfaceCopy.text_efb1be1f18cb,
  text_f0452fb92a5a: defaultInterfaceCopy.text_f0452fb92a5a,
  text_f53c7f5829aa: defaultInterfaceCopy.text_f53c7f5829aa,
};

type S = components['schemas'];
export function CommercePage() {
  const { session } = usePersonal();
  const params = useSearchParams();
  const org = params.get('scope') === 'organization';
  const orderId = params.get('orderId'),
    attemptId = params.get('paymentAttemptId');
  if (
    (orderId && !validPaymentId(orderId)) ||
    (attemptId && !validPaymentId(attemptId)) ||
    (attemptId && !orderId)
  )
    return <ErrorState error={new ApiError(400)} />;
  return (
    <Commerce
      key={session.user.id + ':' + (org ? contextSignature(session.context) : 'account')}
      organization={org}
      overview={!org && !params.get('view') && !orderId}
      ordersOnly={['payments', 'restore'].includes(params.get('view') ?? '')}
      recoveryOnly={params.get('view') === 'restore'}
      returnedOrderId={orderId ?? undefined}
      returnedAttemptId={attemptId ?? undefined}
    />
  );
}
function Commerce({
  organization,
  overview = false,
  ordersOnly = false,
  recoveryOnly = false,
  returnedOrderId,
  returnedAttemptId,
}: {
  organization: boolean;
  overview?: boolean;
  ordersOnly?: boolean;
  recoveryOnly?: boolean;
  returnedOrderId?: string;
  returnedAttemptId?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForCommerce);
  const { t } = useI18n();

  const { session, call } = usePersonal();
  const allowed =
    !organization ||
    (session.context.workspaceType === 'Organization' && session.context.activeRole === 'Manager');
  const scope = organization ? 'organization' : 'personal',
    owner = organization ? 'Organization' : 'Individual',
    prefix = '/api/v1/commerce/' + scope;
  const summary = usePersonalApi<S['CommercialSummaryDto']>(prefix + '/subscription', {
    enabled: allowed,
    poll: 15000,
  });
  const plans = usePersonalApi<S['CommercialPlanDto'][]>(
    '/api/v1/commerce/catalog?audience=' + owner,
    { enabled: allowed && !overview && !ordersOnly && !returnedAttemptId },
  );
  const [quote, setQuote] = useState<S['CommercialQuoteDto']>(),
    [purpose, setPurpose] = useState<S['CommercialOrderPurpose']>('Purchase'),
    [reason, setReason] = useState(''),
    [selected, setSelected] = useState(''),
    [reviewing, setReviewing] = useState(false),
    [order, setOrder] = useState<S['OrderDto']>(),
    [now, setNow] = useState(Date.now());
  const commandKey = `makan:draft:order:${session.user.id}:${organization ? contextSignature(session.context) : 'account'}:${scope}`;
  const legacyCommandKey = useRef(
    `makan:draft:order:${session.user.id}:${session.revision}:${scope}`,
  );
  const [command, setCommand, restored] = useViewState<S['CreateOrderCommand'] | null>(
    commandKey,
    null,
    (value): value is S['CreateOrderCommand'] | null =>
      value === null ||
      clientValidator({ $ref: '#/components/schemas/CreateOrderCommand' }).safeParse(value).success,
    legacyCommandKey.current,
  );
  const orderUncertain = !!command;
  useUnsavedChanges(orderUncertain);
  const createLock = useRef(false),
    a = useAccountAction();
  useEffect(() => {
    if (!quote) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [quote]);
  const overviewPage = (content: ReactNode, actions?: ReactNode) => (
    <ProductPage
      id="MK-380"
      title={t('profile.billingTitle')}
      back="/personal/profile"
      kind="list"
      deep
      actions={actions}
      desktopActionPlacement="footer"
    >
      {content}
    </ProductPage>
  );
  const summaryState = (content: ReactNode) => (overview ? overviewPage(content) : content);
  if (!allowed) return <ErrorState error={new ApiError(403)} />;
  if (summary.isPending) return summaryState(<LoadingSkeleton />);
  if (summary.isError)
    return summaryState(
      <ErrorState error={summary.error} onRetry={() => void summary.refetch()} />,
    );
  const current = summary.data;
  if (
    !summaryMatches(current, owner, organization ? session.context.organizationId : session.user.id)
  )
    return summaryState(<ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />);
  const previewReady = !!quote && quoteAllowsPurchase(quote, selected, now);
  async function createOrder() {
    if (createLock.current || !restored || (!command && !previewReady)) return false;
    const frozen = command ?? {
      planVersionId: quote!.planVersionId,
      clientOperationId: crypto.randomUUID(),
      purpose,
      subscriptionId: current.subscriptionId,
    };
    createLock.current = true;
    try {
      try {
        sessionStorage.setItem(commandKey, JSON.stringify(frozen));
      } catch {
        throw new ApiError(503, { code: 'PAYMENT_STORAGE_UNAVAILABLE' });
      }
      setCommand(frozen);
      const result = await call<S['CreateOrderResult']>(
        '/api/v1/commerce/' + (organization ? '' : 'personal/') + 'orders',
        { method: 'POST', expectedStatus: 200, body: JSON.stringify(frozen) },
      );
      const created = acceptOrder(
        result.order,
        result.order.orderId,
        organization ? session.context.organizationId : null,
      );
      if (created.planVersionId !== frozen.planVersionId)
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      sessionStorage.removeItem(commandKey);
      sessionStorage.removeItem(legacyCommandKey.current);
      setCommand(null);
      setOrder(created);
      await summary.refetch();
      return true;
    } catch (e) {
      if (e instanceof ApiError && [400, 403, 404, 422].includes(e.status)) {
        sessionStorage.removeItem(commandKey);
        sessionStorage.removeItem(legacyCommandKey.current);
        setCommand(null);
      }
      throw e;
    } finally {
      createLock.current = false;
    }
  }
  if (overview)
    return overviewPage(
      <>
        <section className={uiClass('card')}>
          {current.enforcementEnabled === false && (
            <p role="status">{uiText.messagingMediaReview.openAccess}</p>
          )}
          <h3>{uiText.v6Ui.yourSubscription}</h3>
          <span className={s.status} data-state={current.state}>
            {subscriptionLabels[current.state] ?? current.state}
          </span>
          <h2 className={s.planName}>{current.planDisplayName ?? uiText.text_f596b5c9d314}</h2>
          <div className={uiClass('kv')}>
            <span className={uiClass('key')}>{uiText.v6Ui.planBeneficiary}</span>
            <b className={uiClass('val')}>{session.user.displayName}</b>
          </div>
          <div className={uiClass('kv')}>
            <span className={uiClass('key')}>{uiText.v6Ui.planValidity}</span>
            <b className={uiClass('val')}>
              {current.periodStartsAtUtc && current.periodEndsAtUtc
                ? date(current.periodStartsAtUtc) +
                  uiText.text_7168a3799fbf +
                  date(current.periodEndsAtUtc)
                : uiText.text_c71eb9b208c8}
            </b>
          </div>
        </section>
        <DataList>
          <DataRow
            title={uiText.v6Ui.myPayments}
            description={uiText.v6Ui.myPaymentsHint}
            icon={<Receipt />}
            href="/personal/subscription?view=payments"
          />
          <DataRow
            title={uiText.v6Ui.restorePurchase}
            description={uiText.v6Ui.myPaymentsHint}
            icon={<RotateCcw />}
            href="/personal/subscription?view=restore"
          />
        </DataList>
        <DataNote>{uiText.v6Ui.familyPrivacy}</DataNote>
      </>,
      <Button asChild>
        <Link href="/personal/subscription?view=plans">{uiText.v6Ui.availablePlans}</Link>
      </Button>,
    );
  if (returnedOrderId && returnedAttemptId)
    return (
      <ProductPage
        id="MK-385"
        title={uiText.paymentCopy.title}
        back="/personal/subscription?view=payments"
        kind="status"
        deep
      >
        <SceneLead scene="BIL03" />
        <OrderPayment
          orderId={returnedOrderId}
          organization={organization}
          returnedAttemptId={returnedAttemptId}
        />
      </ProductPage>
    );
  if (ordersOnly)
    return (
      <ProductPage
        id="MK-382"
        title={recoveryOnly ? uiText.v6Ui.restorePurchase : uiText.serverAlignedUi.payments}
        back="/personal/profile"
        kind="list"
      >
        <SceneLead scene="BIL02" />
        <Button asChild variant="outline">
          <Link href={'/personal/subscription' + (organization ? '?scope=organization' : '')}>
            {uiText.serverAlignedUi.planUsage}
          </Link>
        </Button>
        <Orders
          recoveryOnly={recoveryOnly}
          organization={organization}
          returnedOrderId={returnedOrderId}
          returnedAttemptId={returnedAttemptId}
        />
      </ProductPage>
    );
  if (!organization && !returnedOrderId && !order && !command && !reviewing && restored)
    return (
      <ProductPage
        id="MK-380"
        title={uiText.v6Ui.plansTitle}
        contentGap={16}
        back="/personal/subscription"
        kind="list"
        deep
      >
        <SceneLead scene="BIL01" />
        {plans.isPending ? (
          <LoadingSkeleton />
        ) : plans.isError ? (
          <ErrorState error={plans.error} onRetry={() => void plans.refetch()} />
        ) : !plans.data.some((plan) => plan.audience === owner) ? (
          <EmptyState title={uiText.text_13877f13269f} />
        ) : (
          <div className={s.planCatalog}>
            {plans.data
              .filter((plan) => plan.audience === owner)
              .map((plan) => (
                <section className={uiClass('card')} key={plan.planVersionId}>
                  <h3>
                    <bdi dir="auto">{plan.displayName}</bdi>
                  </h3>
                  <div className={uiClass('kv')}>
                    <span className={uiClass('key')}>{uiText.v6Ui.planPrice}</span>
                    <b className={uiClass('val')}>
                      {plan.priceToman.toLocaleString('fa-IR')} {plan.displayCurrency}
                    </b>
                  </div>
                  <Button
                    variant="secondary"
                    aria-label={uiText.v6Ui.reviewPlan + ' ' + plan.displayName}
                    onClick={() => {
                      setSelected(plan.planVersionId);
                      setReviewing(true);
                    }}
                  >
                    {uiText.v6Ui.reviewPlan}
                    <ChevronLeft size={18} />
                  </Button>
                </section>
              ))}
          </div>
        )}
      </ProductPage>
    );
  return (
    <ProductPage
      id={organization ? 'MK-381' : 'MK-380'}
      title={organization ? uiText.text_2ae205425d42 : uiText.text_ab67aa4d93be}
      subtitle={organization ? uiText.text_6ff6f7651ca5 : uiText.text_7341b0ece9cc}
      back={organization ? '/personal/education' : '/personal/profile'}
    >
      {!organization && !returnedOrderId && !orderUncertain && (
        <Button variant="outline" onClick={() => setReviewing(false)}>
          {uiText.v6Ui.allPlans}
        </Button>
      )}
      {(organization ||
        (session.context.workspaceType === 'Organization' &&
          session.context.activeRole === 'Manager')) &&
        !orderUncertain && (
          <Button variant="outline" asChild>
            <Link href={'/personal/subscription' + (organization ? '' : '?scope=organization')}>
              {organization ? uiText.text_d86b9666ec8d : uiText.text_2ae205425d42}
            </Link>
          </Button>
        )}
      <section className={uiClass(s.panel)}>
        <span className={uiClass(s.status)}>
          {subscriptionLabels[current.state] ?? current.state}
        </span>
        <h2>{current.planDisplayName ?? uiText.text_f596b5c9d314}</h2>
        <dl className={uiClass(s.detail)}>
          <div>
            <dt>{uiText.text_7ed97f2495a5}</dt>
            <dd>
              {current.periodStartsAtUtc && current.periodEndsAtUtc
                ? date(current.periodStartsAtUtc) +
                  uiText.text_7168a3799fbf +
                  date(current.periodEndsAtUtc)
                : uiText.text_c71eb9b208c8}
            </dd>
          </div>
          {current.scheduledPlanVersionId && (
            <div>
              <dt>{uiText.text_a92c3461295f}</dt>
              <dd>{uiText.text_82752778baed}</dd>
            </div>
          )}
        </dl>
        {current.hasPendingPayment && <p className={uiClass(s.hint)}>{uiText.text_8731cd667f6e}</p>}
      </section>
      <section className={uiClass(s.panel)}>
        <h2>{uiText.text_86a2d2d4def4}</h2>
        {current.quotas.length ? (
          <div className={uiClass(s.grid)}>
            {current.quotas.map((q) => (
              <div className={uiClass(s.quota)} key={q.key} data-exceeded={q.isOverQuota}>
                <h3>{quotaLabels[q.key]}</h3>
                <strong>
                  {uiText.text_9abd6e4940e3}
                  {quotaRemaining(q)}
                </strong>
                <p>
                  {uiText.text_2f1247d5894e}{' '}
                  {q.isUsageAvailable === true
                    ? q.consumed.toLocaleString('fa-IR') + ' ' + q.unit
                    : uiText.text_257b66a50f43}
                </p>
                {q.isOverQuota && <p>{uiText.text_e2229ea0cb31}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className={uiClass(s.hint)}>{uiText.text_5de725f5f494}</p>
        )}
        <p className={uiClass(s.meta)}>
          {uiText.text_dc39ddb24c12}
          {date(current.observedAtUtc, true)}
        </p>
      </section>
      <section className={uiClass(s.panel)}>
        <h2>{uiText.text_16d1d8fb88d8}</h2>
        {plans.isPending ? (
          <LoadingSkeleton />
        ) : plans.isError ? (
          <ErrorState error={plans.error} onRetry={() => void plans.refetch()} />
        ) : !plans.data.length ? (
          <EmptyState title={uiText.text_13877f13269f} />
        ) : (
          <>
            <label className={uiClass(s.field)}>
              {uiText.text_d9772fd00176}
              <NativeSelect
                value={selected}
                disabled={a.busy || orderUncertain}
                onChange={(e) => {
                  setSelected(e.target.value);
                  setQuote(undefined);
                  setCommand(null);
                }}
              >
                <option value="">{uiText.text_c47e8cf0803f}</option>
                {plans.data
                  .filter((p) => p.audience === owner)
                  .map((p) => (
                    <option key={p.planVersionId} value={p.planVersionId}>
                      {p.displayName}
                      {uiText.text_588da4105320}
                      {p.priceToman.toLocaleString('fa-IR')} {p.displayCurrency}
                    </option>
                  ))}
              </NativeSelect>
            </label>
            <label className={uiClass(s.field)}>
              {uiText.text_a1dbc531a2cd}
              <NativeSelect
                value={purpose}
                disabled={a.busy || orderUncertain}
                onChange={(e) => {
                  setPurpose(e.target.value as S['CommercialOrderPurpose']);
                  setQuote(undefined);
                  setCommand(null);
                }}
              >
                <option value="Purchase">{uiText.text_06e54bf7afe6}</option>
                <option value="Renewal">{uiText.text_3225fab3cd96}</option>
                <option value="Upgrade">{uiText.text_a5ebe3e6fe5e}</option>
              </NativeSelect>
            </label>
            <Button
              disabled={a.busy || orderUncertain || !selected}
              onClick={async () => {
                const result = await a.run<S['CommercialQuoteDto']>(prefix + '/quote', {
                  planVersionId: selected,
                  clientOperationId: crypto.randomUUID(),
                  purpose,
                  subscriptionId: current.subscriptionId,
                });
                if (result) {
                  setQuote(result);
                  setNow(Date.now());
                  setCommand(null);
                }
              }}
            >
              {uiText.text_d2160f8eb18d}
            </Button>
            {quote && (
              <div className={uiClass(s.panel)}>
                {(quote.paymentAvailable !== true ||
                  quote.previewOnly !== false ||
                  quote.startsUponVerifiedPayment !== true) && (
                  <p role="status">{uiText.vnext.paymentUnavailable}</p>
                )}
                <strong className={uiClass(s.price)}>
                  {quote.priceToman.toLocaleString('fa-IR')} {quote.displayCurrency}
                </strong>
                <p className={uiClass(s.hint)}>
                  {uiText.text_bae7e088f1e1}{' '}
                  {quote.expiresAtUtc ? date(quote.expiresAtUtc, true) : uiText.text_2b1bf830baea}
                  {uiText.text_9ae95d6b5b73}
                </p>
                {Date.parse(quote.expiresAtUtc ?? '') <= now && (
                  <p role="status">{uiText.text_194fed9c2345}</p>
                )}
              </div>
            )}
            {current.subscriptionId && (
              <>
                <label className={uiClass(s.field)}>
                  {uiText.text_4097df6f7123}
                  <NativeInput value={reason} onChange={(e) => setReason(e.target.value)} />
                </label>
                <ConfirmAction
                  trigger={uiText.text_bca8396dc77f}
                  title={uiText.text_b15663c9902c}
                  description={uiText.text_353836470669}
                  disabled={orderUncertain || !selected || !reason.trim() || !current.version}
                  onConfirm={async () => {
                    await call(prefix + '/subscription/downgrade', {
                      method: 'POST',
                      body: JSON.stringify({
                        planVersionId: selected,
                        expectedVersion: current.version,
                        reason: reason.trim(),
                      }),
                    });
                    await summary.refetch();
                    return true;
                  }}
                />
              </>
            )}
          </>
        )}
        {(quote || command) && (
          <ConfirmAction
            trigger={command ? uiText.paymentCopy.retryOrder : uiText.text_6ff723ebc69c}
            title={uiText.text_cdc6409eb6a5}
            description={uiText.text_2a70b317c5f5}
            disabled={!restored || (!previewReady && !command)}
            confirm={uiText.text_0c2133fae476}
            onConfirm={createOrder}
          />
        )}
        {!!a.error && <ErrorState error={a.error} />}
      </section>
      {order && (
        <section className={uiClass(s.panel)} role="status">
          <h2>{uiText.text_ed47f8b6e65c}</h2>
          <p>
            {uiText.text_2b18443f7114}
            {label(order.status)}
            {uiText.text_5adab0015a6e}
            {label(order.fulfillmentState)}
          </p>
          <p className={uiClass(s.hint)}>{uiText.text_f22a3f010537}</p>
        </section>
      )}
      <Orders
        key={returnedOrderId ?? order?.orderId ?? 'history'}
        organization={organization}
        returnedOrderId={returnedOrderId ?? order?.orderId}
        returnedAttemptId={returnedAttemptId}
        paymentPlanId={previewReady ? quote?.planVersionId : undefined}
      />
    </ProductPage>
  );
}
function Orders({
  organization,
  returnedOrderId,
  returnedAttemptId,
  paymentPlanId,
  recoveryOnly = false,
}: {
  organization: boolean;
  returnedOrderId?: string;
  returnedAttemptId?: string;
  paymentPlanId?: string;
  recoveryOnly?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForOrders1);

  const q = usePersonalApi<S['OrderListResult']>(
    '/api/v1/commerce/' + (organization ? '' : 'personal/') + 'orders?limit=20',
    {
      poll: 15000,
    },
  );
  const [selected, setSelected] = useState<string>();
  const selectedId = selected ?? returnedOrderId;
  return (
    <section className={uiClass(s.panel)}>
      <h2>{uiText.text_efb1be1f18cb}</h2>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : q.data.items.length ? (
        <ul className={uiClass(s.list)}>
          {q.data.items.map((o) => (
            <li key={o.orderId}>
              <strong>
                {label(o.status)}
                {uiText.text_588da4105320}
                {(o.priceToman ?? o.amount).toLocaleString('fa-IR')}{' '}
                {o.displayCurrency ?? o.currency}
              </strong>
              <p className={uiClass(s.meta)}>{date(o.createdAtUtc, true)}</p>
              <Button variant="outline" onClick={() => setSelected(o.orderId)}>
                {uiText.text_f0452fb92a5a}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title={uiText.text_f53c7f5829aa} />
      )}
      {selectedId && (
        <OrderPayment
          recoveryOnly={recoveryOnly}
          key={selectedId}
          orderId={selectedId}
          organization={organization}
          paymentPlanId={paymentPlanId}
          returnedAttemptId={selectedId === returnedOrderId ? returnedAttemptId : undefined}
        />
      )}
    </section>
  );
}
