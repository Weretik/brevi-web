import { formatMediaDate, formatMediaFileSize } from '@admin/media/model';
import { ReferenceDetailsList } from '@admin/references/ui';
import { Box, Typography } from '@mui/material';

import type { MediaFile, MediaUsage } from '@admin/media/model';

interface Props {
  file: MediaFile;
  /** Null while the usages are still loading. */
  usages: readonly MediaUsage[] | null;
}

/** Facts of a library PDF and the model that uses it as its passport (CAT-020). */
export function MediaDocumentDetails({ file, usages }: Props) {
  return (
    <>
      <ReferenceDetailsList
        items={[
          { label: 'Назва', value: file.fileName },
          {
            label: 'Сторінок',
            value: file.pageCount === null ? null : String(file.pageCount),
            mono: true,
          },
          { label: 'Розмір', value: formatMediaFileSize(file.sizeInBytes), mono: true },
          { label: 'Завантажено', value: formatMediaDate(file.createdAt), mono: true },
        ]}
      />
      <Box sx={{ mt: 2 }}>
        <Typography variant="overline" color="text.secondary" component="h3">
          Модель
        </Typography>
        {usages === null ? (
          <Typography variant="body2" color="text.secondary">
            Перевіряємо…
          </Typography>
        ) : usages.length === 0 ? (
          <Typography variant="body2" color="warning.main">
            Не прив’язаний до жодної моделі.
          </Typography>
        ) : (
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {usages.map((usage) => (
              <Typography component="li" variant="body2" key={`${usage.area}-${usage.ownerId}`}>
                {usage.title}
              </Typography>
            ))}
          </Box>
        )}
      </Box>
    </>
  );
}
