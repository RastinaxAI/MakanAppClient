'use client';

import type { ReactNode } from 'react';
import { ProductPage } from '@/components/layout/product-page';
import { NotificationLink } from '@/components/navigation/notification-link';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/input';
import { LoadingRegion, ShimmerShape } from '@/components/ui/loading-skeleton';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import {
  text_173fec6019a6,
  text_3fe7ba4a2131,
  text_5903c1c121cb,
  text_69c1e5b1fe20,
  text_7bc42d578dfb,
  text_a2af9c4ab7db,
  v101Ui,
  v6Ui,
} from '@/content/fa';
import s from './profile.module.css';

const fieldCopy = {
  text_173fec6019a6,
  text_3fe7ba4a2131,
  text_5903c1c121cb,
  text_69c1e5b1fe20,
  text_7bc42d578dfb,
  text_a2af9c4ab7db,
  v101Ui,
  v6Ui,
};

export function ProfileEditFrame({
  children,
  actions,
}: {
  children: ReactNode;
  actions: ReactNode;
}) {
  const { t } = useI18n();
  const labels = useInterfaceCopy(fieldCopy);
  return (
    <ProductPage
      id="MK-335"
      title={t('profile.editInformation')}
      subtitle={labels.v6Ui.personalIdentity}
      headerTools={
        <span className={s.editHeaderTool}>
          <NotificationLink />
        </span>
      }
      headerClassName={s.editHeader}
      contentWidth={780}
      contentClassName={s.editContent}
      actionsVariant="canvas"
      back="/personal/profile"
      backLabel={t('profile.backToProfile')}
      actions={actions}
    >
      <PageLead
        className={s.mobileEditLead}
        title={t('profile.editInformation')}
        description={t('profile.editInformationHint')}
        variant="form"
      />
      {children}
    </ProductPage>
  );
}

export function ProfileEditLoading() {
  const labels = useInterfaceCopy(fieldCopy);
  const field = (label: string) => (
    <div className={s.editShimmerField} key={label}>
      <span>{label}</span>
      <div>
        <ShimmerShape />
      </div>
    </div>
  );
  return (
    <ProfileEditFrame actions={<Button disabled>{labels.text_a2af9c4ab7db}</Button>}>
      <LoadingRegion className={s.editForm}>
        <div className={s.editShimmer} data-loading-shimmer="profile-edit" aria-hidden="true">
          <div className={s.editShimmerPhoto}>
            <ShimmerShape />
          </div>
          <FieldGroup>
            {field(labels.text_69c1e5b1fe20)}
            {field(labels.text_3fe7ba4a2131)}
          </FieldGroup>
          {[
            labels.text_173fec6019a6,
            labels.v101Ui.bio,
            labels.text_5903c1c121cb,
            labels.text_7bc42d578dfb,
          ].map(field)}
        </div>
      </LoadingRegion>
    </ProfileEditFrame>
  );
}
