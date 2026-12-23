import { ReferenceEditorDrawer } from '@admin/references/ui';
import { ItemIssueForm } from '@admin/warehouse/ui';
import { Alert, Stack } from '@mui/material';

import { useItemIssue } from '../../hooks/item-issue/use-item-issue';

import type { FabricStockFabric, ItemFabric } from '@admin/warehouse/model';

interface Props {
  card: ItemFabric;
  fabrics: readonly FabricStockFabric[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** «Фактична витрата» of an item: rows of the pairs really used, «Списати» spends them at once. */
export function ItemIssueDrawer({ card, fabrics, onClose, onSaved }: Props) {
  const issue = useItemIssue(card, fabrics, onSaved);
  return (
    <ReferenceEditorDrawer
      titleId="item-issue-title"
      title={`Фактична витрата: № ${card.orderNumber} · ${card.modelName}`}
      description="Яку тканину й колір зі складу фактично використали, скільки метрів і коли. План не змінюється."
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
          Кожен рядок потрапить у «Рух тканини» як «На завдання Ц-{card.orderNumber}».
        </Alert>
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
