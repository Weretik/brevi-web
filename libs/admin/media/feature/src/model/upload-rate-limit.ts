import { isAdminApiError } from '@admin/shared/api-client';

/** Waits per file before a 429 counts as a failure: about six minutes of windows, far more than one window needs. */
export const RATE_LIMIT_RETRIES = 6;

const DEFAULT_WAIT_SECONDS = 15;
/** The `Upload` limit of BreviERP counts 60 uploads in a fixed one-minute window. */
const WINDOW_SECONDS = 60;

/** The server refused the request for its rate limit (429); the file itself is fine. */
export function isRateLimited(cause: unknown): boolean {
  return isAdminApiError(cause) && cause.status === 429;
}

/**
 * How long to wait before the same file goes again: the server's Retry-After plus a second for clock drift, or,
 * when the browser could not read it, 15, 30, then 60 seconds. Never longer than the window and a second.
 */
export function rateLimitWaitMs(cause: unknown, attempt: number): number {
  const told = isAdminApiError(cause) ? cause.retryAfterSeconds : undefined;
  const seconds =
    told === undefined
      ? Math.min(DEFAULT_WAIT_SECONDS * 2 ** attempt, WINDOW_SECONDS)
      : Math.min(told + 1, WINDOW_SECONDS + 1);
  return seconds * 1000;
}

export const waitMs = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
