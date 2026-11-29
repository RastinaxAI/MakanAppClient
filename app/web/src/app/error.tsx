'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import { Button } from '@/components/ui/button';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForError = {
  text_698302cf1af6: defaultInterfaceCopy.text_698302cf1af6,
  text_9d597bedb5fd: defaultInterfaceCopy.text_9d597bedb5fd,
  text_be9b8b4f2b98: defaultInterfaceCopy.text_be9b8b4f2b98,
};

export default function Error({ reset }: { reset: () => void }) {
  const uiText = useInterfaceCopy(interfaceCopyForError);

  return (
    <div className={uiClass('bootstrap state')} role="alert" data-app-render-error>
      <h1>{uiText.text_698302cf1af6}</h1>
      <p>{uiText.text_9d597bedb5fd}</p>
      <Button onClick={reset}>{uiText.text_be9b8b4f2b98}</Button>
    </div>
  );
}
