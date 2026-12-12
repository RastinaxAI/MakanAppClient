import { forwardRef, type Ref } from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import styles from './icon.module.css';

export type IconMotion = 'none' | 'search' | 'download' | 'success' | 'notification' | 'chevron';
export type ProductIconProps = LucideProps & { motion?: IconMotion };

/** Shared rendering, accessibility and motion policy for the product's outline icons.
 * Directional glyphs retain their explicit meaning; callers select the RTL counterpart.
 */
export function Icon({
  glyph: Glyph,
  motion = 'none',
  size = 20,
  strokeWidth = 1.75,
  className,
  ref,
  ...props
}: ProductIconProps & { glyph: LucideIcon; ref?: Ref<SVGSVGElement> }) {
  const named = Boolean(props['aria-label'] || props['aria-labelledby'] || props.role === 'img');
  return (
    <Glyph
      ref={ref}
      size={size}
      strokeWidth={strokeWidth}
      focusable="false"
      aria-hidden={named ? undefined : true}
      {...props}
      className={[styles.icon, className].filter(Boolean).join(' ')}
      data-product-icon
      data-icon-motion={motion === 'none' ? undefined : motion}
    />
  );
}

/** Pure wrappers keep each icon statically importable and preserve ref/SVG props. */
export function createProductIcon(glyph: LucideIcon, motion: IconMotion = 'none') {
  const ProductIcon = forwardRef<SVGSVGElement, ProductIconProps>((props, ref) => (
    <Icon glyph={glyph} motion={motion} {...props} ref={ref} />
  ));
  ProductIcon.displayName = 'Product' + (glyph.displayName ?? 'Icon');
  return ProductIcon;
}
