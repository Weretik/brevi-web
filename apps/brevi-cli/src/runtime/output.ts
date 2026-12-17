/** What a command prints; `main` writes it out and sets the exit code. */
export interface CommandResult {
  /** 0 done, 1 the API refused, 2 the command was typed wrong. */
  exitCode: 0 | 1 | 2;
  stdout?: string;
  stderr?: string;
}

/** JSON by default, because the agent reads it (and `jq` works); `--table` for a person. */
export const printJson = (value: unknown): CommandResult => ({
  exitCode: 0,
  stdout: JSON.stringify(value, null, 2),
});

export const printTable = (rows: readonly Record<string, unknown>[]): CommandResult => {
  if (rows.length === 0) return { exitCode: 0, stdout: '(порожньо)' };
  const columns = Object.keys(rows[0] ?? {});
  const text = (value: unknown) => (value === null || value === undefined ? '' : String(value));
  const widths = columns.map((column) =>
    Math.max(column.length, ...rows.map((row) => text(row[column]).length)),
  );
  const line = (cells: string[]) => cells.map((cell, i) => cell.padEnd(widths[i] ?? 0)).join('  ');
  return {
    exitCode: 0,
    stdout: [line(columns), ...rows.map((row) => line(columns.map((c) => text(row[c]))))].join(
      '\n',
    ),
  };
};

/** One line the agent can act on: the HTTP status and the API's own message, never the token. */
export const apiFailure = (status: number, problem: unknown): CommandResult => {
  const detail =
    problem && typeof problem === 'object'
      ? ((problem as { detail?: string; title?: string }).detail ??
        (problem as { title?: string }).title)
      : undefined;
  const hint =
    status === 401
      ? 'Токен не прийнято: він відкликаний, прострочений, або доступ через CLI вимкнено. Запустіть `brevi login`.'
      : status === 403
        ? 'Немає прав на цю дію у вашої ролі.'
        : (detail ?? 'Запит не виконано.');
  // Validation answers carry the field errors: the agent fixes the body by them.
  const errors =
    problem && typeof problem === 'object' ? (problem as { errors?: unknown }).errors : undefined;
  const fields = errors ? `\n${JSON.stringify(errors)}` : '';
  return { exitCode: 1, stderr: `Помилка ${status}: ${hint}${fields}` };
};

export const usageError = (message: string): CommandResult => ({
  exitCode: 2,
  stderr: `${message}\nДовідка: brevi --help`,
});
