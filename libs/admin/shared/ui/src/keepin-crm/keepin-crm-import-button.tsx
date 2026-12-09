import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import { Button } from '@mui/material';

interface Props {
  pending: boolean;
  onImport: () => void;
  variant?: 'contained' | 'outlined';
}

/**
 * «Оновити з KeepinCRM» on any page that imports from KeepinCRM (deals, manager tasks): locked while
 * the import runs; the page shows it only with «Редагувати».
 */
export function KeepinCrmImportButton({ pending, onImport, variant = 'outlined' }: Props) {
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
