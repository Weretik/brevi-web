# Frontend Inventory

**Checked:** 2026-10-01

This file records the existing architecture and commands only. Update it when
applications, package managers, or test targets change.

## Applications

| Application        | Technology                                         | Actual state                                                                                                                                                                                            | Check targets                                           |
| ------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `apps/storefront`  | Angular 21, SSR, PrimeNG                           | Working storefront; feature code is mainly in `libs/storefront/*`                                                                                                                                       | `lint`, `build`; no test target                         |
| `apps/site`        | Next.js 16 App Router, Tailwind CSS v4, shadcn/ui  | Public site: shell (header, footer, Ukrainian without a prefix and `/ru`, SEO base), home page, «Виробництво», «Доставка та оплата», «Контакти», and «Повернення та обмін» pages; code in `libs/site/*` | `lint`, `typecheck`, `build`; libraries have `test`     |
| `apps/admin-react` | React 19, Vite, MUI                                | Working Admin with shell, reference data, and product management                                                                                                                                        | `lint`, `typecheck`, `typecheck-tests`, `test`, `build` |
| `apps/brevi-cli`   | Node 24 (TypeScript run directly), `openapi-fetch` | Brevi CLI for a person or an agent in a terminal, signed in with a personal access token ([ADR-0005](adr/0005-brevi-cli-for-agents.md), [guide](../features/cli/brevi-cli.md))                          | `lint`, `typecheck`, `typecheck-tests`, `test`          |
| `apps/stack-e2e`   | Playwright, Chromium                               | Full-stack journeys: Admin and site against a BreviERP API built from source with a seeded test database (`e2e.yml`)                                                                                    | `test:stack:e2e`                                        |

## Code boundaries

- Angular Storefront uses Nx `shared` and `storefront` libraries.
- React Admin composes the application in `apps/admin-react/src/app/`, has its shell in `libs/admin/core/shell`, and domain libraries for `products`, `references`, and `counterparties`.
- The mobile application is outside this repository's scope.

## Package manager and scripts

See [technology stack and key libraries](technology-and-packages.md); versions
are in root `package.json` and `package-lock.json`.

- Node.js: `24.18.0`, pinned in `.nvmrc` and `.node-version`; supported range is `>=24.15.0 <25`.
- Package manager: `npm@11.6.2`, lock file `package-lock.json`.
- Root scripts include `test:web` and its unit, component, integration, coverage, and E2E variants, plus `typecheck:tests`, `docs:check`, `docs:format:check`, and `storefront:start`, alongside existing build, lint, and formatting commands.
- Nx defines targets per project; inspect `npx nx show project <project> --json` before planning a task.
- `contracts:sync`, `contracts:generate`, `contracts:check` and `contracts:drift` keep the copy of the BreviERP generated OpenAPI and its types for React Admin in step with the backend ([contract workflow](api/contract-workflow.md)).

## Test tooling and existing tests

- Installed tools include Vitest, the Angular Vitest adapter, React Testing Library, `jest-dom`, `user-event`, and `@playwright/test`/`@nx/playwright`.
- React Admin has a separate `vitest.config.mts`, jsdom configuration, and an executable unit, component, and integration test suite.
- `admin-dashboard-feature` (`libs/admin/dashboard/feature`) has lint, typecheck, typecheck-tests, and Vitest test targets.
- `admin-core-shell` has separate lint, typecheck, typecheck-tests, and Vitest test targets, as well as component tests.
- `apps/stack-e2e` holds the only browser tests; they run against the real API, never a mocked one. Install the Chromium binary locally or in CI with `npx playwright install chromium`. They run only through `npm run test:stack:e2e`; `nx.json` does not register the `@nx/playwright` plugin, so no Nx `e2e` target exists and the Cloudflare build never loads Playwright.

An installed dependency does not by itself make a test level available. A new
React library must have an executable Nx test target/configuration and focused
tests. Add a new tool through a separate `EN-*` task before including it.

## Client slice — 2026-10-26

`admin-counterparties-{model,data-access,ui,feature}` and `admin-quotes-{model,data-access,ui,feature}` add scoped Vitest/lint/typecheck targets under `libs/admin/counterparties` and `libs/admin/quotes`; tags are scope:admin/domain:<counterparties|quotes>/type:<layer>. See [«Контрагенти»](../features/admin/counterparties/README.md) and [«КП»](../features/admin/quotes.md).
