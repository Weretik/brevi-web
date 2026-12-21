import { formatHours, timesheetDates, timesheetTotals } from '@admin/production/model';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { TimesheetMonthRow } from './timesheet-month-row';

import type { TimesheetCell } from './timesheet-month-row';
import type { TimesheetGrid } from '@admin/production/model';

interface Props {
  grid: TimesheetGrid;
  canEdit: boolean;
  onPick: (cell: TimesheetCell) => void;
}

const sticky = { position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper' } as const;

/** «Табель робочого часу»: workers by the dates of the month, with the workshop totals below. */
export function TimesheetMonthGrid({ grid, canEdit, onPick }: Props) {
  if (grid.rows.length === 0)
    return (
      <Typography variant="body2" color="text.secondary">
        У «Працівники цеху» ще немає працівників.
      </Typography>
    );
  const dates = timesheetDates(grid.month);
  const totals = timesheetTotals(grid.rows);
  const lastEditable = canEdit && !grid.isMonthClosed ? grid.today : null;

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="Табель за місяць" sx={{ '& td, & th': { px: 0.5 } }}>
        <TableHead>
          <TableRow>
            <TableCell sx={sticky}>Працівник</TableCell>
            {dates.map(({ date, day, isWeekend }) => (
              <TableCell
                key={date}
                align="center"
                sx={{
                  bgcolor: isWeekend ? 'action.hover' : undefined,
                  fontWeight: date === grid.today ? 800 : undefined,
                  textDecoration: date === grid.today ? 'underline' : undefined,
                }}
              >
                {day}
              </TableCell>
            ))}
            <TableCell align="right">Днів</TableCell>
            <TableCell align="right">Годин</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {grid.rows.map((row) => (
            <TimesheetMonthRow
              key={row.employeeId}
              row={row}
              dates={dates}
              lastEditable={lastEditable}
              onPick={onPick}
            />
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell component="th" scope="row" sx={sticky}>
              Вийшли, осіб
            </TableCell>
            {dates.map(({ date }) => (
              <TableCell key={date} align="center">
                {totals.people.get(date) ?? ''}
              </TableCell>
            ))}
            <TableCell align="right">{totals.days}</TableCell>
            <TableCell align="right">{formatHours(totals.minutes)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}
