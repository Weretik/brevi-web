import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { SalaryRow } from './salary-row';

import type { ManagerSalary } from '@admin/manager-payroll/model';

interface Props {
  managers: readonly ManagerSalary[];
  onPay: (userId: number) => void;
}

/** One row per manager; a row opens the deals its salary is counted from. */
export function SalaryTable({ managers, onPay }: Props) {
  if (managers.length === 0)
    return (
      <Typography color="text.secondary" variant="body2">
        Менеджерів за цей місяць немає.
      </Typography>
    );
  return (
    <Card variant="outlined">
      <TableContainer>
        <Table aria-label="Зарплата за місяць">
          <TableHead>
            <TableRow>
              <TableCell>Менеджер</TableCell>
              <TableCell align="right">Сума продажів</TableCell>
              <TableCell align="right">База</TableCell>
              <TableCell align="right">Відсоток</TableCell>
              <TableCell align="right">Фіксована частина</TableCell>
              <TableCell align="right">Нараховано</TableCell>
              <TableCell align="right">Виплата</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {managers.map((salary) => (
              <SalaryRow key={salary.userId} salary={salary} onPay={onPay} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}
