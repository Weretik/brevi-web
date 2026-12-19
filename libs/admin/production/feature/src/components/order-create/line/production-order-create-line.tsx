import { hasLineDetails } from '@admin/production/model';
import { ProductionItemForm } from '@admin/production/ui';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Alert, Button, Collapse, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { ProductionOrderCreateFacts } from './production-order-create-facts';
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
  /** Head of the workshop, Admin and Director see the sewing rate. */
  seesSewingRate: boolean;
  onChange: (line: CreateOrderLine) => void;
  /** Takes the item out of the task; the КП is not changed. */
  onRemove: () => void;
}

/** An added КП item as a compact card: a one-row summary and collapsible details with every other field. */
export function ProductionOrderCreateLine({
  item,
  line,
  errors,
  disabled,
  seesSewingRate,
  onChange,
  onRemove,
}: Props) {
  const embroidery = useEmbroideryPicker();
  const colors = useProductionColors();
  const id = `quote-item-${item.quoteItemId}`;
  const title = item.modelCode ? `${item.modelCode} · ${item.name}` : item.name;
  // Details open by themselves when something is filled in them or the item has an error, and stay open.
  const filled =
    hasLineDetails(line.values, line.sizeFiles.length + line.extraFiles.length) || Boolean(errors);
  const [seen, setSeen] = useState(filled);
  const [manual, setManual] = useState<boolean | null>(null);
  useEffect(() => {
    if (filled) setSeen(true);
  }, [filled]);
  const open = manual ?? seen;

  return (
    <Paper variant="outlined" role="group" aria-label={title} sx={{ p: 2 }}>
      <Stack sx={{ gap: 1.5 }}>
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
        >
          <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
          <Button
            size="small"
            color="inherit"
            startIcon={<DeleteOutlineIcon />}
            disabled={disabled}
            aria-label={`Прибрати ${title} із завдання`}
            onClick={onRemove}
          >
            Прибрати
          </Button>
        </Stack>
        <>
          <ProductionOrderCreateFacts
            item={item}
            optionId={line.optionId}
            seesSewingRate={seesSewingRate}
          />
          <ProductionOrderCreateSummary
            id={id}
            item={item}
            line={line}
            errors={errors}
            colors={colors}
            disabled={disabled}
            onChange={onChange}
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
              otherAttachments={
                <ProductionOrderCreateFiles
                  label="Додати файли позиції (будь-який формат)"
                  files={line.extraFiles}
                  disabled={disabled}
                  onChange={(extraFiles) => onChange({ ...line, extraFiles })}
                />
              }
              onChange={(values) => onChange({ ...line, values })}
            />
          </Collapse>
        </>
      </Stack>
    </Paper>
  );
}
