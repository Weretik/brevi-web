import { Table, TableBody } from '@mui/material';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { QuoteOptionRow } from './quote-option-row';

import type { QuoteOptionDraft } from '@admin/quotes/model';

const option = (patch: Partial<QuoteOptionDraft> = {}): QuoteOptionDraft => ({
  key: 'o-1',
  id: 1,
  articleId: null,
  fabricId: 4,
  title: 'Грета',
  details: null,
  fabricInfo: null,
  isRecommended: false,
  prices: {
    retail: { source: 480, manual: '', shown: true },
    wholesale: { source: 430, manual: '', shown: true },
    large: { source: 400, manual: '', shown: true },
  },
  manualReason: '',
  manualBy: null,
  fabrics: [{ fabricId: 4, name: 'Грета', meters: 1.5 }],
  fullCost: 240,
  ...patch,
});

const renderRow = (value: QuoteOptionDraft, sewing = true) =>
  render(
    <Table>
      <TableBody>
        <QuoteOptionRow
          option={value}
          sewing={sewing}
          embroidery={false}
          editable={false}
          removable
          label="Куртка, Грета"
          fabricFacts={new Map()}
          onRecommend={vi.fn()}
          onTierChange={vi.fn()}
          onRemove={vi.fn()}
        />
      </TableBody>
    </Table>,
  );

afterEach(cleanup);

describe('КП price row cost (R-36)', () => {
  it('shows the manager the cost of a fabric variant', () => {
    renderRow(option());

    expect(screen.getByText('Собівартість 240,00 грн')).toBeVisible();
  });

  it('shows no cost when it is unknown or the row is not sewing', () => {
    renderRow(option({ fullCost: null }));
    expect(screen.queryByText(/Собівартість/)).toBeNull();
    cleanup();

    renderRow(option(), false);
    expect(screen.queryByText(/Собівартість/)).toBeNull();
  });
});
