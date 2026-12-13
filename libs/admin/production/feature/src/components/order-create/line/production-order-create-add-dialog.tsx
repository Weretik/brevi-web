import {
  Dialog,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';

import type { ProductionQuoteDraftItem } from '@admin/production/model';

interface Props {
  open: boolean;
  /** The items of the КП that are not in the task yet. */
  items: readonly ProductionQuoteDraftItem[];
  onPick: (quoteItemId: number) => void;
  onClose: () => void;
}

const fabricNames = (item: ProductionQuoteDraftItem) =>
  item.options
    .map((x) => x.fabricName ?? x.title)
    .filter(Boolean)
    .join(', ');

/** «Додати товар»: the sewing items of the chosen КП that are not in the task yet. */
export function ProductionOrderCreateAddDialog({ open, items, onPick, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="add-item-title">
      <DialogTitle id="add-item-title">Додати товар із КП</DialogTitle>
      <DialogContent>
        {items.length === 0 ? (
          <Typography color="text.secondary">Усі позиції КП уже в завданні.</Typography>
        ) : (
          <List disablePadding>
            {items.map((item) => (
              <ListItemButton
                key={item.quoteItemId}
                onClick={() => {
                  onPick(item.quoteItemId);
                  onClose();
                }}
              >
                <ListItemText
                  primary={item.modelCode ? `${item.modelCode} · ${item.name}` : item.name}
                  secondary={fabricNames(item) || 'У КП немає тканини для цієї позиції'}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}
