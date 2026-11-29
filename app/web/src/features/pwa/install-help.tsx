'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import appearance from './pwa.module.css';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForInstallHelp = {
  text_214e55f2c675: defaultInterfaceCopy.text_214e55f2c675,
  text_524bf92925b0: defaultInterfaceCopy.text_524bf92925b0,
  text_634d86f0abd3: defaultInterfaceCopy.text_634d86f0abd3,
  text_8c7d9b94c4ce: defaultInterfaceCopy.text_8c7d9b94c4ce,
  text_921b0b990ebd: defaultInterfaceCopy.text_921b0b990ebd,
  text_da8675308c3f: defaultInterfaceCopy.text_da8675308c3f,
  text_df4631c953f0: defaultInterfaceCopy.text_df4631c953f0,
};

export function InstallHelp({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForInstallHelp);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={uiText.text_634d86f0abd3} description={uiText.text_214e55f2c675}>
        <ol className={uiClass(appearance['pwa-instructions'])}>
          <li>
            <strong>{uiText.text_df4631c953f0}</strong>
            <p>{uiText.text_524bf92925b0}</p>
          </li>
          <li>
            <strong>{uiText.text_da8675308c3f}</strong>
            <p>{uiText.text_921b0b990ebd}</p>
          </li>
        </ol>
        <p className={uiClass('field-help')}>{uiText.text_8c7d9b94c4ce}</p>
      </DialogContent>
    </Dialog>
  );
}
