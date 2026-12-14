import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

import type { DealDelete } from './use-deal-delete';

interface Props {
  title: string;
  remove: DealDelete;
}

/**
 * Confirmation of «Видалити» (DEAL-003 D4): it warns when payments or production orders are linked
 * to the deal; they are not deleted with it.
 */
export function DealDeleteDialog({ title, remove }: Props) {
  const linked = remove.links.map((link) => `${link.label}: ${link.count}`).join(', ');
  return (
    <Dialog open={remove.open} onClose={remove.cancel} aria-labelledby="deal-delete-title">
      <DialogTitle id="deal-delete-title">Видалити угоду?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Угоду «{title}» буде прибрано зі списку «Угоди» і з картки клієнта. «Оновити з KeepinCRM»
          її не поверне.
        </DialogContentText>
        {remove.checking && (
          <CircularProgress size={20} aria-label="Перевірка прив’язаних записів" />
        )}
        {linked && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            До угоди прив’язано: {linked}. Ці записи залишаться, але втратять зв’язок з угодою.
          </Alert>
        )}
        {remove.linksError && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {remove.linksError}
          </Alert>
        )}
        {remove.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {remove.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button disabled={remove.deleting} onClick={remove.cancel}>
          Скасувати
        </Button>
        <Button
          color="error"
          disabled={remove.deleting || remove.checking}
          onClick={() => void remove.confirm()}
        >
          Видалити
        </Button>
      </DialogActions>
    </Dialog>
  );
}
