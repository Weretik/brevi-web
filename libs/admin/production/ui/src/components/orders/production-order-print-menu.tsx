import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { Button, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import { useState } from 'react';

import type { ProductionOrderPrintMode } from '../../details/order-sheet/production-order-print';

interface Props {
  /** True when the model of at least one item has a passport. */
  passportAvailable: boolean;
  onPrint: (mode: ProductionOrderPrintMode) => void;
}

export const NO_PASSPORT_HINT = 'Для моделі немає паспорта';

/** «Роздрукувати ▾»: «Без паспорта» and «З паспортом моделі» (disabled, with a hint, while no item has a passport). */
export function ProductionOrderPrintMenu({ passportAvailable, onPrint }: Props) {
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
          <ListItemText>Без паспорта</ListItemText>
        </MenuItem>
        <Tooltip title={passportAvailable ? '' : NO_PASSPORT_HINT} placement="left">
          <span>
            <MenuItem disabled={!passportAvailable} onClick={() => choose('passport')}>
              <ListItemText
                primary="З паспортом моделі"
                secondary={passportAvailable ? undefined : NO_PASSPORT_HINT}
              />
            </MenuItem>
          </span>
        </Tooltip>
      </Menu>
    </>
  );
}
