import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import { Button } from '@mui/material';

interface Props {
  pending: boolean;
  onImport: () => void;
}

/** «Оновити з KeepinCRM»: locked while the import runs; the page shows it only with «Редагувати». */
export function TasksImportButton({ pending, onImport }: Props) {
  return (
    <Button
      variant="outlined"
      startIcon={<SyncOutlinedIcon />}
      disabled={pending}
      onClick={onImport}
    >
      {pending ? 'Оновлення…' : 'Оновити з KeepinCRM'}
    </Button>
  );
}
