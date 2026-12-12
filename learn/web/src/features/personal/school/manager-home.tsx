'use client';
import { RoleOverview } from './role-overview';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useState } from 'react';
import * as uiText from '@/content/fa';
import {
  BookOpen,
  UsersRound,
  HeartHandshake,
  BadgeCheck,
  ChartNoAxesCombined,
  Settings,
  Mail,
} from '@/components/ui/icons';
import { DataList, DataRow } from '@/components/ui/data-list';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import { usePersonal, usePersonalApi } from '../provider';
import { useWorkspaceSnapshot } from '../workspace-snapshot';
import { base } from './shared';
import layout from './dashboard-layout.module.css';
import { OfficialSpaces } from './official-spaces';
import { SchoolMobileQuickActions, SchoolQuickActions } from './quick-actions';
import { SchoolTimeline } from './timeline';
import { SchoolMetrics } from './dashboard-primitives';
import { ShimmerShape } from '@/components/ui/loading-skeleton';
import { isTransientReadError } from '../read-state';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForManagerHome = {
  navigation_education: defaultInterfaceCopy.navigation_education,
  schoolDashboard: defaultInterfaceCopy.schoolDashboard,
  serverAlignedUi: defaultInterfaceCopy.serverAlignedUi,
  text_e85db0fb2a48: defaultInterfaceCopy.text_e85db0fb2a48,
  text_fbd179d162db: defaultInterfaceCopy.text_fbd179d162db,
  v5Product: defaultInterfaceCopy.v5Product,
};

type S = components['schemas'];
const t = uiText.v6Ui;
export function ManagerHome() {
  const uiText = useInterfaceCopy(interfaceCopyForManagerHome);

  const { t: copy } = useI18n();
  const { session } = usePersonal();
  const spaces = useWorkspaceSnapshot();
  const [officialOpen, setOfficialOpen] = useState(false);
  const organization =
    spaces.data?.workspaces.find(
      (space) =>
        space.organizationId === session.context.organizationId &&
        space.membershipId === session.context.membershipId &&
        space.role === 'Manager',
    )?.organizationName ?? uiText.navigation_education;
  const dashboard = usePersonalApi<S['ManagerDashboardDto']>('/api/v1/dashboards/manager', {
    poll: 10000,
  });
  const cached = dashboard.isError && !!dashboard.data && isTransientReadError(dashboard.error);
  const d = dashboard.isSuccess || cached ? dashboard.data : undefined;
  if (d && d.organizationId !== session.context.organizationId)
    return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <RoleOverview
        school={organization}
        identity={[session.user.displayName, label('Manager')].filter(Boolean).join(' · ')}
        rows={[
          {
            title: copy('sectionNav.terms'),
            description: copy('sectionNav.classes'),
            meta: d ? number(d.operationalCounts.activeClassCount) : undefined,
            href: '/personal/education/periods',
          },
          {
            title: copy('sectionNav.people'),
            description: copy('client.schoolPeople'),
            meta: d ? number(d.operationalCounts.enrolledLearnerCount) : undefined,
            href: '/personal/education/members',
          },
          {
            title: copy('sectionNav.official'),
            description: organization,
            href: '/personal/education/official-spaces',
          },
        ]}
        action={{ title: copy('sectionNav.reports'), href: '/personal/education/reports' }}
        mobileShortcuts={<SchoolMobileQuickActions />}
      />
      {dashboard.isError && (
        <ErrorState
          error={dashboard.error}
          staleDataAt={cached ? new Date(dashboard.dataUpdatedAt).toISOString() : undefined}
          onRetry={() => void dashboard.refetch()}
        />
      )}
      {dashboard.isPending ? (
        <LoadingSkeleton variant="cards" count={2} />
      ) : (
        d && (
          <SchoolMetrics
            items={[
              {
                label: uiText.text_e85db0fb2a48,
                value: number(d.operationalCounts.activeClassCount),
                description:
                  uiText.v5Product.teachers + ' · ' + number(d.operationalCounts.teacherCount),
              },
              {
                label: uiText.text_fbd179d162db,
                value: number(d.operationalCounts.enrolledLearnerCount),
                description: organization,
              },
            ]}
          />
        )
      )}
      <SchoolQuickActions />
      <SchoolTimeline subtitle={organization + ' · ' + uiText.schoolDashboard.managerTimeline} />
      <div className={layout.grid}>
        <section className={layout.section}>
          <h3>{t.schoolEducation}</h3>
          <DataList>
            <DataRow
              title={t.schoolStructure}
              description={uiText.serverAlignedUi.schoolStructureDescription}
              icon={<BookOpen />}
              href={base + '/classes'}
            />
            <DataRow
              title={t.schoolMembers}
              description={uiText.serverAlignedUi.schoolMembersDescription}
              icon={<UsersRound />}
              href={base + '/members'}
            />
            <DataRow
              title={t.schoolRelations}
              icon={<HeartHandshake />}
              href={base + '/guardians'}
            />
            <DataRow
              title={uiText.serverAlignedUi.pendingInvitations}
              description={
                d ? (
                  number(d.pendingInvitationCount)
                ) : dashboard.isPending ? (
                  <ShimmerShape className={layout.schoolCountPlaceholder} />
                ) : undefined
              }
              icon={<Mail />}
              href={base + '/invitations'}
            />
          </DataList>
        </section>
        <section className={layout.section}>
          <h3>{t.schoolOrganization}</h3>
          <DataList>
            <DataRow
              title={t.schoolOfficial}
              icon={<BadgeCheck />}
              onClick={() => setOfficialOpen(true)}
            />
            <DataRow
              title={t.schoolReports}
              icon={<ChartNoAxesCombined />}
              href={base + '/reports'}
            />
            <DataRow
              title={t.schoolSettings}
              description={uiText.serverAlignedUi.schoolCapacityDescription}
              icon={<Settings />}
              href="/personal/subscription?scope=organization"
            />
          </DataList>
        </section>
      </div>
      <Dialog open={officialOpen} onOpenChange={setOfficialOpen}>
        <DialogContent title={t.schoolOfficial}>
          <OfficialSpaces />
        </DialogContent>
      </Dialog>
    </>
  );
}
