import type { ComponentProps, ReactElement, ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cx } from './utils';

export interface ModalProps {
  trigger?: ReactElement;
  flyout?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}

function ModalTitle(props: ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title {...props} />;
}

function ModalClose({ children }: { children: ReactElement }) {
  return <Dialog.Close asChild>{children}</Dialog.Close>;
}

export function Modal({ trigger, flyout = false, open, defaultOpen, onOpenChange, className, children }: ModalProps) {
  return (
    <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="search-overlay" />
        <Dialog.Content className={cx(flyout ? 'drawer-panel' : 'search-dialog', className)} aria-describedby={undefined}>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

Modal.Title = ModalTitle;
Modal.Close = ModalClose;
export { ModalTitle, ModalClose };
