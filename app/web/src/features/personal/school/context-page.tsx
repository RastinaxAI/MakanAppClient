'use client';
import Link from 'next/link';
import { useI18n } from '@/content/i18n';
import { ProductPage } from '@/components/layout/product-page';
import { PageLead } from '@/components/ui/page-lead';
import { DataList, DataRow } from '@/components/ui/data-list';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import { CalendarDays, Users } from '@/components/ui/icons';
import { useWorkspaceSnapshot } from '../workspace-snapshot';
import { usePersonal } from '../provider';
import { OfficialSpaces } from './official-spaces';
const root = '/personal/education';
export function SchoolContextPage({ settings = false }: { settings?: boolean }) {
  const { t } = useI18n(),
    { session } = usePersonal(),
    snapshot = useWorkspaceSnapshot();
  const context = session.context;
  const selected = snapshot.data?.workspaces.find(
    (w) =>
      w.organizationId === context.organizationId &&
      w.role === context.activeRole &&
      w.membershipId === context.membershipId,
  );
  const title = t(settings ? 'sectionNav.schoolSettings' : 'sectionNav.official');
  return (
    <ProductPage
      id={settings ? 'ORG20' : 'ORG24'}
      title={title}
      back={root}
      contentWidth={780}
      suppressDefaultMenu
    >
      <PageLead
        title={title}
        description={[selected?.organizationName, context.activeRole && label(context.activeRole)]
          .filter(Boolean)
          .join(' · ')}
        variant="form"
      />
      {settings ? (
        snapshot.isPending ? (
          <LoadingSkeleton />
        ) : snapshot.isError ? (
          <ErrorState error={snapshot.error} onRetry={() => void snapshot.refetch()} />
        ) : (
          <>
            <DataList>
              <DataRow
                title={t('sectionNav.schoolName')}
                description={selected?.organizationName}
              />
              <DataRow
                title={t('sectionNav.terms')}
                href={root + '/periods'}
                icon={<CalendarDays />}
              />
              <DataRow title={t('sectionNav.people')} href={root + '/members'} icon={<Users />} />
            </DataList>
            <Button asChild variant="outline">
              <Link href="/personal/workspaces">{t('sectionNav.workspaces')}</Link>
            </Button>
          </>
        )
      ) : (
        <OfficialSpaces presentation="rows" />
      )}
    </ProductPage>
  );
}
