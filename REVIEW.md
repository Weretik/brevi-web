# Review rules: brevi-web

Checklist for `/code-review` on every pull request. It lists what to check; the full rules and reasons are in [AGENTS.md](AGENTS.md). Report only real violations in the changed code, with the file and line.

## Structure and size

- A component (`.tsx`) is at most 150 lines; a hook, model or other module is at most 200 lines (tests and generated code exempt). A longer file must be split by responsibility, not excused in a baseline.
- A folder holds at most six production files (tests and `index.ts` do not count), and holds files or subfolders, never both. No empty, wrapper or one-file folders.
- No `utils`, `helpers`, `common`, `misc` or generic `types`/`constants` folders or files; code goes to a role folder named by what it does.
- Libraries import each other only through the alias and public `index.ts`; no deep imports into another library's internals.
- A `ui` component does not call the API or import the router; `model` has no React, HTTP or browser APIs; `data-access` has no JSX.

## API and data

- The API is called only through the typed `openapi-fetch` client in `data-access`; no raw `fetch` or Axios, no hand-written DTOs that duplicate the generated contract.
- `docs/contracts/openapi/openapi.json` and the generated types are never edited by hand.
- Every mutation has a pending lock (the submit is disabled while it runs). A mutation whose backend takes an idempotency key makes one key per attempt, reuses it on retry and renews it after success or changed data.
- Pass the `AbortSignal` to requests; server errors are mapped to user-visible messages, not swallowed.

## React

- List `key` is a stable id, never the array index.
- No `useEffect` for values that can be derived during render; no state that duplicates props or query data.
- Effects clean up subscriptions, timers and listeners; hook dependency arrays are complete.
- No `any`, no `@ts-ignore` or `eslint-disable` without a written reason.
- Every new page, route or action has its place in the access rights, and loading, empty and error states.

## Process

- Nothing secret in the frontend; everything `VITE_*` or `NEXT_PUBLIC_*` ends up in the bundle.
- A new or changed feature updates its card in the feature map; a new lasting decision has an ADR.
- New logic comes with a focused test beside the file.

- Admin UI text is Ukrainian; long texts for the site use the visual rich-text editor, never raw Markdown.
- Admin edit uses the `ReferenceEditorDrawer` pattern and the «Цех» design system; no "all OK" badges.
- `apps/site`: no online orders (phone-only contact); the frozen Angular storefront gets no new code.
- A mutation whose BreviERP operation takes a `requestId` makes one id per attempt and renews it after success.
