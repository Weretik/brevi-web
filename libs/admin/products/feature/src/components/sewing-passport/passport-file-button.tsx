import { MEDIA_DOCUMENT_TYPES } from '@admin/media/model';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import { Button } from '@mui/material';

interface Props {
  label: string;
  variant: 'contained' | 'outlined';
  disabled: boolean;
  onFile: (file: File) => void;
}

/** Picks one PDF for the passport. */
export function PassportFileButton({ label, variant, disabled, onFile }: Props) {
  return (
    <Button
      component="label"
      variant={variant}
      startIcon={<FileUploadOutlinedIcon />}
      disabled={disabled}
    >
      {label}
      <input
        hidden
        type="file"
        accept={MEDIA_DOCUMENT_TYPES.join(',')}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </Button>
  );
}
