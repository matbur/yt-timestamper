.DEFAULT_GOAL := help

SIZES := 16 32 48 128

.PHONY: help install icons lint fix-lint typecheck test check zip clean

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*## "; printf "Usage: make \033[36m<target>\033[0m\n\nTargets:\n"} \
		/^[a-zA-Z0-9_-]+:.*## / {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install npm dependencies
	npm install

icons: ## Render PNG icons from assets/*.svg (needs rsvg-convert)
	@mkdir -p icons
	@for v in color gray; do for s in $(SIZES); do \
		rsvg-convert -w $$s -h $$s assets/icon-$$v.svg -o icons/$$v-$$s.png || exit 1; \
	done; done

lint: ## Run ESLint and Prettier
	npm run lint

fix-lint: ## Fix lint and formatting issues
	npm run fix-lint

typecheck: ## Type-check with tsc
	npm run typecheck

test: ## Run unit tests
	npm test

check: lint typecheck test ## Run lint, typecheck and tests

zip: ## Pack the extension into dist/yt-timestamper.zip
	@mkdir -p dist
	rm -f dist/yt-timestamper.zip
	zip -r dist/yt-timestamper.zip manifest.json src icons

clean: ## Remove build output
	rm -rf dist
