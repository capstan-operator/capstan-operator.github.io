import { useEffect, useRef, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from './utils';

export function Dropdown({ className, children, ...props }: HTMLAttributes<HTMLDetailsElement>) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const node = ref.current;
      if (node && !node.contains(event.target as Node)) node.removeAttribute('open');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <details ref={ref} className={cx('ver-menu', className)} {...props}>
      {children}
    </details>
  );
}

function DropdownTrigger(props: HTMLAttributes<HTMLElement>) {
  return <summary {...props} />;
}

function DropdownMenu(props: HTMLAttributes<HTMLUListElement>) {
  return <ul role="menu" {...props} />;
}

export interface DropdownItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
  suffix?: ReactNode;
}

function DropdownItem({ current = false, suffix, className, children, ...props }: DropdownItemProps) {
  return (
    <li role="none">
      <a role="menuitemradio" aria-checked={current ? 'true' : 'false'} className={cx(current && 'active', className)} {...props}>
        <span>{children}</span>
        {suffix && <span className="ver-tag">{suffix}</span>}
      </a>
    </li>
  );
}

Dropdown.Trigger = DropdownTrigger;
Dropdown.Menu = DropdownMenu;
Dropdown.Item = DropdownItem;
export { DropdownTrigger, DropdownMenu, DropdownItem };
