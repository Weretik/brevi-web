import { canRefreshPriceSource } from '@admin/references/model';
import {
  PriceSourceDetails,
  PriceSourceDiscountForm,
  ReferenceEditorDrawer,
  useSavedNotice,
} from '@admin/references/ui';
import { useOpenSupplierCard, usePageRights } from '@admin/shared/ui';
import { Alert, Stack } from '@mui/material';

import { PriceFileUpload } from './price-file-upload';
import { PriceRefresh } from './price-refresh';
import { usePriceSourceDiscount } from '../../hooks/price-import/use-price-source-discount';

import type { PriceImportResult, PriceSource } from '@admin/references/model';

interface Props {
  source: PriceSource;
  canChangeDiscounts: boolean;
  onClose: () => void;
  /** The discount or the prices were saved; the panel stays open and shows the text itself. */
  onSaved: (message: string) => void;
}

/** Side panel of an «Імпорт цін» row: logic and last update, file upload or «Оновити зараз», discount edit for admins. */
export function PriceSourceDrawer({ source, canChangeDiscounts, onClose, onSaved }: Props) {
  const rights = usePageRights();
  const openSupplier = useOpenSupplierCard();
  const { notice, showNotice } = useSavedNotice();
  const saved = (message: string) => {
    showNotice(message);
    onSaved(message);
  };
  const applied = (result: PriceImportResult) =>
    saved(`Ціни «${source.title}» оновлено: змінено ${result.changed}.`);
  const discount = usePriceSourceDiscount(source, () =>
    saved(`Знижку «${source.title}» збережено.`),
  );
  const readOnly = !discount.editing;
  const upload = source.fileKind !== 'None' && Boolean(source.supplierName);
  const refresh = canRefreshPriceSource(source) && Boolean(source.supplierName);

  return (
    <ReferenceEditorDrawer
      titleId="price-source-drawer-title"
      title={source.title}
      description={
        readOnly
          ? 'Як оновлюються ціни ЗІЗ цього постачальника.'
          : 'Нова знижка діє з наступного оновлення цін.'
      }
      formId="price-source-form"
      paperWidth={upload || refresh ? 920 : 560}
      readOnly={readOnly}
      saving={discount.saving}
      notice={notice}
      editLabel={canChangeDiscounts ? 'Змінити знижку' : null}
      onClose={onClose}
      onEdit={discount.start}
      onSubmit={discount.save}
    >
      <Stack sx={{ gap: 2 }}>
        {discount.message && <Alert severity="error">{discount.message}</Alert>}
        {discount.editing && (
          <PriceSourceDiscountForm
            value={discount.value}
            defaultPercent={source.defaultDiscountPercent}
            error={discount.error}
            onChange={discount.change}
          />
        )}
        {readOnly && refresh && rights.canEdit && (
          <PriceRefresh source={source} onApplied={applied} />
        )}
        {readOnly && upload && rights.canCreate && (
          <PriceFileUpload source={source} onApplied={applied} />
        )}
        <PriceSourceDetails
          source={source}
          onOpenSupplier={
            openSupplier
              ? () => openSupplier({ id: source.supplierId, name: source.supplierName })
              : undefined
          }
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
