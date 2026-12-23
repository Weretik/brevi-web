import { ReferenceEditorDrawer } from '@admin/references/ui';
import { ItemReturnForm } from '@admin/warehouse/ui';
import { Alert, Stack } from '@mui/material';

import { useItemReturn } from '../../hooks/item-issue/use-item-return';

import type { ItemFabric } from '@admin/warehouse/model';

interface Props {
  card: ItemFabric;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** «Повернення на склад»: unused metres of the item go back to the stock as one movement. */
export function ItemReturnDrawer({ card, onClose, onSaved }: Props) {
  const flow = useItemReturn(card, onSaved);
  return (
    <ReferenceEditorDrawer
      titleId="item-return-title"
      title={`Повернення на склад: № ${card.orderNumber} · ${card.modelName}`}
      description="Скільки невикористаної тканини повернули на склад з цієї позиції."
      formId="item-return-form"
      paperWidth={560}
      readOnly={false}
      editLabel={null}
      saving={flow.saving}
      notice={flow.notice}
      submitLabel="Повернути"
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={flow.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {flow.message && <Alert severity="error">{flow.message}</Alert>}
        <Alert severity="info">
          Запис потрапить у «Рух тканини» як «Повернення на склад» із завдання Ц-{card.orderNumber}.
        </Alert>
        <ItemReturnForm
          values={flow.values}
          errors={flow.errors}
          pairs={card.pairs}
          disabled={flow.saving}
          onChange={flow.change}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
