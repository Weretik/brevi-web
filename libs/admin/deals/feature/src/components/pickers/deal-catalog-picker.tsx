import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

import { useDealCatalogPicker } from './use-deal-catalog-picker';

import type { DealCatalogKind } from './use-deal-catalog-picker';
import type { DealProductChoice } from '@admin/deals/model';

interface Props {
  onClose: () => void;
  onPick: (product: DealProductChoice) => void;
}

/** «Додати з каталогу», mounted only while open: search a model or a PPE product; a click adds it and keeps the list open. */
export function DealCatalogPicker({ onClose, onPick }: Props) {
  const picker = useDealCatalogPicker();
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="deal-catalog">
      <DialogTitle id="deal-catalog">Товар з каталогу</DialogTitle>
      <DialogContent>
        <Stack sx={{ gap: 1.5, pt: 0.5 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={picker.kind}
            onChange={(_event, kind: DealCatalogKind | null) => kind && picker.setKind(kind)}
          >
            <ToggleButton value="Sewing">Пошив</ToggleButton>
            <ToggleButton value="Ppe">ЗІЗ</ToggleButton>
          </ToggleButtonGroup>
          <TextField
            autoFocus
            size="small"
            label="Пошук за назвою або кодом"
            value={picker.search}
            onChange={(event) => picker.setSearch(event.target.value)}
          />
          {picker.loading && <LinearProgress />}
          {picker.error && <Alert severity="error">{picker.error}</Alert>}
          {!picker.loading && !picker.error && picker.rows.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              Нічого не знайдено.
            </Typography>
          )}
          <List dense disablePadding>
            {picker.rows.map((row) => (
              <ListItemButton key={row.id} onClick={() => onPick(row)}>
                <ListItemText
                  primary={row.name}
                  secondary={[row.code, row.season].filter(Boolean).join(' · ') || undefined}
                />
              </ListItemButton>
            ))}
          </List>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Готово</Button>
      </DialogActions>
    </Dialog>
  );
}
