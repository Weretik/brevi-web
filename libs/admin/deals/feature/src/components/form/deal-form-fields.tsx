import { LegalEntitySelect } from '@admin/counterparties/ui';
import { dealFormSalaryBase, dealFormTotal, formatDealMoney } from '@admin/deals/model';
import { ReferenceFormSection } from '@admin/references/ui';
import { Box, Stack, TextField } from '@mui/material';

import { DealCustomerField } from './deal-customer-field';
import { DealResponsibleField } from './deal-responsible-field';
import { DealStageFields } from './deal-stage-fields';
import { DealLinesEditor } from '../lines/deal-lines-editor';

import type { DealEditor } from '../editor/use-deal-editor';
import type { LegalEntityRef } from '@admin/counterparties/model';
import type { DealFormValues } from '@admin/deals/model';

const twoColumns = { display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } };

/** The entity the deal was saved with, while its client stays the same. */
function savedLegalEntity({ deal, values }: DealEditor): LegalEntityRef | null {
  if (!deal?.legalEntityId || deal.customerId !== values.customer?.publicId) return null;
  return {
    id: deal.legalEntityId,
    name: deal.legalEntityName ?? '',
    taxCode: deal.legalEntityTaxCode,
  };
}

/**
 * The form of «Нова угода» and «Редагувати» (DEAL-002, DEAL-003): the fields an imported deal has,
 * the responsible employee and the retro bonus with the sum for the manager's salary.
 */
export function DealFormFields({ editor }: { editor: DealEditor }) {
  const { values, errors, saving, names } = editor;
  const set = (patch: Partial<DealFormValues>) => editor.change({ ...values, ...patch });
  const hasLines = values.lines.length > 0;

  return (
    <Stack sx={{ gap: 2 }}>
      <ReferenceFormSection title="Угода">
        <TextField
          label="Назва"
          required
          autoFocus
          value={values.title}
          disabled={saving}
          error={Boolean(errors.title)}
          helperText={errors.title}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(event) => set({ title: event.target.value })}
        />
        <DealCustomerField
          value={values.customer}
          unlinkedName={values.customer ? null : values.unlinkedCustomerName}
          options={editor.customers}
          required={editor.customerRequired}
          error={errors.customer}
          disabled={saving}
          onSearch={editor.searchCustomers}
          onChange={(customer) => set({ customer, legalEntityId: undefined })}
        />
        <LegalEntitySelect
          entities={editor.legalEntities}
          choice={values.legalEntityId}
          saved={savedLegalEntity(editor)}
          disabled={saving}
          onChange={(legalEntityId) => set({ legalEntityId })}
        />
        <DealResponsibleField
          value={values.responsibleUserId}
          unlinkedName={values.unlinkedResponsibleName}
          options={names.responsibles}
          savedName={editor.deal?.responsibleName ?? null}
          disabled={saving}
          onChange={(responsibleUserId) => set({ responsibleUserId })}
        />
      </ReferenceFormSection>
      <DealStageFields editor={editor} />
      <ReferenceFormSection title={`Товари (${values.lines.length})`}>
        <DealLinesEditor
          lines={values.lines}
          currency={values.currency}
          customerId={values.customer?.publicId ?? null}
          error={errors.lines}
          disabled={saving}
          onChange={(lines) => set({ lines })}
        />
        <Box sx={twoColumns}>
          <TextField
            label="Сума"
            value={
              hasLines ? formatDealMoney(dealFormTotal(values), values.currency) : values.total
            }
            disabled={saving || hasLines}
            error={Boolean(errors.total)}
            helperText={errors.total ?? (hasLines ? 'Сума товарів' : 'Без товарів — введіть суму')}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => set({ total: event.target.value })}
          />
          <TextField
            label="Валюта"
            value={values.currency}
            disabled={saving}
            error={Boolean(errors.currency)}
            helperText={errors.currency}
            slotProps={{ htmlInput: { maxLength: 3 } }}
            onChange={(event) => set({ currency: event.target.value.toUpperCase() })}
          />
          <TextField
            label="Ретробонус"
            value={values.retroBonus}
            disabled={saving}
            error={Boolean(errors.retroBonus)}
            helperText={errors.retroBonus ?? 'Віднімається від суми для зарплати менеджера'}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => set({ retroBonus: event.target.value })}
          />
          <TextField
            label="Сума для зарплати"
            value={formatDealMoney(dealFormSalaryBase(values), values.currency)}
            disabled
            helperText="Сума угоди без ретробонусу"
          />
        </Box>
      </ReferenceFormSection>
      <ReferenceFormSection title="Коментар">
        <TextField
          label="Коментар"
          multiline
          minRows={3}
          value={values.comment}
          disabled={saving}
          slotProps={{ htmlInput: { maxLength: 10000 } }}
          onChange={(event) => set({ comment: event.target.value })}
        />
      </ReferenceFormSection>
    </Stack>
  );
}
