import { adminApiErrorMessage } from '@admin/shared/api-client';
import { PageRightsScope } from '@admin/shared/ui';
import { useGetCustomerAddressesQuery } from '@admin/shipping/data-access';
import { Alert, Button, Stack } from '@mui/material';

import { ShipmentsSection } from './shipments-section';
import { AddressesSection } from '../addresses/addresses-section';

/**
 * Client card tab «Відправки» (SHP-001): the client's delivery addresses and Nova Poshta waybills with their
 * statuses. Its buttons follow the page `shipments` of «Права доступу».
 */
export function CustomerShipments({ customerPublicId }: { customerPublicId: string }) {
  const addresses = useGetCustomerAddressesQuery(customerPublicId);
  return (
    <PageRightsScope page="shipments">
      <Stack sx={{ gap: 3 }}>
        {addresses.isError && (
          <Alert
            severity="error"
            action={<Button onClick={() => void addresses.refetch()}>Повторити</Button>}
          >
            {adminApiErrorMessage(addresses.error, 'Не вдалося завантажити адреси доставки.')}
          </Alert>
        )}
        <AddressesSection
          customerId={customerPublicId}
          addresses={addresses.data ?? []}
          loading={addresses.isLoading}
        />
        <ShipmentsSection customerId={customerPublicId} addresses={addresses.data ?? []} />
      </Stack>
    </PageRightsScope>
  );
}
