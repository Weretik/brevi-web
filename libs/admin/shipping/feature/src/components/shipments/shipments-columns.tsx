import {
  formatDay,
  formatMoment,
  formatWaybill,
  isProblemState,
  shipmentStateLabels,
  shipmentStatusHint,
} from '@admin/shipping/model';
import { Box, Typography } from '@mui/material';

import { RefreshStatusButton } from './refresh-status-button';

import type { Shipment } from '@admin/shipping/model';
import type { GridColDef } from '@mui/x-data-grid';

const cell = { py: 1, minWidth: 0, whiteSpace: 'normal', lineHeight: 1.3 } as const;
const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** Columns of «Відправки»: the waybill, where and to which legal entity it went, its status. */
export function shipmentsColumns(customerId: string): GridColDef<Shipment>[] {
  return [
    {
      field: 'waybillNumber',
      headerName: 'ТТН',
      width: 170,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={{ ...mono, py: 1 }}>
          {formatWaybill(row.waybillNumber)}
        </Typography>
      ),
    },
    {
      field: 'sentOn',
      headerName: 'Відправлено',
      width: 110,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={{ ...mono, py: 1 }}>
          {formatDay(row.sentOn)}
        </Typography>
      ),
    },
    {
      field: 'address',
      headerName: 'Куди',
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => (
        <Box sx={cell}>
          <Typography variant="body2">{row.address.title}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.address.recipientName}
            {row.seats > 1 ? `, місць: ${row.seats}` : ''}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'legalEntity',
      headerName: 'Юрособа',
      flex: 0.8,
      minWidth: 160,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={cell}>
          {row.legalEntity?.name ?? '—'}
        </Typography>
      ),
    },
    {
      field: 'state',
      headerName: 'Статус',
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => (
        <Box sx={cell}>
          <Typography variant="body2" color={isProblemState(row.state) ? 'error' : 'text.primary'}>
            {row.statusText ?? shipmentStateLabels[row.state]}
          </Typography>
          {shipmentStatusHint(row) && (
            <Typography variant="caption" color="text.secondary">
              {shipmentStatusHint(row)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'checkedAt',
      headerName: 'Перевірено',
      width: 150,
      renderCell: ({ row }) => (
        <Typography variant="body2" color="text.secondary" sx={{ ...mono, py: 1 }}>
          {row.checkedAt ? formatMoment(row.checkedAt) : '—'}
        </Typography>
      ),
    },
    {
      field: 'refresh',
      headerName: '',
      width: 56,
      sortable: false,
      renderCell: ({ row }) => <RefreshStatusButton shipmentId={row.id} customerId={customerId} />,
    },
  ];
}
