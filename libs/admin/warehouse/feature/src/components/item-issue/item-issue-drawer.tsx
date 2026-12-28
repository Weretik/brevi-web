import { ReferenceEditorDrawer } from '@admin/references/ui';
import { formatMeters } from '@admin/warehouse/model';
import { ItemIssueForm } from '@admin/warehouse/ui';
import { Alert, Stack } from '@mui/material';

import { useItemIssue } from '../../hooks/item-issue/use-item-issue';

import type { FabricStockFabric, ItemFabric } from '@admin/warehouse/model';

interface Props {
  card: ItemFabric;
  fabrics: readonly FabricStockFabric[];
  /** «Перенести план у витрату»: the rows come filled from the plan. */
  fromPlan?: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** «Фактична витрата» of an item: rows of the pairs really used, «Списати» spends them at once. */
export function ItemIssueDrawer({ card, fabrics, fromPlan = false, onClose, onSaved }: Props) {
  const issue = useItemIssue(card, fabrics, onSaved, fromPlan);
  return (
    <ReferenceEditorDrawer
      titleId="item-issue-title"
      title={`${fromPlan ? 'План у витрату' : 'Фактична витрата'}: № ${card.orderNumber} · ${card.modelName}`}
      description={
        fromPlan
          ? 'Підставлено метри плану, які ще не списано. Перевірте їх і виправте, якщо насправді пішло інакше.'
          : 'Яку тканину й колір зі складу фактично використали, скільки метрів і коли. План не змінюється.'
      }
      formId="item-issue-form"
      paperWidth={760}
      readOnly={false}
      editLabel={null}
      saving={issue.saving}
      notice={issue.notice}
      saveDisabled={issue.shortages.length > 0}
      submitLabel="Списати"
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={issue.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {issue.message && <Alert severity="error">{issue.message}</Alert>}
        <Alert severity="info">
          Після «Списати» зі складу підуть лише введені метри, а вся бронь цієї позиції зніметься,
          навіть якщо пішло менше або інша тканина. Кожен рядок потрапить у «Рух тканини» як «На
          завдання Ц-{card.orderNumber}».
        </Alert>
        {issue.shortages.length > 0 && issue.values.lines.length > 1 && (
          <Alert severity="error">
            Списати поки не можна, на складі не вистачає:{' '}
            {issue.shortages
              .map((x) => `${x.fabricCode} · ${x.color} ${formatMeters(x.missing)}`)
              .join(', ')}
            .
          </Alert>
        )}
        {fromPlan && issue.values.lines.length === 0 && (
          <Alert severity="warning">
            Тканину за планом уже списано на цю позицію: переносити нічого.
          </Alert>
        )}
        <ItemIssueForm
          values={issue.values}
          errors={issue.errors}
          card={card}
          fabrics={fabrics}
          disabled={issue.saving}
          onChange={issue.change}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
