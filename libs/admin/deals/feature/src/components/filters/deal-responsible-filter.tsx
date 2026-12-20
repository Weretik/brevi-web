import { ReferenceFilterChip } from '@admin/references/ui';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import { ListItemText, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';

import type { DealResponsibleOption } from '@admin/deals/model';

interface Props {
  responsibles: readonly DealResponsibleOption[];
  value: number | undefined;
  onChange: (userId: number | undefined) => void;
}

/** «Відповідальний»: a «Цех» chip with a menu of the active employees; the chosen one turns it inverse. */
export function DealResponsibleFilter({ responsibles, value, onChange }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const chosen = responsibles.find((person) => person.id === value);

  function choose(next: number | undefined) {
    onChange(next);
    setAnchor(null);
  }

  return (
    <>
      <ReferenceFilterChip
        label={value ? `Відповідальний: ${chosen?.name ?? `№${value}`}` : 'Відповідальний'}
        selected={value !== undefined}
        ariaHasPopup
        icon={<ExpandMoreOutlinedIcon fontSize="small" />}
        onClick={(event) => setAnchor(event.currentTarget)}
      />
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { maxHeight: 360, minWidth: 240 } } }}
      >
        <MenuItem selected={value === undefined} onClick={() => choose(undefined)}>
          <ListItemText>Усі співробітники</ListItemText>
        </MenuItem>
        {responsibles.map((person) => (
          <MenuItem
            key={person.id}
            selected={person.id === value}
            onClick={() => choose(person.id)}
          >
            <ListItemText>{person.name}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
