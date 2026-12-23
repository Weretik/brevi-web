import { ReferenceEditorDrawer, ReferenceFormSection } from '@admin/references/ui';
import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import { Alert, Button, CircularProgress, IconButton, Stack, TextField } from '@mui/material';

import { useDealStages } from './use-deal-stages';

/** «Етапи угод» (DEAL-003 D2): the only stages the deal form offers, in this order. */
export function DealStagesDrawer({ onClose }: { onClose: () => void }) {
  const stages = useDealStages();
  const last = stages.rows.length - 1;
  return (
    <ReferenceEditorDrawer
      titleId="deal-stages-title"
      title="Етапи угод"
      description="Угода отримує етап лише з цього списку. Угоди зберігають свій етап, навіть якщо його прибрати звідси."
      formId="deal-stages-form"
      paperWidth={560}
      readOnly={false}
      saving={stages.saving}
      notice={stages.notice}
      saveDisabled={stages.loading}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={stages.submit}
    >
      {stages.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {stages.error}
        </Alert>
      )}
      {stages.loading && <CircularProgress aria-label="Завантаження етапів" />}
      <ReferenceFormSection title={`Етапи (${stages.rows.length})`}>
        <Stack sx={{ gap: 1 }}>
          {stages.rows.map((row, index) => (
            <Stack key={row.key} direction="row" sx={{ gap: 1, alignItems: 'center' }}>
              <TextField
                size="small"
                fullWidth
                label={`Етап ${index + 1}`}
                value={row.name}
                disabled={stages.saving}
                slotProps={{ htmlInput: { maxLength: 300 } }}
                onChange={(event) => stages.rename(index, event.target.value)}
              />
              <IconButton
                aria-label={`Вище: ${row.name}`}
                disabled={stages.saving || index === 0}
                onClick={() => stages.moveUp(index)}
              >
                <ArrowUpwardIcon fontSize="small" />
              </IconButton>
              <IconButton
                aria-label={`Нижче: ${row.name}`}
                disabled={stages.saving || index === last}
                onClick={() => stages.moveDown(index)}
              >
                <ArrowDownwardIcon fontSize="small" />
              </IconButton>
              <IconButton
                aria-label={`Прибрати: ${row.name}`}
                disabled={stages.saving}
                onClick={() => stages.remove(index)}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </Stack>
          ))}
          <Button
            startIcon={<AddIcon />}
            disabled={stages.saving}
            sx={{ alignSelf: 'flex-start' }}
            onClick={stages.add}
          >
            Додати етап
          </Button>
        </Stack>
      </ReferenceFormSection>
    </ReferenceEditorDrawer>
  );
}
