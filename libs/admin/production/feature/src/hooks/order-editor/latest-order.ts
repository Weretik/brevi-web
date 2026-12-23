import type { ProductionOrder } from '@admin/production/model';

/** The card or the answer of the last save, whichever is newer: the reload of the card comes later. */
export const latestOrder = (card: ProductionOrder | null, answer: ProductionOrder | null) =>
  card && answer && answer.id === card.id && answer.version > card.version ? answer : card;
