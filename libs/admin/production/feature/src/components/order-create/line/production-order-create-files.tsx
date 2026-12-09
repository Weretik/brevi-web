import { pendingFileError } from '@admin/production/model';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CancelIcon from '@mui/icons-material/Cancel';
import { Button, Chip, FormHelperText, Stack } from '@mui/material';
import { useRef, useState } from 'react';

interface Props {
  /** The button text, for example «Додати файли». */
  label: string;
  files: readonly File[];
  disabled: boolean;
  onChange: (files: File[]) => void;
}

/** Files picked now and uploaded after the order is created; shown as removable chips. */
export function ProductionOrderCreateFiles({ label, files, disabled, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function pick(picked: File[]) {
    const bad = picked.map(pendingFileError).find(Boolean) ?? null;
    setError(bad);
    onChange([...files, ...picked.filter((file) => !pendingFileError(file))]);
  }

  return (
    <Stack sx={{ gap: 0.5 }}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          size="small"
          startIcon={<AttachFileIcon />}
          disabled={disabled}
          onClick={() => input.current?.click()}
        >
          {label}
        </Button>
        {files.map((file, index) => (
          <Chip
            key={`${file.name}-${index}`}
            size="small"
            label={file.name}
            disabled={disabled}
            onDelete={() => onChange(files.filter((_, i) => i !== index))}
            deleteIcon={<CancelIcon aria-label={`Прибрати файл ${file.name}`} />}
          />
        ))}
        <input
          ref={input}
          type="file"
          multiple
          hidden
          aria-label={label}
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? []);
            event.target.value = '';
            pick(picked);
          }}
        />
      </Stack>
      {error && <FormHelperText error>{error}</FormHelperText>}
    </Stack>
  );
}
