import { canChangeLeadOwner } from '@admin/leads/model';
import { MenuItem, TextField } from '@mui/material';

import type { LeadOwnerChoice, LeadPerson } from '@admin/leads/model';
import type { SyntheticEvent } from 'react';

interface Props {
  owner: LeadPerson | null;
  choices: readonly LeadOwnerChoice[];
  busy: boolean;
  onChange: (userId: number | null) => void;
  /** The table row is a button too: the select keeps its clicks. */
  label?: string;
}

const none = 'free';
const stop = (event: SyntheticEvent) => event.stopPropagation();

/**
 * «Менеджер» of a lead: «— вільно —» is grey, a chosen name is bold, the viewer's own name sits on the soft orange.
 * Options the viewer may not choose stay visible but disabled; the server checks the same rules.
 */
export function LeadOwnerSelect({ owner, choices, busy, onChange, label = 'Менеджер' }: Props) {
  const mine = choices.find((x) => x.userId === owner?.userId)?.mine ?? false;
  const locked = busy || !canChangeLeadOwner(choices, owner);
  return (
    <TextField
      select
      size="small"
      value={owner ? String(owner.userId) : none}
      disabled={locked}
      onClick={stop}
      onKeyDown={stop}
      onChange={(event) =>
        onChange(event.target.value === none ? null : Number(event.target.value))
      }
      slotProps={{ htmlInput: { 'aria-label': label } }}
      sx={{
        minWidth: 150,
        maxWidth: '100%',
        '& .MuiInputBase-root': {
          height: 32,
          fontSize: 13,
          fontWeight: owner ? 700 : 400,
          color: owner ? 'text.primary' : 'text.secondary',
          bgcolor: mine ? 'primary.light' : 'background.paper',
        },
      }}
    >
      {choices.map((choice) => (
        <MenuItem
          key={choice.userId ?? none}
          value={choice.userId === null ? none : String(choice.userId)}
          disabled={choice.disabled}
          sx={{
            fontSize: 13,
            color: choice.userId === null ? 'text.secondary' : 'text.primary',
            fontWeight: choice.mine ? 700 : 400,
            bgcolor: choice.mine ? 'primary.light' : undefined,
          }}
        >
          {choice.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
