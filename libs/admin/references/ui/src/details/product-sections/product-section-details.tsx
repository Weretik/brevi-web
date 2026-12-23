import { productSectionTypeLabels } from '@admin/references/model';

import { ReferenceDetailsList } from '../../components/reference-editor/content/reference-details-list';
import { ReferenceFormSection } from '../../components/reference-editor/content/reference-form-section';

import type { ProductSection } from '@admin/references/model';

export function ProductSectionDetails({ section }: { section: ProductSection }) {
  return (
    <ReferenceFormSection title="Розділ">
      <ReferenceDetailsList
        items={[
          { label: 'Тип товару', value: productSectionTypeLabels[section.type] },
          { label: 'Розділ', value: section.name },
          { label: 'Статус', value: section.isActive ? 'Активний' : 'Вимкнений' },
          { label: 'Коментар', value: section.comment },
        ]}
      />
    </ReferenceFormSection>
  );
}
