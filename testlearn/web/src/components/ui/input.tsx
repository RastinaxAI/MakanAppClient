import type { ComponentProps, ReactNode } from 'react';
import { Search, X } from '@/components/ui/icons';
import { uiClass } from '@/components/ui/classes';
import * as uiText from '@/content/fa';
import s from './field.module.css';

/** Native controls preserve form registration, refs, validation and browser semantics. */
export function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return (
    <input
      {...props}
      type={type}
      className={uiClass(
        type === 'checkbox' || type === 'radio'
          ? s.choice
          : type === 'file'
            ? s.fileControl
            : s.control,
        className,
      )}
    />
  );
}
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select {...props} className={uiClass(s.control, s.select, className)} />;
}
/** Inline country prefix; the editable national number keeps native form semantics. */
export function PhoneField({
  className,
  prefix = '+98',
  ...props
}: ComponentProps<'input'> & { prefix?: string }) {
  return (
    <span className={s.phoneField} dir="ltr" data-ui="phone-field">
      <span className={s.phonePrefix} aria-hidden="true">
        {prefix}
      </span>
      <span className={s.phoneDivider} aria-hidden="true" />
      <Input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        {...props}
        dir="ltr"
        className={uiClass(s.phoneNumber, className)}
      />
    </span>
  );
}
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea {...props} className={uiClass(s.control, s.multiline, className)} />;
}

/** One native, autofill-compatible input; visual cells do not add focus stops. */
export function OtpField({
  className,
  digits = 6,
  displayValue,
  ...props
}: ComponentProps<'input'> & { digits?: number; displayValue?: string }) {
  const value = String(props.value ?? '');
  return (
    <span className={s.otpField} dir="ltr" data-ui="otp-field">
      <span className={s.otpCells} aria-hidden="true">
        {Array.from({ length: digits }, (_, index) => (
          <span key={index} data-active={index === value.length || undefined}>
            {(displayValue ?? value)[index] ?? '–'}
          </span>
        ))}
      </span>
      <input {...props} className={uiClass(s.otpControl, className)} maxLength={digits} dir="ltr" />
    </span>
  );
}
export function FieldGroup({ children }: { children: ReactNode }) {
  return (
    <div className={s.group} data-ui="field-group">
      {children}
    </div>
  );
}

/** Search owns its horizontal geometry independently of form labels and native field padding. */
export function SearchField({
  action,
  onClear,
  showEmptyClear = true,
  containerClassName,
  iconPosition = 'start',
  variant = 'default',
  ...props
}: ComponentProps<'input'> & {
  'aria-label': string;
  action?: ReactNode;
  onClear?: () => void;
  showEmptyClear?: boolean;
  containerClassName?: string;
  iconPosition?: 'start' | 'end';
  variant?: 'default' | 'scoped';
}) {
  const icon =
    action === undefined ? (
      <Search size={22} strokeWidth={variant === 'scoped' ? 1.7 : undefined} aria-hidden="true" />
    ) : (
      action
    );
  return (
    <div
      className={uiClass(s.search, variant === 'scoped' && s.scopedSearch, containerClassName)}
      data-ui="search"
    >
      {iconPosition === 'start' && icon}
      <Input {...props} className={uiClass(s.searchInput, props.className)} />
      {onClear && (!!props.value || showEmptyClear) && (
        <button
          type="button"
          className={s.searchClear}
          aria-label={uiText.text_35c84a68f506}
          disabled={props.disabled || !props.value}
          onClick={(event) => {
            onClear();
            event.currentTarget.parentElement?.querySelector('input')?.focus();
          }}
        >
          <X size={20} aria-hidden="true" />
        </button>
      )}
      {iconPosition === 'end' && icon}
    </div>
  );
}
