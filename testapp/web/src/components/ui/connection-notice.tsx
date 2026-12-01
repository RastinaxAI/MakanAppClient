'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import appearance from './connection-notice.module.css';
import { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from '@/components/ui/icons';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForConnectionNotice = {
  text_3e76fdc3cf0b: defaultInterfaceCopy.text_3e76fdc3cf0b,
  text_6c3f309202ba: defaultInterfaceCopy.text_6c3f309202ba,
  text_e295c9d4fa1a: defaultInterfaceCopy.text_e295c9d4fa1a,
};

export function ConnectionNotice({
  cached,
  error = false,
  onRetry,
}: {
  cached: boolean;
  error?: boolean;
  onRetry?: () => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForConnectionNotice);

  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (online && !error) return null;
  return (
    <div className={uiClass('connection-notice ' + appearance.notice)} role="status">
      <WifiOff size={20} />
      <p>{cached ? uiText.text_6c3f309202ba : uiText.text_e295c9d4fa1a}</p>
      {onRetry && (
        <button
          type="button"
          disabled={!online}
          aria-label={uiText.text_3e76fdc3cf0b}
          onClick={onRetry}
        >
          <RefreshCw size={19} />
        </button>
      )}
    </div>
  );
}
