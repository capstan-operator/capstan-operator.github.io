import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { CapstanIcon } from './icons';
import { cx } from './utils';

export interface BrandProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  name: string;
  logo?: ReactNode;
}

export function Brand({ name, logo = <CapstanIcon />, href = '/', className, ...props }: BrandProps) {
  return (
    <a className={cx('logo', className)} href={href} {...props}>
      {logo}
      <span className="logo-word">{name}</span>
    </a>
  );
}
