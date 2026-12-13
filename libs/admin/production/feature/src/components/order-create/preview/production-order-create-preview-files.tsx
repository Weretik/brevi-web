import { Chip, Stack, Typography } from '@mui/material';

interface Props {
  title: string;
  files: readonly File[];
}

/** The files attached in the form, by name: they go to the workshop together with the task. */
export function ProductionOrderCreatePreviewFiles({ title, files }: Props) {
  if (files.length === 0) return null;
  return (
    <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {title}:
      </Typography>
      {files.map((file, index) => (
        <Chip key={`${file.name}-${index}`} size="small" label={file.name} />
      ))}
    </Stack>
  );
}
