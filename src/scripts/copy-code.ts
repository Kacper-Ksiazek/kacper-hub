const RESET_MS = 1600;
const resetTimers = new WeakMap<HTMLButtonElement, number>();

function codeText(block: HTMLElement): string {
  const lines = [...block.querySelectorAll('.line')];
  if (lines.length > 0) return lines.map((line) => line.textContent ?? '').join('\n');
  const code = block.querySelector('code');
  return (code?.textContent ?? block.textContent ?? '').replace(/\n$/, '');
}

function flashCopied(button: HTMLButtonElement) {
  const idle = button.querySelector<HTMLElement>('.code-copy-idle');
  const done = button.querySelector<HTMLElement>('.code-copy-done');
  const pending = resetTimers.get(button);
  if (pending) window.clearTimeout(pending);
  button.classList.add('is-copied');
  button.setAttribute('aria-label', 'Copied');
  if (idle) idle.hidden = true;
  if (done) done.hidden = false;
  resetTimers.set(
    button,
    window.setTimeout(() => {
      button.classList.remove('is-copied');
      button.setAttribute('aria-label', 'Copy code');
      if (idle) idle.hidden = false;
      if (done) done.hidden = true;
    }, RESET_MS),
  );
}

/** Shiki languages that carry no information worth a label. */
const UNLABELED = new Set(['plaintext', 'text', 'txt', 'plain']);

function codeHead(block: HTMLPreElement, button: HTMLButtonElement): HTMLElement {
  const head = document.createElement('div');
  head.className = 'code-head';
  const language = block.dataset.language?.trim().toLowerCase() ?? '';
  const label = document.createElement('span');
  label.className = 'code-lang';
  label.textContent = UNLABELED.has(language) ? '' : language;
  head.append(label, button);
  return head;
}

function attach(block: HTMLPreElement, button: HTMLButtonElement) {
  const frame = document.createElement('div');
  frame.className = 'code-block';
  block.replaceWith(frame);
  frame.append(codeHead(block, button), block);
  button.addEventListener('click', async () => {
    const text = codeText(block);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      flashCopied(button);
    } catch {
      button.setAttribute('aria-label', 'Copy failed');
    }
  });
}

const template = document.querySelector<HTMLTemplateElement>('#code-copy-button');
if (template) {
  for (const block of document.querySelectorAll<HTMLPreElement>('.prose pre.astro-code')) {
    const button = template.content.firstElementChild?.cloneNode(true);
    if (button instanceof HTMLButtonElement) attach(block, button);
  }
}
