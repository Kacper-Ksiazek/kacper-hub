# Mermaid look

Every diagram takes one theme from `mermaidSiteConfig` in `src/lib/theme/mermaid.ts`, applied in `src/scripts/diagrams.ts`. Colors are computed from the live CSS tokens so Mermaid receives real colors. `look` is `neo`, `htmlLabels` is false, and the flowchart keeps its own spacing. `.diagram svg` in `src/styles/global.css` centers the drawing. A note does not restyle a diagram: no `%%{init}%%`, `classDef`, `style`, or node `class` for color, font, or spacing. The author skill is the check. A label breaks only with `<br/>`.

## Good

```ts
// src/scripts/diagrams.ts
mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'loose',
  ...mermaidSiteConfig(dark),
});
```

````markdown
```mermaid
flowchart TD
  A[React render<br/>React element tree] --> B[Shadow tree created in C++]
```
````

## Bad

````markdown
```mermaid
%%{init: {'theme': 'forest'}}%%
flowchart TD
  A[React render] --> B[Shadow tree]
  style A fill:#f9f,stroke:#333
  classDef soft fill:#fff
  class A soft
```
````
