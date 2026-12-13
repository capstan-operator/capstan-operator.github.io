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
