import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cx } from './utils';

type Variant = 'default' | 'arrow' | 'skip';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  external?: boolean;
  children?: ReactNode;
}

export function Link({ variant = 'default', external = false, className, children, ...props }: LinkProps) {
  const classes = cx(variant === 'arrow' && 'doc-link', variant === 'skip' && 'skip', className);
  const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <a className={classes} {...externalProps} {...props}>
      {children}
      {variant === 'arrow' && (
        <>
          {' '}
          <span aria-hidden="true">›</span>
        </>
      )}
    </a>
  );
}
