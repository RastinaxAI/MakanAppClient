'use client';
import { ProductPage } from '@/components/layout/product-page';
import { PageLead } from '@/components/ui/page-lead';
import { ActivityRow } from '@/components/ui/activity-row';
import { useI18n, useInterfaceCopy } from '@/content/i18n';

import { useState } from 'react';
import Link from 'next/link';
import { Plus } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { usePersonalApi } from '../provider';
import { SchoolSearch, schoolQuery } from './directory';
import { base, Pager } from './shared';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSchoolCatalog = {
  text_65d3d3894fde: defaultInterfaceCopy.text_65d3d3894fde,
  text_7469916c83c5: defaultInterfaceCopy.text_7469916c83c5,
  text_8ce15ef5c0a9: defaultInterfaceCopy.text_8ce15ef5c0a9,
  text_9398dccd15ef: defaultInterfaceCopy.text_9398dccd15ef,
  text_bc7837ca0bbb: defaultInterfaceCopy.text_bc7837ca0bbb,
  text_c19ede0cddae: defaultInterfaceCopy.text_c19ede0cddae,
};

export function SchoolCatalog({ kind }: { kind: 'courses' | 'periods' }) {
  const { t } = useI18n();
  const uiText = useInterfaceCopy(interfaceCopyForSchoolCatalog);

  const [page, setPage] = useState(1),
    [search, setSearch] = useState('');
  const data = usePersonalApi<
    | components['schemas']['SchoolPageOfCourseResult']
    | components['schemas']['SchoolPageOfAcademicPeriodResult']
  >(`/api/v1/academic/${kind}?` + schoolQuery(page, search));
  return (
    <ProductPage
      id={kind === 'courses' ? 'MK-91' : 'MK-89'}
      title={kind === 'courses' ? uiText.text_9398dccd15ef : uiText.text_8ce15ef5c0a9}
      back={base}
      kind="list"
      actionsVariant="canvas"
      actions={
        <Button asChild>
          <Link href={base + '/' + kind + '/new'}>
            <Plus size={18} />
            {kind === 'courses' ? uiText.text_bc7837ca0bbb : uiText.text_c19ede0cddae}
          </Link>
        </Button>
      }
    >
      <PageLead
        variant="form"
        title={t('sectionNav.terms')}
        description={t('sectionNav.termHint')}
      />
      <SchoolSearch
        label={kind === 'courses' ? uiText.text_7469916c83c5 : uiText.text_65d3d3894fde}
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />
      {data.isPending ? (
        <LoadingSkeleton />
      ) : data.isError ? (
        <ErrorState error={data.error} onRetry={() => void data.refetch()} />
      ) : data.data.items.length ? (
        <>
          <div>
            {data.data.items.map((item) => (
              <ActivityRow key={item.id} title={item.title} description={label(item.status)} />
            ))}
          </div>
          <Pager
            page={data.data.page}
            size={data.data.pageSize}
            total={data.data.totalCount}
            onChange={setPage}
          />
        </>
      ) : (
        <EmptyState />
      )}
    </ProductPage>
  );
}
