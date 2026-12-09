import { productionTaskFileTypeLabels } from '@admin/production/model';
import { ProductionTaskFilesGrid } from '@admin/production/ui';
import { ReferenceFilterChip, ReferenceSearchBar } from '@admin/references/ui';
import { Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import type { ProductionTaskFilesPageState } from '../../hooks/files/use-production-task-files-page';
import type { ProductionTaskFileType } from '@admin/production/model';

const types: (ProductionTaskFileType | null)[] = [null, 'image', 'document'];

/** Search, «Усі» / «Фото» / «Документи» and the grid; the task number opens the task. */
export function ProductionTaskFilesResults({ list }: { list: ProductionTaskFilesPageState }) {
  const navigate = useNavigate();
  return (
    <>
      <ReferenceSearchBar
        label="Пошук файлів"
        placeholder="Знайти за назвою файлу або номером завдання (Ц-00012)…"
        value={list.search}
        onChange={list.setSearch}
      />
      <Stack direction="row" role="group" aria-label="Тип файлу" sx={{ gap: 1, my: 1.5 }}>
        {types.map((type) => (
          <ReferenceFilterChip
            key={type ?? 'all'}
            label={type ? productionTaskFileTypeLabels[type] : 'Усі'}
            selected={list.type === type}
            onClick={() => list.setType(type)}
          />
        ))}
      </Stack>
      <ProductionTaskFilesGrid
        rows={list.page?.items ?? []}
        rowCount={list.page?.total ?? 0}
        loading={list.loading}
        searching={list.searching}
        paginationModel={list.pagination}
        onPaginationModelChange={list.setPagination}
        onOpen={list.open}
        onOpenTask={(file) => navigate(`/production/orders/${file.orderId}`)}
      />
    </>
  );
}
