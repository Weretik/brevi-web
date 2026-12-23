import { useGetCustomerNamesQuery } from '@admin/counterparties/data-access';
import { customerNameLimits } from '@admin/counterparties/model';
import { CustomerNamesList } from '@admin/counterparties/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { CardSection } from '@admin/shared/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { CustomerAliasDrawer } from './customer-alias-drawer';
import { DeleteCustomerNameDialog } from './delete-customer-name-dialog';
import { LegalEntityDrawer } from './legal-entity-drawer';
import { useCustomerNameDeletion } from '../../hooks/customer-names/use-customer-name-deletion';

import type { CustomerAlias, CustomerDetail, LegalEntity } from '@admin/counterparties/model';

type OpenPanel =
  | { kind: 'legalEntity'; value: LegalEntity | null }
  | { kind: 'alias'; value: CustomerAlias | null };

function entityLines(entity: LegalEntity) {
  return [
    entity.isPrimary ? { text: 'Основна' } : null,
    entity.taxCode ? { text: `ЄДРПОУ / ІПН ${entity.taxCode}`, mono: true } : null,
    entity.iban ? { text: entity.iban, mono: true } : null,
    entity.address ? { text: entity.address } : null,
  ].filter((line) => line !== null);
}

interface Props {
  customer: CustomerDetail;
  canEdit: boolean;
}

/**
 * «Юридичні особи та назви» of a client card (CP-004): every ТОВ and ФОП the client works through and
 * the other names it is known by. The search by any of them opens this card.
 */
export function CustomerNames({ customer, canEdit }: Props) {
  const names = useGetCustomerNamesQuery(customer.publicId);
  const deletion = useCustomerNameDeletion(customer);
  const [panel, setPanel] = useState<OpenPanel | null>(null);
  const entities = names.currentData?.legalEntities ?? [];
  const aliases = names.currentData?.aliases ?? [];
  const add = (kind: OpenPanel['kind'], label: string, count: number) => (
    <Button
      size="small"
      variant="outlined"
      startIcon={<AddIcon />}
      disabled={count >= customerNameLimits.perCard}
      onClick={() => setPanel({ kind, value: null })}
    >
      {label}
    </Button>
  );

  return (
    <CardSection title="Юридичні особи та назви">
      {names.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void names.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(names.error, 'Не вдалося завантажити юросіб клієнта.')}
        </Alert>
      )}
      {!names.currentData && names.isFetching && <Skeleton variant="rounded" height={64} />}
      {names.currentData && (
        <Stack spacing={2}>
          <CustomerNamesList
            label="Юридичні особи"
            emptyText="Юросіб ще немає."
            rows={entities.map((entity) => ({
              id: entity.id,
              name: entity.name,
              lines: entityLines(entity),
            }))}
            canEdit={canEdit}
            onEdit={(id) =>
              setPanel({ kind: 'legalEntity', value: entities.find((x) => x.id === id) ?? null })
            }
            onDelete={(id) => {
              const found = entities.find((x) => x.id === id);
              if (found) deletion.ask({ kind: 'legalEntity', id, name: found.name });
            }}
            addButton={add('legalEntity', 'Додати юрособу', entities.length)}
          />
          {(canEdit || aliases.length > 0) && (
            <Stack spacing={1}>
              <Typography variant="subtitle2">Інші назви для пошуку</Typography>
              <CustomerNamesList
                label="Інші назви"
                emptyText="Інших назв немає."
                rows={aliases.map((alias) => ({ ...alias, lines: [] }))}
                canEdit={canEdit}
                onEdit={(id) =>
                  setPanel({ kind: 'alias', value: aliases.find((x) => x.id === id) ?? null })
                }
                onDelete={(id) => {
                  const found = aliases.find((x) => x.id === id);
                  if (found) deletion.ask({ kind: 'alias', id, name: found.name });
                }}
                addButton={add('alias', 'Додати назву', aliases.length)}
              />
            </Stack>
          )}
        </Stack>
      )}
      {panel?.kind === 'legalEntity' && (
        <LegalEntityDrawer
          customer={customer}
          entity={panel.value}
          entities={entities}
          onClose={() => setPanel(null)}
        />
      )}
      {panel?.kind === 'alias' && (
        <CustomerAliasDrawer
          customer={customer}
          alias={panel.value}
          aliases={aliases}
          onClose={() => setPanel(null)}
        />
      )}
      <DeleteCustomerNameDialog deletion={deletion} />
    </CardSection>
  );
}
