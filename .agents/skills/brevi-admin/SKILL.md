---
name: brevi-admin
description: Use when the user asks to look up or change anything in the Brevi admin (fabrics, products, prices, КП, clients and their notes, files and shipments, leads, deals, calls, production orders, stock, accounting, site content) from the terminal. Works through the brevi CLI over the BreviERP API with the user's own access token and rights.
---

# Brevi admin through the CLI

The `brevi` CLI (`apps/brevi-cli`, guide `docs/features/cli/brevi-cli.md`) calls the live BreviERP API with the
user's personal access token. The token carries exactly the user's role: what the admin forbids them, the API
forbids here too. Every change is a real change in the production admin.

Run it as `node apps/brevi-cli/src/cli/main.ts <command>` from the brevi-web root (Node 24, no `npm install`; the same
in Windows PowerShell, macOS and Linux). In the release folder on the director's computer it is `.\brevi.exe <command>`. Output is JSON on stdout; a failure is one line on
stderr with the HTTP status; exit code 0 done, 1 the API refused, 2 the command was typed wrong.

## Before the first call

1. `node apps/brevi-cli/src/cli/main.ts whoami`. Exit 1 "Токена немає" or 401: ask the user to run `node apps/brevi-cli/src/cli/main.ts login`
   themselves (the token is made in «Мій кабінет → Токени CLI» and is never typed into chat or a command line).
2. Read [the domain map](references/domain-map.md) (how sections link), then the section file of the task:

| Task about                                                                         | Read                                                              |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| products, sewing models, PPE, prices, price import, passports                      | [catalog-and-pricing](references/sections/catalog-and-pricing.md) |
| fabrics, colours, accessories, operations, pricing parameters, sections            | [materials](references/sections/materials.md)                     |
| КП, «Ціна вишивки»                                                                 | [quotes](references/sections/quotes.md)                           |
| clients (notes, files), shipments, suppliers, leads, tasks, deals, requests, calls | [clients-and-sales](references/sections/clients-and-sales.md)     |
| production orders, stages, norms, work log, forecast, hours, pay, workshop reports | [production](references/sections/production.md)                   |
| fabric stock, movements, issues to orders, booking, stock reports                  | [warehouse](references/sections/warehouse.md)                     |
| «Бухгалтерія», bank statements, «Рахунки на закупку»                               | [finance](references/sections/finance.md)                         |
| site pages, categories, articles, redirects, SEO, media                            | [site-content](references/sections/site-content.md)               |
| users, roles and rights, «Журнал дій», background tasks, AI, reminders             | [administration](references/sections/administration.md)           |

## Finding and calling an operation

The CLI knows every operation of the API from `docs/contracts/openapi/openapi.json`:

- `node apps/brevi-cli/src/cli/main.ts api list --tag <Tag>` or `--search "<words>"`: operationId, method, path, summary.
- `node apps/brevi-cli/src/cli/main.ts api describe <operationId>`: parameters, body fields with types, the response shape, and
  the access rule in `description`. Read it before every call you have not made in this session.
- `node apps/brevi-cli/src/cli/main.ts api call [--yes] <operationId> -p name=value … [--body '<json>' | --body @file.json]`.

Shortcut for a common read: `fabrics list [--search <words>] [--all] [--table]`.

Not for this CLI: `Public…` tags (the anonymous site API), `CookieAuth` and `TelegramWebhook` (browser sign-in and the
bot), and one-time transfers from the old systems (`…Import`, `importOldSite…`, `transferSite…`, `LegacyFinanceImport`).

## Reads

A `GET` runs at once. Prefer list operations with their own filters (`search`, `page`, `pageSize`, status) over
fetching everything. Large lists: page with `-p page=N -p pageSize=50`. Summarize results for the user in
Ukrainian or Russian, by business names, not ids.

## Changes (POST, PUT, PATCH, DELETE)

1. Call **without** `--yes` first. It sends nothing and prints the method, URL and body (`dryRun: true`).
2. Show the user what will change in plain words (which record, old value → new value). For several records,
   show the whole list and the count.
3. Only after the user's explicit "yes" for exactly that change, repeat the same call with `--yes` **right after
   `call`** (`api call --yes <operationId> …`), so the agent's approval rules can recognise a change by its start.
4. Report the result from the API answer. A 400 lists field errors: fix the body, show it again.

Every change made with the token is recorded in «Журнал дій» under the user's name with the mark «(агент)», so the
team can tell it from a change made by hand in the admin.

Rules:

- **Delete** (`DELETE`, or an operation named `delete…`/`remove…`) only when the user asked to delete that
  record by name, and confirmed after the dry run. Never as a side step of another task.
- A `PUT` replaces the whole record: `GET` it first, change only the asked fields, send the rest unchanged.
- Creates that take a `requestId` (КП, money, stock operations, orders): make one new GUID per intended create and
  reuse it if you retry the same create, so a retry never makes a second record.
- Imports, `…/refresh`, sync, «Оновити з KeepinCRM» and `run` operations touch many records or outside systems:
  treat them as changes, dry run and confirm first.
- Bulk changes: one confirmation covers the list you showed; do not add records to it afterwards.
- Never change access rights, users, roles, the AI key or tokens from the CLI unless the user asks for exactly
  that; token management answers 401 to a token by design.
- Operations whose body is `multipart/form-data` (file uploads) are not supported by the CLI: tell the user to
  upload in the admin. Operations that return a file (`…Content`, `…Pdf`, CSV exports) are for the browser too:
  list the files with their read operation and tell the user to open them in the admin.

## Typical tasks

See [workflows](references/workflows.md) for the order of calls in common tasks (raise a supplier's fabric
prices, find a client and their КП, check stock for a production order, a lead's history).

## When the contract is old

`openapi.json` follows BreviERP `master` (daily sync). A 404 on an operation the contract has, or a field the API
rejects as unknown, means the API changed: tell the user and suggest `npm run contracts:sync` (in brevi-web) or
`.\update.ps1` (in the release folder).
