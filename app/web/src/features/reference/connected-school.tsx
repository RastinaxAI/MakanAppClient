'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import { useContext, type ReactNode } from 'react';
import appearance from './school.module.css';
import { usePersonal } from '@/features/personal/provider';
import { ProductContext, V5Scene } from '@/components/v5/scene';

import { label } from '@/components/ui/states';
import { NotificationLink } from '@/components/navigation/notification-link';
import { ScopedSearchAction } from '@/components/ui/scoped-search';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForReferenceSchoolFrame = {
  navigation_education: defaultInterfaceCopy.navigation_education,
  serverAlignedUi: defaultInterfaceCopy.serverAlignedUi,
};

export function ReferenceSchoolFrame({
  children,
  context,
}: {
  children?: ReactNode;
  context?: ReactNode;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForReferenceSchoolFrame);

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
    <V5Scene
      id={id}
      title={
        role === 'Student'
          ? uiText.navigation_education
          : role === 'Teacher'
            ? uiText.serverAlignedUi.teacherDashboard
            : role === 'Manager'
              ? uiText.serverAlignedUi.managerDashboard
              : uiText.navigation_education
      }
      back="/personal"
      subtitle={
        organization ? [place.title, label(role ?? '')].filter(Boolean).join(' · ') : undefined
      }
      deep={false}
      kind="list"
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
    </V5Scene>
  );
}
