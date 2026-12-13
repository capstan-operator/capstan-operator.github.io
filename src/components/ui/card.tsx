import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from './link';
import { cx } from './utils';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  eyebrow?: ReactNode;
  heading?: ReactNode;
  text?: ReactNode;
  proof?: ReactNode;
  link?: { href: string; label: ReactNode };
}

function CardRoot({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <article className={cx('pillar-card', className)} {...props}>
      {children}
    </article>
  );
}

function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('pillar-body', className)} {...props} />;
}

function CardEyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx('pillar-tag', className)} {...props} />;
}

function CardHeading({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={className} {...props} />;
}

function CardText(props: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} />;
}

function CardProof({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <code className={cx('pillar-proof', className)} {...props} />;
}

export function Card({ eyebrow, heading, text, proof, link, children, ...props }: CardProps) {
  return (
    <CardRoot {...props}>
      {children ?? (
        <CardBody>
          {eyebrow && <CardEyebrow>{eyebrow}</CardEyebrow>}
          {heading && <CardHeading>{heading}</CardHeading>}
          {text && <CardText>{text}</CardText>}
          {proof && <CardProof>{proof}</CardProof>}
          {link && (
            <Link variant="arrow" href={link.href}>
              {link.label}
            </Link>
          )}
        </CardBody>
      )}
    </CardRoot>
  );
}

Card.Body = CardBody;
Card.Eyebrow = CardEyebrow;
Card.Heading = CardHeading;
Card.Text = CardText;
Card.Proof = CardProof;
export { CardBody, CardEyebrow, CardHeading, CardText, CardProof };
