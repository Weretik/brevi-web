import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { IconButton, Stack, Typography } from '@mui/material';

import { monthTitle, shiftMonth } from './month-names';

interface Props {
  /** `yyyy-mm`. */
  month: string;
  onMonth: (month: string) => void;
}

/** «‹ Грудень 2026 ›»: a step to the month before or after. */
export function MonthStepper({ month, onMonth }: Props) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center' }}>
      <IconButton aria-label="Попередній місяць" onClick={() => onMonth(shiftMonth(month, -1))}>
        <ChevronLeftIcon />
      </IconButton>
      <Typography
        aria-live="polite"
        sx={{ fontWeight: 600, minWidth: 128, textAlign: 'center' }}
        variant="body2"
      >
        {monthTitle(month)}
      </Typography>
      <IconButton aria-label="Наступний місяць" onClick={() => onMonth(shiftMonth(month, 1))}>
        <ChevronRightIcon />
      </IconButton>
    </Stack>
  );
}
