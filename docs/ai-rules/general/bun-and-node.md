# Use Bun on Node 24

Use Bun 1.4.1 for install and scripts, and run the app on Node 24 (`nvm use`, `.nvmrc`, CI `node-version: 24`). Leave `package.json` `engines.node` at `>=22.22.0`, and do not suggest npm, yarn, or pnpm as the project workflow. `AGENTS.md` commands are `bun run dev`, `bun run validate`, `bun test`, and `bun run build`; CI also runs `bun run check` (`astro check`).

## Good

```sh
nvm use
bun install
bun run dev
bun run validate
bun test
bun run build
```

## Bad

```sh
nvm use 20
npm install
npm run dev
```
