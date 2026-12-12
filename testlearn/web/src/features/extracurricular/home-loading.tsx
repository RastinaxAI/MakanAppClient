'use client';

import Link from 'next/link';
import { Bot, Plus } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { LoadingRegion, ShimmerShape } from '@/components/ui/loading-skeleton';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { text_7c61d113156b } from '@/content/fa';
import s from './connected.module.css';

export function ExtraHomeLead() {
  const { t } = useI18n();
  const labels = useInterfaceCopy({ text_7c61d113156b });
  return (
    <>
      <PageLead
        className={s.lead}
        title={t('client.independentClasses')}
        description={t('client.independentHint')}
      />
      <h2 className={s.sectionTitle}>{labels.text_7c61d113156b}</h2>
    </>
  );
}

export function ExtraRequestCard() {
  const { t } = useI18n();
  return (
    <Link className={s.requestCard} href="/personal/extracurricular/requests/new?step=details">
      <span className={s.classSymbol} aria-hidden="true">
        <Plus size={24} />
      </span>
      <div>
        <h2>{t('client.classRequestTitle')}</h2>
        <p>{t('client.classRequestHint')}</p>
      </div>
    </Link>
  );
}

export function ExtraClassLoading() {
  const { t } = useI18n();
  return (
    <LoadingRegion className={s.classGrid}>
      <div
        className={`${s.classCard} ${s.classPlaceholder}`}
        data-loading-shimmer="extra-class"
        aria-hidden="true"
      >
        <div className={s.classIdentity}>
          <span className={s.classSymbol}>
            <Bot size={24} />
          </span>
          <span className={s.classPlaceholderIdentity}>
            <ShimmerShape />
            <ShimmerShape />
          </span>
        </div>
        <ShimmerShape className={s.classPlaceholderLong} />
        <ShimmerShape className={s.classPlaceholderShort} />
        <Button type="button" variant="outline" className={s.classEnter} disabled>
          {t('client.viewClass')}
        </Button>
      </div>
    </LoadingRegion>
  );
}

export function ExtraHomeLoading() {
  return (
    <>
      <ExtraHomeLead />
      <ExtraClassLoading />
      <ExtraRequestCard />
    </>
  );
}
