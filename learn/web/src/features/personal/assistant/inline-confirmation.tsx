'use client';

import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/content/i18n';
import s from './workspace.module.css';

export function AssistantConfirmation({
  title,
  description,
  confirm,
  cancel,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirm: string;
  cancel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <section className={s.inlineConfirmation} aria-labelledby={id} data-assistant-confirmation>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      <div>
        <Button
          variant="outline"
          ref={(node) => {
            node?.focus();
          }}
          onClick={onCancel}
        >
          {cancel ?? t('assistantRoutes.continueEditing')}
        </Button>
        <Button onClick={onConfirm}>{confirm}</Button>
      </div>
    </section>
  );
}

export function AssistantResetAction({
  title,
  description,
  label,
  disabled,
  onReset,
}: {
  title: string;
  description: string;
  label: string;
  disabled?: boolean;
  onReset: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        ref={trigger}
        disabled={disabled}
        variant="outline"
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
      {confirming && (
        <AssistantConfirmation
          title={title}
          description={description}
          confirm={label}
          onCancel={() => {
            setConfirming(false);
            trigger.current?.focus({ preventScroll: true });
          }}
          onConfirm={() => {
            setConfirming(false);
            onReset();
          }}
        />
      )}
    </>
  );
}
