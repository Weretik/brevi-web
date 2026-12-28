import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MyDayBlock } from './my-day-block';
import { MyDayLeadRow } from './my-day-lead-row';
import { MyDayTaskRow } from './my-day-task-row';

import type { LeadSummary, MyDayTask } from '@admin/leads/model';

const now = new Date(2026, 11, 9, 10, 0);

const lead = {
  id: 3,
  company: 'ТОВ Склад',
  isOverdue: true,
  nextContactAt: new Date(2026, 11, 8, 10, 0).toISOString(),
  callCount: 1,
  contacts: '+380 67 000 00 00',
} as LeadSummary;

const task: MyDayTask = {
  id: 9,
  number: 'З-9',
  title: 'Надіслати КП',
  description: null,
  status: 'New',
  group: 'Crm',
  isUrgent: false,
  isOverdue: false,
  dueAt: new Date(2026, 11, 9, 15, 0).toISOString(),
  authorName: 'Віталій',
  customerPublicId: null,
  customerName: null,
  leadId: 3,
  leadCompany: null,
  version: 2,
};

afterEach(cleanup);

describe('«Мій день» rows', () => {
  it('marks an overdue lead and opens it with «Дзвонити»', () => {
    const onCall = vi.fn();
    render(<MyDayLeadRow lead={lead} now={now} onCall={onCall} />);
    expect(screen.getByText(/прострочено/)).toBeVisible();
    expect(screen.getByRole('link', { name: '+380 67 000 00 00' })).toHaveAttribute(
      'href',
      'tel:+380670000000',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Дзвонити: ТОВ Склад' }));
    expect(onCall).toHaveBeenCalledWith(3);
  });

  it('links a CRM task to its lead and marks it done with the checkbox', () => {
    const onDone = vi.fn();
    const onOpenLead = vi.fn();
    render(
      <MyDayTaskRow
        task={task}
        now={now}
        busy={false}
        onDone={onDone}
        onOpenLead={onOpenLead}
        clientHref={(id) => `/crm/counterparties/clients/${id}`}
      />,
    );
    expect(screen.getByText('Лід')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Відкрити картку ліда' }));
    expect(onOpenLead).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Готово: Надіслати КП' }));
    expect(onDone).toHaveBeenCalledWith(task);
  });

  it('links a client task to the client card', () => {
    render(
      <MyDayTaskRow
        task={{ ...task, leadId: null, customerPublicId: 'c-1', customerName: 'ТОВ Клієнт' }}
        now={now}
        busy={false}
        onDone={vi.fn()}
        onOpenLead={vi.fn()}
        clientHref={(id) => `/crm/counterparties/clients/${id}`}
      />,
    );
    expect(screen.getByRole('link', { name: 'ТОВ Клієнт' })).toHaveAttribute(
      'href',
      '/crm/counterparties/clients/c-1',
    );
  });

  it('says plainly when a block is empty', () => {
    render(
      <MyDayBlock
        id="own"
        title="Мої нагадування собі"
        count={0}
        empty="Нагадувань на сьогодні немає."
      >
        {null}
      </MyDayBlock>,
    );
    expect(screen.getByText('Нагадувань на сьогодні немає.')).toBeVisible();
  });

  it('shows a done task checked and locked, with the lead company', () => {
    render(
      <MyDayTaskRow
        task={{ ...task, status: 'Done', leadCompany: 'ТОВ Склад' }}
        now={now}
        busy={false}
        onDone={vi.fn()}
        onOpenLead={vi.fn()}
        clientHref={(id) => id}
      />,
    );
    const box = screen.getByRole('checkbox', { name: 'Готово: Надіслати КП' });
    expect(box).toBeChecked();
    expect(box).toBeDisabled();
    expect(screen.getByText('виконано')).toBeVisible();
    expect(screen.getByRole('button', { name: 'ТОВ Склад' })).toBeVisible();
  });
});
