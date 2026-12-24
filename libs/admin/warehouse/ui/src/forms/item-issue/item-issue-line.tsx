import {
  fabricLayerLabels,
  fabricLayers,
  formatMeters,
  issueLinePart,
} from '@admin/warehouse/model';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, MenuItem, Paper, Stack, TextField, Tooltip, Typography } from '@mui/material';

import { ItemIssuePairFields } from './item-issue-pair-fields';

import type {
  FabricLayer,
  FabricStockFabric,
  ItemFabric,
  ItemIssueErrors,
  ItemIssueLineValues,
} from '@admin/warehouse/model';

interface Props {
  line: ItemIssueLineValues;
  index: number;
  errors: ItemIssueErrors['line'][string];
  card: ItemFabric;
  fabrics: readonly FabricStockFabric[];
  disabled: boolean;
  /** More than one line: this one may be removed. */
  canRemove: boolean;
  onChange: (patch: Partial<ItemIssueLineValues>) => void;
  onRemove: () => void;
}

/** One row of «Фактична витрата»: the role of the fabric, the pair, metres, day and a note. */
export function ItemIssueLine({
  line,
  index,
  errors: own,
  card,
  fabrics,
  disabled,
  canRemove,
  onChange,
  onRemove,
}: Props) {
  const part = issueLinePart(line, card);
  return (
    <Paper variant="outlined" sx={{ p: 1.5 }}>
      <Stack sx={{ gap: 1.5 }}>
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
          <Typography variant="subtitle2" component="h4" sx={{ flex: 1 }}>
            {part
              ? `Рядок ${index + 1} · План: ${part.fabricCode} · ${part.color}, ${formatMeters(part.planned)}`
              : `Рядок ${index + 1}`}
          </Typography>
          {!part && (
            <TextField
              select
              size="small"
              label="Шар виробу"
              value={line.layer}
              disabled={disabled}
              sx={{ width: 180 }}
              onChange={(event) => onChange({ layer: event.target.value as FabricLayer })}
            >
              {fabricLayers.map((layer) => (
                <MenuItem key={layer} value={layer}>
                  {fabricLayerLabels[layer]}
                </MenuItem>
              ))}
            </TextField>
          )}
          <Tooltip title="Прибрати рядок">
            <span>
              <IconButton
                aria-label={`Прибрати рядок ${index + 1}`}
                disabled={disabled || !canRemove}
                onClick={onRemove}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
        <ItemIssuePairFields
          line={line}
          errors={own}
          fabrics={fabrics}
          disabled={disabled}
          onChange={onChange}
        />
        <TextField
          label="Дата витрати"
          type="date"
          size="small"
          required
          value={line.usedOn}
          error={Boolean(own.usedOn)}
          helperText={own.usedOn ?? 'День, коли тканину фактично використали.'}
          disabled={disabled}
          sx={{ width: { sm: 220 } }}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => onChange({ usedOn: event.target.value })}
        />
        <TextField
          label="Примітка рядка"
          size="small"
          value={line.note}
          error={Boolean(own.note)}
          helperText={own.note}
          disabled={disabled}
          onChange={(event) => onChange({ note: event.target.value })}
        />
      </Stack>
    </Paper>
  );
}
