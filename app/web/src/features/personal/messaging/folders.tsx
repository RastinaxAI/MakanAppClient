'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { messagingReturnPath } from './inbox-model';
import { useQueryClient } from '@tanstack/react-query';
import { FolderOpen, MessageCircle, Plus, Pencil } from '@/components/ui/icons';
import { ProductPage } from '@/components/layout/product-page';
import { DataList, DataRow, DataField, DataNote } from '@/components/ui/data-list';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { EmptyState, EmptyFolderState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { useUnsavedChanges } from '@/components/hooks/use-unsaved-changes';
import { usePersonal, usePersonalApi } from '../provider';
import { conversationTitle } from './model';
import type { components } from '@/generated/api/schema';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForMessagingFolders = {
  v4Text: defaultInterfaceCopy.v4Text,
  v71Ui: defaultInterfaceCopy.v71Ui,
};
const interfaceCopyForFolderEditor1 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForFolderConversations2 = { v4Text: defaultInterfaceCopy.v4Text };

type S = components['schemas'];
const path = '/api/v1/messaging/folders';
export function MessagingFolders() {
  const { v4Text: t, v71Ui: u } = useInterfaceCopy(interfaceCopyForMessagingFolders);

  const data = usePersonalApi<S['ChatFolderResult'][]>(path, { scope: 'account' });
  const search = useSearchParams(),
    router = useRouter();
  const folder = search.get('folder') ?? '';
  const back = messagingReturnPath(search.get('from'));
  function setFolder(id: string) {
    const params = new URLSearchParams(search);
    if (id) params.set('folder', id);
    else params.delete('folder');
    params.delete('page');
    router.replace('/personal/messages/folders?' + params, { scroll: false });
  }
  const { call, session } = usePersonal(),
    cache = useQueryClient();
  const [editing, setEditing] = useState<string | null>(null);
  const item = data.data?.find((x) => x.id === editing);
  if (editing === 'new')
    return (
      <ProductPage
        id="MK-174"
        title={t.newFolder}
        back="/personal/messages/folders"
        onBack={() => setEditing(null)}
        actions={<Button onClick={() => setEditing(null)}>{t.back}</Button>}
      >
        <DataField label={t.folderName}>
          <NativeInput maxLength={100} />
        </DataField>
        <DataList>
          <DataRow title={t.folderTypes} description={t.folderTypePending} icon={<FolderOpen />} />
        </DataList>
        <DataNote>{t.folderTypePending}</DataNote>
      </ProductPage>
    );
  if (item)
    return (
      <FolderEditor
        key={item.id}
        item={item}
        close={() => setEditing(null)}
        refresh={async () => {
          const next = await data.refetch();
          return next.data?.find((x) => x.id === item.id);
        }}
      />
    );
  return (
    <ProductPage
      id="MK-173"
      title={t.folders}
      back={back}
      actions={
        <Button onClick={() => setEditing('new')}>
          <Plus size={18} />
          {t.newFolder}
        </Button>
      }
    >
      <DataList>
        <DataRow
          title={t.folderRules}
          description={t.folderEmptyHint}
          icon={<MessageCircle />}
          href="/personal/messages"
        />
      </DataList>
      {data.isPending ? (
        <LoadingSkeleton />
      ) : data.isError ? (
        <ErrorState error={data.error} onRetry={() => void data.refetch()} />
      ) : data.data.length ? (
        <DataList>
          {data.data.map((item) => (
            <div key={item.id}>
              <DataRow
                title={item.name}
                description={item.unreadOnly ? t.folderUnread : undefined}
                icon={<FolderOpen />}
                onClick={() => setFolder(item.id)}
                end={
                  <div className={uiClass('v4-inline-actions')}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t.editFolder + ' ' + item.name}
                      onClick={() => setEditing(item.id)}
                    >
                      <Pencil size={18} />
                    </Button>
                    <ConfirmAction
                      title={t.deleteFolder}
                      description={t.deleteFolderHint}
                      trigger={t.remove}
                      destructive
                      onConfirm={async () => {
                        await call(path + '/' + item.id, { method: 'DELETE', scope: 'account' });
                        await cache.invalidateQueries({
                          queryKey: ['personal', session.user.id, 'account'],
                        });
                        if (folder === item.id) setFolder('');
                        return true;
                      }}
                    />
                  </div>
                }
              />
            </div>
          ))}
        </DataList>
      ) : (
        <EmptyState title={t.folderEmpty} description={t.folderEmptyHint} />
      )}
      {folder && data.data?.some((item) => item.id === folder) && (
        <section data-active-folder>
          <div className={uiClass('v4-inline-actions')}>
            <h2>{data.data.find((item) => item.id === folder)!.name}</h2>
            <Button variant="ghost" onClick={() => setFolder('')}>
              {u.allFolders}
            </Button>
          </div>
          <FolderConversations key={folder} id={folder} />
        </section>
      )}
    </ProductPage>
  );
}
function FolderEditor({
  item,
  close,
  refresh,
}: {
  item: S['ChatFolderResult'];
  close: () => void;
  refresh: () => Promise<S['ChatFolderResult'] | undefined>;
}) {
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForFolderEditor1);

  const { call, session } = usePersonal(),
    cache = useQueryClient();
  const [name, setName] = useState(item.name),
    [unread, setUnread] = useState(item.unreadOnly),
    [version, setVersion] = useState(item.version),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  useUnsavedChanges(name !== item.name || unread !== item.unreadOnly);
  return (
    <ProductPage
      id="MK-174"
      title={t.editFolder}
      subtitle={item.name}
      back="/personal/messages/folders"
      onBack={close}
      actions={
        <>
          <Button type="submit" form="v4-folder" disabled={busy}>
            {busy ? t.waiting : t.save}
          </Button>
          <Button
            type="button"
            variant="outline"
            data-navigation-target="/personal/messages/folders"
            onClick={close}
          >
            {t.cancel}
          </Button>
        </>
      }
    >
      <form
        id="v4-folder"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || !name.trim()) return;
          setBusy(true);
          setError(undefined);
          try {
            const command: S['SaveChatFolderCommand'] = {
              name: name.trim(),
              sortOrder: item.sortOrder,
              includedTypes: item.includedTypes,
              excludedTypes: item.excludedTypes,
              unreadOnly: unread,
              overrides: item.overrides,
              expectedVersion: version,
            };
            await call(path + '/' + item.id, {
              method: 'PUT',
              body: JSON.stringify(command),
              scope: 'account',
            });
            await cache.invalidateQueries({
              queryKey: ['personal', session.user.id, 'account'],
            });
            close();
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
      >
        <DataField label={t.folderName}>
          <NativeInput
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </DataField>
        <DataList>
          <label className={uiClass('v4-check')}>
            <span>{t.folderUnread}</span>
            <NativeInput
              type="checkbox"
              checked={unread}
              onChange={(e) => setUnread(e.target.checked)}
            />
          </label>
        </DataList>
        <DataNote>{t.folderTypePending}</DataNote>
        {!!error && (
          <>
            <ErrorState error={error} />
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                const latest = await refresh();
                if (latest) setVersion(latest.version);
              }}
            >
              {t.refresh}
            </Button>
          </>
        )}
      </form>
    </ProductPage>
  );
}
function FolderConversations({ id }: { id: string }) {
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForFolderConversations2);

  const search = useSearchParams(),
    router = useRouter();
  const value = Number(search.get('page') ?? 1);
  const page = Number.isSafeInteger(value) && value > 0 ? value : 1;
  const returnPath = '/personal/messages/folders?' + search;
  function setPage(next: number) {
    const params = new URLSearchParams(search);
    params.set('page', String(next));
    router.replace('/personal/messages/folders?' + params, { scroll: false });
  }
  const data = usePersonalApi<S['ConversationSummaryResult'][]>(
    `/api/v1/conversations?folderId=${id}&page=${page}&pageSize=30`,
  );
  return data.isPending ? (
    <LoadingSkeleton />
  ) : data.isError ? (
    <ErrorState error={data.error} onRetry={() => void data.refetch()} />
  ) : (
    <>
      {data.data.length ? (
        <DataList>
          {data.data.map((item) => (
            <DataRow
              key={item.conversationId}
              title={conversationTitle(item)}
              description={item.lastMessagePreview}
              icon={<MessageCircle />}
              href={
                '/personal/messages/' +
                item.conversationId +
                '?' +
                new URLSearchParams({ from: returnPath })
              }
            />
          ))}
        </DataList>
      ) : (
        <EmptyFolderState />
      )}
      <div className={uiClass('v4-inline-actions')}>
        <Button
          type="button"
          variant="outline"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          {t.back}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={data.data.length < 30}
          onClick={() => setPage(page + 1)}
        >
          {t.loadMore}
        </Button>
      </div>
    </>
  );
}
