import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { Button, ListItemText, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';

import type { ProductionOrderPrintMode } from '../../details/order-sheet/production-order-print';

interface Props {
  onPrint: (mode: ProductionOrderPrintMode) => void;
}

/**
 * «Роздрукувати ▾»: «Друк завдання» and «Друк завдання + паспорт моделі». Both are always on: a model without a
 * passport is named in the preview and on its sheet, and the task still prints.
 */
export function ProductionOrderPrintMenu({ onPrint }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const choose = (mode: ProductionOrderPrintMode) => {
    setAnchor(null);
    onPrint(mode);
  };
  return (
    <>
      <Button
        variant="outlined"
        startIcon={<PrintOutlinedIcon />}
        endIcon={<ArrowDropDownIcon />}
        aria-haspopup="menu"
        aria-expanded={anchor ? 'true' : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        Роздрукувати
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => choose('plain')}>
          <ListItemText>Друк завдання</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => choose('passport')}>
          <ListItemText>Друк завдання + паспорт моделі</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
