import { Alert, Button, List, ListItem, ListItemText, Stack } from '@mui/material';

import type { CreateUpload } from '../../../hooks/order-editor/use-production-order-create-uploads';

interface Props {
  orderNumber: number;
  uploads: readonly CreateUpload[];
  running: boolean;
  onRetry: () => void;
  onOpen: () => void;
}

const statusText = (upload: CreateUpload) =>
  ({
    pending: 'Очікує',
    uploading: 'Завантажуємо…',
    done: 'Завантажено',
    failed: upload.error ?? 'Не вдалося завантажити файл.',
  })[upload.status];

/** After the create: the order exists, its files are uploaded one by one; failures can be retried. */
export function ProductionOrderCreateUploads({
  orderNumber,
  uploads,
  running,
  onRetry,
  onOpen,
}: Props) {
  const failed = uploads.some((x) => x.status === 'failed');
  return (
    <Alert severity={failed && !running ? 'warning' : 'info'}>
      <Stack sx={{ gap: 1 }}>
        {failed && !running
          ? `Завдання №${orderNumber} створено, але не всі файли завантажилися. Повторіть або додайте їх пізніше на картці завдання.`
          : `Завдання №${orderNumber} створено. Завантажуємо файли…`}
        <List dense disablePadding aria-label="Файли завдання">
          {uploads.map((upload) => (
            <ListItem key={upload.key} disableGutters>
              <ListItemText primary={upload.file.name} secondary={statusText(upload)} />
            </ListItem>
          ))}
        </List>
        {failed && !running && (
          <Stack direction="row" sx={{ gap: 1 }}>
            <Button size="small" variant="contained" onClick={onRetry}>
              Повторити невдалі
            </Button>
            <Button size="small" onClick={onOpen}>
              Відкрити завдання
            </Button>
          </Stack>
        )}
      </Stack>
    </Alert>
  );
}
