import type { ComponentProps } from 'react';
import { uiClass } from '@/components/ui/classes';

export function Card({
  variant = 'default',
  className,
  ...props
}: ComponentProps<'section'> & { variant?: 'default' | 'hero' | 'flat' | 'section' }) {
  return (
    <section
      {...props}
      className={uiClass(
        'card',
        variant === 'section' ? 'card-section' : variant !== 'default' && variant,
        className,
      )}
    />
  );
}
