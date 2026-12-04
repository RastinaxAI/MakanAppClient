import { forwardRef } from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import { createProductIcon } from './icon';

// Original Figma exports. The source SVG roots and their artwork remain intact.
function asset(name: string) {
  const Glyph = forwardRef<SVGSVGElement, LucideProps>(({ size = 24, ...props }, ref) => (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" {...props}>
      <image href={'/design/admin/' + name + '.svg'} width="24" height="24" />
    </svg>
  ));
  Glyph.displayName = 'AdminAsset' + name;
  return createProductIcon(Glyph as LucideIcon);
}
export const AdminFileText = asset('file-text');
export const AdminChevronLeft = asset('chevron-left');
export const AdminGrid = asset('grid');
export const AdminActiveGrid = asset('grid-active');
export const AdminSearch = asset('search');
export const AdminArrowRight = asset('arrow-right');
