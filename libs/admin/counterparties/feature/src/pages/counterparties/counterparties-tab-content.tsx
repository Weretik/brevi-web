import { useNavigate } from 'react-router-dom';

import { supplierCardPath } from '../../model/counterparty-paths';
import { CustomersReferenceContent } from '../customers/customers-reference-content';
import { SuppliersPage } from '../suppliers/suppliers-page';

import type { CounterpartiesTab } from '../../model/counterparties-tabs';
import type { ReactNode } from 'react';

interface Props {
  tab: CounterpartiesTab;
  /** The page tabs; each tab shows them above its own header. */
  tabs: ReactNode;
}

/** The content of one tab of «Контрагенти». A new tab (the planned «Ліди») adds its branch here. */
export function CounterpartiesTabContent({ tab, tabs }: Props) {
  const navigate = useNavigate();
  switch (tab) {
    case 'suppliers':
      return (
        <SuppliersPage
          tabs={tabs}
          onOpenCard={(supplier) => navigate(supplierCardPath(supplier.id))}
        />
      );
    case 'clients':
      return <CustomersReferenceContent tabs={tabs} />;
  }
}
