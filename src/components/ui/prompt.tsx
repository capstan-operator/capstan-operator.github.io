import { CopyButton } from './copy-button';

export interface PromptProps {
  text: string;
}

export function Prompt({ text }: PromptProps) {
  return (
    <figure className="agent-prompt">
      <code>{text}</code>
      <CopyButton variant="icon" text={text} label="Copy prompt" />
    </figure>
  );
}
