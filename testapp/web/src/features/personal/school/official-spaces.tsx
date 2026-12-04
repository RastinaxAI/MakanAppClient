'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import Link from 'next/link';
import { MessageCircle, Megaphone, ShieldCheck, RefreshCw } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import { usePersonal, usePersonalApi } from '../provider';
import {
  isMissingOfficialConversation,
  officialSpacePoll,
  readableOfficialEndpoint,
  type OfficialPair,
} from '../messaging/official-model';
import s from './official-spaces.module.css';
import { DataList, DataRow } from '@/components/ui/data-list';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForOfficialSpaces = {
  text_12bdeb2febff: defaultInterfaceCopy.text_12bdeb2febff,
  text_26261794dfe5: defaultInterfaceCopy.text_26261794dfe5,
  text_2db356b462dd: defaultInterfaceCopy.text_2db356b462dd,
  text_2e9c466baa88: defaultInterfaceCopy.text_2e9c466baa88,
  text_42fb54edaf34: defaultInterfaceCopy.text_42fb54edaf34,
  text_50eee55c9937: defaultInterfaceCopy.text_50eee55c9937,
  text_71d8ee4e0bc6: defaultInterfaceCopy.text_71d8ee4e0bc6,
  text_75b5481cd1a2: defaultInterfaceCopy.text_75b5481cd1a2,
  text_774668d4acc7: defaultInterfaceCopy.text_774668d4acc7,
  text_872445576c9b: defaultInterfaceCopy.text_872445576c9b,
  text_8889e15c5832: defaultInterfaceCopy.text_8889e15c5832,
  text_cf473a776359: defaultInterfaceCopy.text_cf473a776359,
  text_cf55a848d0e2: defaultInterfaceCopy.text_cf55a848d0e2,
};

const stateLabels: Record<string, string> = {
  Missing: uiText.text_ab55214d3f76,
  Pending: uiText.text_99f45229feff,
  Ready: uiText.text_376e9c9561e2,
  RepairRequired: uiText.text_7038382709a2,
};
export function OfficialSpaces({
  classId,
  presentation = 'cards',
}: {
  classId?: string;
  presentation?: 'cards' | 'rows';
}) {
  const uiText = useInterfaceCopy(interfaceCopyForOfficialSpaces);
  const { t: translate } = useI18n();

  const { session } = usePersonal();
  const path = classId
    ? `/api/v1/organization/classes/${classId}/official-spaces`
    : '/api/v1/organization/official-spaces';
  const q = usePersonalApi<OfficialPair>(path, { poll: officialSpacePoll });
  const title = classId ? uiText.text_42fb54edaf34 : uiText.text_cf55a848d0e2;
  if (q.isPending)
    return (
      <section className={uiClass(s.panel)} aria-label={title}>
        <LoadingSkeleton />
      </section>
    );
  if (q.isError)
    return (
      <section className={uiClass(s.panel)} aria-label={title}>
        <ErrorState
          error={q.error}
          description={
            !classId && isMissingOfficialConversation(q.error)
              ? translate('client.boardUnavailable')
              : undefined
          }
          onRetry={() => void q.refetch()}
        />
      </section>
    );
  const pair = q.data;
  if (
    pair.organizationId !== session.context.organizationId ||
    pair.sourceId !== (classId ?? session.context.organizationId) ||
    pair.sourceKind !== (classId ? 'Class' : 'Organization')
  )
    return <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />;
  if (presentation === 'rows')
    return (
      <section aria-label={title}>
        <DataList variant="separated">
          {(['Group', 'Channel'] as const).map((purpose) => {
            const endpoint = purpose === 'Group' ? pair.group : pair.channel;
            const readable = readableOfficialEndpoint(pair, purpose);
            const Icon = purpose === 'Group' ? MessageCircle : Megaphone;
            return (
              <DataRow
                key={purpose}
                title={purpose === 'Group' ? uiText.text_50eee55c9937 : uiText.text_872445576c9b}
                description={
                  readable
                    ? endpoint.capabilities.canSend
                      ? uiText.text_26261794dfe5
                      : uiText.text_2e9c466baa88
                    : endpoint.state === 'Ready'
                      ? uiText.text_8889e15c5832
                      : (stateLabels[endpoint.state] ?? uiText.text_12bdeb2febff)
                }
                icon={<Icon size={24} />}
                disabled={!readable}
                href={
                  readable
                    ? `/personal/messages/${endpoint.conversationId}?view=organization`
                    : undefined
                }
              />
            );
          })}
        </DataList>
      </section>
    );
  return (
    <section className={uiClass(s.panel)} aria-label={title}>
      <header className={uiClass(s.heading)}>
        <h2>
          <ShieldCheck size={20} />
          {title}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label={uiText.text_75b5481cd1a2}
          onClick={() => void q.refetch()}
        >
          <RefreshCw size={18} />
        </Button>
      </header>
      <div className={uiClass(s.pair)}>
        {(['Group', 'Channel'] as const).map((purpose) => {
          const endpoint = purpose === 'Group' ? pair.group : pair.channel;
          const readable = readableOfficialEndpoint(pair, purpose);
          const name = purpose === 'Group' ? uiText.text_50eee55c9937 : uiText.text_872445576c9b;
          const Icon = purpose === 'Group' ? MessageCircle : Megaphone;
          return (
            <article key={purpose}>
              <Icon size={25} />
              <div>
                <h3>{name}</h3>
                <p>{stateLabels[endpoint.state] ?? uiText.text_12bdeb2febff}</p>
                {readable && (
                  <small>
                    {endpoint.capabilities.canSend
                      ? uiText.text_26261794dfe5
                      : uiText.text_2e9c466baa88}
                  </small>
                )}
              </div>
              {readable ? (
                <Button asChild>
                  <Link href={`/personal/messages/${endpoint.conversationId}?view=organization`}>
                    {uiText.text_71d8ee4e0bc6}
                    {purpose === 'Group' ? uiText.text_774668d4acc7 : uiText.text_2db356b462dd}
                  </Link>
                </Button>
              ) : (
                <Button disabled variant="outline">
                  {endpoint.state === 'Ready' ? uiText.text_8889e15c5832 : uiText.text_cf473a776359}
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
