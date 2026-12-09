import { useGetDealQuery } from '@admin/deals/data-access';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { DealFacts } from './deal-facts';
import { DealLines } from './deal-lines';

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
      formId="deal-panel"
      paperWidth={640}
      readOnly
      saving={false}
      editLabel={null}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={() => undefined}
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
        <Stack sx={{ gap: 3 }}>
          <DealFacts deal={deal} />
          <Stack sx={{ gap: 1 }}>
            <Typography variant="h6" component="h3">
              Товари
            </Typography>
            <DealLines lines={deal.lines} currency={deal.currency} />
          </Stack>
          {deal.comment && (
            <Stack sx={{ gap: 1 }}>
              <Typography variant="h6" component="h3">
                Коментар
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {deal.comment}
              </Typography>
            </Stack>
          )}
        </Stack>
      )}
    </ReferenceEditorDrawer>
  );
}
