import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon } from './icons';
import { cx } from './utils';

export interface CopyButtonProps {
  text: string;
  variant?: 'text' | 'icon';
  label?: string;
  className?: string;
}

const RESET_MS = 1500;

export function CopyButton({ text, variant = 'text', label = 'Copy code', className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), RESET_MS);
      },
      () => {},
    );
  };

  const isIcon = variant === 'icon';

  return (
    <button
      type="button"
      className={cx('copy', copied && 'copied', className)}
      data-icon={isIcon ? '' : undefined}
      aria-label={label}
      onClick={copy}
    >
      {isIcon ? (
        <>
          <CopyIcon />
          <CheckIcon />
        </>
      ) : (
        <span className="swap" aria-hidden="true">
          <span className="swap-from">Copy</span>
          <span className="swap-to">Copied</span>
        </span>
      )}
    </button>
  );
}
