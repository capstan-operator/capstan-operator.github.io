const resetTimers = new WeakMap<HTMLButtonElement, number>();

function markCopied(button: HTMLButtonElement): void {
  button.classList.add('copied');

  const prevTimer = resetTimers.get(button);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }

  const timer = window.setTimeout(() => {
    button.classList.remove('copied');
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
