import { ReferencePageHeader } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useGetShippingStatusQuery } from '@admin/shipping/data-access';
import { Alert, Box, Button } from '@mui/material';

import { NovaPoshtaStatusPanel } from './nova-poshta-status-panel';

/**
 * «Адміністрування › Нова пошта» (SHP-001 R-09): whether the API key is set and how the hourly status refresh
 * went. The key itself lives in Secret Manager and is never shown here.
 */
export default function NovaPoshtaSettingsPage() {
  const status = useGetShippingStatusQuery();
  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Адміністрування"
        title="Нова пошта"
        subtitle="Статуси ТТН клієнтів з Нової пошти."
        actions={null}
      />
      {status.isError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<Button onClick={() => void status.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(status.error, 'Не вдалося завантажити стан Нової пошти.')}
        </Alert>
      )}
      {status.data && <NovaPoshtaStatusPanel status={status.data} />}
    </Box>
  );
}
