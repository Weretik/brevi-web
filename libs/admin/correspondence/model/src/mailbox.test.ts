import { describe, expect, it } from 'vitest';

import { gmailReturn, mailboxHistory, mailboxProblem } from './mailbox';

import type { MyMailbox } from './mailbox';

const working: MyMailbox = {
  configured: true,
  address: 'manager@example.com',
  needsReconnect: false,
  historyReachedAt: '2026-06-01T10:00:00Z',
  historyComplete: false,
  lastRunAt: '2026-12-30T10:00:00Z',
  lastError: null,
};

describe('mailbox', () => {
  it('has no problem while it works', () => {
    expect(mailboxProblem(working)).toBeNull();
  });

  it('names one problem, the first that stops reading', () => {
    expect(mailboxProblem({ ...working, configured: false, address: null })).toContain(
      'на сервері',
    );
    expect(mailboxProblem({ ...working, address: null })).toContain('не підключено');
    expect(mailboxProblem({ ...working, needsReconnect: true, lastError: 'x' })).toContain(
      'Підключіть її ще раз',
    );
    expect(mailboxProblem({ ...working, lastError: 'Gmail не відповів.' })).toContain(
      'Gmail не відповів.',
    );
  });

  it('tells how far the history is read until it is complete', () => {
    expect(mailboxHistory(working)).toContain('до 01.06.2026');
    expect(mailboxHistory({ ...working, historyReachedAt: null })).toContain('ще завантажуються');
    expect(mailboxHistory({ ...working, historyComplete: true })).toBeNull();
    expect(mailboxHistory({ ...working, address: null })).toBeNull();
  });

  it('explains what Google answered', () => {
    expect(gmailReturn('connected', null).severity).toBe('success');
    expect(gmailReturn('error', 'taken').text).toBe('Цю пошту вже підключив інший користувач.');
    expect(gmailReturn('error', 'weird').text).toBe('Не вдалося підключити пошту.');
  });
});
