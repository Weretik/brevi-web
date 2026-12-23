import { describe, expect, it } from 'vitest';

import { itemStageMove, itemStageSteps, nextItemStage } from './production-item-steps';

import type { ItemApplication } from '../../entities/orders/production-order-applications';
import type { ProductionStage } from '../../entities/orders/production-tracking';

const item = (stages: ProductionStage[], withApplication = false) => ({
  stages,
  currentStage: stages[stages.length - 1] ?? ('New' as ProductionStage),
  applications: withApplication ? [{ kind: 'Print' } as ItemApplication] : [],
});

describe('item stage steps', () => {
  it('skips «Нанесення» for an item without applications', () => {
    expect(itemStageSteps(item(['New']))).not.toContain('Application');
    expect(itemStageSteps(item(['New'], true))).toContain('Application');
    expect(itemStageSteps(item(['Application']))).toContain('Application');
    expect(itemStageSteps(item(['New']))).not.toContain('New');
  });

  it('gives the step after the furthest ticked one', () => {
    expect(nextItemStage(item(['New']))).toBe('FabricOrdered');
    expect(nextItemStage(item(['FabricAvailable', 'Cutting']))).toBe('Sewing');
    expect(nextItemStage(item(['Cutting'], true))).toBe('Application');
    expect(nextItemStage(item(['Complete']))).toBeNull();
  });
});

const moving = (stages: ProductionStage[], extra = {}) => ({
  stages,
  currentStage: stages[stages.length - 1],
  quantity: 10,
  shippedQuantity: 0,
  shipmentUnconfirmed: false,
  ...extra,
});

describe('itemStageMove', () => {
  it('ticks a stage after the current one and keeps the earlier ticks', () => {
    expect(itemStageMove(moving(['FabricAvailable']), 'Sewing')).toEqual({
      kind: 'forward',
      stages: ['FabricAvailable', 'Sewing'],
      only: null,
    });
  });

  it('unticks the current stage', () => {
    expect(itemStageMove(moving(['Cutting', 'Sewing']), 'Sewing')).toEqual({
      kind: 'untick',
      stages: ['Cutting'],
      only: null,
    });
    expect(itemStageMove(moving(['Cutting']), 'Cutting')).toMatchObject({ stages: ['New'] });
  });

  it('goes back to an earlier stage and offers to change only its tick', () => {
    expect(itemStageMove(moving(['Cutting', 'Sewing', 'Ready']), 'Cutting')).toEqual({
      kind: 'back',
      stages: ['Cutting'],
      only: { ticked: false, stages: ['Sewing', 'Ready'] },
    });
    expect(itemStageMove(moving(['FabricAvailable', 'Sewing']), 'Cutting')).toEqual({
      kind: 'back',
      stages: ['FabricAvailable', 'Cutting'],
      only: { ticked: true, stages: ['FabricAvailable', 'Cutting', 'Sewing'] },
    });
  });

  it('does not offer a single tick at «Завершено», where the server ticks every stage', () => {
    expect(itemStageMove(moving(['Ready', 'Shipped', 'Complete']), 'Ready')).toEqual({
      kind: 'back',
      stages: ['Ready'],
      only: null,
    });
  });

  it('asks for the quantity of «Фактично відвантажено» while pieces are left', () => {
    expect(itemStageMove(moving(['Ready'], { shippedQuantity: 4 }), 'Shipped')).toEqual({
      kind: 'ship',
    });
    expect(itemStageMove(moving(['Shipped'], { shipmentUnconfirmed: true }), 'Shipped')).toEqual({
      kind: 'ship',
    });
    expect(itemStageMove(moving(['Ready'], { shippedQuantity: 10 }), 'Shipped')).toMatchObject({
      kind: 'forward',
    });
  });
});
