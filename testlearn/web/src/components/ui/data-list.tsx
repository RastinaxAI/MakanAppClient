'use client';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { cloneElement, isValidElement, useId, type ReactNode, type ReactElement } from 'react';
import { Check } from '@/components/ui/icons';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import fieldStyles from './field.module.css';
import { FigmaIcon } from '@/components/ui/figma-icon';

/** A semantic introduction used by class, session and help details. */
export function DataHero({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Card variant="hero" className={uiClass('v5-hero')}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </Card>
  );
}

export function DataList({
  children,
  variant = 'grouped',
  className,
}: {
  children: ReactNode;
  variant?: 'grouped' | 'separated' | 'connected';
  className?: string;
}) {
  return (
    <div
      className={uiClass(
        'v5-list list',
        variant === 'separated' && 'list-separated',
        variant === 'connected' && 'list-connected',
        className,
      )}
    >
      {children}
    </div>
  );
}
export function DataRow({
  title,
  description,
  icon,
  iconClassName = 'tile-icon',
  iconVariant = 'bare',
  copyAlignment = 'reference',
  end,
  endInteractive = true,
  href,
  onClick,
  ariaLabel,
  testId,
  disabled = false,
  pressed,
  showChevron = true,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  iconClassName?: string;
  iconVariant?: 'tile' | 'bare';
  copyAlignment?: 'reference' | 'identity';
  end?: ReactNode;
  /** A decorative status may remain inside the single row button. */
  endInteractive?: boolean;
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
  testId?: string;
  disabled?: boolean;
  pressed?: boolean;
  showChevron?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = ariaLabel && description ? descriptionId : undefined;
  const content = (
    <>
      {icon && (
        <span
          className={uiClass(
            iconClassName !== 'tile-icon'
              ? iconClassName
              : iconVariant === 'bare'
                ? 'v5-row-icon-bare'
                : iconClassName,
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className={uiClass('v5-row-copy grow')} data-copy-alignment={copyAlignment}>
        <strong>
          <bdi dir="auto">{title}</bdi>
        </strong>
        {description && <small id={describedBy}>{description}</small>}
      </span>
      {end ??
        (showChevron && (href || onClick) && (
          <span className={uiClass('chev')}>
            <FigmaIcon name="row-chevron" size={18} />
          </span>
        ))}
    </>
  );
  if (onClick && end && endInteractive)
    return (
      <div
        className={uiClass('v5-row row')}
        data-testid={testId}
        data-density={description ? 'comfortable' : 'compact'}
      >
        <button
          className={uiClass('v5-row-main')}
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          disabled={disabled}
          aria-pressed={pressed}
        >
          {icon && (
            <span
              className={uiClass(
                iconClassName !== 'tile-icon'
                  ? iconClassName
                  : iconVariant === 'bare'
                    ? 'v5-row-icon-bare'
                    : iconClassName,
              )}
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <span className={uiClass('v5-row-copy grow')} data-copy-alignment={copyAlignment}>
            <strong>
              <bdi dir="auto">{title}</bdi>
            </strong>
            {description && <small id={describedBy}>{description}</small>}
          </span>
        </button>
        {end}
      </div>
    );
  return href ? (
    <Link
      className={uiClass('v5-row row')}
      href={href}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      data-testid={testId}
      data-density={description ? 'comfortable' : 'compact'}
    >
      {content}
    </Link>
  ) : onClick ? (
    <button
      className={uiClass('v5-row row')}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      data-testid={testId}
      data-density={description ? 'comfortable' : 'compact'}
      disabled={disabled}
      aria-pressed={pressed}
    >
      {content}
    </button>
  ) : (
    <div
      className={uiClass('v5-row row')}
      data-testid={testId}
      data-density={description ? 'comfortable' : 'compact'}
      aria-disabled={disabled || undefined}
    >
      {content}
    </div>
  );
}
/** A native, keyboard-operable switch with the same row geometry as V5 settings. */
export function DataSwitchRow({
  title,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  title: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <DataRow
      title={title}
      description={description && <span id={id + '-hint'}>{description}</span>}
      end={
        <label className={uiClass('v5-switch')} htmlFor={id}>
          <NativeInput
            id={id}
            type="checkbox"
            role="switch"
            aria-label={title}
            aria-describedby={description ? id + '-hint' : undefined}
            checked={checked}
            disabled={disabled}
            onChange={(event) => onCheckedChange(event.target.checked)}
          />
        </label>
      }
    />
  );
}
export function DataNote({ children, tone }: { children: ReactNode; tone?: 'warning' }) {
  return (
    <div className={`${uiClass('v5-note')} alert`} data-tone={tone}>
      {tone === 'warning' ? (
        <span data-note-icon>
          <FigmaIcon name="alert-triangle" size={18} />
        </span>
      ) : (
        <span data-note-icon>
          <FigmaIcon name="check" size={21} monochrome />
        </span>
      )}
      <p>{children}</p>
    </div>
  );
}
export function DataCheckLine({
  label,
  checked,
  onCheckedChange,
  disabled,
  required,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <label className={uiClass('checkline v5-native-checkline')}>
      <NativeInput
        type="checkbox"
        className={uiClass('v5-checkline-control')}
        required={required}
        disabled={disabled}
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
      <span className={uiClass(`checkbox${checked ? ' checked' : ''}`)} aria-hidden="true">
        {checked && <Check size={15} />}
      </span>
      <span>{label}</span>
    </label>
  );
}
export function DataField({
  label,
  children,
  hint,
  hintPlacement = 'below',
  error,
}: {
  label: string;
  children: ReactNode;
  hint?: ReactNode;
  hintPlacement?: 'below' | 'label';
  error?: string;
  /** Optional readable value for a custom control in the page's context panel. */
  summaryValue?: string;
}) {
  const generated = useId();
  const child = isValidElement(children)
    ? (children as ReactElement<{
        id?: string;
        'aria-describedby'?: string;
        'aria-label'?: string;
        'aria-invalid'?: boolean;
        'aria-required'?: boolean | 'true' | 'false';
        required?: boolean;
        disabled?: boolean;
      }>)
    : null;
  const id = child?.props.id ?? generated;
  const heading = (
    <label htmlFor={id}>
      {label}
      {(child?.props.required ||
        child?.props['aria-required'] === true ||
        child?.props['aria-required'] === 'true') && <span aria-hidden="true"> *</span>}
    </label>
  );
  return (
    <div className={uiClass('v5-field field')} data-disabled={child?.props.disabled || undefined}>
      {hintPlacement === 'label' ? (
        <div className={fieldStyles.fieldHeading}>
          {heading}
          {hint && <small id={id + '-hint'}>{hint}</small>}
        </div>
      ) : (
        heading
      )}
      {child
        ? cloneElement(child, {
            id,
            ...(child.props.required ||
            child.props['aria-required'] === true ||
            child.props['aria-required'] === 'true'
              ? { 'aria-label': child.props['aria-label'] ?? label }
              : {}),
            'aria-describedby':
              [child.props['aria-describedby'], hint && id + '-hint', error && id + '-error']
                .filter(Boolean)
                .join(' ') || undefined,
            ...(error ? { 'aria-invalid': true } : {}),
          })
        : children}
      {hint && hintPlacement === 'below' && <small id={id + '-hint'}>{hint}</small>}
      {error && (
        <small id={id + '-error'} className={uiClass('field-error')} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
