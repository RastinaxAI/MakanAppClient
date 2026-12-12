'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useI18n } from '@/content/i18n';
import { dismissJalaliPickerWithin } from '@/lib/jalali-picker-state';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { FigmaIcon } from './figma-icon';
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
import { Button } from './button';
import { BrandMark } from './brand';
import s from './dialog.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForDialogContent = {
  text_ac2d64a54b28: defaultInterfaceCopy.text_ac2d64a54b28,
  loginPresentation: defaultInterfaceCopy.loginPresentation,
};

const dialogClass = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((name) => [name, s[name] ?? ''])
    .join(' ');
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const WorkspaceDialogContainer = createContext<HTMLElement | null>(null);
/** Feature-owned portal styling follows React context without changing other routes. */
export const DialogStyleContext = createContext<{
  content: string;
  overlay: string;
  style?: CSSProperties;
}>({ content: '', overlay: '' });
export function DialogHero({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <section className={uiClass(dialogClass('v5-dialog-hero'))}>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </section>
  );
}
const DialogFormAction = createContext<((action: ReactNode) => void) | null>(null);
export function useDialogFormAction(action: ReactNode, enabled = true) {
  const publish = useContext(DialogFormAction);
  useEffect(() => {
    if (!enabled || !publish) return;
    publish(action);
    return () => publish(undefined);
  }, [publish, action, enabled]);
  return enabled && !!publish;
}
export function DialogContent({
  title,
  description,
  descriptionHidden = false,
  children,
  side = false,
  onCloseAutoFocus,
  onOpenAutoFocus,
  className = '',
  scenario,
  footer,
  closeIcon,
  variant = 'default',
  portalContainer,
}: {
  title: string;
  description?: string;
  descriptionHidden?: boolean;
  children: React.ReactNode;
  side?: boolean;
  onCloseAutoFocus?: React.ComponentProps<typeof DialogPrimitive.Content>['onCloseAutoFocus'];
  onOpenAutoFocus?: React.ComponentProps<typeof DialogPrimitive.Content>['onOpenAutoFocus'];
  className?: string;
  scenario?: string;
  footer?: ReactNode;
  closeIcon?: ReactNode;
  variant?: 'default' | 'section-menu' | 'action-card' | 'workspace-page' | 'confirmation-card';
  portalContainer?: HTMLElement | null;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForDialogContent);

  const { direction, t: copy } = useI18n();
  const featureStyle = useContext(DialogStyleContext);
  const workspace = useContext(WorkspaceDialogContainer);
  const host = portalContainer ?? (variant === 'workspace-page' ? workspace : undefined);
  const sectionMenu = variant === 'section-menu';
  const content = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const openedAt = useRef('');
  const [componentActions, setComponentActions] = useState<ReactNode>();
  const generatedFormId = 'dialog-form-' + useId();
  type ChildProps = {
    className?: string;
    children?: ReactNode;
    id?: string;
    asChild?: boolean;
    form?: string;
  };
  const actions: ReactNode[] = [];
  const isActions = (node: ReactNode) =>
    isValidElement<ChildProps>(node) &&
    (node.props.className?.split(/\s+/).includes('confirm-actions') ||
      Object.hasOwn(node.props, 'data-dialog-actions'));
  function bindForm(node: ReactNode, form: string): ReactNode {
    if (!isValidElement<ChildProps>(node)) return node;
    return cloneElement(node, {
      ...((node.type === 'button' || node.type === Button) && !node.props.asChild ? { form } : {}),
      ...(node.props.children
        ? { children: Children.map(node.props.children, (child) => bindForm(child, form)) }
        : {}),
    });
  }
  const body = Children.map(children, (node) => {
    if (isActions(node)) {
      actions.push(node);
      return null;
    }
    if (isValidElement<ChildProps>(node) && node.type === 'form') {
      const form = node.props.id || generatedFormId;
      let extracted = false;
      const fields = Children.map(node.props.children, (child) => {
        if (!isActions(child)) return child;
        extracted = true;
        actions.push(bindForm(child, form));
        return null;
      });
      if (extracted) return cloneElement(node, { id: form, children: fields });
    }
    return node;
  });
  return (
    <DialogPrimitive.Portal container={host}>
      {variant !== 'workspace-page' && (
        <DialogPrimitive.Overlay
          style={featureStyle.style}
          className={uiClass(
            dialogClass('dialog-overlay'),
            featureStyle.overlay,
            variant === 'confirmation-card' && s.confirmationBackdrop,
          )}
        />
      )}
      <DialogPrimitive.Content
        style={featureStyle.style}
        ref={content}
        dir={direction}
        data-v4-sheet
        data-design-scenario={scenario}
        data-workspace-page={variant === 'workspace-page' || undefined}
        className={uiClass(
          dialogClass(`dialog-content ${side ? 'sheet-content' : ''} ${className}`),
          sectionMenu && s.sectionSheet,
          variant === 'action-card' && s.actionCard,
          variant === 'confirmation-card' && s.confirmationCard,
          variant === 'workspace-page' && s.workspacePage,
          featureStyle.content,
        )}
        onOpenAutoFocus={(event) => {
          openedAt.current = window.location.pathname + window.location.search;
          returnFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          // A menu link may finish navigating before Radix restores focus.
          // Preserve the new page's heading instead of focusing the old trigger.
          if (
            !event.defaultPrevented &&
            openedAt.current !== window.location.pathname + window.location.search
          ) {
            event.preventDefault();
            if (!document.querySelector('[role="dialog"][data-state="open"]')) {
              const heading = [...document.querySelectorAll<HTMLElement>('main h1[tabindex]')].find(
                (node) => node.getBoundingClientRect().height > 0,
              );
              heading?.focus({ preventScroll: true });
            }
            return;
          }
          const previous = returnFocus.current;
          if (
            !event.defaultPrevented &&
            previous?.isConnected &&
            previous !== document.body &&
            previous.getBoundingClientRect().height
          ) {
            event.preventDefault();
            previous.focus();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (dismissJalaliPickerWithin(content.current)) event.preventDefault();
        }}
      >
        <div
          className={uiClass(dialogClass('dialog-heading'))}
          data-section-drawer-heading={sectionMenu || undefined}
        >
          {sectionMenu && (
            <div className={s.sectionBrandMark} aria-hidden="true">
              <BrandMark size={48} />
            </div>
          )}
          <div className={sectionMenu ? s.sectionTitle : undefined}>
            {sectionMenu && <p className={s.sectionBrandName}>{uiText.loginPresentation.name}</p>}
            <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
          </div>
          {variant !== 'action-card' && variant !== 'confirmation-card' && (
            <DialogPrimitive.Close asChild>
              <Button
                className={s.close}
                aria-label={copy(variant === 'workspace-page' ? 'common.back' : 'common.close')}
                size="icon"
                variant="secondary"
              >
                {closeIcon ?? (
                  <FigmaIcon name={variant === 'workspace-page' ? 'chevron-right' : 'close'} />
                )}
              </Button>
            </DialogPrimitive.Close>
          )}
        </div>
        <div className={uiClass(dialogClass('dialog-body'))}>
          <DialogPrimitive.Description
            className={uiClass(
              description && !descriptionHidden ? dialogClass('dialog-description') : 'sr-only',
            )}
          >
            {description ?? uiText.text_ac2d64a54b28}
          </DialogPrimitive.Description>
          <DialogFormAction.Provider value={setComponentActions}>{body}</DialogFormAction.Provider>
        </div>
        {(footer || componentActions || actions.length > 0) && (
          <footer className={uiClass(dialogClass('dialog-actions'))}>
            {footer || componentActions || actions}
          </footer>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
