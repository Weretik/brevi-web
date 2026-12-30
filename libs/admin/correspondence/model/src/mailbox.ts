/** The signed-in person's work Gmail connected for reading (MAIL-001 R-01). */
export interface MyMailbox {
  /** The server has the Google client; without it nobody can connect. */
  readonly configured: boolean;
  /** Null: not connected. */
  readonly address: string | null;
  readonly needsReconnect: boolean;
  readonly historyReachedAt: string | null;
  readonly historyComplete: boolean;
  readonly lastRunAt: string | null;
  readonly lastError: string | null;
}

export interface GmailReturn {
  readonly severity: 'success' | 'error';
  readonly text: string;
}

const kyivDay = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const reasons: Readonly<Record<string, string>> = {
  expired: 'Час на підключення минув. Спробуйте ще раз.',
  denied: 'У Google не надали доступ до читання листів.',
  google: 'Google не підтвердив доступ. Спробуйте ще раз і поставте галочку про читання листів.',
  taken: 'Цю пошту вже підключив інший користувач.',
  another: 'У вас уже підключено іншу пошту. Спочатку відключіть її.',
  twice: 'Пошту підключали двічі одночасно. Оновіть сторінку.',
};

/** What to tell after Google brought the person back with `?gmail=connected|error&reason=…`. */
export function gmailReturn(outcome: string, reason: string | null): GmailReturn {
  return outcome === 'connected'
    ? { severity: 'success', text: 'Пошту підключено. Перші листи з’являться протягом 15 хвилин.' }
    : { severity: 'error', text: reasons[reason ?? ''] ?? 'Не вдалося підключити пошту.' };
}

/** The one problem of the mailbox that the person can act on or should know; null when it works. */
export function mailboxProblem(mailbox: MyMailbox): string | null {
  if (!mailbox.configured) return 'Читання пошти ще не налаштовано на сервері.';
  if (!mailbox.address) return 'Робочу пошту не підключено, тому нових листів немає.';
  if (mailbox.needsReconnect) return 'Google більше не дає доступу до пошти. Підключіть її ще раз.';
  return mailbox.lastError ? `Останнє читання пошти не вдалося: ${mailbox.lastError}` : null;
}

/** How far the history is read while it is not complete; null otherwise. */
export function mailboxHistory(mailbox: MyMailbox): string | null {
  if (!mailbox.address || mailbox.needsReconnect || mailbox.historyComplete) return null;
  return mailbox.historyReachedAt
    ? `Листи завантажено до ${kyivDay.format(new Date(mailbox.historyReachedAt))}, старіші ще завантажуються (усього за два роки).`
    : 'Листи за два роки ще завантажуються.';
}
