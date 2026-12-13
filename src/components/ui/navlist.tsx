import type { AnchorHTMLAttributes, HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cx, renderWith } from './utils';

export interface NavlistProps extends HTMLAttributes<HTMLElement> {
  render?: ReactElement;
}

export interface NavlistGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading: ReactNode;
}

export interface NavlistItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
}

export function Navlist({ render, ...props }: NavlistProps) {
  return renderWith(render, <div />, props);
}

function NavlistGroup({ heading, className, children, ...props }: NavlistGroupProps) {
  return (
    <div className={cx('group', className)} {...props}>
      <p className="group-title">{heading}</p>
      <ul>{children}</ul>
    </div>
  );
}

function NavlistItem({ current = false, className, ...props }: NavlistItemProps) {
  return (
    <li>
      <a className={cx(current && 'active', className)} aria-current={current ? 'page' : undefined} {...props} />
    </li>
  );
}

Navlist.Group = NavlistGroup;
Navlist.Item = NavlistItem;
export { NavlistGroup, NavlistItem };
