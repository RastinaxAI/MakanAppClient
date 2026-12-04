'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { Select as NativeSelect } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { useDialogFormAction } from '@/components/ui/dialog';
import appearance from './workspace.module.css';
import type { components } from '@/generated/api/schema';
import { usePersonal } from '../provider';
import type { AiPayer, AssistantContextBinding } from './model';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readAssistantQuota, readAssistantPolicy } from './preflight';
import { ApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { number } from '@/lib/formatting';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import { useWorkspaceSnapshot } from '../workspace-snapshot';
import { visibleWorkspaces, canEnterWorkspace } from '../workspace-model';
import { useResourceCommand } from '../use-resource-command';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssistantContextPicker = { v101Ui: defaultInterfaceCopy.v101Ui };
const interfaceCopyForAssistantPayer1 = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v101Ui: defaultInterfaceCopy.v101Ui,
};
const interfaceCopyForAssistantQuotaNotice2 = {
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v101Ui: defaultInterfaceCopy.v101Ui,
};

export function useAssistantPolicy() {
  const { session, call } = usePersonal();
  const query = useQuery({
    queryKey: ['personal', session.user.id, 'account', 'assistant-usage-policy'],
    queryFn: ({ signal }) =>
      readAssistantPolicy(
        (path, init) => call(path, { ...init, scope: 'account' }),
        session.user.id,
        signal,
      ),
    staleTime: 60000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  return { ...query, unmetered: query.data?.usageMode === 'Unmetered' };
}

export function useAssistantContext(enabled: boolean) {
  const { session, call } = usePersonal();
  const cache = useQueryClient();
  type Context = components['schemas']['AssistantContextResult'];
  const queryKey = ['personal', session.user.id, 'account', '/api/v1/ai/assistant-context'];
  const query = useQuery({
    queryKey,
    queryFn: async ({ signal }) =>
      (await call<components['schemas']['AssistantContextResult'] | undefined>(
        '/api/v1/ai/assistant-context',
        { signal, scope: 'account' },
      )) ?? null,
    enabled,
    retry: false,
  });
  const requestBinding: AssistantContextBinding | undefined = enabled
    ? {
        readVersion: () => {
          const selected = cache.getQueryData<Context | null>(queryKey);
          return selected?.version ?? (selected === null ? 'personal' : undefined);
        },
        ensureSelected: async (signal) => {
          const selected = cache.getQueryData<Context | null>(queryKey);
          if (selected?.version) return selected.version;
          if (selected !== null) throw new ApiError(409, { code: 'AI_CONTEXT_RESELECT_REQUIRED' });
          // GET 204 means no persisted selection. Resolve the existing Personal
          // selection contract on Send, before freezing an intent or spending quota.
          // A real context change/conflict is surfaced, never retried as a new AI intent.
          try {
            const value = await call<Context>('/api/v1/ai/assistant-context', {
              method: 'PUT',
              scope: 'account',
              signal,
              expectedStatus: 200,
              body: JSON.stringify({
                kind: 'Personal',
                clientOperationId: crypto.randomUUID(),
                expectedVersion: null,
              }),
            });
            if (
              value.kind !== 'Personal' ||
              !value.version ||
              value.organizationId ||
              value.membershipId ||
              value.role ||
              value.classId ||
              value.subjectOrganizationPersonId
            )
              throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
            signal.throwIfAborted();
            cache.setQueryData(queryKey, value);
            return value.version;
          } catch (error) {
            void cache.invalidateQueries({ queryKey, exact: true });
            throw error;
          }
        },
      }
    : undefined;
  return { ...query, requestBinding };
}

/** This changes only the server's assistant context, never the school workspace. */
export function AssistantContextPicker({
  disabled = false,
  onSelected,
  onClose,
}: {
  disabled?: boolean;
  onSelected?: () => void;
  onClose: () => void;
}) {
  const { v101Ui } = useInterfaceCopy(interfaceCopyForAssistantContextPicker);

  const context = useAssistantContext(true),
    spaces = useWorkspaceSnapshot();
  const command = useResourceCommand('assistant-context', 'account');
  const [selection, setSelection] = useState('');
  const choices = spaces.data
    ? visibleWorkspaces(spaces.data).filter(
        (row) =>
          row.workspaceType === 'Organization' &&
          canEnterWorkspace(row) &&
          row.membershipId &&
          row.role,
      )
    : [];
  const active =
    context.data?.kind === 'Personal'
      ? 'personal'
      : choices.find(
          (row) =>
            row.membershipId === context.data?.membershipId && row.role === context.data?.role,
        );
  const current =
    typeof active === 'string' ? active : active ? active.membershipId + ':' + active.role : '';
  const value = selection || current;
  const formId = useId();
  const { t: translate } = useI18n();
  const submitLabel = translate('assistant.applyContext');
  const unavailable =
    disabled ||
    command.busy ||
    !value ||
    context.isPending ||
    spaces.isPending ||
    context.isError ||
    spaces.isError;
  const action = useMemo(
    () => (
      <Button form={formId} type="submit" disabled={unavailable} aria-busy={command.busy}>
        {submitLabel}
      </Button>
    ),
    [formId, unavailable, command.busy, submitLabel],
  );
  const inDialog = useDialogFormAction(action);
  async function applyContext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (unavailable) return;
    if (value === current) {
      onClose();
      return;
    }
    const row = choices.find((item) => item.membershipId + ':' + item.role === value);
    if (value !== 'personal' && !row) return;
    const result = await command.run<components['schemas']['AssistantContextResult']>(
      '/api/v1/ai/assistant-context',
      {
        kind: value === 'personal' ? 'Personal' : 'Organization',
        membershipId: row?.membershipId ?? null,
        role: row?.role ?? null,
        expectedVersion: context.data?.version ?? null,
      },
      {
        method: 'PUT',
        idempotent: true,
        expectedStatus: 200,
        acceptResult: (result) =>
          value === 'personal'
            ? result.kind === 'Personal'
            : result.membershipId === row?.membershipId && result.role === row?.role,
      },
    );
    if (result) {
      setSelection('');
      await context.refetch();
      onSelected?.();
      if (result.value.upstreamContextSupported) onClose();
    }
  }
  return (
    <form id={formId} className={uiClass('stack')} data-assistant-context onSubmit={applyContext}>
      <p>{v101Ui.assistantContextHint}</p>
      {context.isPending || spaces.isPending ? (
        <LoadingSkeleton />
      ) : context.isError ? (
        <ErrorState error={context.error} onRetry={() => void context.refetch()} />
      ) : spaces.isError ? (
        <ErrorState error={spaces.error} onRetry={() => void spaces.refetch()} />
      ) : (
        <>
          <fieldset className={appearance.contextChoices} disabled={disabled || command.busy}>
            <legend className={uiClass('sr-only')}>{v101Ui.assistantContext}</legend>
            {[
              ...choices.map((row) => ({
                id: row.membershipId + ':' + row.role,
                title: row.organizationName + ' · ' + label(row.role ?? ''),
              })),
              { id: 'personal', title: v101Ui.personalAssistant },
            ].map((choice) => (
              <label key={choice.id}>
                <input
                  type="radio"
                  name={formId}
                  value={choice.id}
                  checked={value === choice.id}
                  onChange={() => setSelection(choice.id)}
                />
                <span>{choice.title}</span>
              </label>
            ))}
          </fieldset>
          {context.data?.upstreamContextSupported === false && (
            <p role="status">{v101Ui.contextUnavailable}</p>
          )}
        </>
      )}
      {command.feedback}
      {!inDialog && action}
    </form>
  );
}
export function AssistantPayer({
  value,
  onChange,
  disabled = false,
  checkQuota = true,
}: {
  value: AiPayer | '';
  onChange: (value: AiPayer | '') => void;
  disabled?: boolean;
  checkQuota?: boolean;
}) {
  const { v101Ui, aiIntegration: t } = useInterfaceCopy(interfaceCopyForAssistantPayer1);

  const { session } = usePersonal();
  const policy = useAssistantPolicy();
  useEffect(() => {
    if (policy.unmetered && !disabled && value !== 'Individual') onChange('Individual');
  }, [policy.unmetered, disabled, value, onChange]);
  if (policy.unmetered)
    return (
      <p className={uiClass('policy')} role="status" data-assistant-unmetered>
        {v101Ui.unmetered}
      </p>
    );
  return (
    <div className={uiClass('stack')}>
      <label className={uiClass('field')}>
        {t.payer}
        <NativeSelect
          aria-label={t.payer}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value as AiPayer | '')}
        >
          <option value="">{t.choosePayer}</option>
          {(
            [
              'Individual',
              ...(session.context.workspaceType === 'Organization' ? ['Organization'] : []),
              'FreeTrial',
            ] as AiPayer[]
          ).map((payer) => (
            <option key={payer} value={payer}>
              {t.payers[payer]}
            </option>
          ))}
        </NativeSelect>
        <small>{t.payerPolicy}</small>
      </label>
      {checkQuota && value && !disabled && <AssistantQuotaNotice payer={value} />}
    </div>
  );
}

