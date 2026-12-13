import { ReferencePageHeader } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { usePageRights } from '@admin/shared/ui';
import { useGetInternalLinesQuery, useGetTelephonyStatusQuery } from '@admin/telephony/data-access';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { InternalLineDrawer } from '../components/settings/internal-line-drawer';
import { InternalLinesTable } from '../components/settings/internal-lines-table';
import { TelephonyStatusPanel } from '../components/settings/telephony-status-panel';
import { UnassignedLines } from '../components/settings/unassigned-lines';

import type { InternalLineTarget } from '../components/settings/use-internal-line-editor';

/**
 * «Адміністрування › Телефонія Binotel» (TEL-001 R-09, R-10): problems of the connection and the internal numbers
 * tied to managers. Tying numbers needs «Редагувати» on `telephony-settings`.
 */
export default function TelephonySettingsPage() {
  const status = useGetTelephonyStatusQuery();
  const lines = useGetInternalLinesQuery();
  const { canEdit } = usePageRights();
  const [target, setTarget] = useState<InternalLineTarget | null>(null);
  const error = status.error ?? lines.error;

  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Адміністрування"
        title="Телефонія Binotel"
        subtitle="Дзвінки клієнтів з Binotel і внутрішні номери менеджерів."
        actions={
          canEdit ? (
            <Button
              variant="contained"
              startIcon={<AddOutlinedIcon />}
              onClick={() => setTarget({ number: '' })}
            >
              Додати номер
            </Button>
          ) : null
        }
      />
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button
              onClick={() => {
                void status.refetch();
                void lines.refetch();
              }}
            >
              Повторити
            </Button>
          }
        >
          {adminApiErrorMessage(error, 'Не вдалося завантажити налаштування Binotel.')}
        </Alert>
      )}
      {status.data && <TelephonyStatusPanel status={status.data} />}
      <Stack sx={{ gap: 2 }}>
        <UnassignedLines
          lines={lines.data?.unassigned ?? []}
          onAssign={(number) => setTarget({ number })}
        />
        <Typography variant="h6">Внутрішні номери</Typography>
        <InternalLinesTable
          lines={lines.data?.lines ?? []}
          loading={lines.isFetching && !lines.data}
          onOpen={(line) => setTarget({ line })}
        />
      </Stack>
      {target && <InternalLineDrawer target={target} onClose={() => setTarget(null)} />}
    </Box>
  );
}
