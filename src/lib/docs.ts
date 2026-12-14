import rawNav from '../data/docs-nav.json';

export interface NavPage {
  slug: string;
  title: string;
  group: string;
  order: number;
}

export interface NavGroup {
  name: string;
  pages: NavPage[];
}

export interface DocsNav {
  defaultVersion: string;
  versions: string[];
  groupsByVersion: Record<string, NavGroup[]>;
}

export const docsNav: DocsNav = rawNav;

export function getNavGroups(version = docsNav.defaultVersion): NavGroup[] {
  return docsNav.groupsByVersion[version] ?? docsNav.groupsByVersion[docsNav.defaultVersion] ?? [];
}

export function docUrl(slug: string, version = docsNav.defaultVersion, hash?: string): string {
  return `/docs/${version}/${slug}/${hash ? `#${hash}` : ''}`;
}

const BLOCK_START = /^(#|```|~~~|>|\||<|:::|import\s|export\s|[-*+]\s|\d+[.)]\s|\s{4}|\t|---|\[[^\]]+\]:)/;
const MAX_DESCRIPTION = 160;
const MIN_DESCRIPTION = 50;
const DOT = '\u0001';

function stripMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`+([^`]*)`+/g, (_, code: string) => code.replace(/\./g, DOT))
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstParagraph(body: string): string {
  const lines = body.split('\n');
  let fence: string | null = null;
  let current: string[] = [];

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fence) {
      if (fenceMatch && fenceMatch[1].startsWith(fence[0])) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      current = [];
      continue;
    }
    if (line.trim() === '') {
      if (current.length > 0) return current.join(' ');
      continue;
    }
    if (BLOCK_START.test(line)) {
      if (current.length > 0) return current.join(' ');
      continue;
    }
    current.push(line.trim());
  }

  return current.join(' ');
}

function truncate(text: string): string {
  const cut = text.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.-]+$/, '')}…`;
}

export function describeDoc(body: string | undefined, fallback: string): string {
  const text = stripMarkdown(firstParagraph(body ?? ''));
  if (!text) return fallback;

  const sentences = (text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [text]).map((sentence) =>
    sentence.replaceAll(DOT, '.').trim(),
  );
  let result = sentences[0];

  if (result.length > MAX_DESCRIPTION) return truncate(result);

  for (const sentence of sentences.slice(1)) {
    const next = `${result} ${sentence}`;
    if (next.length > MAX_DESCRIPTION) {
      return result.length < MIN_DESCRIPTION ? truncate(next) : result;
    }
    result = next;
  }

  return result;
}
