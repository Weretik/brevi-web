import { firstLeadPhone, leadOwnerChoices, leadSourceLabels } from '@admin/leads/model';
import { Box, Link, Stack, Typography } from '@mui/material';

import { LeadOwnerSelect } from '../../components/card/lead-owner-select';
import { LeadResultPill } from '../../components/status/lead-result-pill';
import { mono } from '../../components/status/mono';

import type { LeadPerson, LeadSummary, LeadViewer } from '@admin/leads/model';
import type { GridColDef } from '@mui/x-data-grid';

export interface LeadOwnerColumn {
  readonly managers: readonly LeadPerson[];
  readonly viewer: LeadViewer;
  /** The lead whose owner is being saved. */
  readonly busyId: number | null;
  readonly onAssign: (lead: LeadSummary, ownerUserId: number | null) => void;
}

const two = { py: 0.75, lineHeight: 1.3, minWidth: 0 } as const;

/** Columns of «Ліди»: №, the company, its manager (a select), the phone and the last call. */
export function leadColumns({
  managers,
  viewer,
  busyId,
  onAssign,
}: LeadOwnerColumn): GridColDef<LeadSummary>[] {
  return [
    {
      field: 'sourceId',
      headerName: '№',
      width: 72,
      cellClassName: 'lead-mono',
      valueGetter: (_value, row) => (row.sourceId === null ? '—' : String(row.sourceId)),
    },
    {
      field: 'company',
      headerName: 'Назва',
      flex: 1.4,
      minWidth: 240,
      renderCell: ({ row }) => (
        <Box sx={two}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
            {row.company}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="p">
            {[row.region, row.industry].filter(Boolean).join(' · ') || '—'}
            {row.source !== 'Sheet' && (
              <Box component="span" sx={{ ml: 1, color: 'primary.dark', fontWeight: 600 }}>
                {leadSourceLabels[row.source]}
              </Box>
            )}
            {row.isConverted && (
              <Box component="span" sx={{ ml: 1, color: 'success.main', fontWeight: 600 }}>
                Клієнт
              </Box>
            )}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'owner',
      headerName: 'Менеджер',
      width: 190,
      renderCell: ({ row }) => (
        <Stack sx={{ justifyContent: 'center', height: '100%' }}>
          <LeadOwnerSelect
            owner={row.owner}
            choices={leadOwnerChoices(row.owner, managers, viewer, row.isConverted)}
            busy={busyId === row.id}
            label={`Менеджер: ${row.company}`}
            onChange={(userId) => onAssign(row, userId)}
          />
        </Stack>
      ),
    },
    {
      field: 'phone',
      headerName: 'Телефон',
      width: 170,
      renderCell: ({ row }) => {
        const phone = firstLeadPhone(row.contacts);
        return phone ? (
          <Link
            href={phone.href ?? undefined}
            sx={mono}
            onClick={(event) => event.stopPropagation()}
          >
            {phone.text}
          </Link>
        ) : (
          <Typography variant="body2" color="text.secondary">
            —
          </Typography>
        );
      },
    },
    {
      field: 'lastResult',
      headerName: 'Коментар · результат дзвінка',
      flex: 1.6,
      minWidth: 260,
      renderCell: ({ row }) =>
        row.lastResultName || row.lastComment ? (
          <Stack direction="row" sx={{ gap: 1, alignItems: 'center', height: '100%', minWidth: 0 }}>
            {row.lastResultName && (
              <LeadResultPill name={row.lastResultName} outcome={row.lastOutcome} />
            )}
            {row.lastComment && (
              <Typography variant="body2" color="text.secondary" noWrap title={row.lastComment}>
                {row.lastComment}
              </Typography>
            )}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            ще не дзвонили
          </Typography>
        ),
    },
  ];
}
