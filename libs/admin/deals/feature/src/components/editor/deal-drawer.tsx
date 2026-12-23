import { ReferenceEditorDrawer, ReferenceFormSection } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { useDealEditor } from './use-deal-editor';
import { DealFacts } from '../card/deal-facts';
import { DealLines } from '../card/deal-lines';
import { DealSummary } from '../card/deal-summary';
import { DealDeleteDialog } from '../delete/deal-delete-dialog';
import { useDealDelete } from '../delete/use-deal-delete';
import { DealFormFields } from '../form/deal-form-fields';

import type { DealDrawerTarget, DealEditor } from './use-deal-editor';
import type { DealDetail } from '@admin/deals/model';

interface Props {
  target: DealDrawerTarget;
  onClose: () => void;
  /** A new deal was saved: the caller shows it in this panel (`justCreated`). */
  onCreated: (deal: DealDetail) => void;
}

function title(editor: DealEditor, target: DealDrawerTarget): string {
  if (editor.creating) return 'Нова угода';
  const name = editor.deal?.title ?? (target.kind === 'deal' ? target.title : undefined) ?? 'Угода';
  return editor.editing ? `Редагування: ${name}` : name;
}

function description(editor: DealEditor): string {
  if (editor.creating) return 'Оберіть клієнта, етап і товари. Угода з’явиться і в картці клієнта.';
  if (editor.editing) return 'Зміни побачать усі, хто відкриє угоду тут чи в картці клієнта.';
  if (editor.deal?.changedInBrevi)
    return 'Змінено в Brevi: «Оновити з KeepinCRM» її не перезаписує.';
  return editor.deal?.keepinCrmAgreementId ? 'Угода з KeepinCRM' : 'Угода, створена в Brevi';
}

/**
 * One deal in the side panel (ReferenceEditorDrawer): view, «Редагувати» and «Зберегти», a new deal,
 * and «Видалити» with the right Delete (DEAL-003); «Редагувати» only with the right Edit.
 */
export function DealDrawer({ target, onClose, onCreated }: Props) {
  const editor = useDealEditor(target, onCreated);
  const deal = editor.deal;
  const { canEdit, canDelete } = usePageRights();
  const remove = useDealDelete(deal, onClose);
  return (
    <ReferenceEditorDrawer
      titleId="deal-drawer-title"
      title={title(editor, target)}
      description={description(editor)}
      formId="deal-form"
      paperWidth={760}
      readOnly={!editor.editing}
      saving={editor.saving}
      notice={editor.notice}
      submitLabel={editor.creating ? 'Створити угоду' : 'Зберегти'}
      editLabel={deal && canEdit ? 'Редагувати' : null}
      readActions={
        canDelete && deal ? (
          <Button color="error" onClick={remove.start}>
            Видалити
          </Button>
        ) : undefined
      }
      onClose={editor.editing && !editor.creating ? editor.cancelEdit : onClose}
      onEdit={editor.edit}
      onSubmit={editor.submit}
    >
      {editor.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {editor.error}
        </Alert>
      )}
      {editor.editing ? (
        <DealFormFields editor={editor} />
      ) : (
        <>
          {editor.loading && <CircularProgress aria-label="Завантаження угоди" />}
          {editor.loadError && (
            <Alert
              severity="error"
              action={<Button onClick={() => void editor.reload()}>Повторити</Button>}
            >
              {editor.loadError}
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
        </>
      )}
      {deal && <DealDeleteDialog title={deal.title} remove={remove} />}
    </ReferenceEditorDrawer>
  );
}
