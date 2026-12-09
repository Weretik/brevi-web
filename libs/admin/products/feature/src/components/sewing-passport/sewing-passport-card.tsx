import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';

import { PassportFileButton } from './passport-file-button';

import type { useSewingPassport } from '../../hooks/sewing-passport/use-sewing-passport';
import type { SewingPassport } from '@admin/products/model';

interface Props {
  passport: SewingPassport;
  state: ReturnType<typeof useSewingPassport>;
}

/** The attached passport: name, pages and its actions; a warning when the library file is gone. */
export function SewingPassportCard({ passport, state }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      {passport.missing && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Файл паспорта зник з бібліотеки. Завантажте його ще раз або приберіть паспорт.
        </Alert>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', minWidth: 0 }}>
          <PictureAsPdfOutlinedIcon color="action" />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
              {passport.fileName ?? 'Файл не знайдено'}
            </Typography>
            {passport.pageCount !== null && (
              <Typography variant="body2" color="text.secondary">
                Сторінок: {passport.pageCount}
              </Typography>
            )}
          </Box>
        </Stack>
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          {!passport.missing && (
            <Button variant="outlined" onClick={state.toggleViewing}>
              {state.viewing ? 'Сховати' : 'Переглянути'}
            </Button>
          )}
          {state.canUpload && (
            <PassportFileButton
              label="Замінити файл"
              variant="outlined"
              disabled={state.busy}
              onFile={state.upload}
            />
          )}
          {state.canRemove && (
            <Button
              variant="outlined"
              color="error"
              disabled={state.busy}
              onClick={state.askRemove}
            >
              Видалити
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
