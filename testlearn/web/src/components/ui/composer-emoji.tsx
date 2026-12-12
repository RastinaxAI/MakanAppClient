'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { text_65fe35f47116 as persianYeh, text_ffa8517fa9b7 as persianKaf } from '@/content/fa';
import { useI18n } from '@/content/i18n';
import { uiClass } from './classes';
import { Search, Smile, X } from './icons';
import { Input } from './input';
import s from './composer-emoji.module.css';

type Emoji = { glyph: string; fa: string; en: string; terms: string };
type Catalog = { groups: string[]; items: Emoji[]; byGroup: Emoji[][] };
type CatalogData = { groups: string[]; items: [string, number, string, string, string][] };

const categoryGlyphs = ['😀', '👋', '🧑🏽‍🦱', '🌿', '🍎', '🌍', '⚽', '💡', '💟', '🏁'];
const roomCategories = [
  'faces',
  'people',
  'appearance',
  'nature',
  'food',
  'travel',
  'activity',
  'objects',
  'symbols',
  'flags',
] as const;
const batchSize = 80;
const roomRowsPerChunk = 8;
let catalogRequest: Promise<Catalog> | undefined;

function normalize(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[يى]/g, persianYeh)
    .replace(/ك/g, persianKaf)
    .replace(/[\u064b-\u065f\u0670]/g, '')
    .replace(/[\s\u200c_-]+/g, ' ')
    .trim();
}

function loadCatalog() {
  catalogRequest ??= fetch('/emoji/catalog.json')
    .then(async (response) => {
      if (!response.ok) throw new Error('Emoji catalog not available');
      const { groups, items } = (await response.json()) as CatalogData;
      const byGroup = groups.map((): Emoji[] => []);
      const entries = items.map(([glyph, group, fa, en, keywords]) => {
        const emoji = {
          glyph,
          fa,
          en,
          terms: normalize([fa, en, keywords, groups[group]].join(' ')),
        };
        byGroup[group].push(emoji);
        return emoji;
      });
      return { groups, items: entries, byGroup };
    })
    .catch((error: unknown) => {
      catalogRequest = undefined;
      throw error;
    });
  return catalogRequest;
}

function showGroup(list: HTMLDivElement | null, index: number) {
  const section = list?.querySelector(`[data-emoji-group="${index}"]`);
  if (list && section)
    list.scrollTop += section.getBoundingClientRect().top - list.getBoundingClientRect().top;
}

function CategoryGlyph({ index }: { index: number }) {
  return (
    <span className={uiClass(s.glyph, s.categoryGlyph)} aria-hidden="true">
      {categoryGlyphs[index]}
    </span>
  );
}

