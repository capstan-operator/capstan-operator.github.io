import type { AnchorHTMLAttributes, HTMLAttributes } from 'react';
import { cx } from './utils';

export interface NavbarItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
}

function NavbarItem({ current = false, className, ...props }: NavbarItemProps) {
  return <a className={cx(current && 'active', className)} aria-current={current ? 'page' : undefined} {...props} />;
}

export function Navbar(props: HTMLAttributes<HTMLElement>) {
  return <nav {...props} />;
}

Navbar.Item = NavbarItem;
export { NavbarItem };
