import mermaid from 'mermaid';

function theme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'neutral';
}

export async function renderDiagrams() {
  const figures = [...document.querySelectorAll<HTMLElement>('figure[data-mermaid]')];
  if (figures.length === 0) return;
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: theme() });
  for (const figure of figures) {
    const source = figure.querySelector('pre')?.textContent ?? figure.dataset.source ?? '';
    figure.dataset.source = source;
    const id = `diagram-${Math.random().toString(36).slice(2, 9)}`;
    try {
      const rendered = await mermaid.render(id, source);
      figure.innerHTML = rendered.svg;
    } catch (error) {
      figure.textContent = error instanceof Error ? error.message : 'Diagram failed to render';
    }
  }
}

void renderDiagrams();
document.addEventListener('hub:theme', () => {
  void renderDiagrams();
});
