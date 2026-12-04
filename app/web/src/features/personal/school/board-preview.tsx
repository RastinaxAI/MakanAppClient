'use client';
import { useI18n } from '@/content/i18n';
import { ActivityRow } from '@/components/ui/activity-row';
import { Button } from '@/components/ui/button';
import { RefreshCw } from '@/components/ui/icons';
import { ErrorState } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { usePersonalApi } from '../provider';
import {
  matchesSchool,
  readableOfficialEndpoint,
  type OfficialPair,
} from '../messaging/official-model';

export function SchoolBoardPreview({ organizationId }: { organizationId: string }) {
  const { t, locale } = useI18n();
  const spaces = usePersonalApi<OfficialPair>('/api/v1/organization/official-spaces');
  const pair = spaces.data;
  const bound = !!pair && matchesSchool(pair, organizationId);
  const id =
    bound && readableOfficialEndpoint(pair, 'Channel') ? pair.channel.conversationId : null;
  // The notices page reads the same page. Reuse its school-scoped cache and permissions.
  const notices = usePersonalApi<components['schemas']['ConversationMessagePageResult']>(
    '/api/v1/conversations/' + (id ?? '') + '/messages?limit=30',
    { scope: 'context', enabled: !!id },
  );
  const denied = [spaces.error, notices.error].some(
    (error) => error instanceof ApiError && error.status === 403,
  );
  if (denied)
    return <ActivityRow title={t('client.schoolBoard')} description={t('client.boardNoAccess')} />;
  const missingChannel = [spaces, notices].find(
    ({ error }) =>
      error instanceof ApiError &&
      error.status === 404 &&
      error.problem.code === 'CONVERSATION_NOT_FOUND',
  );
  if (missingChannel)
    return (
      <ActivityRow
        title={t('client.schoolBoard')}
        description={t('client.boardUnavailable')}
        meta={
          <Button
            size="icon"
            variant="ghost"
            aria-label={t('common.retry')}
            disabled={missingChannel.isFetching}
            onClick={() => void missingChannel.refetch()}
          >
            <RefreshCw size={18} aria-hidden="true" />
          </Button>
        }
      />
    );
  if (spaces.isError)
    return <ErrorState error={spaces.error} onRetry={() => void spaces.refetch()} />;
  if (spaces.isPending || (id && notices.isPending))
    return (
      <div role="status" aria-busy="true">
        <ActivityRow title={t('client.schoolBoard')} description={t('common.loading')} />
      </div>
    );
  if (id && notices.isError)
    return <ErrorState error={notices.error} onRetry={() => void notices.refetch()} />;
  if (
    (pair && !bound) ||
    (id && notices.data?.messages.some((message) => message.conversationId !== id))
  )
    return <ErrorState error={new ApiError(502, { code: 'CONTRACT_MISMATCH' })} />;
  const latest = id
    ? notices.data?.messages.reduce<components['schemas']['ConversationMessageResult'] | undefined>(
        (found, message) =>
          !message.isDeleted &&
          (message.text?.trim() || message.attachments.length) &&
          (!found || message.sequence > found.sequence)
            ? message
            : found,
        undefined,
      )
    : undefined;
  const board = '/personal/education/notices';
  const text = latest?.text?.trim().split(/\r?\n/, 1)[0] || t('client.schoolBoard');
  const chars = Array.from(text);
  return (
    <ActivityRow
      title={chars.length > 100 ? chars.slice(0, 100).join('') + '…' : text}
      description={t(latest ? 'client.schoolBoard' : 'client.boardHint')}
      meta={
        latest &&
        new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(
          new Date(latest.sentAtUtc),
        )
      }
      href={
        latest && id
          ? '/personal/messages/' +
            id +
            '?' +
            new URLSearchParams({
              from: board,
              message: latest.messageId,
              sequence: String(latest.sequence),
            })
          : board
      }
    />
  );
}
