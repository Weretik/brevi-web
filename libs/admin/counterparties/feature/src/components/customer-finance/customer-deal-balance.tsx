import { formatMinor } from '@admin/accounting/model';
import { customerSettlementVerdict } from '@admin/counterparties/model';
import { CardSection } from '@admin/shared/ui';
import { Alert, Box, Button, Skeleton, Stack, Typography, alpha } from '@mui/material';
import { useState } from 'react';

import { CustomerOpeningBalanceDrawer } from './customer-opening-balance-drawer';
import { CustomerSettlementNotes } from './customer-settlement-notes';
import { ReceivablesStartDateDrawer } from './receivables-start-date-drawer';
import { useCustomerSettlement } from '../../hooks/customer-card/use-customer-settlement';

import type { Theme } from '@mui/material';

const money = (hryvnias: number) => formatMinor(Math.round(hryvnias * 100));

/** A contrast strip for a debt or an overpayment; a settled client stays plain (no «all OK» badge). */
const tones = {
  debt: {
    bgcolor: (theme: Theme) => alpha(theme.palette.error.main, 0.08),
    color: 'error.dark',
    borderColor: 'error.light',
  },
  overpaid: {
    bgcolor: (theme: Theme) => alpha(theme.palette.warning.main, 0.1),
    color: 'warning.dark',
    borderColor: 'warning.light',
  },
  settled: { bgcolor: 'transparent', color: 'text.secondary', borderColor: 'divider' },
} as const;

function Amount({ label, minor }: { label: string; minor: number | undefined }) {
  return (
    <Box sx={{ minWidth: 140 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" component="p">
        {minor === undefined ? <Skeleton width={110} /> : formatMinor(minor)}
      </Typography>
    </Box>
  );
}

interface Props {
  customerPublicId: string;
  /** «Права доступу» «Борги клієнтів» (edit): the director sets the start date and opening debts. */
  canEditReceivables: boolean;
}

/**
 * «Взаєморозрахунки» (правка 19.12 п.22, REC-001): the opening debt, the deals' sum and what the
 * client actually paid since the start date, and the remainder in words, so nobody counts by hand.
 */
export function CustomerDealBalance({ customerPublicId, canEditReceivables }: Props) {
  const { settlement, failed } = useCustomerSettlement(customerPublicId);
  const [panel, setPanel] = useState<'date' | 'opening' | null>(null);
  if (failed)
    return (
      <Alert severity="error">
        Не вдалося порахувати взаєморозрахунки: угоди або оплати клієнта.
      </Alert>
    );
  const verdict = settlement && customerSettlementVerdict(settlement.remainderMinor / 100, money);
  const opening = settlement?.openingBalance;
  const actions = canEditReceivables && settlement && (
    <Stack direction="row" sx={{ gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
      {settlement.startDate && (
        <Button size="small" onClick={() => setPanel('opening')}>
          Початковий борг
        </Button>
      )}
      <Button size="small" onClick={() => setPanel('date')}>
        Дата початку обліку
      </Button>
    </Stack>
  );
  return (
    <CardSection title="Взаєморозрахунки">
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 3, mb: 1.5 }}>
        {settlement?.startDate && opening && opening.amountMinor !== 0 && (
          <Amount label="Початковий борг" minor={opening.amountMinor} />
        )}
        <Amount
          label={`Сума угод${settlement ? ` (${settlement.dealCount})` : ''}`}
          minor={settlement?.dealsMinor}
        />
        <Amount label="Фактично оплачено" minor={settlement?.paidMinor} />
        <Amount label="Залишок" minor={settlement?.remainderMinor} />
      </Stack>
      {verdict ? (
        <Box
          role="status"
          sx={{ ...tones[verdict.tone], border: 1, borderRadius: 1, px: 1.5, py: 1 }}
        >
          <Typography sx={{ fontWeight: 700 }}>{verdict.text}</Typography>
        </Box>
      ) : (
        <Skeleton height={40} />
      )}
      {settlement && <CustomerSettlementNotes settlement={settlement} />}
      {actions}
      {panel === 'date' && <ReceivablesStartDateDrawer onClose={() => setPanel(null)} />}
      {panel === 'opening' && settlement?.startDate && (
        <CustomerOpeningBalanceDrawer
          balance={settlement.openingBalance}
          startDate={settlement.startDate}
          onClose={() => setPanel(null)}
        />
      )}
    </CardSection>
  );
}
