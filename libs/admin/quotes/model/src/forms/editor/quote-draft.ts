import type { QuoteDecorationDraft, QuoteIncludedDraft } from './quote-decoration-draft';
import type {
  QuoteItemKind,
  QuoteItemLine,
  QuoteOptionFabric,
  QuoteTier,
} from '../../entities/quote/quote';

/** One editable price box; `manual` is the typed text, empty for the Catalog price. */
export interface QuotePriceDraft {
  readonly source: number | null;
  readonly manual: string;
  readonly shown: boolean;
}

export interface QuoteOptionDraft {
  /** Stable key for React lists. */
  readonly key: string;
  readonly id: number | null;
  readonly articleId: number | null;
  /** Reference fabric of the row (the first one of a multi-fabric variant); null for a PPE. */
  readonly fabricId: number | null;
  readonly title: string;
  readonly details: string | null;
  readonly fabricInfo: string | null;
  readonly isRecommended: boolean;
  readonly prices: Readonly<Record<QuoteTier, QuotePriceDraft>>;
  readonly manualReason: string;
  /** Who set the saved manual price and when, for the hint under the row. */
  readonly manualBy: string | null;
  /**
   * The fabrics with metres of a «Виріб з нуля» variant, or the one Reference fabric of a model row in another
   * fabric; empty for a Catalog variant and a PPE.
   */
  readonly fabrics: readonly QuoteOptionFabric[];
  /**
   * Full cost of one product of a «Виріб з нуля» variant or a model row in another fabric (saved, or from the
   * preview); the manager sees it under the row, the PDF never does. Null for a Catalog variant and a PPE.
   */
  readonly fullCost: number | null;
}

export interface QuoteItemDraft {
  readonly key: string;
  readonly id: number | null;
  readonly kind: QuoteItemKind;
  readonly productId: number | null;
  readonly code: string | null;
  readonly name: string;
  readonly subtitle: string | null;
  readonly description: string;
  readonly siteUrl: string | null;
  readonly photoUrl: string | null;
  readonly season: string | null;
  readonly supplierUrl: string;
  /** «Постачальник» of a one-off PPE: a name picked from the suppliers or typed. */
  readonly supplierName: string;
  readonly options: readonly QuoteOptionDraft[];
  /** Accessories and operations of a «Виріб з нуля», changed only in its composition panel. */
  readonly lines: readonly QuoteItemLine[];
  /** The row of a «Вишивка або нанесення» item; null for other items. */
  readonly decoration: QuoteDecorationDraft | null;
  /** Embroidery and print in the price of a product (QTE-001 R-37). */
  readonly included: QuoteIncludedDraft;
}

export interface QuoteDraft {
  readonly version: number;
  readonly internalName: string;
  readonly customerPublicId: string | null;
  readonly recipientName: string;
  readonly companyName: string;
  readonly clientComment: string;
  readonly managerNote: string;
  readonly items: readonly QuoteItemDraft[];
}

export const quoteTiers: readonly QuoteTier[] = ['retail', 'wholesale', 'large'];

export const quoteTierLabels: Readonly<Record<QuoteTier, string>> = {
  retail: 'до 9 шт.',
  wholesale: '10–40 шт.',
  large: 'від 41 шт.',
};

export const quoteItemSubtitles: Readonly<Record<QuoteItemKind, string>> = {
  Sewing: 'Швейна продукція · готові варіанти тканини',
  Ppe: 'ЗІЗ · готовий товар',
  OneOffPpe: 'ЗІЗ · разова позиція',
  CustomSewing: 'Швейна продукція · виріб з нуля',
  Embroidery: 'Вишивка',
  Decoration: 'Вишивка або нанесення',
};

/** The subtitle of a Catalog model whose composition was changed in the КП. */
export const quoteChangedModelSubtitle = 'Швейна продукція · змінений склад моделі';

/** Items whose prices come from the Catalog formula and are never typed. */
export const isSewingKind = (kind: QuoteItemKind): boolean =>
  kind === 'Sewing' || kind === 'CustomSewing';

/** Items whose prices are never typed in the КП: sewing (the Catalog formula) and embroidery (a saved calculation). */
export const isFixedPriceKind = (kind: QuoteItemKind): boolean =>
  isSewingKind(kind) || kind === 'Embroidery' || kind === 'Decoration';

/** Items that can have embroidery or print included in their price: products, not decoration rows. */
export const canIncludeDecoration = (kind: QuoteItemKind): boolean =>
  kind !== 'Embroidery' && kind !== 'Decoration';
