import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowMorphIcon } from './icons';
import { cx } from './utils';

type Variant = 'primary' | 'unstyled';
type Size = 'base' | 'sm';

interface ButtonOwnProps {
  variant?: Variant;
  size?: Size;
  iconTrailing?: 'arrow' | '↗';
  className?: string;
  children?: ReactNode;
}

export type ButtonProps = ButtonOwnProps &
  (
    | ({ href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonOwnProps>)
    | ({ href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps>)
  );

function variantClass(variant: Variant, size: Size): string | undefined {
  if (variant === 'unstyled') return undefined;
  return size === 'sm' ? 'btn-sm' : 'btn-primary';
}

export function Button({ variant = 'primary', size = 'base', iconTrailing, className, children, ...props }: ButtonProps) {
  const classes = cx(variantClass(variant, size), className);
  const content =
    iconTrailing === undefined ? (
      children
    ) : (
      <>
        <span>{children}</span>
        <span className="chev" aria-hidden="true">
          {iconTrailing === 'arrow' ? <ArrowMorphIcon size={16} /> : iconTrailing}
        </span>
      </>
    );

  if (props.href !== undefined) {
    return (
      <a className={classes} {...props}>
        {content}
      </a>
    );
  }

  const { type = 'button', ...rest } = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
}
