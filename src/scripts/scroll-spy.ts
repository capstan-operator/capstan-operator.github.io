export interface ScrollSpyOptions {
  linkSelector: string;
  attr: string;
  rootMargin: string;
  targetSelector?: string;
}

export function initScrollSpy({ linkSelector, attr, rootMargin, targetSelector }: ScrollSpyOptions): void {
  const links = new Map<string, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>(linkSelector).forEach((anchor) => {
    const key = anchor.getAttribute(attr);
    if (key) {
      links.set(key, anchor);
    }
  });

  if (links.size === 0 || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeLink = links.get(entry.target.id);
        if (!activeLink) continue;
        links.forEach((link) => link.classList.remove('active'));
        activeLink.classList.add('active');
      }
    },
    { rootMargin },
  );

  if (targetSelector) {
    document.querySelectorAll(targetSelector).forEach((el) => observer.observe(el));
    return;
  }

  links.forEach((_, id) => {
    const target = document.getElementById(id);
    if (target) observer.observe(target);
  });
}
