import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { Button, Divider, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';

import type { ProductionOrderPrintMode } from '../../details/order-sheet/production-order-print';

export interface PrintMenuModel {
  id: number;
  label: string;
}

interface Props {
  onPrint: (mode: ProductionOrderPrintMode, itemId: number | null) => void;
  /** The models of the task; with two or more, each can be printed alone straight from the menu. */
  models?: PrintMenuModel[];
}

/**
 * «Роздрукувати ▾»: the whole task or one model, each with or without the model passport. Both are always on: a model without a
 * passport is named in the preview and on its sheet, and the task still prints.
 */
export function ProductionOrderPrintMenu({ onPrint, models = [] }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const choose = (mode: ProductionOrderPrintMode, itemId: number | null = null) => {
    setAnchor(null);
    onPrint(mode, itemId);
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
        {models.length > 1 && <ListSubheader>Усе завдання</ListSubheader>}
        <MenuItem onClick={() => choose('plain')}>
          <ListItemText>Друк завдання</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => choose('passport')}>
          <ListItemText>Друк завдання + паспорт моделі</ListItemText>
        </MenuItem>
        {models.length > 1 && <Divider />}
        {models.length > 1 && <ListSubheader>Одна модель</ListSubheader>}
        {models.length > 1 &&
          models.flatMap((model) => [
            <MenuItem key={`${model.id}-plain`} onClick={() => choose('plain', model.id)}>
              <ListItemText>{model.label}</ListItemText>
            </MenuItem>,
            <MenuItem key={`${model.id}-passport`} onClick={() => choose('passport', model.id)}>
              <ListItemText>{model.label} + паспорт</ListItemText>
            </MenuItem>,
          ])}
      </Menu>
    </>
  );
}
