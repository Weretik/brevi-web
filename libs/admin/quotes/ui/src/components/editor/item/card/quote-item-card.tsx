import { Alert, Card } from '@mui/material';

import { QuoteItemDescription } from './quote-item-description';
import { QuoteItemFooter } from './quote-item-footer';
import { QuoteDecorationFields } from '../decoration/quote-decoration-fields';
import { QuoteIncludedDecoration } from '../decoration/quote-included-decoration';
import { QuoteItemHeader } from '../header/quote-item-header';
import { QuoteItemPrices } from '../prices/quote-item-prices';

import type {
  QuoteFabricFacts,
  QuoteItemDraft,
  QuoteOptionDraft,
  QuoteTier,
} from '@admin/quotes/model';

interface Props {
  item: QuoteItemDraft;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  itemError: string | undefined;
  optionErrors: Readonly<Record<string, string>>;
  onChange: (patch: Partial<QuoteItemDraft>) => void;
  onTierChange: (
    optionKey: string,
    tier: QuoteTier,
    patch: { shown?: boolean; manual?: string },
  ) => void;
  onOptionChange: (
    optionKey: string,
    change: (option: QuoteOptionDraft) => QuoteOptionDraft,
  ) => void;
  onRecommend: (optionKey: string) => void;
  onRemoveOption: (optionKey: string) => void;
  onAddFabric: () => void;
  /** «Змінити склад» of a «Виріб з нуля» or a Catalog model. */
  onEditComposition: () => void;
  /** «Змінити фото»: another photo of the item's product (CAT-018). */
  onChangePhoto?: () => void;
  /** «Що змінено» of a changed Catalog model: its differences from the Catalog composition. */
  onShowChanges?: () => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
  /** Current Reference fabrics for the manager line under each fabric (R-31). */
  fabricFacts: ReadonlyMap<number, QuoteFabricFacts>;
  /** Opens the card of a fabric's supplier (R-32). */
  onOpenSupplier?: (facts: QuoteFabricFacts) => void;
  /** Existing suppliers for «Постачальник» of a one-off PPE. */
  supplierNames?: readonly string[];
}

/** The anchor the «Перед надсиланням» links scroll to. */
export const quoteItemAnchor = (key: string) => `quote-item-${key}`;

/** A compact КП item: header, the price table and the description, always open for editing. */
export function QuoteItemCard({
  item,
  position,
  isFirst,
  isLast,
  itemError,
  optionErrors,
  onChange,
  onTierChange,
  onOptionChange,
  onRecommend,
  onRemoveOption,
  onAddFabric,
  onEditComposition,
  onChangePhoto,
  onShowChanges,
  onMove,
  onRemove,
  fabricFacts,
  onOpenSupplier,
  supplierNames,
}: Props) {
  const oneOff = item.kind === 'OneOffPpe';
  const decoration = item.kind === 'Decoration';
  const label = oneOff ? item.name || 'Разова позиція' : item.name;
  return (
    <Card
      variant="outlined"
      id={quoteItemAnchor(item.key)}
      aria-label={`Позиція ${position}: ${label}`}
      sx={{ scrollMarginTop: 96, borderColor: itemError ? 'warning.main' : undefined }}
    >
      <QuoteItemHeader
        item={item}
        position={position}
        label={label}
        isFirst={isFirst}
        isLast={isLast}
        onChange={onChange}
        onEditComposition={onEditComposition}
        onChangePhoto={onChangePhoto}
        onShowChanges={onShowChanges}
        onMove={onMove}
        onRemove={onRemove}
      />

      {decoration ? (
        <QuoteDecorationFields item={item} onChange={onChange} />
      ) : (
        <QuoteItemPrices
          item={item}
          itemName={label}
          optionErrors={optionErrors}
          onTierChange={onTierChange}
          onReasonChange={(optionKey, reason) =>
            onOptionChange(optionKey, (current) => ({ ...current, manualReason: reason }))
          }
          onRecommend={onRecommend}
          onRemoveOption={onRemoveOption}
          onRemoveItem={onRemove}
          fabricFacts={fabricFacts}
          onOpenSupplier={onOpenSupplier}
        />
      )}
      <QuoteIncludedDecoration item={item} onChange={onChange} />
      <QuoteItemDescription item={item} onChange={onChange} />
      <QuoteItemFooter
        item={item}
        onChange={onChange}
        onAddFabric={onAddFabric}
        onEditComposition={onEditComposition}
        supplierNames={supplierNames}
      />
      {itemError && (
        <Alert severity="warning" sx={{ m: 2, mt: 0 }}>
          {itemError}
        </Alert>
      )}
    </Card>
  );
}
