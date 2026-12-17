# Brevi CLI: the admin from a terminal

**Status:** first version, checked 2026-12-17 against a local BreviERP API. Decision: [ADR-0005](../../architecture/adr/0005-brevi-cli-for-agents.md). Backend: BreviERP CLI-001 and ADR-0026.

The Brevi CLI lets a person, or an agent in a terminal such as Claude Code, work with the Brevi admin through the API with that person's rights. It signs in with a personal access token, never with a password.

## Who can use it

Only people whose «Доступ через CLI» the director turned on in «Користувачі» (the director always has it). Everyone else gets 403 when creating a token, and any token of theirs stops working (401) once the director turns access off.

## Set up (once per computer)

1. Node 24 and this repository with `npm ci`.
2. In the admin: «Мій кабінет → Токени CLI → Створити токен», pick a name (for example «Ноутбук») and 7, 30 or 90 days, press «Скопіювати». The token is shown only once.
3. In a terminal at the repository root: `npm run brevi -- login`, paste the token (it is not shown on screen) and press Enter. The CLI checks it with the API and saves it to `~/.brevi/credentials.json` (on Windows `C:\Users\<name>\.brevi\credentials.json`).
4. Check: `npm run brevi -- whoami`.

## Commands

| Command                                         | What it does                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------------ |
| `brevi login`                                   | asks for the token, checks it, saves it                                  |
| `brevi whoami`                                  | the name, email and roles of the signed-in person (JSON)                 |
| `brevi logout`                                  | removes the token from this computer (revoke it in the admin to stop it) |
| `brevi fabrics list [--search <words>] [--all]` | fabrics of «Довідники → Тканини»; `--all` adds those not in use          |
| any command with `--table`                      | a table for a person instead of JSON                                     |

`brevi` here means `npm run brevi --` from the repository root. JSON is the default because the agent reads it. Exit codes: 0 done, 1 the API refused (one line with the reason on stderr), 2 the command was typed wrong. `brevi --help` lists everything.

Environment variables: `BREVI_API_TOKEN` uses another token for one run; `BREVI_API_URL` points to another server (default `https://api.brevi.com.ua`), for example a local API.

## Safety

- The token gives the same rights as the person in the admin. Keep it like a password; never paste it into a chat, a file in a repository or a command line.
- A token cannot create or revoke tokens and cannot switch CLI access: those work only in the browser.
- Lost the computer or the token: «Мій кабінет → Токени CLI → Відкликати», or the director revokes it in «Користувачі → Токени CLI».

## Structure diagram

```mermaid
flowchart LR
  Agent["person or agent"] --> Main["cli/main.ts → router.ts"]
  Main --> Commands["commands: auth, fabrics"]
  Commands --> Client["runtime/client.ts: openapi-fetch + Bearer"]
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
  src/runtime/client.ts          # typed API client with the token
  src/runtime/credentials.ts     # where the token is kept, env overrides
  src/runtime/output.ts          # JSON, table, one-line API errors and exit codes
  src/runtime/prompt.ts          # reads the token without echo
```

## Tests

- `apps/brevi-cli/src/commands/fabrics.unit.test.ts` (token header, filters, 401 → one line)
- `apps/brevi-cli/src/runtime/output.unit.test.ts`
- `apps/brevi-cli/src/runtime/credentials.unit.test.ts`

Focused run: `npx nx run-many -t lint,typecheck,test -p brevi-cli`.
