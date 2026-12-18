# ADR-0005: The Brevi CLI is a Node TypeScript app in this workspace over the generated contract

**Status:** accepted
**Decision date:** 2026-12-17
**Owners:** frontend, backend
**Applications:** Brevi CLI (`apps/brevi-cli`)

## Context

The owner and the director want an agent in a terminal (Claude Code) to read and change Brevi admin data through the API, with their own rights (obsidian decision D61 «CLI + domain skill»). BreviERP now accepts a personal access token `Bearer brv_…` (BreviERP ADR-0026, CLI-001); only people whose «Доступ через CLI» the director turned on can create one. A program is needed that turns short commands into API calls with that token, and a skill that tells the agent which command to use when.

## Options

| Option                                                               | Complexity | Risks                                                                      |
| -------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `curl` plus the skill, no program                                    | low        | the agent re-learns the API each time and picks wrong operations           |
| Node TypeScript CLI in this workspace over `@admin/shared/contracts` | low        | needs Node on the computer                                                 |
| C# `dotnet tool` in BreviERP with a Kiota client                     | medium     | a second generated client and its own contract check                       |
| CLI generated from OpenAPI (Speakeasy, Fern, Restish)                | medium     | a paid or external tool; every operation exposed, no place for `--dry-run` |

## Decision and reason

- `apps/brevi-cli` is a Node app in TypeScript. Node runs it directly (type stripping), so there is no build: `node apps/brevi-cli/src/cli/main.ts <command>` (or `npm run brevi -- <command>`).
- It calls the API with the built-in `fetch`, typed with `paths` from `@admin/shared/contracts`, the same generated types as the Admin, with `Authorization: Bearer <token>` instead of the cookie. The types are a type-only import that Node strips, so the CLI imports no npm package and runs with Node alone: the director uses it on her own computer from a clone of this repository without `npm install` (owner 2026-12-17; first version used `openapi-fetch`).
- The token is asked by `brevi login` without echo, checked against `GET /api/auth/session/me` and saved in `~/.brevi/credentials.json` (file mode 600); `BREVI_API_TOKEN` and `BREVI_API_URL` override it. It is never a command argument, so it stays out of the shell history.
- Commands are thin: one API call or a filter of its answer, no business rules. JSON output by default for the agent, `--table` for people; exit code 0 done, 1 the API refused, 2 typed wrong.
- The whole API is reachable without a hand-written command per endpoint (the owner asked for full access on 2026-12-17): `brevi api list|describe|call` read the operations from the contract copy `docs/contracts/openapi/openapi.json`. A read (`GET`) runs at once; a change (`POST`, `PUT`, `PATCH`, `DELETE`) only prints the method, URL and body until `--yes` is given, so the agent shows it to the person first. Hand-written commands (`fabrics list`) stay for frequent reads that need filtering.
- The domain skill `.claude/skills/brevi-admin/` tells the agent which section and operation fit a task, how the records link, and the rules for changes (dry run, the person's yes, deletes only on a direct request).
- The owner chose this option on 2026-12-17.
- Delivery to the director (owner 2026-12-18): she does not keep a clone. Every merge to `master` that changes the CLI, the skill or `tools/cli/` runs `.github/workflows/brevi-cli-release.yml` on Windows (no manual tag, because the owner changes the app often; version `0.3.<run number>`): `tools/cli/build-brevi-release.mjs` bundles the CLI with esbuild into one CommonJS file, makes `brevi.exe` with Node's single executable feature (the same Node as `.nvmrc`, so the exe behaves like the tested code), and publishes `brevi-windows.zip` on GitHub Releases with `openapi.json`, the brevi-admin skill (commands rewritten to `.\brevi.exe`), the Codex rules for the exe (`apps/brevi-cli/release/brevi.rules`), the folder's `AGENTS.md` and `update.ps1`. The repository is public, so `update.ps1` downloads the latest release without a sign-in. The exe refreshes `openapi.json` from `master` at most once a day (new operations need no new exe) and, at most once a day, prints a line asking to run `update.ps1` when a newer release exists; both are silent when offline. Rejected: Bun `--compile` (another runtime than the one CI tests) and a clone with Node (heavier for a non-developer).

## Consequences and verification

- A contract change that removes a path or a field the CLI uses fails `brevi-cli:typecheck` in CI, like the Admin.
- The CLI has the person's rights and no more: the API checks every call; turning off «Доступ через CLI» or revoking the token stops it at the next call.
- `brevi api call` checks parameters against the contract but not body types; the API validates the body and its field errors are printed for the agent to fix.
- File uploads (`multipart/form-data`, 9 operations) are not supported; they stay in the admin.
- The exe is not code-signed: Windows may warn once about an unknown publisher. The release job checks that `brevi --version` prints the version it was built with. Each CLI merge makes a release, so releases pile up; old ones can be deleted by hand.
- Checked by `brevi-cli:typecheck`, `brevi-cli:lint` and `brevi-cli:test` (a fake API checks the token header, filtering and the one-line errors).
