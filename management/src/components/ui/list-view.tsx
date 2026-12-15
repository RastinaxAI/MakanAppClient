'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { StaffPageAction } from '@/components/layout/page-action';
import { cleanListUrl } from '@/lib/admin-screens';
import { RecordLink } from './record-link';
import { StaffRecords, recordIdentity } from './staff-records';
import {
  AdminSearch,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RefreshCw,
} from '@/components/ui/icons';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import { operationFor, resolve, stringEnumValues } from '@/lib/api/contract';
import { ApiError, isRecord } from '@/lib/api/errors';
import { number, localDateTime, utcDateTime } from '@/lib/formatting';
import { Value } from './data-view';
import { Button } from './button';
import { LoadingSkeleton, ErrorState, UpdatedAt, label } from './states';
import { Dialog, DialogContent } from './dialog';
import { EntityPicker, referenceKind } from './entity-picker';
export type Row = Record<string, unknown>;
export type ListColumn = {
  key: string;
  title: string;
  link?: (row: Row) => string;
  sub?: string;
  render?: (row: Row) => React.ReactNode;
};
export function nested(row: Row, key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>((value, part) => (isRecord(value) ? value[part] : undefined), row);
}
export function ListView({
  endpoint,
  columns,
  title,
  fixed = {},
  statusEnum,
  actions,
  localSearch = true,
  primaryActionLabel,
  headingAction,
}: {
  endpoint: string;
  columns: ListColumn[];
  title?: string;
  fixed?: Record<string, string>;
  statusEnum?: string;
  actions?: (row: Row) => React.ReactNode;
  localSearch?: boolean;
  primaryActionLabel?: string;
  headingAction?: React.ReactNode;
}) {
  const { can } = useAccess();
  const router = useRouter(),
    pathname = usePathname(),
    search = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState('');
  const restored = useRef('');
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef<{ url: string; control: 'search' | 'filter' } | null>(null);
  const listElement = useRef<HTMLElement>(null);
  const operation = operationFor('GET', endpoint);
  const queryNames = operation?.parameters.filter((p) => p.in === 'query').map((p) => p.name) ?? [];
  const searchName = queryNames.includes('Search') ? 'Search' : 'search';
  const hasSearch = queryNames.includes(searchName) || localSearch;
  const statusName = queryNames.includes('Status') ? 'Status' : 'status';
  const params = new URLSearchParams();
  for (const key of queryNames) {
    const value = fixed[key] ?? search.get(key);
    if (value) params.set(key, value);
  }
  if (queryNames.includes('page') && !params.has('page')) params.set('page', '1');
  if (queryNames.includes('pageNumber') && !params.has('pageNumber')) params.set('pageNumber', '1');
  if (queryNames.includes('pageSize') && !params.has('pageSize'))
    params.set(
      'pageSize',
      String(operation?.parameters.find((p) => p.name === 'pageSize')?.schema.default ?? 20),
    );
  if (queryNames.includes('Page') && !params.has('Page')) params.set('Page', '1');
  if (queryNames.includes('PageNumber') && !params.has('PageNumber')) params.set('PageNumber', '1');
  if (queryNames.includes('PageSize') && !params.has('PageSize'))
    params.set(
      'PageSize',
      String(operation?.parameters.find((p) => p.name === 'PageSize')?.schema.default ?? 20),
    );
  const query = useApi<unknown>(endpoint + (params.size ? '?' + params : ''));
  function collect(form: HTMLFormElement) {
    const values: Record<string, string> = {};
    for (const [key, value] of new FormData(form)) {
      if (typeof value !== 'string') continue;
      const field = operation?.parameters.find((parameter) => parameter.name === key);
      values[key] = value && field?.schema.format === 'date-time' ? utcDateTime(value) : value;
    }
    return values;
  }
  function update(values: Record<string, string>, focus?: 'search' | 'filter') {
    const next = new URLSearchParams(search.toString());
    next.delete('restoreFocus');
    next.delete('restoreScroll');
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (
      Object.entries(values).some(
        ([key, value]) => key !== 'q' && value !== (search.get(key) ?? ''),
      ) &&
      !('page' in values) &&
      !('pageNumber' in values) &&
      !('PageNumber' in values) &&
      !('Page' in values)
    ) {
      next.delete('page');
      next.delete('pageNumber');
      next.delete('PageNumber');
      next.delete('Page');
    }
    const url = pathname + (next.size ? '?' + next : '');
    pendingFocus.current =
      focus && next.toString() !== search.toString() ? { url, control: focus } : null;
    router.push(url, { scroll: false });
  }
  const result = query.data;
  const pageData = isRecord(result) ? result : null;
  const items = Array.isArray(result)
    ? result
    : pageData && Array.isArray(pageData.items)
      ? pageData.items
      : [];
  const needle = localSearch ? (search.get('q') ?? '').trim().toLocaleLowerCase('fa') : '';
  const rows = items.filter(isRecord).filter(
    (row) =>
      !needle ||
      columns.some((column) =>
        String(nested(row, column.key) ?? '')
          .toLocaleLowerCase('fa')
          .includes(needle),
      ),
  );
  const total =
    pageData && typeof pageData.totalCount === 'number'
      ? pageData.totalCount
      : pageData && typeof pageData.total === 'number'
        ? pageData.total
        : undefined;
  const pageName = queryNames.includes('Page')
    ? 'Page'
    : queryNames.includes('PageNumber')
      ? 'PageNumber'
      : queryNames.includes('pageNumber')
        ? 'pageNumber'
        : 'page';
  const sizeName = queryNames.includes('PageSize') ? 'PageSize' : 'pageSize';
  const page = Math.max(1, Number(params.get(pageName) ?? 1) || 1);
  const size = Math.max(1, Number(params.get(sizeName) ?? 20) || 20);
  const lastPage = total === undefined ? undefined : Math.max(1, Math.ceil(total / size));
  const correctingPage =
    lastPage !== undefined &&
    params.has(pageName) &&
    !(pageName in fixed) &&
    page > lastPage &&
    query.isSuccess &&
    !query.isFetching;
  const first = columns[0];
  const selectedRow = rows.find(
    (row, index) => recordIdentity(row, index, first?.link?.(row)) === selected,
  );
  const signature = pathname + '?' + search.toString();
  useEffect(() => {
    setSelected('');
  }, [endpoint, signature]);
  useEffect(() => {
    if (!correctingPage || lastPage === undefined) return;
    const next = new URLSearchParams(search.toString());
    next.set(pageName, String(lastPage));
    router.replace(pathname + '?' + next, { scroll: false });
  }, [correctingPage, lastPage, pageName, pathname, router, search]);
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || pending.url !== pathname + (search.size ? '?' + search.toString() : '')) return;
    pendingFocus.current = null;
    const target = pending.control === 'search' ? searchField.current : filterTrigger.current;
    (target ?? listElement.current)?.focus({ preventScroll: true });
  }, [pathname, search]);
  useEffect(() => {
    if (!query.isSuccess || restored.current === signature) return;
    const list = cleanListUrl(pathname, search.toString());
    let saved: { id?: string; scroll?: number } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem('makan:list-return:' + list) ?? 'null');
    } catch {}
    const id = search.get('restoreFocus') ?? saved?.id;
    if (!id || !/^[\w:-]{1,160}$/.test(id)) return;
    const target = document.getElementById('record-' + id) ?? listElement.current;
    if (!target) return;
    const scroll = search.has('restoreScroll')
      ? Number(search.get('restoreScroll'))
      : saved?.scroll;
    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      if (
        typeof scroll === 'number' &&
        Number.isFinite(scroll) &&
        scroll >= 0 &&
        scroll <= 10000000
      )
        window.scrollTo({ top: scroll, behavior: 'instant' });
      else target.scrollIntoView({ block: 'nearest' });
      restored.current = signature;
      try {
        sessionStorage.removeItem('makan:list-return:' + list);
      } catch {}
    });
    return () => cancelAnimationFrame(frame);
  }, [signature, pathname, search, query.isSuccess, query.dataUpdatedAt]);
  if (!can(endpoint))
    return <ErrorState error={new ApiError(403, { code: 'PERMISSION_MAPPING_UNVERIFIED' })} />;
  const statusSchema = operation?.parameters.find(
    (p) => p.in === 'query' && p.name === statusName,
  )?.schema;
  const publishedStatuses = statusSchema ? stringEnumValues(statusSchema) : [];
  const statusValues =
    publishedStatuses.length || !statusEnum
      ? publishedStatuses
      : stringEnumValues({ $ref: '#/components/schemas/' + statusEnum });
  const extraNames = queryNames.filter(
    (k) =>
      ![
        'page',
        'pageNumber',
        'pageSize',
        'PageNumber',
        'Page',
        'Search',
        'Status',
        'PageSize',
        'search',
        'sortBy',
        'sortDirection',
        'status',
      ].includes(k) && !(k in fixed),
  );
  const hasSort = queryNames.includes('sortDirection') && !('sortDirection' in fixed);
  const activeFilters = [...queryNames, ...(localSearch ? ['q'] : [])].filter(
    (key) =>
      !/^(page|pageNumber|pageSize|Page|PageNumber|PageSize|sortBy|sortDirection)$/.test(key) &&
      !(key in fixed) &&
      !!search.get(key),
  );
  return (
    <>
      <section ref={listElement} tabIndex={-1} className="staff-list">
        <form
          key={search.toString()}
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            update(collect(e.currentTarget), 'search');
          }}
        >
          {hasSearch && (
            <div className="search-input">
              <button type="submit" className="staff-search-submit" aria-label="اعمال فیلتر">
                <AdminSearch size={20} />
              </button>
              <input
                ref={searchField}
                name={queryNames.includes(searchName) ? searchName : 'q'}
                aria-label={queryNames.includes(searchName) ? 'جست‌وجو' : 'جست‌وجو در این صفحه'}
                defaultValue={search.get(queryNames.includes(searchName) ? searchName : 'q') ?? ''}
                placeholder={
                  queryNames.includes(searchName) ? 'جست‌وجو در فهرست…' : 'جست‌وجو در این صفحه…'
                }
              />
            </div>
          )}
          {(extraNames.length > 0 || queryNames.includes(statusName) || hasSort) && (
            <Button
              className="filters-mobile-trigger"
              ref={filterTrigger}
              aria-haspopup="dialog"
              aria-expanded={expanded}
              type="button"
              variant="outline"
              aria-label="نمایش فیلترهای بیشتر"
              onClick={() => setExpanded(true)}
            >
              <SlidersHorizontal size={16} />
              <span>فیلترها{activeFilters.length ? ` (${number(activeFilters.length)})` : ''}</span>
            </Button>
          )}
          {activeFilters.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const next = new URLSearchParams(search.toString());
                [
                  ...activeFilters,
                  'page',
                  'pageNumber',
                  'Page',
                  'PageNumber',
                  'restoreFocus',
                  'restoreScroll',
                ].forEach((key) => next.delete(key));
                router.push(pathname + (next.size ? '?' + next : ''));
              }}
            >
              پاک کردن
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="به‌روزرسانی فهرست"
            onClick={() => void query.refetch()}
          >
            <RefreshCw size={16} />
          </Button>
        </form>
        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogContent
            title="فیلترهای فهرست"
            description="موارد دلخواه را انتخاب کنید و سپس «اعمال فیلتر» را بزنید."
            side
            onCloseAutoFocus={(event) => {
              if (filterTrigger.current) {
                event.preventDefault();
                filterTrigger.current.focus({ preventScroll: true });
              }
            }}
          >
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                update(collect(e.currentTarget), 'filter');
                setExpanded(false);
              }}
            >
              {(queryNames.includes(searchName) || localSearch) && (
                <label>
                  {queryNames.includes(searchName) ? 'جست‌وجو' : 'جست‌وجو در این صفحه'}
                  <input
                    name={queryNames.includes(searchName) ? searchName : 'q'}
                    defaultValue={
                      search.get(queryNames.includes(searchName) ? searchName : 'q') ?? ''
                    }
                  />
                </label>
              )}
              {queryNames.includes(statusName) && (
                <label>
                  وضعیت
                  <select name={statusName} defaultValue={search.get(statusName) ?? ''}>
                    <option value="">همه وضعیت‌ها</option>
                    {statusValues.map((v) => (
                      <option key={v} value={v}>
                        {label(v)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {hasSort && (
                <label>
                  ترتیب نتایج
                  <select name="sortDirection" defaultValue={search.get('sortDirection') ?? ''}>
                    <option value="">پیش‌فرض</option>
                    <option value="desc">نزولی</option>
                    <option value="asc">صعودی</option>
                  </select>
                </label>
              )}
              {extraNames.map((key) => {
                const definition = operation?.parameters.find(
                  (p) => p.in === 'query' && p.name === key,
                );
                const schema = resolve(definition?.schema ?? {});
                const choices = stringEnumValues(schema);
                const kind = endpoint.startsWith('/api/admin/') ? referenceKind(key) : undefined;
                if (kind)
                  return (
                    <ReferenceFilter
                      key={key}
                      kind={kind}
                      name={key}
                      title={filterLabels[key] ?? key}
                      initial={search.get(key) ?? ''}
                    />
                  );
                return (
                  <label key={key}>
                    {filterLabels[key] ?? key}
                    {choices.length > 0 ? (
                      <select name={key} defaultValue={search.get(key) ?? ''}>
                        <option value="">همه</option>
                        {choices.map((value) => (
                          <option key={value} value={value}>
                            {label(value)}
                          </option>
                        ))}
                      </select>
                    ) : schema.type === 'boolean' ? (
                      <select name={key} defaultValue={search.get(key) ?? ''}>
                        <option value="">همه</option>
                        <option value="true">بله</option>
                        <option value="false">خیر</option>
                      </select>
                    ) : (
                      <input
                        name={key}
                        aria-label={filterLabels[key] ?? key}
                        type={
                          schema.format === 'date-time'
                            ? 'datetime-local'
                            : schema.type === 'integer'
                              ? 'number'
                              : 'text'
                        }
                        defaultValue={
                          schema.format === 'date-time'
                            ? localDateTime(search.get(key))
                            : (search.get(key) ?? '')
                        }
                        dir={/Id|Utc/.test(key) ? 'ltr' : undefined}
                      />
                    )}
                    {schema.format === 'date-time' && (
                      <span className="field-help">به وقت دستگاه شما</span>
                    )}
                  </label>
                );
              })}
              <Button type="submit">اعمال فیلتر</Button>
            </form>
          </DialogContent>
        </Dialog>
        {title && (
          <div className="list-heading-row">
            <div className="list-heading">
              <h2>{title}</h2>
              {query.isSuccess && !correctingPage && (needle || total !== undefined) && (
                <span className="list-count">
                  {needle ? `${number(rows.length)} نتیجه در این صفحه` : `${number(total)} مورد`}
                </span>
              )}
            </div>
            {headingAction}
          </div>
        )}
        {query.isPending || correctingPage ? (
          <LoadingSkeleton />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <StaffRecords
            rows={rows}
            columns={columns}
            actions={actions}
            selected={selected}
            onSelect={primaryActionLabel ? setSelected : undefined}
            emptyTitle={activeFilters.length ? 'نتیجه‌ای پیدا نشد' : 'هنوز موردی ثبت نشده است'}
            emptyDescription={
              activeFilters.length
                ? 'عبارت جست‌وجو یا فیلترها را تغییر دهید و دوباره بررسی کنید.'
                : 'پس از ثبت اطلاعات، موارد این بخش را در این فهرست می‌بینید.'
            }
          />
        )}
        <div className="pagination">
          <span>
            {query.isPending || query.isError
              ? '—'
              : total === undefined
                ? `${number(rows.length)} مورد در این پاسخ`
                : `${number(total)} مورد در مجموع`}
          </span>
          {total !== undefined && (
            <div className="pagination-controls">
              <select
                aria-label="تعداد در صفحه"
                value={size}
                onChange={(e) => update({ [sizeName]: e.target.value })}
              >
                {[...new Set([10, 20, 30, 50, size])]
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n} value={n}>
                      {number(n)} در صفحه
                    </option>
                  ))}
              </select>
              <Button
                variant="outline"
                size="icon"
                aria-label="صفحه قبل"
                disabled={page <= 1 || query.isFetching || correctingPage}
                onClick={() => update({ [pageName]: String(page - 1) })}
              >
                <ChevronRight size={16} />
              </Button>
              <span>
                صفحه {number(correctingPage ? lastPage : page)} از {number(lastPage)}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="صفحه بعد"
                disabled={page * size >= total || query.isFetching || correctingPage}
                onClick={() => update({ [pageName]: String(page + 1) })}
              >
                <ChevronLeft size={16} />
              </Button>
            </div>
          )}
        </div>
        <div className="list-foot">
          <UpdatedAt at={query.dataUpdatedAt} />
          {query.isFetching && !query.isPending && (
            <span className="updated" role="status">
              در حال به‌روزرسانی…
            </span>
          )}
        </div>
        {primaryActionLabel && (
          <StaffPageAction>
            {selectedRow && !query.isError && !query.isFetching ? (
              first?.link ? (
                <Button asChild>
                  <RecordLink
                    href={first.link(selectedRow)}
                    recordId={selected}
                    returnTarget={false}
                  >
                    {primaryActionLabel}
                  </RecordLink>
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    const target = document
                      .getElementById('record-' + selected)
                      ?.querySelector('details');
                    if (target) {
                      target.open = true;
                      target.querySelector('summary')?.focus();
                      target.scrollIntoView({ block: 'nearest' });
                    }
                  }}
                >
                  {primaryActionLabel}
                </Button>
              )
            ) : (
              <Button disabled title="ابتدا نشان کنار یک ردیف را انتخاب کنید">
                {primaryActionLabel}
              </Button>
            )}
          </StaffPageAction>
        )}
      </section>
    </>
  );
}
function ReferenceFilter({
  kind,
  name,
  title,
  initial,
}: {
  kind: NonNullable<ReturnType<typeof referenceKind>>;
  name: string;
  title: string;
  initial: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <div>
      <span className="field-title">{title.replace('شناسه ', '')}</span>
      <EntityPicker
        kind={kind}
        title={title.replace('شناسه ', '')}
        name={name}
        value={value || null}
        onChange={(c) => setValue(c?.value ?? '')}
      />
    </div>
  );
}
const filterLabels: Record<string, string> = {
  organizationId: 'شناسه سازمان',
  classId: 'شناسه کلاس',
  activeOnly: 'فقط فعال‌ها',
  userId: 'شناسه حساب',
  roleKey: 'کلید نقش',
  priority: 'اولویت',
  actorUserId: 'شناسه عامل',
  action: 'اقدام',
  targetType: 'نوع منبع',
  targetId: 'شناسه منبع',
  result: 'نتیجه',
  fromUtc: 'از زمان',
  toUtc: 'تا زمان',
  type: 'نوع',
  scope: 'محدوده',
  visibility: 'نمایانی',
  personId: 'شناسه شخص',
  isAccountLinked: 'اتصال حساب',
  from: 'شروع بازه',
  to: 'پایان بازه',
  academicPeriodId: 'شناسه دوره',
  teacherMembershipId: 'شناسه عضویت معلم',
  SourceType: 'نوع منبع',
  learnerOrganizationPersonId: 'شناسه پرونده فراگیر',
};
