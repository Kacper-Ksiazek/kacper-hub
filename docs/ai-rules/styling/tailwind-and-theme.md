# Tailwind 4 and the document theme

Keep Tailwind 4 on the Vite plugin `@tailwindcss/vite`, with `@tailwindcss/typography` already loaded from `src/styles/global.css`. Do not add `@astrojs/tailwind`, the legacy Tailwind 3 Astro integration. Theme switches with `data-theme` (`light` or `dark`) on the document element, the `dark` variant reads that attribute, and a style change must not rename the `localStorage` keys `theme`, `sidebar-width`, or `tree-open`.

## Good

```js
// astro.config.mjs
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [mdx(), react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});

// src/layouts/HubLayout.astro
const stored = localStorage.getItem('theme');
document.documentElement.dataset.theme = theme; // 'light' | 'dark'
localStorage.setItem('theme', next);
```

## Bad

```js
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
});

localStorage.setItem('color-mode', next);
document.documentElement.classList.toggle('dark', next === 'dark');
```
