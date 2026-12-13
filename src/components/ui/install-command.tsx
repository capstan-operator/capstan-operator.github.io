import { CopyButton } from './copy-button';

export interface InstallCommandProps {
  command?: string;
  label?: string;
}

export function InstallCommand({ command = 'capstan new website-operator', label = 'Install command' }: InstallCommandProps) {
  return (
    <div className="cmd" role="region" aria-label={label}>
      <span className="prompt" aria-hidden="true">
        $
      </span>
      <code>{command}</code>
      <span className="cursor" aria-hidden="true"></span>
      <CopyButton variant="icon" text={command} label="Copy command" />
    </div>
  );
}
