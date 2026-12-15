'use client';

import { Sparkles } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { ErrorState } from '@/components/ui/states';
import { v102Ui } from '@/content/fa';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import type { components } from '@/generated/api/schema';
import { aiConversationId } from '@/lib/api/ai-stream';
import { useResourceCommand } from '../use-resource-command';
import { useAssistantTranscript } from './history';
import { AssistantText } from './result';
import s from './workspace.module.css';

type S = components['schemas'];

export function SavedAssistantTurns({
  history,
  scope,
  disabled,
}: {
  history: S['AiConversationHistoryResult'];
  scope: string;
  disabled: boolean;
}) {
  const { t } = useI18n();
  const { v102Ui: labels } = useInterfaceCopy({ v102Ui });
  const transcript = useAssistantTranscript(history.conversationId, scope, true);
  const pairs = transcript.data?.pages[0]
    ? transcript.data.pages.flatMap((page) => page?.items ?? []).toReversed()
    : null;

  function question(text: string) {
    return (
      <div className="bubble mine" data-assistant-question>
        <b className={s.you}>{labels.you}</b>
        <p className="message" dir="auto">
          {text}
        </p>
      </div>
    );
  }

  function answer(text: string, pair?: S['AiTranscriptPair']) {
    const responseId = aiConversationId(pair?.responseId);
    return (
      <section className="bubble v5-native-form" data-assistant-result>
        <header data-assistant-response-header>
          <Sparkles size={23} aria-hidden="true" />
          <b>{t('assistant.title')}</b>
        </header>
        <AssistantText text={text} />
        {responseId && (
          <ResponseFeedback
            conversationId={history.conversationId}
            responseId={responseId}
            rating={pair?.feedback?.rating}
            disabled={disabled}
          />
        )}
      </section>
    );
  }

  return (
    <>
      {transcript.isError && (
        <ErrorState error={transcript.error} onRetry={() => void transcript.refetch()} />
      )}
      {transcript.hasNextPage && (
        <Button
          variant="ghost"
          disabled={transcript.isFetchingNextPage}
          onClick={() => void transcript.fetchNextPage()}
        >
          {t('release.olderReplies')}
        </Button>
      )}
      {pairs
        ? pairs.map((pair) => (
            <div key={pair.sequence}>
              <div className={s.turn} data-assistant-history-turn="user">
                {question(pair.userText)}
              </div>
              <div className={s.turn} data-assistant-history-turn="assistant">
                {answer(pair.assistantText, pair)}
              </div>
            </div>
          ))
        : history.turns.map((turn, index) => {
            const role = turn.role.toLowerCase();
            return (
              <div className={s.turn} key={index} data-assistant-history-turn={role}>
                {role === 'user' ? question(turn.text) : answer(turn.text)}
              </div>
            );
          })}
    </>
  );
}

function ResponseFeedback({
  conversationId,
  responseId,
  rating,
  disabled,
}: {
  conversationId: string;
  responseId: string;
  rating?: S['FeedbackRating'];
  disabled: boolean;
}) {
  const { t } = useI18n();
  const command = useResourceCommand('assistant-feedback:' + responseId);
  const path = `/api/v1/ai/conversations/${conversationId}/responses/${responseId}/feedback`;

  function save(next?: S['FeedbackRating']) {
    if (disabled || command.busy || next === rating) return;
    void command.run(path, next ? { rating: next } : undefined, {
      method: next ? 'PUT' : 'DELETE',
      expectedStatus: 204,
      reconcileOnError: true,
    });
  }

  return (
    <footer data-assistant-response-actions>
      <Button
        variant="ghost"
        size="icon"
        aria-pressed={rating === 'Positive'}
        aria-label={t('release.positiveFeedback')}
        disabled={disabled || command.busy}
        onClick={() => save('Positive')}
      >
        <FigmaIcon name="thumbs-up" size={21} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-pressed={rating === 'Negative'}
        aria-label={t('release.negativeFeedback')}
        disabled={disabled || command.busy}
        onClick={() => save('Negative')}
      >
        <FigmaIcon name="thumbs-down" size={21} />
      </Button>
      {rating && (
        <Button variant="ghost" disabled={disabled || command.busy} onClick={() => save()}>
          {t('release.removeFeedback')}
        </Button>
      )}
      {command.feedback}
    </footer>
  );
}
