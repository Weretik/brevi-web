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
  onDelete: (file: ProductionOrderFile) => void;
}

type Filter = ProductionFileKind | 'all';

const blocks: { title: string; addLabel: string; kinds: readonly ProductionFileKind[] }[] = [
  {
    title: 'Файли позиції',
    addLabel: 'Додати файл до позиції',
    kinds: ['Sizes', 'Application', 'Photo'],
  },
  { title: 'Інші документи', addLabel: 'Додати інший документ', kinds: ['Extra'] },
];

/**
 * «Файли» of an item: only its own files, the working ones apart from «Інші документи» (the kind «Додатковий
 * файл»), filtered by kind. The files of the whole order are in the page block «Файли завдання».
 */
export function ProductionItemFilesTab({ order, item, busy, onUpload, onDelete }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const manage = order.permissions.canManageFiles;
  const own = order.files.filter((file) => file.itemId === item.id);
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
      {blocks.map(({ title, addLabel, kinds }) => {
        const shown = filter === 'all' ? kinds : kinds.filter((kind) => kind === filter);
        if (shown.length === 0) return null;
        const files = own.filter((file) => shown.includes(file.kind));
        return (
          <ProductionItemSection key={title} title={title}>
            {files.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Файлів немає.
              </Typography>
            )}
            <ProductionFiles
              // The kinds offered on adding follow the filter.
              key={filter}
              label={`${title}: ${item.modelName}`}
              addLabel={addLabel}
              kinds={shown}
              files={files}
              busy={busy}
              onUpload={manage ? onUpload : undefined}
              onDelete={manage ? onDelete : undefined}
            />
          </ProductionItemSection>
        );
      })}
    </Stack>
  );
}
