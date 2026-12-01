'use client';
import { useInterfaceCopy } from '@/content/i18n';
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
import { V4List, V4Row } from '@/components/v4/page';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import { usePersonal, usePersonalApi } from '../provider';
import { useWorkspaceSnapshot } from '../workspaces';
import { base } from './shared';
import layout from './dashboard-layout.module.css';
import { OfficialSpaces } from './official-spaces';
import { SchoolQuickActions } from './quick-actions';
import { SchoolTimeline } from './timeline';
import { SchoolContextCard, SchoolMetrics } from './dashboard-primitives';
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
  if (dashboard.isPending) return <LoadingSkeleton />;
  if (dashboard.isError)
    return <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />;
  const d = dashboard.data;
  if (d.organizationId !== session.context.organizationId)
    return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <SchoolContextCard
        title={uiText.serverAlignedUi.managerDashboard}
        description={organization + ' · ' + label('Manager')}
      />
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
      <SchoolQuickActions />
      <SchoolTimeline
        asOf={d.dataAsOfUtc}
        subtitle={organization + ' · ' + uiText.schoolDashboard.managerTimeline}
      />
      <div className={layout.grid}>
        <section className={layout.section}>
          <h3>{t.schoolEducation}</h3>
          <V4List>
            <V4Row
              title={t.schoolStructure}
              description={uiText.serverAlignedUi.schoolStructureDescription}
              icon={<BookOpen />}
              href={base + '/classes'}
            />
            <V4Row
              title={t.schoolMembers}
              description={uiText.serverAlignedUi.schoolMembersDescription}
              icon={<UsersRound />}
              href={base + '/members'}
            />
            <V4Row title={t.schoolRelations} icon={<HeartHandshake />} href={base + '/guardians'} />
            <V4Row
              title={uiText.serverAlignedUi.pendingInvitations}
              description={number(d.pendingInvitationCount)}
              icon={<Mail />}
              href={base + '/invitations'}
            />
          </V4List>
        </section>
        <section className={layout.section}>
          <h3>{t.schoolOrganization}</h3>
          <V4List>
            <V4Row
              title={t.schoolOfficial}
              icon={<BadgeCheck />}
              onClick={() => setOfficialOpen(true)}
            />
            <V4Row
              title={t.schoolReports}
              icon={<ChartNoAxesCombined />}
              href={base + '/reports'}
            />
            <V4Row
              title={t.schoolSettings}
              description={uiText.serverAlignedUi.schoolCapacityDescription}
              icon={<Settings />}
              href="/personal/subscription?scope=organization"
            />
          </V4List>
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
