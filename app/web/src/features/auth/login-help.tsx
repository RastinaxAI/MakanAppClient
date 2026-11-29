'use client';
import { useInterfaceCopy } from '@/content/i18n';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { RefObject } from 'react';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForLoginHelp = {
  text_a55bf6a5c36c: defaultInterfaceCopy.text_a55bf6a5c36c,
  text_b55a7e83c439: defaultInterfaceCopy.text_b55a7e83c439,
};

export default function LoginHelp({
  onClose,
  returnFocus,
}: {
  onClose: () => void;
  returnFocus: RefObject<HTMLButtonElement | null>;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForLoginHelp);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        title={uiText.text_b55a7e83c439}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus.current?.focus();
        }}
      >
        <p>{uiText.text_a55bf6a5c36c}</p>
      </DialogContent>
    </Dialog>
  );
}