export function AssistantQuotaNotice({ payer }: { payer: AiPayer }) {
  const { aiIntegration: t, v101Ui } = useInterfaceCopy(interfaceCopyForAssistantQuotaNotice2);

  const { session, call } = usePersonal();
  const quota = useQuery({
    queryKey: ['personal', session.user.id, session.revision, 'assistant-quota-preview', payer],
    queryFn: ({ signal }) => readAssistantQuota(call, session, payer, signal),
    staleTime: 10000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const denied = quota.data && (!quota.data.allowed || quota.data.requiresExplicitSelection);
  const message = denied
    ? new ApiError(403, { code: quota.data.errorCode ?? 'AI_QUOTA_NOT_AVAILABLE' }).message
    : undefined;
  return (
    <div className={uiClass('stack')} data-assistant-quota-preview>
      <p className={uiClass('policy')} role="status">
        {quota.isPending
          ? t.checkingCredit
          : quota.isError
            ? t.creditCheckFailed
            : denied
              ? message
              : quota.data.usageMode === 'Unmetered'
                ? v101Ui.unmetered
                : quota.data.remaining === null
                  ? t.creditAvailable
                  : `${t.creditRemaining} ${number(quota.data.remaining)}`}
      </p>
      {(quota.isError || denied) && (
        <Button variant="outline" disabled={quota.isFetching} onClick={() => void quota.refetch()}>
          {t.refreshCredit}
        </Button>
      )}
    </div>
  );
}
