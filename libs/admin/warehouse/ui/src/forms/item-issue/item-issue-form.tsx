import {
  FABRIC_ISSUE_MAX_LINES,
  formatMeters,
  issueLineFor,
  issueShortages,
  missingPlanPart,
  shortageText,
} from '@admin/warehouse/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Alert, Button, Stack, TextField } from '@mui/material';

import { ItemIssueLine } from './item-issue-line';
import { WriteOffPreview } from './write-off-preview';

import type {
  FabricStockFabric,
  ItemFabric,
  ItemIssueErrors,
  ItemIssueFormValues,
  ItemIssueLineValues,
} from '@admin/warehouse/model';

interface Props {
  values: ItemIssueFormValues;
  errors: ItemIssueErrors;
  card: ItemFabric;
  /** Pairs the stock holds; every line takes one of them. */
  fabrics: readonly FabricStockFabric[];
  disabled: boolean;
  onChange: (values: ItemIssueFormValues) => void;
}

/** «Фактична витрата»: rows of the pair really used, its metres and day, and a comment. */
export function ItemIssueForm({ values, errors, card, fabrics, disabled, onChange }: Props) {
  const setLine = (key: string, patch: Partial<ItemIssueLineValues>) =>
    onChange({
      ...values,
      lines: values.lines.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    });

  const shortages = issueShortages(values, fabrics);
  const lastDay = values.lines.at(-1)?.usedOn ?? '';
  return (
    <Stack sx={{ gap: 2 }}>
      <TextField
        label="Кількість виробів цього списання"
        required
        value={values.products}
        error={Boolean(errors.products)}
        helperText={
          errors.products ??
          `На скільки виробів пішла ця тканина зараз, а не скільки в усьому завданні. У позиції ${card.quantity} шт.`
        }
        disabled={disabled}
        slotProps={{ htmlInput: { inputMode: 'numeric' } }}
        onChange={(event) => onChange({ ...values, products: event.target.value })}
      />
      <TextField
        label="Коментар"
        value={values.note}
        error={Boolean(errors.note)}
        helperText={errors.note}
        disabled={disabled}
        onChange={(event) => onChange({ ...values, note: event.target.value })}
      />
      {errors.lines && <Alert severity="error">{errors.lines}</Alert>}
      {values.lines.map((line, index) => {
        const absent = missingPlanPart(line, card, fabrics);
        const shortage = shortages.find((x) => x.lineKeys[0] === line.key);
        return (
          <Stack key={line.key} sx={{ gap: 1 }}>
            <ItemIssueLine
              line={line}
              index={index}
              errors={errors.line[line.key] ?? {}}
              card={card}
              fabrics={fabrics}
              disabled={disabled}
              canRemove={values.lines.length > 1}
              onChange={(patch) => setLine(line.key, patch)}
              onRemove={() =>
                onChange({ ...values, lines: values.lines.filter((x) => x.key !== line.key) })
              }
            />
            {absent && (
              <Alert severity="error">
                {absent.fabricCode} · {absent.color}: на складі немає, за планом потрібно{' '}
                {formatMeters(absent.missing)}. Оберіть іншу тканину або спершу внесіть прихід.
              </Alert>
            )}
            {shortage && <Alert severity="error">{shortageText(shortage)}</Alert>}
          </Stack>
        );
      })}
      <Button
        startIcon={<AddOutlinedIcon />}
        disabled={disabled || values.lines.length >= FABRIC_ISSUE_MAX_LINES}
        sx={{ alignSelf: 'flex-start' }}
        onClick={() =>
          onChange({ ...values, lines: [...values.lines, issueLineFor(null, fabrics, lastDay)] })
        }
      >
        Додати рядок
      </Button>
      <WriteOffPreview values={values} card={card} fabrics={fabrics} />
    </Stack>
  );
}
