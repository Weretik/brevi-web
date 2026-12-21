import { formatDay, formatHours } from '@admin/production/model';
import { ButtonBase, TableCell, TableRow, Typography } from '@mui/material';

import type { TimesheetDate, TimesheetGridMark, TimesheetGridRow } from '@admin/production/model';

/** The clicked cell: the worker, the date, the saved mark and where to open the editor. */
export interface TimesheetCell {
  row: TimesheetGridRow;
  date: string;
  mark: TimesheetGridMark | null;
  anchor: HTMLElement;
}

interface Props {
  row: TimesheetGridRow;
  dates: readonly TimesheetDate[];
  /** The last date that can be marked; null when nothing can be changed. */
  lastEditable: string | null;
  onPick: (cell: TimesheetCell) => void;
}

/** A worker of «Табель»: the hours of each date, «—» for nothing marked, and the month totals. */
export function TimesheetMonthRow({ row, dates, lastEditable, onPick }: Props) {
  const marks = new Map(row.marks.map((mark) => [mark.date, mark]));
  return (
    <TableRow hover>
      <TableCell
        component="th"
        scope="row"
        sx={{ position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', minWidth: 160 }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row.name}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div">
          {row.isActive ? row.position : 'Не працює'}
        </Typography>
      </TableCell>
      {dates.map(({ date, isWeekend }) => {
        const mark = marks.get(date) ?? null;
        const editable =
          lastEditable !== null && date <= lastEditable && (row.isActive || mark !== null);
        const value = mark ? formatHours(mark.minutes) : '';
        const label = `${row.name}, ${formatDay(date)}: ${mark ? `${value} год` : 'не відмічено'}`;
        return (
          <TableCell
            key={date}
            align="center"
            sx={{
              p: 0,
              bgcolor: isWeekend ? 'action.hover' : undefined,
              color: mark?.minutes === 0 ? 'text.disabled' : undefined,
              fontFamily: 'var(--admin-font-mono)',
            }}
          >
            {editable ? (
              <ButtonBase
                aria-label={label}
                onClick={(event) => onPick({ row, date, mark, anchor: event.currentTarget })}
                sx={{ width: '100%', minWidth: 30, height: 40, font: 'inherit' }}
              >
                {value}
              </ButtonBase>
            ) : (
              <span aria-label={label}>{value}</span>
            )}
          </TableCell>
        );
      })}
      <TableCell align="right" sx={{ fontWeight: 700 }}>
        {row.days}
      </TableCell>
      <TableCell align="right">{formatHours(row.minutes)}</TableCell>
    </TableRow>
  );
}
