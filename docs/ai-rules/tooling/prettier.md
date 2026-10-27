# Prettier

Prettier with `prettier-plugin-astro` is the formatter, which is Astro's documented CLI setup for `.astro` files. `prettier.config.js` sets `singleQuote: true`, `printWidth: 110`, `plugins: ['prettier-plugin-astro']`, and `parser: 'astro'` for `*.astro`; `.prettierignore` skips `dist`, `.astro`, `node_modules`, `bun.lock`, and `pnpm-lock.yaml`. Agents run `bun run format:check` (`prettier --check .`) on files they touch; that check is absent from CI today, and adding it to CI is a later change that must stay out of a component refactor.

## Good

```js
/** @type {import('prettier').Config} */
export default {
  singleQuote: true,
  printWidth: 110,
  plugins: ['prettier-plugin-astro'],
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
};

// bun run format:check → prettier --check .
```

## Bad

```js
// Guessed defaults. format:check in CI belongs in a later PR, not a component refactor.
export default {
  singleQuote: false,
  printWidth: 80,
};

// .github/workflows/ci.yml
// - run: bun run format:check
```
