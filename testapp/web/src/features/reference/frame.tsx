'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import { type ReactNode, type ComponentProps } from 'react';
import Link from 'next/link';
import { V5Scene } from '@/components/v5/scene';
import { Button } from '@/components/ui/button';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForReferenceFrame = {
  navigation_settings: defaultInterfaceCopy.navigation_settings,
  text_33f4cefcfd71: defaultInterfaceCopy.text_33f4cefcfd71,
};

/** Runtime pages no longer render the archived V4 screen tree. */
export function ReferenceFrame({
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
  layout?: ComponentProps<typeof V5Scene>['layout'];
  contentWidth?: number;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForReferenceFrame);

  return (
    <V5Scene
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
    </V5Scene>
  );
}
