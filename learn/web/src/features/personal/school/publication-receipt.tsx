'use client';
import { useInterfaceCopy } from '@/content/i18n';

import type { components } from '@/generated/api/schema';
import { number } from '@/lib/formatting';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForPublicationReceipt = {
  text_2b5b12046f6c: defaultInterfaceCopy.text_2b5b12046f6c,
  text_3a487c73c31b: defaultInterfaceCopy.text_3a487c73c31b,
  text_621141ef80a1: defaultInterfaceCopy.text_621141ef80a1,
  text_be84e1c9d36f: defaultInterfaceCopy.text_be84e1c9d36f,
  text_ee6d219bd20f: defaultInterfaceCopy.text_ee6d219bd20f,
};

export function PublicationReceipt({
  value,
}: {
  value?: components['schemas']['AcademicPublicationReceipt'] | null;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForPublicationReceipt);

  if (!value) return null;
  return (
    <p role="status">
      {uiText.text_2b5b12046f6c}
      {number(value.sourceRevision)}
      {uiText.text_ee6d219bd20f}{' '}
      {value.deliveryState === 'Delivered'
        ? uiText.text_be84e1c9d36f
        : value.deliveryState === 'Pending'
          ? uiText.text_3a487c73c31b
          : uiText.text_621141ef80a1}
    </p>
  );
}
