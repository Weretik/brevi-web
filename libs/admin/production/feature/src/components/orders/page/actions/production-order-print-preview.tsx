import { ProductionOrderPrint, ProductionOrderPrintPages } from '@admin/production/ui';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Dialog,
  FormControlLabel,
  LinearProgress,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';

import { useOrderPassports } from '../../../../hooks/order-editor/use-order-passports';

import type { useProductionOrderPrint } from '../../../../hooks/order-editor/use-production-order-print';
import type { PassportPagesSource, ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  printing: ReturnType<typeof useProductionOrderPrint>;
}

const none: PassportPagesSource = () => null;

const ALL = 'all';

/**
 * The preview before the print: «Що друкувати» (the whole order or one model) and «З паспортом моделі», the A4
 * sheets in print order (each passport from a new page after its sheet), what is missing, then «Друкувати». The
 * hidden print copy exists only while the preview is open.
 */
export function ProductionOrderPrintPreview({ order, printing }: Props) {
  const withPassport = printing.open && printing.mode === 'passport';
  const passports = useOrderPassports(order, withPassport);
  if (!printing.open) return null;
  const source = withPassport ? passports.source : none;
  const pages = {
    order,
    mode: printing.mode,
    passportPages: source,
    printedAt: printing.printedAt,
    itemId: printing.itemId,
  };
  return (
    <>
      <Dialog fullScreen open onClose={printing.close} aria-labelledby="order-print-title">
        <AppBar position="sticky" color="inherit" elevation={1}>
          <Toolbar sx={{ gap: 1.5, flexWrap: 'wrap', py: 1 }}>
            <Typography id="order-print-title" variant="h6" sx={{ flex: 1, minWidth: 220 }}>
              {withPassport ? 'Друк завдання + паспорт моделі' : 'Друк завдання'} · № {order.number}
            </Typography>
            {order.items.length > 1 && (
              <TextField
                select
                size="small"
                label="Що друкувати"
                value={printing.itemId ?? ALL}
                onChange={(event) =>
                  printing.chooseItem(
                    event.target.value === ALL ? null : Number(event.target.value),
                  )
                }
                sx={{ minWidth: 240 }}
              >
                <MenuItem value={ALL}>Усе завдання ({order.items.length} моделі)</MenuItem>
                {order.items.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.position}. {item.modelName} · {item.quantity} шт.
                  </MenuItem>
                ))}
              </TextField>
            )}
            <FormControlLabel
              label="З паспортом моделі"
              control={
                <Switch
                  checked={withPassport}
                  onChange={(event) =>
                    printing.chooseMode(event.target.checked ? 'passport' : 'plain')
                  }
                />
              }
            />
            <Button onClick={printing.close}>Скасувати</Button>
            <Button
              variant="contained"
              startIcon={<PrintOutlinedIcon />}
              disabled={passports.loading}
              onClick={printing.confirm}
            >
              Друкувати
            </Button>
          </Toolbar>
          {passports.loading && <LinearProgress aria-label="Готуємо паспорти моделей" />}
        </AppBar>
        <Box sx={{ bgcolor: 'grey.200', py: 3, px: 2, minHeight: '100%' }}>
          <Stack sx={{ gap: 1, maxWidth: 794, mx: 'auto', mb: 2 }}>
            {passports.listFailed && (
              <Alert severity="error">
                Не вдалося дізнатися про паспорти. Завдання друкується без них.
              </Alert>
            )}
            {withPassport && passports.problems.length > 0 && (
              <Alert severity="warning">
                {passports.problems.join(' ')} Завдання друкується без паспорта.
              </Alert>
            )}
          </Stack>
          <ProductionOrderPrintPages {...pages} />
        </Box>
      </Dialog>
      <ProductionOrderPrint {...pages} />
    </>
  );
}
