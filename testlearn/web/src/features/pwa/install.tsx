'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import appearance from './pwa.module.css';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Download } from '@/components/ui/icons';
import { useState } from 'react';
import { usePwa } from './provider';
import { InstallHelp } from './install-help';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForInstallPanel = {
  text_25b10b0d03ba: defaultInterfaceCopy.text_25b10b0d03ba,
  text_49a81da8ae60: defaultInterfaceCopy.text_49a81da8ae60,
  text_59e64a5b7f77: defaultInterfaceCopy.text_59e64a5b7f77,
  text_637e02c8cc87: defaultInterfaceCopy.text_637e02c8cc87,
  text_a26d8fb684dc: defaultInterfaceCopy.text_a26d8fb684dc,
};

export function InstallPanel({ compact = false }: { compact?: boolean }) {
  const uiText = useInterfaceCopy(interfaceCopyForInstallPanel);

  const { installed, installPrompt, install, secure, error } = usePwa();
  const [help, setHelp] = useState(false);
  if (installed)
    return compact ? null : (
      <p className={uiClass('pwa-status' + ' ' + appearance['pwa-status'])}>
        <CheckCircle2 size={19} />
        {uiText.text_a26d8fb684dc}
      </p>
    );
  return (
    <div
      className={uiClass(compact ? appearance['pwa-install-compact'] : appearance['pwa-install'])}
    >
      {!compact && <p>{uiText.text_59e64a5b7f77}</p>}
      <Button variant="outline" onClick={() => (installPrompt ? void install() : setHelp(true))}>
        <Download size={18} />
        {uiText.text_25b10b0d03ba}
      </Button>
      {!compact && !secure && <p className={uiClass('field-help')}>{uiText.text_637e02c8cc87}</p>}
      {!compact && error && (
        <p role="alert" className={uiClass('field-help')}>
          {uiText.text_49a81da8ae60}
        </p>
      )}
      <InstallHelp open={help} onOpenChange={setHelp} />
    </div>
  );
}
