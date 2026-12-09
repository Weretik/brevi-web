import { firstLeadPhone, myDayLeadNote } from '@admin/leads/model';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import { Box, Button, Link, Typography } from '@mui/material';

import { mono } from '../status/mono';

import type { LeadSummary } from '@admin/leads/model';

interface Props {
  lead: LeadSummary;
  now: Date;
  /** «Дзвонити»: opens the lead card with the script and the call form. */
  onCall: (id: number) => void;
}

/** A lead of «Мої ліди»: the company, why it is here today, its phone and «Дзвонити». */
export function MyDayLeadRow({ lead, now, onCall }: Props) {
  const note = myDayLeadNote(lead, now);
  const phone = firstLeadPhone(lead.contacts);
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1.25,
        borderTop: 1,
        borderColor: 'divider',
        '&:first-of-type': { borderTop: 0 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
          {lead.company}
        </Typography>
        <Typography
          variant="caption"
          component="p"
          sx={{
            color: note.overdue ? 'error.main' : 'text.secondary',
            fontWeight: note.overdue ? 600 : 400,
          }}
        >
          {note.text}
          {phone && (
            <>
              {' · '}
              <Link href={phone.href ?? undefined} color="inherit" sx={mono}>
                {phone.text}
              </Link>
            </>
          )}
        </Typography>
      </Box>
      <Button
        size="small"
        variant="outlined"
        color="inherit"
        startIcon={<PhoneOutlinedIcon />}
        onClick={() => onCall(lead.id)}
        aria-label={`Дзвонити: ${lead.company}`}
      >
        Дзвонити
      </Button>
    </Box>
  );
}
