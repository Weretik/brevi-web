import { hasLineDetails, markEdited } from '@admin/production/model';
import { ProductionItemForm } from '@admin/production/ui';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Alert,
  Button,
  Checkbox,
  Collapse,
  FormControlLabel,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';

import { ProductionOrderCreateFiles } from './production-order-create-files';
import { ProductionOrderCreateSummary } from './production-order-create-summary';
import { useEmbroideryPicker } from '../../../hooks/order-items/use-embroidery-picker';
import { useProductionColors } from '../../../hooks/order-items/use-production-colors';

import type {
  CreateOrderLine,
  ProductionItemErrors,
  ProductionQuoteDraftItem,
} from '@admin/production/model';

interface Props {
  item: ProductionQuoteDraftItem;
  line: CreateOrderLine;
  errors: (ProductionItemErrors & { optionId?: string }) | undefined;
  disabled: boolean;
  onChange: (line: CreateOrderLine) => void;
}

/** A КП item as a compact card: a one-row summary and collapsible details with every other field. */
export function ProductionOrderCreateLine({ item, line, errors, disabled, onChange }: Props) {
  const embroidery = useEmbroideryPicker();
  const colors = useProductionColors();
  const id = `quote-item-${item.quoteItemId}`;
  const title = item.modelCode ? `${item.modelCode} · ${item.name}` : item.name;
  // Details open by themselves when something is filled in them or the item has an error, and stay open.
  const filled = hasLineDetails(line.values, line.sizeFiles.length) || Boolean(errors);
  const [seen, setSeen] = useState(filled);
  const [manual, setManual] = useState<boolean | null>(null);
  useEffect(() => {
    if (filled) setSeen(true);
  }, [filled]);
  const open = manual ?? seen;

  return (
    <Paper variant="outlined" role="group" aria-label={title} sx={{ p: 2 }}>
      <Stack sx={{ gap: 1.5 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={line.include}
              disabled={disabled}
              onChange={(event) => onChange({ ...line, include: event.target.checked })}
            />
          }
          label={<Typography sx={{ fontWeight: 600 }}>{title}</Typography>}
        />
        {line.include && (
          <>
            <ProductionOrderCreateSummary
              id={id}
              item={item}
              line={line}
              errors={errors}
              colors={colors}
              disabled={disabled}
              onChange={(next) =>
                onChange({
                  ...next,
                  edited: markEdited(line.edited, line.values, next.values),
                })
              }
            />
            {!item.norm && (
              <Alert severity="warning">
                Для моделі немає норми тканини, тож план тканини не порахується.
              </Alert>
            )}
            <Button
              size="small"
              aria-expanded={open}
              aria-controls={`${id}-details`}
              endIcon={<ExpandMoreIcon sx={{ transform: open ? 'rotate(180deg)' : 'none' }} />}
              sx={{ alignSelf: 'flex-start' }}
              onClick={() => setManual(!open)}
            >
              Деталі позиції
            </Button>
            <Collapse in={open} id={`${id}-details`}>
              <ProductionItemForm
                idPrefix={id}
                values={line.values}
                errors={errors ?? {}}
                norm={item.norm}
                withRate={false}
                hideSummary
                disabled={disabled}
                colors={colors}
                embroidery={embroidery}
                sizesAttachments={
                  <ProductionOrderCreateFiles
                    label="Додати файли розмірів"
                    files={line.sizeFiles}
                    disabled={disabled}
                    onChange={(sizeFiles) => onChange({ ...line, sizeFiles })}
                  />
                }
                onChange={(values) => onChange({ ...line, values })}
              />
            </Collapse>
          </>
        )}
      </Stack>
    </Paper>
  );
}
