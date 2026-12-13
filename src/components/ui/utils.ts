import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';

export type ClassValue = string | false | null | undefined;

export function cx(...values: ClassValue[]): string | undefined {
  const joined = values.filter(Boolean).join(' ');
  return joined === '' ? undefined : joined;
}

export type Render = ReactElement | ((props: Record<string, unknown>) => ReactNode);

export function renderWith(render: Render | undefined, fallback: ReactElement, props: Record<string, unknown>): ReactNode {
  if (render === undefined) return cloneElement(fallback, props);
  if (typeof render === 'function') return render(props);
  if (!isValidElement(render)) return cloneElement(fallback, props);
  return cloneElement(render, props);
}
