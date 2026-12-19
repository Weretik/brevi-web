import { usePageRights } from '@admin/shared/ui';
import { formatPhone } from '@admin/shipping/model';
import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Button,
  Chip,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { AddressDrawer } from './address-drawer';

import type { DeliveryAddress } from '@admin/shipping/model';

interface Props {
  customerId: string;
  addresses: DeliveryAddress[];
  loading: boolean;
}

/** «Адреси доставки» of the tab «Відправки» (SHP-001 R-02): the default first; a row opens the drawer. */
export function AddressesSection({ customerId, addresses, loading }: Props) {
  const { canCreate } = usePageRights();
  const [open, setOpen] = useState<DeliveryAddress | 'new' | null>(null);

  return (
    <Stack sx={{ gap: 1 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h6">Адреси доставки</Typography>
        {canCreate && (
          <Button startIcon={<AddIcon />} onClick={() => setOpen('new')}>
            Додати адресу
          </Button>
        )}
      </Stack>
      <Paper variant="outlined">
        {addresses.length === 0 ? (
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {loading ? 'Завантаження…' : 'Адрес доставки ще немає'}
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {addresses.map((address) => (
              <ListItemButton key={address.id} divider onClick={() => setOpen(address)}>
                <ListItemText
                  primary={
                    <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span>
                        {address.label ? `${address.label}: ${address.title}` : address.title}
                      </span>
                      {address.isDefault && <Chip size="small" label="Основна" />}
                    </Stack>
                  }
                  secondary={`${address.recipientName}, ${formatPhone(address.recipientPhone)}`}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </Paper>
      {open && (
        <AddressDrawer
          customerId={customerId}
          address={open === 'new' ? null : open}
          onClose={() => setOpen(null)}
        />
      )}
    </Stack>
  );
}
