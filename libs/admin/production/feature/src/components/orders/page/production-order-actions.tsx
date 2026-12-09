import { ProductionOrderPrintMenu } from '@admin/production/ui';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import { Button, IconButton, Tooltip } from '@mui/material';

import { ProductionOrderMoreMenu } from './production-order-more-menu';

import type { ProductionOrderAction } from './production-order-more-menu';
import type { ProductionOrderPermissions } from '@admin/production/model';
import type { ProductionOrderPrintMode } from '@admin/production/ui';

interface Props {
  permissions: ProductionOrderPermissions;
  copying: boolean;
  /** True when the model of an item has a passport (none yet: the API has no such field). */
  passportAvailable: boolean;
  onPrint: (mode: ProductionOrderPrintMode) => void;
  statusBusy: boolean;
  onBack: () => void;
  onHistory: () => void;
  onCopy: () => void;
  onClose: () => void;
  onCancel: () => void;
  onReopen: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

/**
 * The order header: «До списку» (an icon), «Роздрукувати ▾» («Без паспорта», «З паспортом моделі»), «⋯» and the one main «Редагувати». «⋯» holds the rarer actions («Історія змін»,
 * «Копіювати», «Закрити», «Повернути в роботу») and, after a line, «Скасувати» and «Видалити»; each shows only
 * when the person may use it.
 */
export function ProductionOrderActions({
  permissions,
  copying,
  passportAvailable,
  onPrint,
  statusBusy,
  onBack,
  onHistory,
  onCopy,
  onClose,
  onCancel,
  onReopen,
  onDelete,
  onEdit,
}: Props) {
  const common: ProductionOrderAction[] = [
    { label: 'Історія змін', icon: <HistoryOutlinedIcon fontSize="small" />, run: onHistory },
  ];
  if (permissions.canCopy)
    common.push({
      label: 'Копіювати',
      icon: <ContentCopyOutlinedIcon fontSize="small" />,
      disabled: copying,
      run: onCopy,
    });
  if (permissions.canClose)
    common.push({
      label: 'Закрити',
      icon: <CheckCircleOutlinedIcon fontSize="small" />,
      disabled: statusBusy,
      run: onClose,
    });
  if (permissions.canReopen)
    common.push({
      label: 'Повернути в роботу',
      icon: <ReplayOutlinedIcon fontSize="small" />,
      disabled: statusBusy,
      run: onReopen,
    });
  const dangerous: ProductionOrderAction[] = [];
  if (permissions.canCancel)
    dangerous.push({
      label: 'Скасувати',
      icon: <BlockOutlinedIcon fontSize="small" />,
      danger: true,
      disabled: statusBusy,
      run: onCancel,
    });
  if (permissions.canDelete)
    dangerous.push({
      label: 'Видалити',
      icon: <DeleteOutlinedIcon fontSize="small" />,
      danger: true,
      run: onDelete,
    });

  const iconSx = {
    border: 1,
    borderColor: 'divider',
    borderRadius: 2,
    bgcolor: 'background.paper',
  };
  return (
    <>
      <Tooltip title="До списку">
        <IconButton aria-label="До списку" onClick={onBack} sx={iconSx}>
          <ArrowBackIcon />
        </IconButton>
      </Tooltip>
      <ProductionOrderPrintMenu passportAvailable={passportAvailable} onPrint={onPrint} />
      <ProductionOrderMoreMenu common={common} dangerous={dangerous} buttonSx={iconSx} />
      {permissions.canEdit && (
        <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={onEdit}>
          Редагувати
        </Button>
      )}
    </>
  );
}
