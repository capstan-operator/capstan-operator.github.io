import type { ReactElement } from 'react';
import { docUrl, type NavGroup } from '../../lib/docs';
import { Navlist } from './navlist';

export interface DocsNavlistProps {
  groups: NavGroup[];
  version: string;
  activeSlug: string;
  className?: string;
  render?: ReactElement;
  onNavigate?: () => void;
}

export function DocsNavlist({ groups, version, activeSlug, className, render, onNavigate }: DocsNavlistProps) {
  return (
    <Navlist className={className} render={render}>
      {groups.map((group) => (
        <Navlist.Group key={group.name} heading={group.name}>
          {group.pages.map((page) => (
            <Navlist.Item key={page.slug} href={docUrl(page.slug, version)} current={page.slug === activeSlug} onClick={onNavigate}>
              {page.title}
            </Navlist.Item>
          ))}
        </Navlist.Group>
      ))}
    </Navlist>
  );
}
