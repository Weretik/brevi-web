import { dealResults, markPrepaid, prepaymentMonthHint } from '@admin/deals/model';
import { ReferenceFormSection } from '@admin/references/ui';
import { Box, MenuItem, TextField } from '@mui/material';

import { DealNameField } from './deal-name-field';

import type { DealEditor } from '../editor/use-deal-editor';
import type { DealFormValues } from '@admin/deals/model';

const twoColumns = { display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } };

/**
 * Funnel, stage (only from «Етапи угод», DEAL-003 D2), result and the dates of a deal; the first prepayment date
 * moves «Відкрита» to the same day (DEAL-004 R-02).
 */
export function DealStageFields({ editor }: { editor: DealEditor }) {
  const { values, errors, saving, names } = editor;
  const set = (patch: Partial<DealFormValues>) => editor.change({ ...values, ...patch });
  const knownStage = !values.stageName || names.stageNames.includes(values.stageName);
  const knownResult = !values.result || dealResults.some((item) => item.value === values.result);
  return (
    <ReferenceFormSection title="Етап і результат">
      <Box sx={twoColumns}>
        <DealNameField
          label="Воронка"
          value={values.funnelName}
          names={names.funnelNames}
          disabled={saving}
          onChange={(funnelName) => set({ funnelName })}
        />
        <TextField
          select
          label="Етап"
          value={values.stageName}
          disabled={saving}
          helperText={
            knownStage ? undefined : 'Етапу немає в «Етапи угод»; можна залишити або обрати інший'
          }
          onChange={(event) => set({ stageName: event.target.value })}
        >
          <MenuItem value="">Не обрано</MenuItem>
          {names.stageNames.map((stage) => (
            <MenuItem key={stage} value={stage}>
              {stage}
            </MenuItem>
          ))}
          {!knownStage && <MenuItem value={values.stageName}>{values.stageName}</MenuItem>}
        </TextField>
        <TextField
          select
          label="Результат"
          value={values.result}
          disabled={saving}
          onChange={(event) => set({ result: event.target.value })}
        >
          <MenuItem value="">Відкрита</MenuItem>
          {dealResults.map((item) => (
            <MenuItem key={item.value} value={item.value}>
              {item.label}
            </MenuItem>
          ))}
          {!knownResult && <MenuItem value={values.result}>{values.result}</MenuItem>}
        </TextField>
        <TextField
          type="date"
          label="Дата передоплати"
          value={values.prepaidOn}
          disabled={saving}
          error={Boolean(errors.prepaidOn)}
          helperText={
            errors.prepaidOn ??
            prepaymentMonthHint(values) ??
            'Без неї угода не входить у продажі та зарплату менеджера'
          }
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => editor.change(markPrepaid(values, event.target.value))}
        />
        <TextField
          type="date"
          label="Відкрита"
          value={values.openedOn}
          disabled={saving}
          helperText={values.openedOn ? undefined : 'Порожньо — сьогодні'}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => set({ openedOn: event.target.value })}
        />
        <TextField
          type="date"
          label="Закрита"
          value={values.closedOn}
          disabled={saving}
          error={Boolean(errors.closedOn)}
          helperText={errors.closedOn}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => set({ closedOn: event.target.value })}
        />
      </Box>
    </ReferenceFormSection>
  );
}
