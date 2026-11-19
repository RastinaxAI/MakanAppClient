import { uiClass } from '@/components/v5/classes';
import * as uiText from '@/content/fa';
import type { CSSProperties } from 'react';
import s from './brand.module.css';
export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <img
      className={uiClass('brand-mark ' + s['brand-mark'])}
      src="/brand/makan-logo-v2.webp"
      width={size}
      height={size}
      style={{ '--brand-mark-size': `${size}px` } as CSSProperties}
      alt={uiText.text_3e23e3fb6347}
      decoding="async"
    />
  );
}
export function ReferenceBrand() {
  return (
    <>
      <BrandMark />
      <span>{uiText.brand_name}</span>
    </>
  );
}
