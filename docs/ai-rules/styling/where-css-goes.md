# Where new CSS goes

Shared tokens and layout live in `src/styles` (`palette.css`, `theme.css`, and `global.css`, imported once from `HubLayout.astro`). A new component uses existing classes and CSS variables, and a short `<style>` in that component holds rules that belong only to it. Do not add a large one-off block to `global.css` for a single new component, or a second utility framework or CSS-in-JS; this places new work and does not split the existing `global.css`.

## Good

```astro
<aside class:list={['callout', `callout-${kind}`]}>
  <p class="callout-kicker">{current.label}</p>
  <div class="callout-body">
    <slot />
  </div>
</aside>

<style>
  /* Rules used only by this component. Shared callout classes stay in global.css. */
  .callout-body :global(kbd) {
    background: var(--code-bg);
    color: var(--ink);
  }
</style>
```

## Bad

```css
/* src/styles/global.css — do not append a large block for one new component */
.new-widget {
}
.new-widget-title {
}
.new-widget-meta {
}
.new-widget-action {
}
```
