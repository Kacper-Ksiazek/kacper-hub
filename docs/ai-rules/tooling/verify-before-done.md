# Verify before done

An agent is done with a code change only after the checks that match the diff: `bun run validate` for content (schema, folder tree, and wiki-links; an open fence stays uncaught, so read every fence), `bun test` for logic, `bun run check` for `.astro` or `.ts` types, and `bun run format:check` for formatted files. `bun run check` is `astro check`; `astro build` and `tsc` leave `.astro` files unchecked. `bun run build` (`astro build && pagefind --site dist`) is the CI check for static paths, strict wiki-links at compile (`strict: true` in `astro.config.mjs`), and Pagefind: a route, content-link, or search change needs that build, a pure helper change already covered by validate, test, and check does not, and Makefile targets `validate`, `test`, `check`, and `build` call these same bun commands (`format:check` has no Make target).

## Good

```sh
# content — schema, folder tree, wiki-links; then read every fence
bun run validate

# logic
bun test

# .astro or .ts types
bun run check

# formatted files
bun run format:check

# route, content-link, or search
bun run build
```

## Bad

```sh
# Open fence left unread. .astro types checked with tsc.
# Route or search change stopped before bun run build.
tsc --noEmit
astro build
```
