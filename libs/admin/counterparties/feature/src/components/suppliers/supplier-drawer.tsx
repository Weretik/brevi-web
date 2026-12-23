import { CounterpartyFinance } from '@admin/accounting/feature';
import { SupplierEditorDrawer } from '@admin/counterparties/ui';
import { SupplierPurchaseInvoices } from '@admin/purchasing/feature';

import { useSupplierEditor } from '../../hooks/suppliers/use-supplier-editor';

import type { Supplier, SupplierDialogMode } from '@admin/counterparties/model';

interface Props {
  mode: SupplierDialogMode;
  supplier: Supplier | null;
  nextId: number;
  onClose: () => void;
  /** The panel stays open; the page may show the same message. */
  onSaved?: (message: string) => void;
  /** Accountant, Admin and Director: the viewed card gets the tab «Рахунки на закупку». */
  canSeePurchaseInvoices?: boolean;
  /** The «Бухгалтерія» right: the viewed card gets the tab «Фінанси». */
  canSeeFinance?: boolean;
}

export function SupplierDrawer({
  mode,
  supplier,
  nextId,
  onClose,
  onSaved = () => undefined,
  canSeePurchaseInvoices = false,
  canSeeFinance = false,
}: Props) {
  const editor = useSupplierEditor(mode, supplier, nextId, onSaved);
  return (
    <SupplierEditorDrawer
      mode={editor.mode}
      draft={editor.draft}
      errors={editor.errors}
      message={editor.message}
      notice={editor.notice}
      saving={editor.saving}
      keepinCrmId={supplier?.keepinCrmId ?? null}
      invoices={
        canSeePurchaseInvoices && supplier ? (
          <SupplierPurchaseInvoices supplierId={supplier.id} />
        ) : undefined
      }
      finance={
        canSeeFinance && supplier ? (
          <CounterpartyFinance kind="Supplier" id={String(supplier.id)} />
        ) : undefined
      }
      onChange={editor.change}
      onSave={() => void editor.save()}
      onEnableEditing={editor.enableEditing}
      onClose={onClose}
    />
  );
}
