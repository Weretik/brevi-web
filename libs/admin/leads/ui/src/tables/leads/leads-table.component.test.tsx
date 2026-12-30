import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LeadsTable } from './leads-table';

import type { LeadSummary, LeadViewer } from '@admin/leads/model';

const lead = (id: number, extra: Partial<LeadSummary> = {}): LeadSummary => ({
  id,
  sourceId: id + 100,
  source: 'Sheet',
  company: `Підприємство ${id}`,
  category: 'A',
  region: 'Львів',
  industry: 'Склад',
  callReason: null,
  stage: 'InWork',
  owner: null,
  lastResultName: null,
  lastOutcome: null,
  lastComment: null,
  lastCallAt: null,
  nextContactAt: null,
  isOverdue: false,
  callCount: 0,
  addedOn: null,
  inSheet: true,
  contacts: '+380 93 405 94 66; info@ls.ua',
  email: null,
  whomToCall: null,
  isConverted: false,
  version: 1,
  ...extra,
});

const managers = [
  { userId: 5, name: 'Анастасія' },
  { userId: 7, name: 'Олег' },
];
const manager: LeadViewer = { userId: 5, isAdmin: false, canEdit: true };

afterEach(cleanup);

function renderTable(rows: LeadSummary[], viewer = manager) {
  const onOpen = vi.fn();
  const onAssign = vi.fn();
  render(
    <LeadsTable
      rows={rows}
      rowCount={rows.length}
      loading={false}
      narrowed={false}
      paginationModel={{ page: 0, pageSize: 50 }}
      onPaginationModelChange={vi.fn()}
      onOpen={onOpen}
      managers={managers}
      viewer={viewer}
      busyId={null}
      onAssign={onAssign}
    />,
  );
  return { onOpen, onAssign };
}

describe('LeadsTable', () => {
  it('shows №, the company with its source, the first phone and the last call', () => {
    renderTable([
      lead(1, {
        sourceId: null,
        source: 'KeepinCrm',
        lastResultName: 'Передзвонити',
        lastOutcome: 'Callback',
        lastComment: 'після обіду',
      }),
    ]);
    const row = screen.getAllByRole('row')[1];
    expect(within(row).getByText('—')).toBeInTheDocument();
    expect(within(row).getByText('KeepinCRM')).toBeInTheDocument();
    expect(within(row).getByRole('link', { name: '+380 93 405 94 66' })).toHaveAttribute(
      'href',
      'tel:+380934059466',
    );
    expect(within(row).getByText('Передзвонити')).toBeInTheDocument();
    expect(within(row).getByText('після обіду')).toBeInTheDocument();
  });

  it('lets a manager take a free lead only for himself', () => {
    const { onAssign, onOpen } = renderTable([lead(1)]);
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Менеджер: Підприємство 1' }));
    const options = screen.getAllByRole('option');
    expect(options.map((x) => x.textContent)).toEqual(['— вільно —', 'Анастасія', 'Олег']);
    expect(options[2]).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(options[1]);
    expect(onAssign).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }), 5);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('locks a lead another manager holds and opens the card on a row click', () => {
    const { onOpen } = renderTable([lead(2, { owner: managers[1] })]);
    expect(screen.getByRole('combobox', { name: 'Менеджер: Підприємство 2' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    fireEvent.click(screen.getByText('Підприємство 2'));
    expect(onOpen).toHaveBeenCalledWith(2);
  });
});
