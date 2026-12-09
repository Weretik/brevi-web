import { leadSourceLabels, leadSources } from '@admin/leads/model';
import { LeadsTable } from '@admin/leads/ui';
import { ReferenceFilterChip, ReferenceFilterRow, ReferenceSearchBar } from '@admin/references/ui';
import { Alert, Button, Divider, MenuItem, TextField } from '@mui/material';

import type { LeadOwner } from '../../hooks/leads/use-lead-owner';
import type { LeadsList as List } from '../../hooks/leads/use-leads-list';
import type { LeadScope, LeadSource, LeadViewer } from '@admin/leads/model';

interface Props {
  list: List;
  owner: LeadOwner;
  viewer: LeadViewer;
  onOpen: (id: number) => void;
}

const scopes: readonly { scope: LeadScope; label: string; count: 'mine' | 'free' | 'all' }[] = [
  { scope: 'Free', label: 'Вільні', count: 'free' },
  { scope: 'Mine', label: 'Мої', count: 'mine' },
  { scope: 'All', label: 'Усі', count: 'all' },
];

const allSources = 'all';

/** «Ліди»: search, «Вільні / Мої / Усі», the source and the table with the «Менеджер» select. */
export function LeadsList({ list, owner, viewer, onOpen }: Props) {
  const page = list.page;
  return (
    <>
      <ReferenceSearchBar
        label="Пошук ліда"
        placeholder="Підприємство, регіон, галузь, № з таблиці…"
        value={list.search}
        onChange={list.setSearch}
      />
      <ReferenceFilterRow
        filters={[
          ...scopes.map((item) => (
            <ReferenceFilterChip
              key={item.scope}
              label={item.label}
              count={page?.[item.count]}
              selected={list.scope === item.scope}
              onClick={() => list.setScope(item.scope)}
            />
          )),
          <Divider key="divider" orientation="vertical" flexItem />,
          <TextField
            key="source"
            select
            size="small"
            value={list.source ?? allSources}
            onChange={(event) =>
              list.setSource(
                event.target.value === allSources ? null : (event.target.value as LeadSource),
              )
            }
            slotProps={{ htmlInput: { 'aria-label': 'Джерело' } }}
            sx={{ minWidth: 160, '& .MuiInputBase-root': { height: 32, fontSize: 13 } }}
          >
            <MenuItem value={allSources}>Усі джерела</MenuItem>
            {leadSources.map((source) => (
              <MenuItem key={source} value={source}>
                {leadSourceLabels[source]}
              </MenuItem>
            ))}
          </TextField>,
        ]}
        count={page?.total ?? 0}
        total={page?.total ?? 0}
        countLabel="Кількість лідів"
        selectedCount={0}
        onClearSelection={() => undefined}
      />
      {list.error && (
        <Alert
          severity="error"
          sx={{ mb: 1.5 }}
          action={
            <Button color="inherit" onClick={list.retry}>
              Повторити
            </Button>
          }
        >
          {list.error}
        </Alert>
      )}
      <LeadsTable
        rows={page?.items ?? []}
        rowCount={page?.total ?? 0}
        loading={list.loading}
        narrowed={list.narrowed || list.scope !== 'All'}
        paginationModel={list.pagination}
        onPaginationModelChange={list.setPagination}
        onOpen={onOpen}
        managers={owner.managers}
        viewer={viewer}
        busyId={owner.busyId}
        onAssign={owner.change}
      />
    </>
  );
}
