.PHONY: help status install run preview build validate test check format format-check ci

.DEFAULT_GOAL := help

ARGS ?=
HUB_PORT ?= 4322

help:
	@echo "Available targets:"
	@echo ""
	@echo "⚙️  General:"
	@echo "  install             Install dependencies (bun install)"
	@echo ""
	@echo "🔍 Status:"
	@echo "  status              Dev or preview URL, or not running"
	@echo ""
	@echo "💻 Dev:"
	@echo "  run                 Local Astro dev server (search empty until build)"
	@echo "  preview             Serve production build with Pagefind search"
	@echo ""
	@echo "🔄 Build:"
	@echo "  build               Static site and Pagefind index"
	@echo ""
	@echo "✅ Quality:"
	@echo "  validate            Content schema, folders, and wiki-links"
	@echo "  test                Content-model unit tests (Vitest)"
	@echo "  check               Astro and TypeScript check"
	@echo "  format              Format repository with Prettier"
	@echo "  format-check        Fail if formatting differs"
	@echo "  ci                  validate, test, check, and build (same as CI)"
	@echo ""
	@echo "Requires Node 24 (nvm use) and bun. Extra args: make test ARGS='src/path.test.ts'"
	@echo "Override port: make run HUB_PORT=4321 (default hub port $(HUB_PORT))"

status:
	@HUB_PORT=$(HUB_PORT) ./scripts/hub-status.sh

install:
	bun install

run:
	HUB_PORT=$(HUB_PORT) bun run dev -- --port $(HUB_PORT)

preview:
	HUB_PORT=$(HUB_PORT) bun run preview -- --port $(HUB_PORT)

build:
	bun run build

validate:
	bun run validate

test:
	bun test $(ARGS)

check:
	bun run check

format:
	bun run format

format-check:
	bun run format:check

ci:
	bun run validate
	bun test
	bun run check
	bun run build

# Deprecated aliases (hidden from help)
dev: run
