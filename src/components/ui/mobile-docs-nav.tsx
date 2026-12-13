import { useState } from 'react';
import type { NavGroup } from '../../lib/docs';
import { Button } from './button';
import { DocsNavlist } from './docs-navlist';
import { Modal } from './modal';

export interface MobileDocsNavProps {
  groups: NavGroup[];
  version: string;
  activeSlug: string;
}

export function MobileDocsNav({ groups, version, activeSlug }: MobileDocsNavProps) {
  const [open, setOpen] = useState(false);

  const trigger = (
    <Button variant="unstyled" className="menu" aria-label="Open docs navigation">
      Menu
    </Button>
  );

  return (
    <Modal flyout trigger={trigger} open={open} onOpenChange={setOpen}>
      <div className="drawer-head">
        <Modal.Title className="drawer-title">Documentation ({version})</Modal.Title>
        <Modal.Close>
          <Button variant="unstyled" className="drawer-close" aria-label="Close navigation">
            Close
          </Button>
        </Modal.Close>
      </div>
      <DocsNavlist
        className="drawer-body"
        render={<nav aria-label="Documentation" />}
        groups={groups}
        version={version}
        activeSlug={activeSlug}
        onNavigate={() => setOpen(false)}
      />
    </Modal>
  );
}
