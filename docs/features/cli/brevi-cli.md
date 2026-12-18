# Brevi CLI: the admin from a terminal

**Status:** whole API reachable (`brevi api …`), checked 2026-12-17 against a local BreviERP API. Decision: [ADR-0005](../../architecture/adr/0005-brevi-cli-for-agents.md). Backend: BreviERP CLI-001 and ADR-0026.

The Brevi CLI lets a person, or an agent in a terminal such as Claude Code, work with the Brevi admin through the API with that person's rights. It signs in with a personal access token, never with a password.

## Who can use it

Only people whose «Доступ через CLI» the director turned on in «Користувачі» (the director always has it). Everyone else gets 403 when creating a token, and any token of theirs stops working (401) once the director turns access off.

## Set up (once per computer)

1. Node 24 and a clone of this repository (GitHub Desktop is enough). The CLI needs no `npm install`: it imports no npm package. Developers who also work on the code run `npm ci` as usual.
2. In the admin: «Мій кабінет → Токени CLI → Створити токен», pick a name (for example «Ноутбук») and 7, 30 or 90 days, press «Скопіювати». The token is shown only once.
3. In a terminal at the repository root (PowerShell on Windows): `node apps/brevi-cli/src/cli/main.ts login`, paste the token (it is not shown on screen) and press Enter. The CLI checks it with the API and saves it to `~/.brevi/credentials.json` (on Windows `C:\Users\<name>\.brevi\credentials.json`).
4. Check: `node apps/brevi-cli/src/cli/main.ts whoami`.

## Director's computer: the Windows release

