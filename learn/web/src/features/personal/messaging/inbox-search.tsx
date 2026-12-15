'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from '@/components/ui/icons';
import { useI18n } from '@/content/i18n';
import { messagingReturnPath } from './inbox-model';
import { MessengerSearchResults } from './search';
import s from './inbox.module.css';

const tabs = [
  ['people', 'messages.searchPeople'],
  ['groups', 'messages.inboxGroups'],
  ['messages', 'nav.messages'],
] as const;

export function InboxSearch() {
  const { t } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const back = messagingReturnPath(params.get('from'));
  const query = (params.get('q') ?? '').slice(0, 100);
  const tab = tabs.find(([key]) => key === params.get('tab'))?.[0] ?? 'people';
  return (
    <ProductPage
      id="MSG-SEARCH"
      title={t('messages.search')}
      kind="list"
      back={back}
      backWithinPage
      preferBackHref
      suppressDefaultMenu
      deep
    >
      <InboxSearchForm query={query} tab={tab} back={back} />
      <nav className={s.searchTabs} aria-label={t('messages.inboxFiltersLabel')}>
        {tabs.map(([key, label]) => (
          <Button
            key={key}
            type="button"
            variant={key === tab ? 'default' : 'outline'}
            aria-pressed={key === tab}
            onClick={() => router.replace(searchHref(back, key, query), { scroll: false })}
          >
            {t(label)}
          </Button>
        ))}
      </nav>
      {query && (
        <MessengerSearchResults query={query} tab={tab} returnHref={searchHref(back, tab, query)} />
      )}
    </ProductPage>
  );
}

function searchHref(back: string, tab: string, query: string) {
  const params = new URLSearchParams({ search: '1', from: back, tab });
  if (query) params.set('q', query);
  return '/personal/messages?' + params;
}

function InboxSearchForm({ query, tab, back }: { query: string; tab: string; back: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [input, setInput] = useState(query);
  useEffect(() => setInput(query), [query]);
  return (
    <form
      className={s.searchForm}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        router.replace(searchHref(back, tab, input.trim()), { scroll: false });
      }}
    >
      <Input
        type="search"
        aria-label={t('messages.search')}
        placeholder={t('messages.search')}
        value={input}
        maxLength={100}
        onChange={(event) => setInput(event.target.value)}
      />
      <Button type="submit" size="icon" aria-label={t('common.search')}>
        <Search size={20} />
      </Button>
    </form>
  );
}
