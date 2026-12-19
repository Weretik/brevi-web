import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useRefreshShipmentStatusMutation } from '@admin/shipping/data-access';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CircularProgress, IconButton, Tooltip } from '@mui/material';
import { useState } from 'react';

interface Props {
  shipmentId: string;
  customerId: string;
}

/** «Оновити статус» (SHP-001 R-06): asks Nova Poshta now; a failure shows the server's reason in the tooltip. */
export function RefreshStatusButton({ shipmentId, customerId }: Props) {
  const [refresh, state] = useRefreshShipmentStatusMutation();
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (state.isLoading) return;
    setError(null);
    try {
      await refresh({ id: shipmentId, customerId }).unwrap();
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося оновити статус.'));
    }
  }

  return (
    <Tooltip title={error ?? 'Оновити статус'}>
      <span>
        <IconButton
          aria-label="Оновити статус"
          size="small"
          color={error ? 'error' : 'default'}
          disabled={state.isLoading}
          onClick={(event) => {
            event.stopPropagation();
            void run();
          }}
        >
          {state.isLoading ? <CircularProgress size={18} /> : <RefreshIcon fontSize="small" />}
        </IconButton>
      </span>
    </Tooltip>
  );
}
