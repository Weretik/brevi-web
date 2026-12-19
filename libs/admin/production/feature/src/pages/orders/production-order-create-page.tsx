import { ProductionQuoteSources } from '@admin/production/ui';
import { ReferencePageHeader, ReferenceSearchBar } from '@admin/references/ui';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Alert, Box, Button, CircularProgress, LinearProgress, Stack } from '@mui/material';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import { ProductionOrderCreateForm } from '../../components/order-create/form/production-order-create-form';
import { useProductionOrderCreate } from '../../hooks/order-create/use-production-order-create';

import type { ProductionOrderActor } from '@admin/production/model';

interface Props {
  useOrderActor: () => ProductionOrderActor;
}

/** «Нове завдання»: a КП «під запит», then what the workshop needs for each of its items. */
export function ProductionOrderCreatePage({ useOrderActor }: Props) {
  const actor = useOrderActor();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // «Передати в цех» in the КП editor opens this page with the КП already picked.
  const fromQuote = Number(params.get('quote'));
  // «Нове завдання в цех» on a client card opens it with the КП of that client found (правка 19.12 п.55).
  const create = useProductionOrderCreate(
    (order) => navigate(`/production/orders/${order.id}`, { replace: true }),
    Number.isInteger(fromQuote) && fromQuote > 0 ? fromQuote : null,
    params.get('client') ?? '',
  );
  if (!actor.canCreate) return <Navigate to="/production/orders" replace />;

  const { draft, values } = create;

  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Швейний цех"
        title="Нове завдання"
        subtitle={
          draft
            ? `КП ${draft.number} · ${draft.clientName} · ${draft.managerName}`
            : 'Оберіть КП під запит, з якого шити'
        }
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            disabled={create.saving}
            onClick={() =>
              create.quoteId === null ? navigate('/production/orders') : create.pick(null)
            }
          >
            {create.quoteId === null ? 'До списку' : 'Інше КП'}
          </Button>
        }
      />
      {create.quoteId === null ? (
        <Stack sx={{ gap: 2 }}>
          <ReferenceSearchBar
            placeholder="Знайти КП за номером або клієнтом"
            label="Пошук КП"
            value={create.search}
            onChange={create.setSearch}
          />
          {create.sourcesError && <Alert severity="error">{create.sourcesError}</Alert>}
          {create.sourcesLoading && <LinearProgress />}
          {!create.sourcesError && (
            <ProductionQuoteSources
              sources={create.sources}
              loading={create.sourcesLoading}
              onPick={(source) => create.pick(source.id)}
            />
          )}
        </Stack>
      ) : create.draftError ? (
        <Alert severity="error">{create.draftError}</Alert>
      ) : !draft || !values ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
          <CircularProgress aria-label="Відкриваємо КП" />
        </Box>
      ) : (
        <ProductionOrderCreateForm create={create} draft={draft} values={values} />
      )}
    </Box>
  );
}

export default ProductionOrderCreatePage;