The director uses a folder, not a clone. Once: download `brevi-windows.zip` from the [latest release](https://github.com/Weretik/brevi-web/releases/latest), unpack it to a folder (for example `C:\Brevi`), sign in with `.\brevi.exe login` in PowerShell opened there, and open the folder in Codex (trust it, so its rules load). Later updates: `.\update.ps1` in that folder; the token in `%USERPROFILE%\.brevi` stays.

A release needs no manual step: every merge to `master` that changes the CLI, the skill or `tools/cli/` runs the `Brevi CLI release` workflow, which builds `brevi.exe` on Windows as version `0.3.<run number>` and publishes `brevi-windows.zip` as release `cli-v0.3.<run number>`. The exe keeps itself current in two ways, each at most once a day and each silent when offline: it downloads the latest `openapi.json` from `master` to `%USERPROFILE%\.brevi\openapi.json` (new API operations reach the director without a new exe), and it asks GitHub for the latest release and, when it is newer, prints a line telling her to run `.\update.ps1`. In the repository (`node .../main.ts`) the version is `dev` and neither check runs.

## Commands

| Command                                                                | What it does                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `brevi login`                                                          | asks for the token, checks it, saves it                                  |
| `brevi whoami`                                                         | the name, email and roles of the signed-in person (JSON)                 |
| `brevi logout`                                                         | removes the token from this computer (revoke it in the admin to stop it) |
| `brevi fabrics list [--search <words>] [--all]`                        | fabrics of «Довідники → Тканини»; `--all` adds those not in use          |
| `brevi api list [--tag <Tag>] [--search <words>]`                      | every API operation: operationId, method, path, section, summary         |
| `brevi api describe <operationId>`                                     | its parameters, body fields and answer, with the types inlined           |
| `brevi api call <operationId> [-p k=v] [--body <json>\|@file] [--yes]` | runs it; a change without `--yes` only shows what would be sent          |
| any list command with `--table`                                        | a table for a person instead of JSON                                     |

`brevi` here means `node apps/brevi-cli/src/cli/main.ts` from the repository root (`npm run brevi --` does the same for developers; agents use the `node` form because PowerShell can drop the `--` that npm needs). JSON is the default because the agent reads it. Exit codes: 0 done, 1 the API refused (one line with the reason on stderr), 2 the command was typed wrong. `brevi --help` lists everything.

Environment variables: `BREVI_API_TOKEN` uses another token for one run; `BREVI_API_URL` points to another server (default `https://api.brevi.com.ua`), for example a local API.

## Whole API and changes

`brevi api …` reads the operations from `docs/contracts/openapi/openapi.json`, the copy of the BreviERP contract this repository keeps in sync with `master`. So every operation the admin can call is reachable with the same rights, without a separate command. A read runs at once. A change (`POST`, `PUT`, `PATCH`, `DELETE`) prints `dryRun: true` with the method, URL and body and changes nothing; it runs only when the same call has `--yes`; agents put it right after `call` (`api call --yes <operationId> …`) so approval rules match the start of the command. A validation error prints the field errors. File uploads are not supported; use the admin.

## Skill for Claude Code and Codex

`.agents/skills/brevi-admin/` teaches an agent in this repository to use the CLI. Codex finds skills in `.agents/skills/` itself; Claude Code finds `.claude/skills/brevi-admin/SKILL.md`, a short pointer to the same files, so the skill is written once. `AGENTS.md` (which `CLAUDE.md` includes) names it in its task routing. The skill holds `SKILL.md` (how to find and call an operation, the rules for changes), `references/domain-map.md` (sections, their API tags and how records link: supplier → fabric → product composition → price → КП → production order → stock) and `references/workflows.md` (the order of calls in common tasks). Ask in plain words, for example «покажи ткани поставщика X» or «подними цены тканей поставщика X на 5 %»; Claude shows each change and waits for «да» before `--yes`. `.claude/settings.json` lets Claude Code run reads, `api list`, `api describe` and dry runs without a prompt, and always asks before any `brevi` command with `--yes`, `login` or `logout` (owner's choice, 2026-12-17). `.codex/rules/brevi.rules` does the same for Codex (owner's choice, 2026-12-17): reads and dry runs run without a prompt and outside the sandbox, so they reach the API; `api call --yes`, `login` and `logout` always ask. Codex loads project rules only after the person trusts the folder; a command no rule covers asks as usual.

## Safety

- Every change made through the CLI is recorded in «Журнал дій» under the person's name as «Ім'я (агент)»: the backend marks requests signed in with a personal access token (BreviERP CLI-001 D9).

- The token gives the same rights as the person in the admin. Keep it like a password; never paste it into a chat, a file in a repository or a command line.
- Every change is first shown as a dry run; the agent sends it with `--yes` only after the person's «да».
- A token cannot create or revoke tokens and cannot switch CLI access: those work only in the browser.
- Lost the computer or the token: «Мій кабінет → Токени CLI → Відкликати», or the director revokes it in «Користувачі → Токени CLI».

## Structure diagram

```mermaid
flowchart LR
  Agent["person or agent"] --> Main["cli/main.ts → router.ts"]
  Main --> Commands["commands: auth, fabrics"]
  Main --> OpenApi["openapi: list, describe, call"]
  OpenApi --> Spec["docs/contracts/openapi/openapi.json"]
  OpenApi --> Client
  Commands --> Client["runtime/client.ts: fetch + Bearer, typed by the contract"]
  Client --> Contract["@admin/shared/contracts (types only)"]
  Client --> API["BreviERP API"]
  Commands --> Output["runtime/output.ts: JSON, table, one-line errors"]
  Main --> Creds["runtime/credentials.ts: ~/.brevi/credentials.json"]
```

## Code structure

```text
apps/brevi-cli/
  project.json                   # lint, typecheck, typecheck-tests, test
  src/cli/main.ts                # entry point: runs a command, prints, sets the exit code
  src/cli/router.ts              # parses arguments (node:util parseArgs), picks the command
  src/cli/help.ts                # --help text, written for the agent too
  src/commands/auth.ts           # login, whoami, logout
  src/commands/fabrics.ts        # fabrics list
  src/openapi/spec.ts            # reads openapi.json (in the repo, or beside brevi.exe), lists and finds operations
  src/openapi/schema.ts          # inlines $ref types for describe
  src/openapi/list.ts            # api list
  src/openapi/describe.ts        # api describe
  src/openapi/call.ts            # api call: parameters, body, dry run unless --yes
  src/runtime/client.ts          # typed API client with the token; raw request for api call
  src/runtime/credentials.ts     # where the token is kept, env overrides
  src/runtime/output.ts          # JSON, table, one-line API errors and exit codes
  src/runtime/prompt.ts          # reads the token without echo
  src/updates/daily-file.ts      # files in ~/.brevi refreshed at most once a day, short-timeout GET
  src/updates/contract-refresh.ts  # brevi.exe: latest openapi.json from master
  src/updates/update-check.ts    # brevi.exe: notice when a newer release exists
  release/                       # AGENTS.md, brevi.rules (Codex rules for the exe), update.ps1 of the director's folder
tools/cli/build-brevi-release.mjs  # esbuild bundle → brevi.exe (Node single executable) + skill + rules → dist/brevi-release
.github/workflows/brevi-cli-release.yml  # merge to master (CLI paths) → build on Windows → release cli-v0.3.<run> brevi-windows.zip
```

## Tests

- `apps/brevi-cli/src/commands/fabrics.unit.test.ts` (token header, filters, 401 → one line)
- `apps/brevi-cli/src/updates/contract-refresh.unit.test.ts` and `update-check.unit.test.ts` (once a day, bad answer kept out, offline is silent, notice only for a newer release)
- `apps/brevi-cli/src/openapi/openapi.unit.test.ts` (list, describe, the real contract loads, read runs, change is a dry run without `--yes`, field errors, bad parameters)
- `apps/brevi-cli/src/runtime/output.unit.test.ts`
- `apps/brevi-cli/src/runtime/credentials.unit.test.ts`

Focused run: `npx nx run-many -t lint,typecheck,test -p brevi-cli`.
