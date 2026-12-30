import { ReferenceFilterChip } from '@admin/references/ui';
import { Button, Stack, Typography } from '@mui/material';

interface Props {
  hidden: boolean;
  selectedCount: number;
  busy: boolean;
  onHidden: (hidden: boolean) => void;
  onMove: () => void;
}

/** «Нерозібрані / Сховані» and the action on the ticked letters. */
export function UnsortedToolbar({ hidden, selectedCount, busy, onHidden, onMove }: Props) {
  return (
    <Stack
      direction="row"
      sx={{ gap: 1, mb: 1.5, flexWrap: 'wrap', alignItems: 'center', minHeight: 36 }}
    >
      <ReferenceFilterChip label="Нерозібрані" selected={!hidden} onClick={() => onHidden(false)} />
      <ReferenceFilterChip label="Сховані" selected={hidden} onClick={() => onHidden(true)} />
      {selectedCount > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            Обрано: {selectedCount}
          </Typography>
          <Button size="small" variant="outlined" disabled={busy} onClick={onMove}>
            {hidden ? 'Повернути' : 'Сховати'}
          </Button>
        </>
      )}
    </Stack>
  );
}
