import type { ComponentProps } from 'react';
import { Command as Cmdk } from 'cmdk';
import { cx } from './utils';

export function Command({ className, ...props }: ComponentProps<typeof Cmdk>) {
  return <Cmdk className={cx('search-cmd', className)} {...props} />;
}

function CommandInput({ className, ...props }: ComponentProps<typeof Cmdk.Input>) {
  return <Cmdk.Input className={cx('search-input', className)} {...props} />;
}

function CommandList({ className, ...props }: ComponentProps<typeof Cmdk.List>) {
  return <Cmdk.List className={cx('search-list', className)} {...props} />;
}

function CommandItem({ className, ...props }: ComponentProps<typeof Cmdk.Item>) {
  return <Cmdk.Item className={cx('search-item', className)} {...props} />;
}

function CommandEmpty({ className, ...props }: ComponentProps<typeof Cmdk.Empty>) {
  return <Cmdk.Empty className={cx('search-empty', className)} {...props} />;
}

Command.Input = CommandInput;
Command.List = CommandList;
Command.Item = CommandItem;
Command.Empty = CommandEmpty;
export { CommandInput, CommandList, CommandItem, CommandEmpty };
