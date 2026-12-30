import { formatSalaryMoney, formatSalaryPercent } from '@admin/manager-payroll/model';
import { ReferenceListAlerts, ReferencePageHeader } from '@admin/references/ui';
import { CardMetricStrip, MonthStepper, usePageRights } from '@admin/shared/ui';
import { Box, Button, Skeleton, Stack } from '@mui/material';

import { useManagerPayrollPage } from './use-manager-payroll-page';
import { LeftOutDeals } from '../components/month/left-out-deals';
import { SalaryTable } from '../components/month/salary-table';
import { PayoutDrawer } from '../components/payout/payout-drawer';
import { DaysDrawer } from '../components/settings/days-drawer';
import { RatesDrawer } from '../components/settings/rates-drawer';

/**
 * «Менеджер сервісу › Зарплата менеджерів» (MPAY-001): the salary of each manager for a month with
 * the deals it is counted from. «Виплатити» needs «Створювати», days and rates need «Редагувати»,
 * «Скасувати виплату» needs «Видаляти» on `manager-payroll`.
 */
export function ManagerPayrollPage() {
  const page = useManagerPayrollPage();
  const { canEdit } = usePageRights();
  const { report, panel } = page;
  const paying =
    panel?.kind === 'payout' && report?.managers.find(({ userId }) => userId === panel.userId);
  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Менеджер сервісу"
        title="Зарплата менеджерів"
        subtitle="Відсоток від угод з передоплатою за датою «Відкрита» та фіксована частина за місяць."
        actions={
          canEdit &&
          report && (
            <>
              <Button variant="outlined" onClick={page.openDays}>
                Робочі дні
              </Button>
              <Button variant="outlined" onClick={page.openRates}>
                Ставки
              </Button>
            </>
          )
        }
      />
      <ReferenceListAlerts
        error={page.error}
        loading={page.loading}
        onRetry={page.reload}
        actionMessage={null}
        onCloseActionMessage={() => undefined}
      />
      <Stack sx={{ gap: 2 }}>
        <Box sx={{ alignSelf: 'flex-start' }}>
          <MonthStepper month={page.month} onMonth={page.chooseMonth} />
        </Box>
        {page.loading && <Skeleton height={240} variant="rounded" />}
        {report && (
          <>
            <CardMetricStrip
              metrics={[
                {
                  label: 'Нараховано',
                  value: formatSalaryMoney(report.accrued),
                  note: `${formatSalaryPercent(report.commissionPercent)} + ${formatSalaryMoney(report.fixedAmount)} за повний місяць`,
                },
                { label: 'Виплачено', value: formatSalaryMoney(report.paid) },
                { label: 'До виплати', value: formatSalaryMoney(report.toPay) },
              ]}
            />
            <SalaryTable managers={report.managers} onPay={page.openPayout} />
            <LeftOutDeals key={report.month} deals={report.leftOut} />
          </>
        )}
      </Stack>
      {report && panel?.kind === 'days' && <DaysDrawer month={report} onClose={page.closePanel} />}
      {report && panel?.kind === 'rates' && (
        <RatesDrawer month={report} onClose={page.closePanel} />
      )}
      {report && paying && (
        <PayoutDrawer month={report.month} salary={paying} onClose={page.closePanel} />
      )}
    </Box>
  );
}

export default ManagerPayrollPage;
