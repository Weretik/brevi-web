import { formatTaskNumber } from '@admin/production/model';
import { ProductionTaskFileFacts, ProductionTaskFileView } from '@admin/production/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Button, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { useProductionTaskFileContent } from '../../hooks/files/use-production-task-file-content';

import type { ProductionTaskFile } from '@admin/production/model';

interface Props {
  file: ProductionTaskFile;
  onClose: () => void;
}

/** A task file read only: the viewer, where it belongs, and the way to its task. */
export function ProductionTaskFileDrawer({ file, onClose }: Props) {
  const content = useProductionTaskFileContent(file);
  return (
    <ReferenceEditorDrawer
      titleId="production-task-file-title"
      title={file.name}
      description={`Файл завдання ${formatTaskNumber(file.orderNumber)}`}
      formId="production-task-file-form"
      paperWidth={720}
      readOnly
      editLabel={null}
      saving={false}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={() => undefined}
    >
      <Stack sx={{ gap: 2 }}>
        <ProductionTaskFileView
          file={file}
          url={content.url}
          loading={content.loading}
          error={content.error}
          onRetry={content.retry}
          onDownload={content.download}
        />
        <ProductionTaskFileFacts file={file} />
        <Button
          component={RouterLink}
          to={`/production/orders/${file.orderId}`}
          variant="text"
          sx={{ alignSelf: 'flex-start' }}
        >
          Відкрити завдання {formatTaskNumber(file.orderNumber)}
        </Button>
      </Stack>
    </ReferenceEditorDrawer>
  );
}
