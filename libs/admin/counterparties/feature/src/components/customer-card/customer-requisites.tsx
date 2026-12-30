import { formatCardMoment } from '@admin/counterparties/model';
import { CardSection } from '@admin/shared/ui';
import { Box, Typography } from '@mui/material';

import type { CustomerDetail } from '@admin/counterparties/model';

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/**
 * «Реквізити» of a client card: responsible manager (п.29), activity and employees (таблиця п.61, 62), KeepinCRM link,
 * creation and the last change. The leads the card took (type `lead`) are shown in «Історія ліда», not by number.
 */
export function CustomerRequisites({ customer }: { customer: CustomerDetail }) {
  const rows: [string, string | null, boolean?][] = [
    ['Відповідальний менеджер', customer.responsibleName],
    ['Вид діяльності', customer.activityType],
    ['Кількість працівників', customer.employeeCount, true],
    ['KeepinCRM', customer.keepinCrmId, true],
    ...customer.externalIdentities
      .filter(
        (identity) => identity.type !== 'lead' && identity.externalId !== customer.keepinCrmId,
      )
      .map((identity): [string, string, boolean] => [identity.source, identity.externalId, true]),
    ['Створено', formatCardMoment(customer.createdAt), true],
    ['Змінено', formatCardMoment(customer.updatedAt), true],
  ];
  return (
    <CardSection title="Реквізити">
      <Box
        component="dl"
        sx={{ display: 'grid', gridTemplateColumns: 'minmax(110px, auto) 1fr', gap: 1, m: 0 }}
      >
        {rows
          .filter(([, value]) => !!value)
          .map(([label, value, isMono]) => (
            <Box key={label} sx={{ display: 'contents' }}>
              <Typography component="dt" variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="body2"
                sx={{ m: 0, overflowWrap: 'anywhere', ...(isMono ? mono : {}) }}
              >
                {value}
              </Typography>
            </Box>
          ))}
      </Box>
    </CardSection>
  );
}
