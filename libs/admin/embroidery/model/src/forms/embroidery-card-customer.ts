/** A client a calculation is saved for, as the client card gives it. */
export interface EmbroideryCardCustomer {
  readonly publicId: string;
  readonly name: string;
}

/** The navigation state a client card passes with «Новий розрахунок» (правка 19.12 п.55). */
export interface EmbroideryCardState {
  readonly embroideryCustomer: EmbroideryCardCustomer;
}

export function embroideryCardState(customer: EmbroideryCardCustomer): EmbroideryCardState {
  return { embroideryCustomer: customer };
}

/** The client a calculation started from a client card is saved for; null otherwise. */
export function readEmbroideryCardCustomer(state: unknown): EmbroideryCardCustomer | null {
  if (typeof state !== 'object' || state === null) return null;
  const customer = (state as Partial<EmbroideryCardState>).embroideryCustomer;
  return customer && typeof customer.publicId === 'string' && typeof customer.name === 'string'
    ? { publicId: customer.publicId, name: customer.name }
    : null;
}
