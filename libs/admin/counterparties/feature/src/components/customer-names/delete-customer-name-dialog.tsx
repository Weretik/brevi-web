import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

import type { CustomerNameDeletion } from '../../hooks/customer-names/use-customer-name-deletion';

/** «Видалити юрособу?» or «Видалити назву?»: saved deals, shipments and payments keep the entity. */
export function DeleteCustomerNameDialog({ deletion }: { deletion: CustomerNameDeletion }) {
  const { target, pending } = deletion;
  const entity = target?.kind === 'legalEntity';
  return (
    <Dialog
      open={!!target}
      onClose={pending ? undefined : deletion.close}
      aria-labelledby="delete-customer-name-title"
    >
      <DialogTitle id="delete-customer-name-title">
        {entity ? 'Видалити юрособу?' : 'Видалити назву?'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ overflowWrap: 'anywhere' }}>
          {entity
            ? `«${target?.name}» зникне з картки, пошук за нею більше не знайде клієнта. У збережених угодах, відправках і платежах вона залишиться.`
            : `Пошук за назвою «${target?.name}» більше не знайде цього клієнта.`}
        </DialogContentText>
        {deletion.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {deletion.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={deletion.close} disabled={pending}>
          Скасувати
        </Button>
        <Button
          color="error"
          variant="contained"
          disabled={pending}
          onClick={() => void deletion.confirm()}
        >
          Видалити
        </Button>
      </DialogActions>
    </Dialog>
  );
}
