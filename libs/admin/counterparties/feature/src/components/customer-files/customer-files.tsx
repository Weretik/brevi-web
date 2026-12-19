import { CardSection } from '@admin/shared/ui';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { CustomerFileList } from './customer-file-list';
import { DeleteCustomerFileDialog } from './delete-customer-file-dialog';
import { customerError } from '../../errors/customer-error';
import { useCustomerFiles } from '../../hooks/customer-card/use-customer-files';

interface Props {
  customerPublicId: string;
  /** «Контрагенти» Edit: add and delete files. */
  canEdit: boolean;
}

/** «Файли» of a client card (CP-003): several files of any type, who and when, open, download, delete. */
export function CustomerFiles({ customerPublicId, canEdit }: Props) {
  const files = useCustomerFiles(customerPublicId);
  const list = files.files;
  return (
    <CardSection title="Файли">
      {canEdit && (
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            component="label"
            variant="outlined"
            startIcon={<UploadFileOutlinedIcon />}
            disabled={!!files.uploading}
          >
            Додати файли
            <input
              hidden
              type="file"
              multiple
              aria-label="Файли клієнта"
              onChange={(event) => {
                void files.add(Array.from(event.target.files ?? []));
                event.target.value = '';
              }}
            />
          </Button>
          <Typography variant="body2" color="text.secondary">
            {files.uploading
              ? `Завантаження: ${files.uploading}`
              : 'Будь-які формати, до 100 МБ кожен.'}
          </Typography>
          {files.uploading && <CircularProgress size={18} aria-label="Завантаження файлу" />}
        </Stack>
      )}
      {files.refused.length > 0 && (
        <Alert severity="error" onClose={files.clearRefused}>
          {files.refused.map((item) => (
            <div key={item.name}>
              {item.name}: {item.reason}
            </div>
          ))}
        </Alert>
      )}
      {files.query.isFetching && !list && <CircularProgress aria-label="Завантаження файлів" />}
      {files.query.error && <Alert severity="error">{customerError(files.query.error)}</Alert>}
      {list && list.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Файлів немає.
        </Typography>
      )}
      {list && list.length > 0 && (
        <CustomerFileList
          customerId={customerPublicId}
          files={list}
          canEdit={canEdit}
          onDelete={files.askDelete}
        />
      )}
      <DeleteCustomerFileDialog
        file={files.deleting}
        pending={files.deletePending}
        error={files.deleteError}
        onCancel={files.cancelDelete}
        onConfirm={() => void files.confirmDelete()}
      />
    </CardSection>
  );
}
