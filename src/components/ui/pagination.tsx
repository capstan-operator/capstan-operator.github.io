import type { ReactNode } from 'react';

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
          <span className="pager-label">← Previous</span>
          <span className="pager-title">{previous.title}</span>
        </a>
      ) : (
        <span></span>
      )}
      {next && (
        <a className="next" href={next.href}>
          <span className="pager-label">Next →</span>
          <span className="pager-title">{next.title}</span>
        </a>
      )}
    </nav>
  );
}
