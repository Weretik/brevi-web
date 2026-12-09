import { passportLinkReasonText } from '@admin/products/model';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { SewingModelPicker } from './sewing-model-picker';

import type { usePassportManualLink } from '../../hooks/passports/use-passport-manual-link';
import type { SewingModelOption } from '../../hooks/passports/use-sewing-model-options';
import type { PassportLinkResult } from '@admin/products/model';

interface Props {
  result: PassportLinkResult;
  manual: ReturnType<typeof usePassportManualLink>;
  canLink: boolean;
}

const foundModel = (result: PassportLinkResult): SewingModelOption | null =>
  result.productId === null
    ? null
    : { id: result.productId, code: result.modelCode, name: result.modelName ?? 'Модель' };

/** A file auto-link did not link: the reason, and a model picker to link it by hand (CAT-020 R-05, R-06). */
export function PassportUnmatchedRow({ result, manual, canLink }: Props) {
  const [model, setModel] = useState<SewingModelOption | null>(() => foundModel(result));
  const linkedTo = manual.linked.get(result.mediaFileId);
  const error = manual.errors.get(result.mediaFileId);
  const pending = manual.pendingId === result.mediaFileId;

  return (
    <Box component="li" sx={{ py: 1.5, borderTop: 1, borderColor: 'divider', listStyle: 'none' }}>
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
        {result.fileName}
      </Typography>
      {linkedTo ? (
        <Typography variant="body2" color="success.main">
          Прив’язано до {linkedTo}
        </Typography>
      ) : (
        <>
          <Typography variant="body2" color="warning.main">
            {passportLinkReasonText(result.reason)}
          </Typography>
          {canLink && (
            <Stack direction="row" sx={{ gap: 1, mt: 1, alignItems: 'center' }}>
              <SewingModelPicker
                label={`Модель для «${result.fileName}»`}
                value={model}
                disabled={pending}
                onChange={setModel}
              />
              <Button
                variant="outlined"
                disabled={!model || manual.pendingId !== null}
                onClick={() => {
                  if (model) void manual.link(result.mediaFileId, model);
                }}
              >
                Прив’язати
              </Button>
            </Stack>
          )}
          {error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {error}
            </Alert>
          )}
        </>
      )}
    </Box>
  );
}
