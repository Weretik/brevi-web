import { formatMyDayDate } from '@admin/leads/model';
import { LeadTonePill } from '@admin/leads/ui';
import { ReferencePageHeader } from '@admin/references/ui';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Button, TextField } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import type { MyDayDate } from '../../hooks/my-day/use-my-day-date';
import type { MyDay } from '@admin/leads/model';

interface Props {
  day: MyDay | undefined;
  date: MyDayDate;
  /** «Ліди» on the free leads. */
  freeLeadsPath: string;
}

/**
 * «Мій день» with the chosen day and its calendar (any past or future day, «Сьогодні» leads back), «Прострочено N»
 * only when something is late, and «Набрати вільних лідів».
 */
export function MyDayHeader({ day, date, freeLeadsPath }: Props) {
  const label = formatMyDayDate(date.value);
  return (
    <ReferencePageHeader
      overline="Менеджер сервісу"
      title="Мій день"
      subtitle={
        <>
          {label.charAt(0).toUpperCase() + label.slice(1)}
          {day && ` · дзвінків сьогодні ${day.callsToday}`}
        </>
      }
      actions={
        <>
          {day && day.overdue > 0 && (
            <LeadTonePill tone="error">Прострочено {day.overdue}</LeadTonePill>
          )}
          {!date.isToday && (
            <Button color="inherit" variant="outlined" onClick={() => date.select(null)}>
              Сьогодні
            </Button>
          )}
          <TextField
            size="small"
            type="date"
            label="День"
            value={date.value}
            onChange={(event) => date.select(event.target.value || null)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button
            component={RouterLink}
            to={freeLeadsPath}
            variant="contained"
            startIcon={<AddOutlinedIcon />}
          >
            Набрати вільних лідів{day ? ` · ${day.freeLeads}` : ''}
          </Button>
        </>
      }
    />
  );
}
