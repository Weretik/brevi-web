import {
  fabricIssuePurposeLabels,
  fabricLayerLabels,
  formatDay,
  formatMeters,
} from '@admin/warehouse/model';
import {
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import type { ItemUsageRow } from '@admin/warehouse/model';

interface Props {
  rows: readonly ItemUsageRow[];
  busy: boolean;
  /** Absent: the person may not change the stock, or the task is closed. */
  onEdit?: (row: ItemUsageRow) => void;
  onCancel?: (row: ItemUsageRow) => void;
}

const purposeText = (row: ItemUsageRow) =>
  `${fabricIssuePurposeLabels[row.purpose]}${
    row.layer && row.layer !== 'Upper' ? ` (${fabricLayerLabels[row.layer]})` : ''
  }`;

/** «Фактична витрата»: what the item really used, one row per movement, newest first. */
export function ItemFabricUsageTable({ rows, busy, onEdit, onCancel }: Props) {
  if (rows.length === 0)
    return (
      <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1.5 }}>
        Фактичну витрату ще не записано.
      </Typography>
    );
  const actions = Boolean(onEdit || onCancel);
  return (
    <TableContainer>
      <Table size="small" aria-label="Фактична витрата">
        <TableHead>
          <TableRow>
            <TableCell>Дата</TableCell>
            <TableCell>Тканина</TableCell>
            <TableCell>Колір</TableCell>
            <TableCell align="right">Метри</TableCell>
            <TableCell>Що</TableCell>
            <TableCell>Хто</TableCell>
            {actions && <TableCell />}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const x = row.movement;
            const editable = x.canEdit && !x.isVoided;
            return (
              <TableRow key={x.id} sx={{ opacity: x.isVoided ? 0.6 : 1 }}>
                <TableCell>{formatDay(x.operationDate)}</TableCell>
                <TableCell>
                  {x.fabricCode} · {x.fabricName}
                </TableCell>
                <TableCell>{x.color}</TableCell>
                <TableCell align="right">
                  {x.isVoided ? 'скасовано' : formatMeters(x.meters)}
                </TableCell>
                <TableCell>{purposeText(row)}</TableCell>
                <TableCell>{x.createdByName}</TableCell>
                {actions && (
                  <TableCell align="right">
                    {editable && (
                      <Stack direction="row" sx={{ gap: 0.5, justifyContent: 'flex-end' }}>
                        {onEdit && (
                          <Button size="small" disabled={busy} onClick={() => onEdit(row)}>
                            Виправити
                          </Button>
                        )}
                        {onCancel && (
                          <Button size="small" disabled={busy} onClick={() => onCancel(row)}>
                            Скасувати
                          </Button>
                        )}
                      </Stack>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
