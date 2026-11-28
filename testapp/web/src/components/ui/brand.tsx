import { uiClass } from '@/components/v5/classes';
import * as uiText from '@/content/fa';
import type { CSSProperties } from 'react';
import s from './brand.module.css';
export function BrandMark({ size = 40, letter }: { size?: number; letter?: string }) {
  if (letter)
    return (
      <span
        className={uiClass('brand-mark', s['brand-mark'], s.letter)}
        style={
          {
            '--brand-mark-size': `${size}px`,
            '--brand-mark-letter-size': `${size >= 72 ? 32 : 18}px`,
            '--brand-mark-weight': size >= 72 ? 900 : 700,
          } as CSSProperties
        }
        role="img"
        aria-label={uiText.text_3e23e3fb6347}
      >
        {letter}
      </span>
    );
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
