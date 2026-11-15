import mermaid from 'mermaid';
import { mermaidSiteConfig } from '../lib/theme/mermaid';

let renderQueue: Promise<void> | null = null;
let diagramId = 0;

function nextDiagramId() {
  diagramId += 1;
  return `hub-diagram-${diagramId}`;
}

function configure() {
  const dark = document.documentElement.dataset.theme === 'dark';
  try {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      ...mermaidSiteConfig(dark),
    });
  } catch {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: dark ? 'dark' : 'default',
    });
  }
}

function diagramSource(figure: HTMLElement): string {
  const cached = figure.dataset.source?.trim();
  if (cached) return cached;
  const fromPre = figure.querySelector('pre')?.textContent?.trim() ?? '';
  if (fromPre) figure.dataset.source = fromPre;
  return fromPre;
}

function showDiagramError(figure: HTMLElement, message: string) {
  figure.removeAttribute('data-diagram-busy');
  figure.removeAttribute('data-rendered');
  figure.replaceChildren();
  const el = document.createElement('p');
  el.className = 'diagram-error';
  el.textContent = message;
  figure.append(el);
}

/** Natural width from the SVG viewBox, so narrow screens scroll instead of shrinking labels. */
function sizeDiagram(figure: HTMLElement) {
  const svg = figure.querySelector('svg');
  const width = svg?.viewBox.baseVal?.width;
  if (svg && width) figure.style.setProperty('--diagram-natural', `${Math.round(width)}px`);
}

let dialog: HTMLDialogElement | null = null;

function diagramDialog(): HTMLDialogElement {
  if (dialog) return dialog;
  const created = document.createElement('dialog');
  dialog = created;
  created.className = 'diagram-dialog';
  created.setAttribute('aria-label', 'Diagram');
  const stage = document.createElement('div');
  stage.className = 'diagram-dialog-stage';
  const close = document
    .querySelector<HTMLTemplateElement>('#diagram-close-button')
    ?.content.firstElementChild?.cloneNode(true);
  if (close instanceof HTMLButtonElement) {
    close.addEventListener('click', () => created.close());
    created.append(close);
  }
  created.append(stage);
  // A click on the backdrop (the dialog element itself, outside the stage) closes it.
  created.addEventListener('click', (event) => {
    if (event.target === created) created.close();
  });
  document.body.append(created);
  return created;
}

function openDiagram(figure: HTMLElement) {
  const svg = figure.querySelector('svg');
  if (!svg) return;
  const target = diagramDialog();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  // The copy keeps the Mermaid id: the SVG's own <style> is scoped to it.
  copy.style.maxWidth = 'none';
  const width = svg.viewBox.baseVal?.width;
  if (width) copy.style.width = `${Math.round(width)}px`;
  target.querySelector('.diagram-dialog-stage')?.replaceChildren(copy);
  target.showModal();
}

function addExpandButton(figure: HTMLElement) {
  const button = document
    .querySelector<HTMLTemplateElement>('#diagram-expand-button')
    ?.content.firstElementChild?.cloneNode(true);
  if (!(button instanceof HTMLButtonElement)) return;
  button.addEventListener('click', () => openDiagram(figure));
  figure.append(button);
}

async function renderFigure(figure: HTMLElement) {
  const source = diagramSource(figure);
  if (!source) {
    showDiagramError(figure, 'Diagram source is empty.');
    return;
  }

  figure.setAttribute('data-diagram-busy', '');
  figure.removeAttribute('data-rendered');
  const id = nextDiagramId();
  try {
    const rendered = await mermaid.render(id, source);
    figure.innerHTML = rendered.svg;
    sizeDiagram(figure);
    addExpandButton(figure);
    figure.removeAttribute('data-diagram-busy');
    figure.setAttribute('data-rendered', '');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Diagram failed to render';
    showDiagramError(figure, message);
  }
}

export async function renderDiagrams() {
  const figures = [...document.querySelectorAll<HTMLElement>('figure[data-mermaid]')];
  if (figures.length === 0) return;
  configure();
  for (const figure of figures) {
    await renderFigure(figure);
  }
}

function queueRender() {
  renderQueue ??= renderDiagrams()
    .catch((error) => {
      const message = error instanceof Error ? error.message : 'Diagrams failed to load';
      for (const figure of document.querySelectorAll<HTMLElement>(
        'figure[data-mermaid]:not([data-rendered])',
      )) {
        showDiagramError(figure, message);
      }
    })
    .finally(() => {
      renderQueue = null;
    });
  return renderQueue;
}

function start() {
  void queueRender();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}

document.addEventListener('hub:theme', () => {
  void queueRender();
});
