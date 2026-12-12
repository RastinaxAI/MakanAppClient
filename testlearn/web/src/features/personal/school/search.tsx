'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/content/i18n';
import { useDialogFormAction } from '@/components/ui/dialog';
import { ScopedSearchPanel } from '@/components/ui/scoped-search';
import { ProductContext } from '@/components/layout/product-page';
import { BookOpen, ClipboardList, FileQuestion, Search } from '@/components/ui/icons';
import { usePersonal } from '../provider';
import { Card, Field, SchoolHeading } from './shared';
import { filterSchoolSearch, mapSchoolSearch, type SchoolSearchItem } from './search-model';
import s from './school.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSchoolSearch = {
  text_042fb068891a: defaultInterfaceCopy.text_042fb068891a,
  text_11735aabd336: defaultInterfaceCopy.text_11735aabd336,
  text_2a93eb7f06ce: defaultInterfaceCopy.text_2a93eb7f06ce,
  text_2b19287411ee: defaultInterfaceCopy.text_2b19287411ee,
  text_408dd141549d: defaultInterfaceCopy.text_408dd141549d,
  text_4f7293cf5780: defaultInterfaceCopy.text_4f7293cf5780,
  text_8e87c1832a1e: defaultInterfaceCopy.text_8e87c1832a1e,
  text_8ea79cd585d1: defaultInterfaceCopy.text_8ea79cd585d1,
  text_a13e10143f9c: defaultInterfaceCopy.text_a13e10143f9c,
  text_b548ad60076f: defaultInterfaceCopy.text_b548ad60076f,
  text_c3f4bea9320d: defaultInterfaceCopy.text_c3f4bea9320d,
  text_cd5cdd750175: defaultInterfaceCopy.text_cd5cdd750175,
  text_e984dd22d5e3: defaultInterfaceCopy.text_e984dd22d5e3,
  text_ecf4dfe1fb25: defaultInterfaceCopy.text_ecf4dfe1fb25,
};

type S = components['schemas'];
const labels = {
  all: uiText.text_15270886eadd,
  classes: uiText.text_e7b1ccd0bda3,
  assignments: uiText.text_e8fed4d47d62,
  exams: uiText.text_4f7293cf5780,
};
export function useSchoolSearch(query: string) {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolSearch);
  const { session, call } = usePersonal();
  return useQuery({
    queryKey: ['personal', session.user.id, session.revision, 'school-search', query],
    enabled: query.length >= 2,
    queryFn: async ({ signal }) => {
      const items: SchoolSearchItem[] = [],
        issues: string[] = [];
      if (session.context.activeRole === 'Parent') {
        const d = await call<S['ParentDashboardDto']>('/api/v1/dashboards/parent', { signal });
        if (
          d.organizationId !== session.context.organizationId ||
          !d.selectedLearner ||
          d.selectedLearner.learnerOrganizationPersonId !==
            session.context.subjectOrganizationPersonId
        )
          throw new ApiError(403);
        for (const a of d.assignments)
          items.push({
            id: a.assignmentId,
            type: 'assignments',
            title: a.title,
            detail: a.classTitle,
            href: '/personal/education/assignments',
          });
        for (const e of d.exams)
          items.push({
            id: e.examId,
            type: 'exams',
            title: e.title,
            detail: e.classTitle,
            href: '/personal/education/exams',
          });
        for (const item of [...d.assignments, ...d.exams])
          if (!items.some((row) => row.type === 'classes' && row.id === item.classId))
            items.push({
              id: item.classId,
              type: 'classes',
              title: item.classTitle,
              detail: d.selectedLearner.displayName,
              href: '/personal/education',
            });
        return { items, issues, parent: true };
      }
      const classes = await call<S['ClassResult'][]>('/api/v1/academic/classes', { signal });
      const valid = classes.filter((c) => c.organizationId === session.context.organizationId);
      for (const c of valid)
        items.push({
          id: c.id,
          type: 'classes',
          title: c.title,
          detail: c.courseTitle + ' ' + c.academicPeriodTitle,
          href: '/personal/education/classes/' + c.id,
        });
      const results = await mapSchoolSearch(valid, signal, async (c) => {
        try {
          return await call<S['AssignmentResult'][]>(
            `/api/v1/academic/classes/${c.id}/assignments`,
            { signal },
          );
        } catch (error) {
          signal.throwIfAborted();
          if (error instanceof ApiError && [401, 403, 409].includes(error.status)) throw error;
          issues.push(uiText.text_c3f4bea9320d + c.title);
          return [];
        }
      });
      for (const rows of results)
        for (const a of rows)
          items.push({
            id: a.id,
            type: 'assignments',
            title: a.title,
            detail: a.classTitle,
            href: '/personal/education/assignments/' + a.id,
          });
      try {
        const exams = await call<S['StudentExamSummary'][]>('/api/v1/academic/exams', { signal });
        for (const e of exams)
          if (valid.some((c) => c.id === e.classId))
            items.push({
              id: e.id,
              type: 'exams',
              title: e.title,
              detail: e.classTitle,
              href:
                '/personal/education/exams/' +
                e.id +
                (['Teacher', 'Manager'].includes(session.context.activeRole ?? '') ? '/edit' : ''),
            });
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof ApiError && [401, 403, 409].includes(error.status)) throw error;
        issues.push(uiText.text_4f7293cf5780);
      }
      return { items, issues, parent: false };
    },
  });
}

