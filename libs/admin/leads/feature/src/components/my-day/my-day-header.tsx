import { formatMyDayDate } from '@admin/leads/model';
import { LeadTonePill } from '@admin/leads/ui';
import { ReferencePageHeader } from '@admin/references/ui';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import type { MyDay } from '@admin/leads/model';

interface Props {
  day: MyDay | undefined;
  now: Date;
  /** «Ліди» on the free leads. */
  freeLeadsPath: string;
}

/** «Мій день» with the date, «Прострочено N» only when something is late, and «Набрати вільних лідів». */
export function MyDayHeader({ day, now, freeLeadsPath }: Props) {
  const date = formatMyDayDate(now);
  return (
    <ReferencePageHeader
      overline="Менеджер сервісу"
      title="Мій день"
      subtitle={
        <>
          {date.charAt(0).toUpperCase() + date.slice(1)}
          {day && ` · дзвінків сьогодні ${day.callsToday}`}
        </>
      }
      actions={
        <>
          {day && day.overdue > 0 && (
            <LeadTonePill tone="error">Прострочено {day.overdue}</LeadTonePill>
          )}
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
