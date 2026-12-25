/** The fabric card of an item, as far as its row in the order needs it. */
export interface ItemFabricFigures {
  plan: readonly { layer: string; planned: number; consumed: number; overuse: number }[];
  /** Fabrics the plan does not have; `replaces`: instead of a planned one of the same layer. */
  outside: readonly {
    layer: string | null;
    replaces: boolean;
    consumed: number;
    overuse: number;
  }[];
  issued: number;
  returned: number;
}

/** Plan and fact, replacements included, of one layer of an item (main fabric, lining…); layers are never added together. */
export interface ItemFabricLayer {
  layer: string;
  plan: number | null;
  /** Metres used; null while loading or when the person cannot read the stock. */
  fact: number | null;
  /** Used above the plan of the whole quantity, summed by colour: one colour never hides another. */
  overuse: number;
}

export interface ItemFabricSummary {
  layers: ItemFabricLayer[];
  /** Metres of fabrics that are not in the plan, shown apart. */
  unplanned: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * «Тканина план/факт» of an item row. The metres stored on the item are only a fallback plan: an order
 * saved before the model had a norm keeps none, though the norm gives a plan today.
 */
export function itemFabricSummary(
  card: ItemFabricFigures | undefined,
  storedPlan: number | null,
): ItemFabricSummary {
  if (!card?.plan.length)
    return {
      layers: [{ layer: 'Upper', plan: storedPlan, fact: card ? 0 : null, overuse: 0 }],
      unplanned: card ? round(card.issued - card.returned) : 0,
    };
  const layers = [...new Set(card.plan.map((x) => x.layer))].map((layer) => {
    const parts = card.plan.filter((x) => x.layer === layer);
    const used = [...parts, ...card.outside.filter((x) => x.replaces && x.layer === layer)];
    const sum = (values: number[]) => round(values.reduce((total, x) => total + x, 0));
    return {
      layer,
      plan: sum(parts.map((x) => x.planned)),
      fact: sum(used.map((x) => x.consumed)),
      overuse: sum(used.map((x) => x.overuse)),
    };
  });
  const used = layers.reduce((total, x) => total + x.fact, 0);
  return { layers, unplanned: Math.max(0, round(card.issued - card.returned - used)) };
}
