import { docUrl } from '../../lib/docs';
import { ChevronDownIcon } from './icons';
import { Dropdown } from './dropdown';

export interface VersionMenuProps {
  version: string;
  versions: string[];
  defaultVersion: string;
  slug?: string;
}

export function VersionMenu({ version, versions, defaultVersion, slug = 'installation' }: VersionMenuProps) {
  return (
    <Dropdown>
      <Dropdown.Trigger aria-label={`Version ${version}`}>
        <span>{version}</span>
        <ChevronDownIcon />
      </Dropdown.Trigger>
      <Dropdown.Menu>
        {versions.map((v) => (
          <Dropdown.Item key={v} href={docUrl(slug, v)} current={v === version} suffix={v === defaultVersion ? 'current' : undefined}>
            {v}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
}
