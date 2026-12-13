const resetTimers = new WeakMap<HTMLButtonElement, number>();
const defaultLabels = new WeakMap<HTMLButtonElement, string>();

function markCopied(button: HTMLButtonElement): void {
  const isTextButton = button.dataset.icon === undefined;
  if (isTextButton && !defaultLabels.has(button)) {
    defaultLabels.set(button, button.textContent ?? 'Copy');
  }

  button.classList.add('copied');
  if (isTextButton) {
    button.textContent = 'Copied';
  }

  const prevTimer = resetTimers.get(button);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }

  const timer = window.setTimeout(() => {
    button.classList.remove('copied');
    if (isTextButton) {
      const label = defaultLabels.get(button);
      if (label !== undefined) {
        button.textContent = label;
      }
    }
    resetTimers.delete(button);
  }, 1500);

  resetTimers.set(button, timer);
}

document.addEventListener('click', (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const copyButton = target.closest('button.copy[data-copy]');
  if (!(copyButton instanceof HTMLButtonElement)) return;

  const code = copyButton.dataset.copy;
  if (code === undefined) return;

  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(code).then(
    () => markCopied(copyButton),
    () => {},
  );
});
