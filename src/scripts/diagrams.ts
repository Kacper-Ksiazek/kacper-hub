import mermaid from 'mermaid';
import { darkMermaidThemeVariables, lightMermaidThemeVariables } from '../lib/theme/mermaid';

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
      theme: 'base',
      themeVariables: dark ? darkMermaidThemeVariables() : lightMermaidThemeVariables(),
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
  renderQueue ??= renderDiagrams().catch((error) => {
    const message = error instanceof Error ? error.message : 'Diagrams failed to load';
    for (const figure of document.querySelectorAll<HTMLElement>('figure[data-mermaid]:not([data-rendered])')) {
      showDiagramError(figure, message);
    }
  }).finally(() => {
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