export function SchoolSearchResults({
  query,
  type = 'all',
  debounce = false,
}: {
  query: string;
  type?: string;
  debounce?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolSearch);
  const [settled, setSettled] = useState(query);
  useEffect(() => {
    if (!debounce) return;
    const timer = window.setTimeout(() => setSettled(query), 250);
    return () => window.clearTimeout(timer);
  }, [query, debounce]);
  const q = useSchoolSearch(debounce ? settled : query);
  const rows = q.data ? filterSchoolSearch(q.data.items, query, type in labels ? type : 'all') : [];
  const { t: copy, locale } = useI18n();
  const classHref =
    debounce && query.length >= 2 && settled === query && q.isSuccess && !q.data.parent
      ? rows.find((row) => row.type === 'classes')?.href
      : undefined;
  const classLabel = copy('client.viewClass');
  const classAction = useMemo(
    () =>
      classHref ? (
        <Button asChild>
          <Link href={classHref}>{classLabel}</Link>
        </Button>
      ) : null,
    [classHref, classLabel],
  );
  useDialogFormAction(classAction, !!classHref);
  return (
    <>
      {query.length < 2 ? (
        <p>{uiText.text_2b19287411ee}</p>
      ) : (debounce && settled !== query) || q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <p role="status" aria-live="polite">
            {copy('scopedSearch.results', {
              count: new Intl.NumberFormat(locale).format(rows.length),
            })}
          </p>
          {q.data.parent && <p className={uiClass(s.hint)}>{uiText.text_ecf4dfe1fb25}</p>}
          {!!q.data.issues.length && (
            <p role="alert">
              {uiText.text_408dd141549d}
              {q.data.issues.join(uiText.text_11735aabd336)}
              {uiText.text_a13e10143f9c}{' '}
              <button onClick={() => void q.refetch()}>{uiText.text_8ea79cd585d1}</button>
            </p>
          )}
          {rows.length ? (
            <div className={uiClass(s.grid)}>
              {rows.map((row) => {
                const Icon =
                  row.type === 'classes'
                    ? BookOpen
                    : row.type === 'assignments'
                      ? ClipboardList
                      : FileQuestion;
                return (
                  <Link className={uiClass(s.classCard)} key={row.type + row.id} href={row.href}>
                    <Icon size={22} />
                    <span>{labels[row.type]}</span>
                    <h2>{row.title}</h2>
                    <p>{row.detail}</p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState title={uiText.text_b548ad60076f} description={uiText.text_e984dd22d5e3} />
          )}
        </>
      )}
    </>
  );
}

export function SchoolSearch() {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolSearch);
  const router = useRouter(),
    params = useSearchParams();
  const query = params.get('q')?.trim() ?? '',
    type = params.get('type') ?? 'all';
  const [draft, setDraft] = useState(query);
  return (
    <>
      <SchoolHeading title={uiText.text_8e87c1832a1e} />
      <Card>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            router.replace(
              '/personal/education/search?' + new URLSearchParams({ q: draft.trim(), type }),
            );
          }}
        >
          <Field label={uiText.text_cd5cdd750175}>
            <NativeInput
              autoFocus
              maxLength={100}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </Field>
          <Button type="submit" disabled={draft.trim().length < 2}>
            <Search size={18} />
            {uiText.text_2a93eb7f06ce}
          </Button>
        </form>
      </Card>
      <nav className={uiClass(s.tabs)} aria-label={uiText.text_042fb068891a}>
        {Object.entries(labels).map(([key, title]) => (
          <Link
            key={key}
            href={'/personal/education/search?' + new URLSearchParams({ q: query, type: key })}
            aria-current={type === key ? 'page' : undefined}
          >
            {title}
          </Link>
        ))}
      </nav>
      <SchoolSearchResults query={query} type={type} />
    </>
  );
}

export function SchoolHomeSearch() {
  const { t } = useI18n();
  const params = useSearchParams(),
    pathname = usePathname();
  const context = useContext(ProductContext);
  const query = params.get('q')?.slice(0, 100) ?? '';
  const type = params.get('type') ?? 'all';
  function change(value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    window.history.replaceState(null, '', pathname + (next.size ? '?' + next : ''));
  }
  return (
    <ScopedSearchPanel
      scope="school"
      title={t('scopedSearch.schoolTitle')}
      context={context.title || t('scopedSearch.schoolContext')}
      value={query}
      onChange={change}
    >
      <nav className={uiClass(s.tabs)} aria-label={defaultInterfaceCopy.text_042fb068891a}>
        {Object.entries(labels).map(([key, label]) => {
          const next = new URLSearchParams(params);
          next.set('type', key);
          return (
            <Link
              key={key}
              replace
              scroll={false}
              href={pathname + '?' + next}
              aria-current={type === key ? 'page' : undefined}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <SchoolSearchResults query={query.trim()} type={type} debounce />
    </ScopedSearchPanel>
  );
}
