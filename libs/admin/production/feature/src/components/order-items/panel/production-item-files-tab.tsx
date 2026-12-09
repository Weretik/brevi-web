import { productionFileKindLabels, productionFileKinds } from '@admin/production/model';
import { ProductionFiles, ProductionItemSection } from '@admin/production/ui';
import { Chip, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import type {
  ProductionFileKind,
  ProductionItem,
  ProductionOrder,
  ProductionOrderFile,
} from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  busy: boolean;
  onUpload: (kind: ProductionFileKind, file: File) => void;
  onUploadOrder: (kind: ProductionFileKind, file: File) => void;
  onDelete: (file: ProductionOrderFile) => void;
}

type Filter = ProductionFileKind | 'all';

/**
 * The «Файли» tab: the files of the item and, apart, the files of the whole order («Інші документи»), both
 * filtered by kind; whoever manages files adds and deletes them.
 */
export function ProductionItemFilesTab({
  order,
  item,
  busy,
  onUpload,
  onUploadOrder,
  onDelete,
}: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const manage = order.permissions.canManageFiles;
  const own = order.files.filter((file) => file.itemId === item.id);
  const shared = order.files.filter((file) => file.itemId === null);
  const pick = (files: ProductionOrderFile[]) =>
    filter === 'all' ? files : files.filter((file) => file.kind === filter);
  return (
    <Stack sx={{ gap: 2 }}>
      <Stack
        direction="row"
        role="group"
        aria-label="Вид файлу"
        sx={{ flexWrap: 'wrap', gap: 0.75 }}
      >
        {(['all', ...productionFileKinds] as const).map((kind) => (
          <Chip
            key={kind}
            size="small"
            label={kind === 'all' ? 'Усі' : productionFileKindLabels[kind]}
            color={filter === kind ? 'primary' : 'default'}
            variant={filter === kind ? 'filled' : 'outlined'}
            aria-pressed={filter === kind}
            onClick={() => setFilter(kind)}
          />
        ))}
      </Stack>
      <ProductionItemSection title={`Файли позиції · ${item.modelName}`}>
        {pick(own).length === 0 && !manage && (
          <Typography variant="body2" color="text.secondary">
            Файлів немає.
          </Typography>
        )}
        <ProductionFiles
          label={`Файли: ${item.modelName}`}
          files={pick(own)}
          busy={busy}
          onUpload={manage ? onUpload : undefined}
          onDelete={manage ? onDelete : undefined}
        />
      </ProductionItemSection>
      <ProductionItemSection title="Інші документи">
        {pick(shared).length === 0 && !manage && (
          <Typography variant="body2" color="text.secondary">
            Файлів немає.
          </Typography>
        )}
        <ProductionFiles
          label="Файли завдання"
          files={pick(shared)}
          busy={busy}
          onUpload={manage ? onUploadOrder : undefined}
          onDelete={manage ? onDelete : undefined}
        />
      </ProductionItemSection>
    </Stack>
  );
}
