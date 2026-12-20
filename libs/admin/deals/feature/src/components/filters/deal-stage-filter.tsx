import { ReferenceFilterChip } from '@admin/references/ui';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import { ListItemText, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';

interface Props {
  stages: readonly string[];
  value: string | undefined;
  onChange: (stage: string | undefined) => void;
}

/** «Стадія»: a «Цех» chip with a menu of the stages seen in the list; the chosen one turns it inverse. */
export function DealStageFilter({ stages, value, onChange }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  function choose(next: string | undefined) {
    onChange(next);
    setAnchor(null);
  }

  return (
    <>
      <ReferenceFilterChip
        label={value ? `Стадія: ${value}` : 'Стадія'}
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
          <ListItemText>Усі стадії</ListItemText>
        </MenuItem>
        {stages.map((stage) => (
          <MenuItem key={stage} selected={stage === value} onClick={() => choose(stage)}>
            <ListItemText>{stage}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
