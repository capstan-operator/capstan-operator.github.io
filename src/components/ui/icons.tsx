import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function sized({ size, ...props }: IconProps, fallback: number): SVGProps<SVGSVGElement> {
  return { width: size ?? fallback, height: size ?? fallback, 'aria-hidden': true, ...props };
}

export function CapstanIcon(props: IconProps) {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" {...sized(props, 25)}>
      <g className="capstan-mark" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 3.6L26 8.6L16 13.6L6 8.6Z" />
        <path d="M6 8.6v3.4L16 17l10-5V8.6" />
        <path d="M9.8 13.9c2 2.4 2 5.4 0 7.8M22.2 13.9c-2 2.4-2 5.4 0 7.8" />
        <path d="M16 13.6v15.4" />
        <path d="M9.8 19.1L6 21l10 5 10-5-3.8-1.9" />
        <path d="M6 21v3l10 5 10-5v-3" />
      </g>
    </svg>
  );
}

export function CodeIcon(props: IconProps) {
  return (
    <svg className="code-icon" viewBox="0 0 16 16" {...sized(props, 13)}>
      <path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8M9 2.8l-2 10.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg className="ico-copy" viewBox="0 0 16 16" {...sized(props, 14)}>
      <rect x="5" y="5" width="8.5" height="8.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M11 5V3.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg className="ico-check" viewBox="0 0 16 16" {...sized(props, 14)}>
      <path d="M3.2 8.4l3 3 6.6-6.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg className="icon-sun" viewBox="0 0 16 16" {...sized(props, 15)}>
      <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg className="icon-moon" viewBox="0 0 16 16" {...sized(props, 15)}>
      <path d="M13.2 10.2A5.5 5.5 0 0 1 5.8 2.8a5.5 5.5 0 1 0 7.4 7.4z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 12" {...sized(props, 10)}>
      <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MagnifyingGlassIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" {...sized(props, 13)}>
      <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
