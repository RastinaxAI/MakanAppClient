'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import { usePersonal, usePersonalApi } from '../provider';
import c from './conversation-pages.module.css';
import { conversationCapability } from './management-policy';
import { List, Plus } from '@/components/ui/icons';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForConversationTopics = {
  text_05a7e9536fa3: defaultInterfaceCopy.text_05a7e9536fa3,
  text_070e012967e4: defaultInterfaceCopy.text_070e012967e4,
  text_0de00f83cacf: defaultInterfaceCopy.text_0de00f83cacf,
  text_2714496eef16: defaultInterfaceCopy.text_2714496eef16,
  text_28d94a2716a9: defaultInterfaceCopy.text_28d94a2716a9,
  text_313cbecb4dd3: defaultInterfaceCopy.text_313cbecb4dd3,
  text_424a8f82124a: defaultInterfaceCopy.text_424a8f82124a,
  text_592c8cbd7fc9: defaultInterfaceCopy.text_592c8cbd7fc9,
  text_5d148496581b: defaultInterfaceCopy.text_5d148496581b,
  text_65693f7108d5: defaultInterfaceCopy.text_65693f7108d5,
  text_67a5065f267b: defaultInterfaceCopy.text_67a5065f267b,
  text_8ea79cd585d1: defaultInterfaceCopy.text_8ea79cd585d1,
  text_a381bb5c90e2: defaultInterfaceCopy.text_a381bb5c90e2,
  text_eac5a12c8992: defaultInterfaceCopy.text_eac5a12c8992,
  text_faf0783a4cef: defaultInterfaceCopy.text_faf0783a4cef,
};

type S = components['schemas'];
export function ConversationTopics({ value }: { value: S['ManagedConversationResult'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationTopics);

  const { call, session } = usePersonal(),
    cache = useQueryClient();
  const [page, setPage] = useState(1),
    [title, setTitle] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  const command = useRef<S['CreateConversationTopicCommand'] | null>(null),
    lock = useRef(false);
  const base = `/api/v1/conversations/${value.conversationId}/topics`;
  const q = usePersonalApi<S['ConversationTopicPageResult']>(`${base}?page=${page}&pageSize=30`, {
    poll: 10000,
  });
  return (
    <section className={uiClass(c.panel)} aria-label={uiText.text_0de00f83cacf}>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          {q.data.canManage && conversationCapability(value, 'canManageTopics') && (
            <form
              className={uiClass(c.form)}
              onSubmit={async (ev) => {
                ev.preventDefault();
                if (lock.current || !title.trim()) return;
                lock.current = true;
                setBusy(true);
                setError(undefined);
                command.current ??= { clientTopicId: crypto.randomUUID(), title: title.trim() };
                try {
                  const result = await call<S['ConversationTopicResult']>(base, {
                    method: 'POST',
                    body: JSON.stringify(command.current),
                  });
                  if (result.conversationId !== value.conversationId)
                    throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
                  command.current = null;
                  setTitle('');
                  void cache.invalidateQueries({
                    queryKey: ['personal', session.user.id, session.revision],
                  });
                } catch (err) {
                  setError(err);
                  if (err instanceof ApiError && [400, 403, 422].includes(err.status))
                    command.current = null;
                } finally {
                  setBusy(false);
                  lock.current = false;
                }
              }}
            >
              <label>
                {uiText.text_05a7e9536fa3}
                <NativeInput
                  required
                  disabled={busy || !!command.current}
                  value={title}
                  onChange={(ev) => setTitle(ev.target.value)}
                />
              </label>
              <Button disabled={busy} type="submit">
                <Plus size={18} />
                {command.current ? uiText.text_8ea79cd585d1 : uiText.text_67a5065f267b}
              </Button>
            </form>
          )}
          {!!error && <ErrorState error={error} />}
          <div className={uiClass(c.linkList)}>
            {q.data.items.length ? (
              q.data.items.map((topic) => (
                <article key={topic.topicId}>
                  <List size={22} />
                  <div>
                    <strong dir="auto">{topic.title}</strong>
                    <small>
                      {topic.status === 'Open'
                        ? uiText.text_424a8f82124a
                        : uiText.text_eac5a12c8992}
                    </small>
                  </div>
                  {q.data.canManage && conversationCapability(value, 'canManageTopics') && (
                    <ConfirmAction
                      scenario="MK-226"
                      title={
                        topic.status === 'Open'
                          ? uiText.text_65693f7108d5
                          : uiText.text_faf0783a4cef
                      }
                      trigger={
                        topic.status === 'Open'
                          ? uiText.text_313cbecb4dd3
                          : uiText.text_592c8cbd7fc9
                      }
                      description={uiText.text_070e012967e4}
                      onConfirm={async () => {
                        const result = await call<S['ConversationTopicResult']>(
                          `${base}/${topic.topicId}`,
                          {
                            method: 'PUT',
                            body: JSON.stringify({
                              title: topic.title,
                              status: topic.status === 'Open' ? 'Closed' : 'Open',
                              expectedVersion: topic.version,
                            }),
                          },
                        );
                        if (
                          result.topicId !== topic.topicId ||
                          result.conversationId !== value.conversationId ||
                          result.status !== (topic.status === 'Open' ? 'Closed' : 'Open')
                        )
                          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
                        await q.refetch();
                        return true;
                      }}
                    />
                  )}
                </article>
              ))
            ) : (
              <EmptyState title={uiText.text_5d148496581b} />
            )}
          </div>
          <div className={uiClass(c.pager)}>
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              {uiText.text_28d94a2716a9}
            </Button>
            <span>
              {uiText.text_2714496eef16}
              {page}
            </span>
            <Button variant="outline" disabled={!q.data.hasMore} onClick={() => setPage(page + 1)}>
              {uiText.text_a381bb5c90e2}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
