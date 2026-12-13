import { useEffect, useRef, useState } from 'react';
import { Button } from './button';
import { Command } from './command';
import { MagnifyingGlassIcon } from './icons';
import { Modal } from './modal';

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: { title?: string };
}

interface PagefindSearchResponse {
  results: Array<{ id: string; data: () => Promise<PagefindResultData> }>;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (query: string, opts?: { filters?: Record<string, string> }) => Promise<PagefindSearchResponse>;
}

export interface SearchModalProps {
  version: string;
  compact?: boolean;
}

export function SearchModal({ version, compact = false }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResultData[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'unavailable'>('idle');
  const pfRef = useRef<PagefindModule | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === '/' && !inEditable && !openRef.current) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;

    async function run() {
      const q = query.trim();
      if (!q) {
        setResults([]);
        setStatus('idle');
        return;
      }
      setStatus('loading');
      try {
        if (!pfRef.current) {
          const path = '/pagefind/pagefind.js';
          const mod = (await import(/* @vite-ignore */ path)) as PagefindModule;
          if (mod.init) await mod.init();
          pfRef.current = mod;
        }
        const res = await pfRef.current.search(q, { filters: { version } });
        const loaded = await Promise.all(res.results.slice(0, 10).map((r) => r.data()));
        if (active) {
          setResults(loaded);
          setStatus('idle');
        }
      } catch {
        if (active) setStatus('unavailable');
      }
    }

    const timer = setTimeout(run, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query, version]);

  const trigger = (
    <Button variant="unstyled" className={compact ? 'search-trigger compact' : 'search-trigger'} aria-label="Search documentation">
      <MagnifyingGlassIcon />
      {!compact && <span className="search-placeholder">Search docs</span>}
      <kbd aria-hidden="true">⌘K</kbd>
    </Button>
  );

  return (
    <Modal trigger={trigger} open={open} onOpenChange={setOpen}>
      <Modal.Title className="sr-only">Search documentation</Modal.Title>
      <Command shouldFilter={false}>
        <div className="search-head">
          <MagnifyingGlassIcon size={14} />
          <Command.Input value={query} onValueChange={setQuery} placeholder={`Search Capstan ${version} docs...`} />
          <span className="search-ver">{version}</span>
        </div>

        <Command.List>
          {status === 'unavailable' && <div className="search-empty">Run bun run build once to generate the Pagefind search index.</div>}
          {status === 'loading' && <div className="search-empty">Searching...</div>}
          {status === 'idle' && query.trim() !== '' && results.length === 0 && (
            <Command.Empty>No matches for "{query.trim()}".</Command.Empty>
          )}
          {status === 'idle' && query.trim() === '' && (
            <div className="search-empty">Type to search guides, rules, commands, and assertions.</div>
          )}
          {results.map((item) => (
            <Command.Item
              key={item.url}
              value={item.url}
              onSelect={() => {
                setOpen(false);
                window.location.href = item.url;
              }}
            >
              <span className="search-item-title">{item.meta?.title || item.url}</span>
              <span className="search-item-excerpt" dangerouslySetInnerHTML={{ __html: item.excerpt }} />
            </Command.Item>
          ))}
        </Command.List>

        <div className="search-footer">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </Command>
    </Modal>
  );
}
