# CI and ESLint

CI runs `bun run validate`, `bun test`, `bun run check`, then `bun run build` on Node 24 with Bun 1.4.1, after `bun install --frozen-lockfile`. ESLint is not installed and Astro ships no ESLint integration; the community plugin is `eslint-plugin-astro`, and its guide expects `typescript-eslint` when `.astro` uses TypeScript, so a later flat-config PR may add it without cleaning untouched files, and this change leaves ESLint uninstalled. Biome stays off `.astro` formatting (Astro documents it as experimental for frontmatter), Husky stays out because it is absent, and Makefile targets `validate`, `test`, `check`, `build`, and `format-check` call the same bun commands.

## Good

```yaml
# .github/workflows/ci.yml
- uses: oven-sh/setup-bun@v2
  with:
    bun-version: 1.4.1
- uses: actions/setup-node@v4
  with:
    node-version: 24
- run: bun install --frozen-lockfile
- run: bun run validate
- run: bun test
- run: bun run check
- run: bun run build
```

## Bad

```sh
# ESLint is not installed. Do not add it here, do not lint untouched files,
# do not format .astro with Biome, and do not add Husky.
bun add -d eslint eslint-plugin-astro typescript-eslint
bunx eslint . --fix
bunx biome format src
bun add -d husky
```
