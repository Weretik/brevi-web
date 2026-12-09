import { useGetDealQuery } from '@admin/deals/data-access';
import { ReferenceEditorDrawer, ReferenceFormSection } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { DealFacts } from './deal-facts';
import { DealLines } from './deal-lines';
import { DealSummary } from './deal-summary';

interface Props {
  dealId: string;
  /** The row's title, shown while the card loads. */
  title?: string;
  onClose: () => void;
}

/** R-08: one deal in the side panel, read only: fields, lines and comment. */
export function DealPanel({ dealId, title, onClose }: Props) {
  const card = useGetDealQuery(dealId);
  const deal = card.currentData;
  return (
    <ReferenceEditorDrawer
      titleId="deal-panel-title"
      title={deal?.title ?? title ?? 'Угода'}
      description="Угода з KeepinCRM, лише перегляд"
      paperWidth={720}
      readOnly
      onClose={onClose}
    >
      {card.isFetching && !deal && <CircularProgress aria-label="Завантаження угоди" />}
      {card.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void card.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(card.error, 'Не вдалося завантажити угоду.')}
        </Alert>
      )}
      {deal && (
        <Stack sx={{ gap: 2 }}>
          <DealSummary deal={deal} />
          <DealFacts deal={deal} />
          <ReferenceFormSection title={`Товари (${deal.lines.length})`}>
            <DealLines lines={deal.lines} currency={deal.currency} total={deal.total} />
          </ReferenceFormSection>
          {deal.comment && (
            <ReferenceFormSection title="Коментар">
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {deal.comment}
              </Typography>
            </ReferenceFormSection>
          )}
        </Stack>
      )}
    </ReferenceEditorDrawer>
  );
}
