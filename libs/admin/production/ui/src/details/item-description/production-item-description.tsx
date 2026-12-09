import { applicationText, formatMeters } from '@admin/production/model';
import { Stack, Typography } from '@mui/material';

import { ItemCompositionTable } from './item-composition-table';
import { ItemDescriptionFacts } from './item-description-facts';
import { ItemDescriptionNotes } from './item-description-notes';
import { ProductionItemEmbroideries } from './production-item-embroideries';
import { ProductionItemSection } from '../../components/order-items/production-item-section';

import type { ProductionItem, ProductionOrder, ProductionOrderFile } from '@admin/production/model';

interface Props {
  order: Pick<ProductionOrder, 'clientName' | 'permissions'>;
  item: ProductionItem;
  /** Files of this item; the ones of kind «Розміри» show under the sizes. */
  files: readonly ProductionOrderFile[];
}

/** Planned fabric per colour from the saved composition, in metres. */
function fabricByColor(item: ProductionItem) {
  return (item.description?.composition ?? []).filter((x) => x.unit === 'Metre' && x.plan !== null);
}

/**
 * «Опис» of an item: everything the manager entered laid out like the print form «Завдання на виробництво»:
 * the head, the saved composition, planned fabric, sizes, changes, comment and applications with embroidery.
 */
export function ProductionItemDescription({ order, item, files }: Props) {
  const description = item.description;
  const planned = fabricByColor(item);
  return (
    <Stack sx={{ gap: 2 }}>
      <ProductionItemSection title="Завдання на виробництво">
        <ItemDescriptionFacts
          item={item}
          clientName={order.clientName}
          permissions={order.permissions}
        />
      </ProductionItemSection>
      {description && (
        <ProductionItemSection title="Збережена комплектація">
          <ItemCompositionTable
            rows={description.composition}
            confirmed={description.compositionConfirmed}
          />
        </ProductionItemSection>
      )}
      {(item.plannedFabricMeters !== null || planned.length > 0) && (
        <ProductionItemSection
          title="Плановий розхід тканини"
          aside={
            item.plannedFabricMeters === null
              ? null
              : `Разом ${formatMeters(item.plannedFabricMeters)}`
          }
        >
          {planned.length > 0 ? (
            <Stack component="ul" sx={{ m: 0, pl: 2.5, gap: 0.25 }}>
              {planned.map((row, index) => (
                <Typography key={`${row.color}-${index}`} component="li" variant="body2">
                  {[row.purpose, row.color].filter(Boolean).join(' · ')}: {formatMeters(row.plan)}
                </Typography>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Розбивки за кольорами немає.
            </Typography>
          )}
        </ProductionItemSection>
      )}
      {(item.sizesText?.trim() ||
        item.technicalChanges?.trim() ||
        item.comment?.trim() ||
        files.some((x) => x.kind === 'Sizes')) && (
        <ProductionItemSection title="Розміри й примітки">
          <ItemDescriptionNotes
            sizesText={item.sizesText}
            sizeFiles={files.filter((x) => x.kind === 'Sizes')}
            technicalChanges={item.technicalChanges}
            comment={item.comment}
          />
        </ProductionItemSection>
      )}
      {item.applications.length > 0 && (
        <ProductionItemSection title="Нанесення">
          <Stack component="ul" sx={{ m: 0, pl: 2.5, gap: 0.25 }}>
            {item.applications.map((application, index) => (
              <Typography key={index} component="li" variant="body2">
                {applicationText(application)}
              </Typography>
            ))}
          </Stack>
          <ProductionItemEmbroideries
            applications={item.applications}
            canOpenCalculation={order.permissions.canCopy}
          />
        </ProductionItemSection>
      )}
    </Stack>
  );
}