function RoomEmojiGroups({
  catalog,
  list,
  initialCategory,
  tile,
}: {
  catalog: Catalog;
  list: RefObject<HTMLDivElement | null>;
  initialCategory: number;
  tile: (entry: Emoji) => ReactNode;
}) {
  const { t } = useI18n();
  const groups = useRef<HTMLDivElement>(null);
  const positioned = useRef(false);
  const pendingFocus = useRef<{ chunk: HTMLElement; backward: boolean } | null>(null);
  const [columns, setColumns] = useState(0);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());

  useLayoutEffect(() => {
    const scrollport = list.current;
    if (!scrollport) return;
    const width = parseFloat(
      getComputedStyle(scrollport).getPropertyValue('--room-emoji-tile-width'),
    );
    function measure() {
      if (scrollport) setColumns(Math.max(1, Math.floor(scrollport.clientWidth / width)));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scrollport);
    return () => observer.disconnect();
  }, [list]);

  useLayoutEffect(() => {
    if (!columns || positioned.current) return;
    positioned.current = true;
    showGroup(list.current, initialCategory);
  }, [columns, initialCategory, list]);

  useEffect(() => {
    if (!columns || !groups.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible: string[] = [];
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          const key = target.getAttribute('data-emoji-chunk');
          if (key) visible.push(key);
          observer.unobserve(target);
        }
        if (visible.length) setRevealed((previous) => new Set([...previous, ...visible]));
      },
      { root: list.current, rootMargin: '156px 0px' },
    );
    groups.current
      .querySelectorAll('[data-emoji-chunk]:has(button[data-emoji-continuation])')
      .forEach((chunk) => observer.observe(chunk));
    return () => observer.disconnect();
  }, [columns, initialCategory, list]);

  useLayoutEffect(() => {
    const next = pendingFocus.current;
    if (!next) return;
    pendingFocus.current = null;
    const buttons = next.chunk.querySelectorAll('button');
    buttons[next.backward ? buttons.length - 1 : 0]?.focus();
  }, [revealed]);

  if (!columns) return null;
  const chunkSize = columns * roomRowsPerChunk;

  return (
    <div ref={groups}>
      {catalog.byGroup.map((entries, index) => (
        <section key={catalog.groups[index]} className={s.roomGroup} data-emoji-group={index}>
          <h3 className={s.groupTitle}>
            <CategoryGlyph index={index} />
            {catalog.groups[index]}
          </h3>
          {Array.from({ length: Math.ceil(entries.length / chunkSize) }, (_, chunk) => {
            const start = chunk * chunkSize;
            const section = entries.slice(start, start + chunkSize);
            const key = `${index}:${start}`;
            const mounted = (index === initialCategory && chunk === 0) || revealed.has(key);
            return (
              <div key={key} className={mounted ? s.tiles : undefined} data-emoji-chunk={key}>
                {mounted ? (
                  section.map(tile)
                ) : (
                  <div
                    className={s.roomPlaceholder}
                    style={{
                      blockSize: `calc(${Math.ceil(section.length / columns)} * var(--room-emoji-row-height))`,
                    }}
                  >
                    <button
                      type="button"
                      className={s.roomContinuation}
                      data-emoji-continuation
                      onFocus={({ currentTarget, relatedTarget }) => {
                        const chunk = currentTarget.closest<HTMLElement>('[data-emoji-chunk]');
                        if (!chunk) return;
                        const backward = !!(
                          relatedTarget &&
                          currentTarget.compareDocumentPosition(relatedTarget) &
                            Node.DOCUMENT_POSITION_FOLLOWING
                        );
                        pendingFocus.current = { chunk, backward };
                        setRevealed((previous) => new Set([...previous, key]));
                      }}
                    >
                      {t('emojiPicker.more')}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

export function ComposerEmoji({
  textarea,
  disabled,
  room = false,
  onChange,
}: {
  textarea: RefObject<HTMLTextAreaElement | null>;
  disabled?: boolean;
  room?: boolean;
  onChange: (value: string, caret: number) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const selection = useRef({ start: 0, end: 0 });
  const [open, setOpen] = useState(false);
  const visible = open && !disabled;

  useEffect(() => {
    if (!visible) return;
    const element = panel.current;
    const composer = trigger.current?.closest(room ? '[data-chat-composer-area]' : 'form');
    const conversation = room ? composer?.closest('[data-message-room]') : null;
    const viewport = window.visualViewport;
    function sizePanel() {
      if (!element || !composer) return;
      const top = Math.max(
        viewport?.offsetTop ?? 0,
        conversation?.getBoundingClientRect().top ?? 0,
      );
      const available = composer.getBoundingClientRect().top - top - (room ? 0 : 16);
      element.style.setProperty('--emoji-space', Math.max(0, available) + 'px');
    }
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !element?.contains(event.target) &&
        !trigger.current?.contains(event.target)
      )
        setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
    element?.focus({ preventScroll: true });
    sizePanel();
    const observer = new ResizeObserver(sizePanel);
    if (composer) observer.observe(composer);
    window.addEventListener('resize', sizePanel);
    viewport?.addEventListener('resize', sizePanel);
    viewport?.addEventListener('scroll', sizePanel);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', sizePanel);
      viewport?.removeEventListener('resize', sizePanel);
      viewport?.removeEventListener('scroll', sizePanel);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [room, visible]);

  function toggle() {
    if (!visible && textarea.current) {
      selection.current = {
        start: textarea.current.selectionStart,
        end: textarea.current.selectionEnd,
      };
    }
    setOpen(!visible);
  }

  function insert(glyph: string) {
    const editor = textarea.current;
    if (!editor || editor.disabled) return false;
    const { start, end } = selection.current;
    const position = Math.min(start, editor.value.length);
    const next = editor.value.slice(0, position) + glyph + editor.value.slice(end);
    if (editor.maxLength >= 0 && next.length > editor.maxLength) return false;
    const caret = position + glyph.length;
    selection.current = { start: caret, end: caret };
    onChange(next, caret);
    requestAnimationFrame(() => {
      if (editor.isConnected && editor.value === next && document.activeElement !== editor)
        editor.setSelectionRange(caret, caret);
    });
    return true;
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={s.trigger}
        data-composer-emoji-trigger
        aria-label={t('emojiPicker.trigger')}
        aria-expanded={visible}
        aria-controls={visible ? id : undefined}
        disabled={disabled}
        onClick={toggle}
      >
        <Smile size={24} aria-hidden="true" />
      </button>
      {visible && <EmojiPanel id={id} panel={panel} onPick={insert} room={room} />}
    </>
  );
}

function EmojiPanel({
  id,
  panel,
  onPick,
  room,
}: {
  id: string;
  panel: RefObject<HTMLElement | null>;
  onPick: (glyph: string) => boolean;
  room: boolean;
}) {
  const { t } = useI18n();
  const [catalog, setCatalog] = useState<Catalog>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState(0);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(batchSize);
  const [limited, setLimited] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLButtonElement>(null);
  const exact = query.trim();
  const words = normalize(exact).split(' ').filter(Boolean);
  const grouped = room && !words.length;
  const matches = grouped
    ? undefined
    : words.length
      ? catalog?.items.filter(
          (entry) => entry.glyph === exact || words.every((word) => entry.terms.includes(word)),
        )
      : catalog?.byGroup[category];
  const hasMore = !!matches && count < matches.length;

  useEffect(() => {
    let active = true;
    void loadCatalog().then(
      (data) => active && setCatalog(data),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    if (!hasMore || !sentinel.current || !list.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCount((value) => value + batchSize);
      },
      { root: list.current, rootMargin: '48px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, count, category, query]);

  function resetResults() {
    setCount(batchSize);
    setLimited(false);
    if (list.current) list.current.scrollTop = 0;
  }

  function tile({ glyph, fa, en }: Emoji) {
    return (
      <button
        type="button"
        key={glyph}
        className={s.tile}
        aria-label={fa + ' / ' + en}
        title={fa + ' / ' + en}
        onClick={() => {
          if (!onPick(glyph)) setLimited(true);
        }}
      >
        <span className={s.glyph} aria-hidden="true">
          {glyph}
        </span>
      </button>
    );
  }

  const searchField = (
    <Input
      autoFocus={!room}
      dir="auto"
      className={s.search}
      aria-label={t('emojiPicker.search')}
      placeholder={t('emojiPicker.search')}
      value={query}
      onChange={(event) => {
        setQuery(event.target.value);
        resetResults();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
      }}
    />
  );

  return (
    <section
      ref={panel}
      id={id}
      className={uiClass(s.panel, room && s.roomPanel)}
      dir="rtl"
      tabIndex={-1}
      aria-labelledby={id + '-title'}
      data-composer-emoji-panel
    >
      <header className={s.header}>
        <h2 id={id + '-title'} hidden={!room && search}>
          {t('emojiPicker.title')}
        </h2>
        {room ? (
          <label className={s.roomSearch}>
            <Search size={18} aria-hidden="true" />
            {searchField}
          </label>
        ) : (
          <>
            {search && searchField}
            <button
              type="button"
              className={s.searchToggle}
              aria-label={t(search ? 'emojiPicker.clearSearch' : 'emojiPicker.search')}
              onClick={() => {
                setSearch(!search);
                if (search) {
                  setQuery('');
                  resetResults();
                }
              }}
            >
              {search ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Search size={18} aria-hidden="true" />
              )}
            </button>
          </>
        )}
      </header>
      {catalog && !search && (
        <div className={s.categories} role="group" aria-label={t('emojiPicker.categories')}>
          {catalog.groups.map((name, index) => (
            <button
              type="button"
              key={name}
              aria-label={room ? undefined : name}
              title={room ? name : undefined}
              aria-pressed={room ? undefined : category === index}
              onClick={() => {
                if (grouped) {
                  showGroup(list.current, index);
                  return;
                }
                if (room) setQuery('');
                setCategory(index);
                resetResults();
              }}
            >
              <CategoryGlyph index={index} />
              {room && <span>{t(`emojiPicker.roomGroups.${roomCategories[index]}`)}</span>}
            </button>
          ))}
        </div>
      )}
      <div className={s.results} ref={list}>
        {!catalog ? (
          failed ? (
            <p className={s.feedback} role="status">
              {t('emojiPicker.unavailable')}{' '}
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  setAttempt((value) => value + 1);
                }}
              >
                {t('emojiPicker.retry')}
              </button>
            </p>
          ) : (
            <p className={s.feedback} role="status">
              {t('common.loading')}
            </p>
          )
        ) : grouped ? (
          <RoomEmojiGroups catalog={catalog} list={list} initialCategory={category} tile={tile} />
        ) : (
          <>
            <h3 className={s.groupTitle}>
              {words.length ? (
                t('emojiPicker.results')
              ) : (
                <>
                  <CategoryGlyph index={category} />
                  {catalog.groups[category]}
                </>
              )}
            </h3>
            {matches?.length ? (
              <div className={s.tiles}>{matches.slice(0, count).map(tile)}</div>
            ) : (
              <p className={s.feedback} role="status">
                {t('emojiPicker.empty')}
              </p>
            )}
            {hasMore && (
              <button
                type="button"
                className={s.more}
                ref={sentinel}
                onClick={() => setCount((value) => value + batchSize)}
              >
                {t('emojiPicker.more')}
              </button>
            )}
          </>
        )}
      </div>
      {limited && (
        <p className={s.feedback} role="status">
          {t('emojiPicker.tooLong')}
        </p>
      )}
    </section>
  );
}
