import { MEDIA_ALLOWED_TYPES } from '@admin/media/model';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import { Button } from '@mui/material';

interface Props {
  disabled: boolean;
  onFiles: (files: File[]) => void;
  /** «Завантажити фото» by default. */
  label?: string;
  /** File types the picker offers; photos by default. */
  accept?: readonly string[];
}

/** The page's one orange action: choose one or many files. */
export function MediaUploadButton({
  disabled,
  onFiles,
  label = 'Завантажити фото',
  accept = MEDIA_ALLOWED_TYPES,
}: Props) {
  return (
    <Button
      component="label"
      variant="contained"
      startIcon={<FileUploadOutlinedIcon />}
      disabled={disabled}
    >
      {label}
      <input
        hidden
        multiple
        type="file"
        accept={accept.join(',')}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </Button>
  );
}
