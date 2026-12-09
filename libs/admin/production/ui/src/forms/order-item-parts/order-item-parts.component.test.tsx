import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionItemFabricBreakdown } from './production-item-fabric-breakdown';
import { ProductionItemPlaceField } from './production-item-place-field';

import type { ItemApplicationFormValues } from '@admin/production/model';

afterEach(cleanup);

const application = (
  patch: Partial<ItemApplicationFormValues> = {},
): ItemApplicationFormValues => ({
  kind: 'Embroidery',
  place: '',
  description: '',
  color: '',
  embroidery: null,
  ...patch,
});

const norm = {
  oneColor: null,
  twoColorsMain: 1.2,
  twoColorsAdditional: 0.6,
  threeColorsMain: null,
  threeColorsAdditional1: null,
  threeColorsAdditional2: null,
};

describe('ProductionItemPlaceField', () => {
  it('picks a listed place and clears the free text', () => {
    const onChange = vi.fn();
    render(
      <ProductionItemPlaceField
        id="p"
        application={application({ place: 'на рукаві' })}
        disabled={false}
        onChange={onChange}
      />,
    );
    expect(screen.getByLabelText('Своє місце')).toHaveProperty('value', 'на рукаві');
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Місце' }));
    fireEvent.click(screen.getByRole('option', { name: 'Спина + кишеня' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ place: 'Спина + кишеня', placeOther: false }),
    );
  });

  it('shows the text field after «Інше» is chosen', () => {
    const onChange = vi.fn();
    render(
      <ProductionItemPlaceField
        id="p"
        application={application()}
        disabled={false}
        onChange={onChange}
      />,
    );
    expect(screen.queryByLabelText('Своє місце')).toBeNull();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Місце' }));
    fireEvent.click(screen.getByRole('option', { name: 'Інше' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ place: '', placeOther: true }));
  });
});

describe('ProductionItemFabricBreakdown', () => {
  it('lists the fabric per colour with the total', () => {
    render(
      <ProductionItemFabricBreakdown
        norm={norm}
        values={{ quantity: '5', mainColor: 'Сірий', additionalColors: ['Зелений'] }}
      />,
    );
    expect(screen.getByText(/Сірий \(основний\): 1,2 м × 5 = 6 м/)).toBeTruthy();
    expect(screen.getByText(/Зелений \(додатковий 1\): 0,6 м × 5 = 3 м/)).toBeTruthy();
    expect(screen.getByText('Разом: 9 м')).toBeTruthy();
  });

  it('says there is no norm', () => {
    render(
      <ProductionItemFabricBreakdown
        norm={null}
        values={{ quantity: '5', mainColor: '', additionalColors: [] }}
      />,
    );
    expect(screen.getByText(/немає норми/)).toBeTruthy();
  });
});
