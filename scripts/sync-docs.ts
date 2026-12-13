import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DocsNav, NavGroup, NavPage } from '../src/lib/docs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_SOURCE = resolve(ROOT, process.env.CAPSTAN_DOCS_DIR || '../framework/docs');
const VERSION = process.env.CAPSTAN_DOCS_VERSION || '0.x';
const OUT_DIR = join(ROOT, 'src/content/docs', VERSION);
const NAV_OUT = join(ROOT, 'src/data/docs-nav.json');

const GROUP_RE = /^- ## (.+)$/;
const PAGE_RE = /^\s+- \[(.+)\]\((.+)\.md\)$/;
const TOC_LINE_RE = /^\s*- \[.+\]\(#.+\)$/;
const ANCHOR_LINE_RE = /^<a name="[^"]+"><\/a>$/;

function readNavIndex(sourceDir: string): NavGroup[] {
  const raw = readFileSync(join(sourceDir, 'documentation.md'), 'utf8');
  const groups: NavGroup[] = [];
  let order = 0;

  for (const line of raw.split('\n')) {
    const groupMatch = line.match(GROUP_RE);
    if (groupMatch) {
      groups.push({ name: groupMatch[1].trim(), pages: [] });
      continue;
    }
    const pageMatch = line.match(PAGE_RE);
    if (pageMatch && groups.length > 0) {
      const group = groups[groups.length - 1];
      group.pages.push({
        title: pageMatch[1].trim(),
        slug: pageMatch[2].trim(),
        group: group.name,
        order: order++,
      });
    }
  }
  return groups;
}

function stripLeadingHeadingAndTOC(src: string): string {
  const lines = src.split('\n');
  const out: string[] = [];
  let inHead = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line.startsWith('# ')) continue;
    if (inHead && (TOC_LINE_RE.test(line) || line.trim() === '')) continue;
    inHead = false;
    if (ANCHOR_LINE_RE.test(line.trim())) continue;
    out.push(line);
  }
  return out.join('\n');
}

function formatFrontmatter(page: NavPage, version: string): string {
  return [
    '---',
    `title: ${JSON.stringify(page.title)}`,
    `group: ${JSON.stringify(page.group)}`,
    `version: ${JSON.stringify(version)}`,
    `slug: ${JSON.stringify(page.slug)}`,
    `order: ${page.order}`,
    '---',
    '',
  ].join('\n');
}

const groups = readNavIndex(DOCS_SOURCE);

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(dirname(NAV_OUT), { recursive: true });

let count = 0;
for (const group of groups) {
  for (const page of group.pages) {
    const raw = readFileSync(join(DOCS_SOURCE, `${page.slug}.md`), 'utf8');
    const body = stripLeadingHeadingAndTOC(raw);
    writeFileSync(join(OUT_DIR, `${page.slug}.md`), formatFrontmatter(page, VERSION) + body);
    count++;
  }
}

const nav: DocsNav = {
  defaultVersion: VERSION,
  versions: [VERSION],
  groupsByVersion: {
    [VERSION]: groups,
  },
};

writeFileSync(NAV_OUT, JSON.stringify(nav, null, 2) + '\n');

console.log(`synced ${count} docs pages (${VERSION}) from ${DOCS_SOURCE}`);
