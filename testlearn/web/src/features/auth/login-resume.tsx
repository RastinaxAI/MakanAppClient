'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForLoginResume = {
  text_9b009e657294: defaultInterfaceCopy.text_9b009e657294,
  text_b5e55332516d: defaultInterfaceCopy.text_b5e55332516d,
  text_d8b2159d59fd: defaultInterfaceCopy.text_d8b2159d59fd,
  v4Text: defaultInterfaceCopy.v4Text,
};

/** Only mounted after the existing provider has preserved an expired-session destination. */
export default function LoginResume({ onClose }: { onClose: () => void }) {
  const uiText = useInterfaceCopy(interfaceCopyForLoginResume);

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        title={uiText.text_b5e55332516d}
        scenario="MK-437"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          (document.getElementById('otp-code') || document.getElementById('phone-number'))?.focus();
        }}
      >
        <p className={uiClass('dialog-policy')}>{uiText.text_d8b2159d59fd}</p>
        <div className={uiClass('confirm-actions')}>
          <Button type="button" variant="outline" onClick={onClose}>
            {uiText.v4Text.cancel}
          </Button>
          <Button type="button" onClick={onClose}>
            {uiText.text_9b009e657294}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
