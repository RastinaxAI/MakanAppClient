'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useContext, type ReactNode } from 'react';
import appearance from './dashboard-frame.module.css';
import { usePersonal } from '@/features/personal/provider';
import { ProductContext, ProductPage } from '@/components/layout/product-page';

import { label } from '@/components/ui/states';
import { NotificationLink } from '@/components/navigation/notification-link';
import { ScopedSearchAction } from '@/components/ui/scoped-search';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForSchoolDashboardFrame = {
  navigation_education: defaultInterfaceCopy.navigation_education,
};

export function SchoolDashboardFrame({
  children,
  context,
}: {
  children?: ReactNode;
  context?: ReactNode;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSchoolDashboardFrame);

  const { session } = usePersonal();
  const place = useContext(ProductContext);
  const role = session.context.activeRole;
  const organization = session.context.workspaceType === 'Organization';
  const id =
    session.context.workspaceType !== 'Organization'
      ? 'MK-59'
      : role === 'Manager'
        ? 'MK-08'
        : role === 'Teacher'
          ? 'MK-07'
          : role === 'Parent'
            ? 'MK-09'
            : 'MK-04';
  return (
    <ProductPage
      id={id}
      title={
        organization && role !== 'Student' && place.title
          ? place.title
          : uiText.navigation_education
      }
      back="/personal"
      subtitle={
        organization ? [place.title, label(role ?? '')].filter(Boolean).join(' · ') : undefined
      }
      deep={false}
      kind="dashboard"
      contentClassName={role === 'Student' ? appearance.studentContent : undefined}
      headerClassName={appearance.header}
      context={context}
      headerTools={
        <>
          {organization && <ScopedSearchAction scope="school" />}
          <NotificationLink />
        </>
      }
      onBack={() => window.dispatchEvent(new Event('makan:workspace-picker'))}
    >
      <div className={uiClass('v5-school ' + appearance.school)} data-mk-view={id}>
        {children}
      </div>
    </ProductPage>
  );
}
