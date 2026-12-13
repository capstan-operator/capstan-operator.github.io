import type { ReactNode } from 'react';
import { CodeIcon } from './icons';
import { CopyButton } from './copy-button';

export interface CodeWindowProps {
  title: string;
  code: string;
  children: ReactNode;
}

export function CodeWindow({ title, code, children }: CodeWindowProps) {
  return (
    <figure className="code">
      <figcaption>
        <span className="code-title">
          <CodeIcon />
          {title}
        </span>
        <CopyButton text={code} label="Copy code" />
      </figcaption>
      {children}
    </figure>
  );
}
