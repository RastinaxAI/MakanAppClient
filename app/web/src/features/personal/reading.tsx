'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useEffect, useId, useMemo, useState } from 'react';

import { DataHero, DataList, DataSwitchRow } from '@/components/ui/data-list';
import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import { useSceneFormAction, useSceneContextSummary } from '@/components/layout/page-slots';
import { applyReadingPreference } from '@/lib/reading-preference';
import { useI18n } from '@/content/i18n';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForReadingOptions = {
  v4Text: defaultInterfaceCopy.v4Text,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForReadingSettings1 = { v4Text: defaultInterfaceCopy.v4Text };

export function ReadingOptions() {
  const { v5Product: v5, v6Ui, v4Text: t } = useInterfaceCopy(interfaceCopyForReadingOptions);
  const { t: copy } = useI18n();
  const [large, setLarge] = useState(false);

  const formId = useId();
  const [reduce, setReduce] = useState(false);
  const [error, setError] = useState(''),
    [saved, setSaved] = useState(false);
  const action = useMemo(
    () => (
      <Button type="submit" form={formId}>
        {v5.saveReading}
      </Button>
    ),
    [formId, v5.saveReading],
  );
  const lifted = useSceneFormAction(action);
  useSceneContextSummary([
    { label: v6Ui.textSize, value: copy(large ? 'profile.largeText' : 'profile.defaultText') },
    { label: t.reduceMotion, value: reduce ? v5.preferenceOn : v5.preferenceOff },
  ]);
  useEffect(() => {
    applyReadingPreference();
    setReduce(document.documentElement.dataset.motion === 'reduce');
    setLarge(document.documentElement.dataset.reading === 'large');
  }, []);
  function changeMotion(value: boolean) {
    setSaved(false);
    try {
      localStorage.setItem('makan-motion', value ? 'reduce' : 'system');
      applyReadingPreference();
      setError('');
      return true;
    } catch {
      setError(v5.readingStorageError);
      return false;
    }
  }
  return (
    <form
      id={formId}
      aria-label={t.reading}
      data-v4-view="MK-340"
      onSubmit={(event) => {
        event.preventDefault();
        if (changeMotion(reduce)) setSaved(true);
      }}
    >
      <DataList>
        <DataSwitchRow
          title={copy('profile.largeText')}
          description={copy('profile.textSizeHint')}
          checked={large}
          onCheckedChange={(value) => {
            try {
              localStorage.setItem('makan-reading', value ? 'large' : 'standard');
              applyReadingPreference();
              setLarge(value);
              setSaved(false);
            } catch {
              setError(v5.readingStorageError);
            }
          }}
        />
        <DataSwitchRow
          title={t.reduceMotion}
          description={v5.readingMotionHint}
          checked={reduce}
          onCheckedChange={(checked) => {
            if (changeMotion(checked)) setReduce(checked);
          }}
        />
      </DataList>
      <DataHero title={v5.readingPreview}>{v5.readingPreviewText}</DataHero>
      {saved && <p role="status">{v5.readingSaved}</p>}
      {error && (
        <p role="alert" className={uiClass('field-error')}>
          {error}
        </p>
      )}
      {!lifted && action}
    </form>
  );
}

export function ReadingSettings() {
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForReadingSettings1);

  return (
    <ProductPage id="MK-340" title={t.reading} back="/personal/settings">
      <ReadingOptions />
    </ProductPage>
  );
}
