'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/content/i18n';
import { uiClass } from './classes';
import shapes from './loading-shape.module.css';
import s from './loading-skeleton.module.css';

export function ShimmerShape({ className }: { className?: string }) {
  return <span aria-hidden="true" className={uiClass(shapes.shape, className)} />;
}

export function LoadingRegion({
  children,
  className,
  announce = true,
}: {
  children: ReactNode;
  className?: string;
  announce?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div
      role={announce ? 'status' : undefined}
      aria-label={announce ? t('common.loading') : undefined}
      className={className}
    >
      {children}
    </div>
  );
}

export type LoadingVariant = 'rows' | 'cards' | 'details' | 'fields' | 'media' | 'answer';

const counts: Record<LoadingVariant, number> = {
  rows: 4,
  cards: 3,
  details: 1,
  fields: 4,
  media: 6,
  answer: 1,
};

/** Placeholders are sized by the content family. The read's owner controls when they mount. */
export function LoadingSkeleton({
  variant = 'rows',
  count = counts[variant],
  className,
  announce,
}: {
  variant?: LoadingVariant;
  count?: number;
  className?: string;
  announce?: boolean;
} = {}) {
  return (
    <LoadingRegion className={uiClass('skeleton-wrap', s.region, className)} announce={announce}>
      <div className={s[variant]} data-loading-shimmer={variant} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div className={s.item} key={index}>
            {variant === 'rows' && <ShimmerShape className={s.avatar} />}
            {variant === 'media' && <ShimmerShape className={s.thumbnail} />}
            <div className={s.lines}>
              <ShimmerShape className={s.primary} />
              {variant !== 'fields' && <ShimmerShape className={s.secondary} />}
            </div>
            {variant === 'rows' && <ShimmerShape className={s.meta} />}
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}
