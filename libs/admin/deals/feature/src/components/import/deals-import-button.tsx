import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import { Button } from '@mui/material';

interface Props {
  pending: boolean;
  onImport: () => void;
  variant?: 'contained' | 'outlined';
}

/** «Оновити з KeepinCRM»: locked while the import runs; the page shows it only with «Редагувати». */
export function DealsImportButton({ pending, onImport, variant = 'outlined' }: Props) {
  return (
    <Button
      variant={variant}
      startIcon={<SyncOutlinedIcon />}
      disabled={pending}
      onClick={onImport}
    >
      {pending ? 'Оновлення…' : 'Оновити з KeepinCRM'}
    </Button>
  );
}
