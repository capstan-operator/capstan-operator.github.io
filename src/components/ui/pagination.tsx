import type { ReactNode } from 'react';
import { ArrowMorphIcon } from './icons';

export interface PaginationLink {
  href: string;
  title: ReactNode;
}

export interface PaginationProps {
  previous?: PaginationLink | null;
  next?: PaginationLink | null;
}

export function Pagination({ previous, next }: PaginationProps) {
  return (
    <nav className="pager" aria-label="Pages" data-pagefind-ignore>
      {previous ? (
        <a className="prev" href={previous.href}>
          <span className="pager-label">
            <ArrowMorphIcon className="pager-arrow flip" size={14} />
            Previous
          </span>
          <span className="pager-title">{previous.title}</span>
        </a>
      ) : (
        <span></span>
      )}
      {next && (
        <a className="next" href={next.href}>
          <span className="pager-label">
            Next
            <ArrowMorphIcon className="pager-arrow" size={14} />
          </span>
          <span className="pager-title">{next.title}</span>
        </a>
      )}
    </nav>
  );
}
