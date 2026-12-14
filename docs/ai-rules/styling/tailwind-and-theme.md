# Tailwind 4 and the document theme

Keep Tailwind 4 on the Vite plugin `@tailwindcss/vite`, with `@tailwindcss/typography` already loaded from `src/styles/global.css`. Do not add `@astrojs/tailwind`, the legacy Tailwind 3 Astro integration. Theme switches with `data-theme` (`light` or `dark`) on the document element for paint, `data-theme-preference` (`light`, `dark`, or `system`) for the user’s choice, and the `dark` variant reads `data-theme`. A missing or unknown `localStorage` `theme` value follows the OS (`system`). A style change must not rename the `localStorage` keys `theme`, `sidebar-width`, or `tree-open`.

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
document.documentElement.dataset.themePreference = preference; // 'light' | 'dark' | 'system'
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
