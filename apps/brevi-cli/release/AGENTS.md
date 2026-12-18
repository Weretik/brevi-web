# Brevi admin from this folder

This folder lets an agent (Codex, Claude Code) read and change the Brevi admin for the person signed in here.

- `brevi.exe` is the Brevi CLI; `openapi.json` beside it lists every API operation it can call.
- Use the skill `brevi-admin` (`.agents/skills/brevi-admin/SKILL.md`) for every task about Brevi data: it says how to
  find an operation, read data, and make a change only after the person's «так».
- Never ask for the token in the chat and never print it. If `.\brevi.exe whoami` says there is no token, ask the
  person to run `.\brevi.exe login` themselves in a terminal opened in this folder.
- The CLI and the skill are updated by `.\update.ps1`; do not edit files here.
- Answer the person in Ukrainian or Russian, the language they write in.
