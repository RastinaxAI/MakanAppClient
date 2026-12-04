'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { type ReactNode, type ComponentProps } from 'react';
import Link from 'next/link';
import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAccountPage = {
  navigation_settings: defaultInterfaceCopy.navigation_settings,
  text_33f4cefcfd71: defaultInterfaceCopy.text_33f4cefcfd71,
};

/** Runtime pages no longer render the archived V4 screen tree. */
export function AccountPage({
  id,
  title,
  subtitle,
  back = '/personal/profile',
  children,
  layout,
  contentWidth,
}: {
  id: string;
  title: string;
  subtitle?: string;
  back?: string;
  children: ReactNode;
  layout?: ComponentProps<typeof ProductPage>['layout'];
  contentWidth?: number;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAccountPage);

  return (
    <ProductPage
      id={id}
      title={title}
      subtitle={subtitle}
      back={back}
      layout={layout}
      contentWidth={contentWidth}
      menu={
        <div className={uiClass('stack')}>
          <Button asChild>
            <Link href="/personal/profile">{uiText.text_33f4cefcfd71}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/personal/settings">{uiText.navigation_settings}</Link>
          </Button>
        </div>
      }
    >
      {children}
    </ProductPage>
  );
}
