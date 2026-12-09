import { formatMediaDate, formatMediaFileSize } from '@admin/media/model';
import { formatTaskNumber, productionFileKindLabels } from '@admin/production/model';
import { Box, Typography } from '@mui/material';

import type { ProductionTaskFile } from '@admin/production/model';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2">{value}</Typography>
    </Box>
  );
}

/** Where a task file belongs and who added it. */
export function ProductionTaskFileFacts({ file }: { file: ProductionTaskFile }) {
  const item =
    file.itemPosition === null ? 'Усе завдання' : `${file.itemPosition}. ${file.itemName ?? ''}`;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
      <Fact label="Завдання" value={formatTaskNumber(file.orderNumber)} />
      <Fact label="Позиція" value={item} />
      <Fact label="Вид" value={productionFileKindLabels[file.kind]} />
      <Fact label="Розмір" value={file.isOldLink ? '—' : formatMediaFileSize(file.bytes)} />
      <Fact label="Додано" value={formatMediaDate(file.createdAt)} />
      <Fact label="Хто додав" value={file.createdByName} />
    </Box>
  );
}
