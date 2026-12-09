import { MediaDocumentDetails } from '@admin/media/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { Alert, Button, Stack } from '@mui/material';

import { MediaDocumentViewer } from './media-document-viewer';
import { SewingModelPicker } from '../passport-link/sewing-model-picker';

import type { usePassportDrawer } from '../../hooks/passports/use-passport-drawer';

interface Props {
  drawer: ReturnType<typeof usePassportDrawer>;
  canLink: boolean;
  canDelete: boolean;
  onDelete: (id: number) => void;
}

/** Side panel of a library PDF: the document, its facts and model, the manual link and «Видалити» (CAT-020 R-03, R-06). */
export function MediaPassportDrawer({ drawer, canLink, canDelete, onDelete }: Props) {
  const { file } = drawer;
  if (!file) return null;
  const pages = file.pageCount === null ? 'сторінки не прочитано' : `сторінок: ${file.pageCount}`;
  return (
    <ReferenceEditorDrawer
      titleId="media-passport-drawer-title"
      title={drawer.linking ? 'Прив’язати до моделі' : file.fileName}
      description={drawer.linking ? file.fileName : `Паспорт моделі · ${pages}`}
      formId="media-passport-link-form"
      paperWidth={720}
      readOnly={!drawer.linking}
      saving={drawer.saving}
      saveDisabled={!drawer.model}
      submitLabel="Прив’язати"
      editLabel={canLink ? 'Прив’язати до моделі' : null}
      editRight={null}
      readActions={
        canDelete ? (
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => onDelete(file.id)}
          >
            Видалити
          </Button>
        ) : undefined
      }
      onClose={drawer.linking ? drawer.stopLinking : drawer.close}
      onEdit={drawer.startLinking}
      onSubmit={drawer.submit}
    >
      {drawer.linking ? (
        <Stack sx={{ gap: 2 }}>
          <SewingModelPicker
            label="Модель"
            value={drawer.model}
            disabled={drawer.saving}
            onChange={drawer.setModel}
          />
          <Alert severity="info">
            Якщо в моделі вже є інший паспорт, його буде замінено цим файлом.
          </Alert>
          {drawer.linkError && <Alert severity="error">{drawer.linkError}</Alert>}
        </Stack>
      ) : (
        <Stack sx={{ gap: 2.5 }}>
          {drawer.usagesError && <Alert severity="warning">{drawer.usagesError}</Alert>}
          <MediaDocumentDetails file={file} usages={drawer.usagesError ? [] : drawer.usages} />
          <MediaDocumentViewer fileId={file.id} fileName={file.fileName} />
        </Stack>
      )}
    </ReferenceEditorDrawer>
  );
}
