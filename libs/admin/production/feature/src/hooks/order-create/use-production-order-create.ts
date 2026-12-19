import {
  useCreateProductionOrderMutation,
  useGetProductionQuoteDraftQuery,
  useGetProductionQuoteSourcesQuery,
} from '@admin/production/data-access';
import {
  addOrderLine,
  addedLines,
  createOrderBody,
  createOrderFormValues,
  createOrderLine,
  fabricNeeds,
  fillProgress,
  hasCreateOrderErrors,
  planUploads,
  previewOrder,
  removeOrderLine,
  todayIso,
  validateCreateOrder,
} from '@admin/production/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useMemo, useState } from 'react';

import { useFabricAvailability } from './use-fabric-availability';
import { useProductionOrderCreateUploads } from './use-production-order-create-uploads';
import { useDebouncedValue } from '../requests/use-debounced-value';

import type {
  CreateOrderErrors,
  CreateOrderFormValues,
  CreateOrderLine,
  ProductionOrder,
  ProductionQuoteDraft,
} from '@admin/production/model';

const noErrors: CreateOrderErrors = { header: {}, lines: {} };

/**
 * «Нове завдання»: pick a КП «під запит» (or come with one from the КП editor), add its items one by one and fill
 * them in, look at the task as the workshop will see it, pass it to the workshop once. Until then nothing is saved.
 */
export function useProductionOrderCreate(
  onCreated: (order: ProductionOrder) => void,
  initialQuoteId: number | null = null,
  initialSearch = '',
) {
  const [search, setSearch] = useState(initialSearch);
  const [quoteId, setQuoteId] = useState<number | null>(initialQuoteId);
  const [form, setForm] = useState<{ quoteId: number; values: CreateOrderFormValues } | null>(null);
  const [errors, setErrors] = useState<CreateOrderErrors>(noErrors);
  const [message, setMessage] = useState<string | null>(null);
  const [stage, setStage] = useState<'edit' | 'preview'>('edit');
  const requestId = useRequestId();
  const sources = useGetProductionQuoteSourcesQuery(useDebouncedValue(search));
  const draft = useGetProductionQuoteDraftQuery(quoteId ?? 0, {
    skip: quoteId === null,
  });
  const [create, creation] = useCreateProductionOrderMutation();
  const files = useProductionOrderCreateUploads();

  const loadedDraft: ProductionQuoteDraft | null =
    quoteId !== null && draft.data?.quoteId === quoteId ? draft.data : null;
  // A new КП starts a fresh form; the same one keeps what was typed.
  const values =
    loadedDraft && form?.quoteId === loadedDraft.quoteId
      ? form.values
      : loadedDraft
        ? createOrderFormValues(loadedDraft, todayIso())
        : null;

  function change(next: CreateOrderFormValues) {
    if (loadedDraft) setForm({ quoteId: loadedDraft.quoteId, values: next });
  }

  function changeLine(quoteItemId: number, line: CreateOrderLine) {
    if (!values) return;
    change({
      ...values,
      lines: values.lines.map((x) => (x.quoteItemId === quoteItemId ? line : x)),
    });
  }

  function addItem(quoteItemId: number) {
    if (values) change({ ...values, lines: addOrderLine(values.lines, quoteItemId) });
  }

  /** The item leaves the task; what was typed for it goes, the КП stays as it was. */
  function removeItem(quoteItemId: number) {
    const item = loadedDraft?.items.find((x) => x.quoteItemId === quoteItemId);
    if (values && loadedDraft && item)
      change({
        ...values,
        lines: removeOrderLine(values.lines, createOrderLine(loadedDraft, item, todayIso())),
      });
  }

  /** «Попередній перегляд»: the form is checked first; the preview sends nothing. */
  function review() {
    if (!values) return;
    const found = validateCreateOrder(values);
    setErrors(found);
    if (!hasCreateOrderErrors(found)) setStage('preview');
  }

  const needs = useMemo(
    () => (loadedDraft && values ? fabricNeeds(loadedDraft, values.lines) : []),
    [loadedDraft, values],
  );
  const fabric = useFabricAvailability(needs);
  const preview = useMemo(
    () =>
      loadedDraft && values && stage === 'preview'
        ? previewOrder(loadedDraft, values, new Date())
        : null,
    [loadedDraft, values, stage],
  );

  async function submit() {
    // The order is already created: only its files are left (retry), never a second order.
    if (!loadedDraft || !values || files.order) return;
    const found = validateCreateOrder(values);
    setErrors(found);
    if (hasCreateOrderErrors(found)) return;
    setMessage(null);
    let order: ProductionOrder;
    try {
      order = await create(
        createOrderBody(loadedDraft, values, requestId.forPayload({ quoteId, values })),
      ).unwrap();
      requestId.renew();
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося створити завдання.'));
      return;
    }
    // Files go to the existing upload endpoint once the order exists; a failure keeps the order.
    if (await files.start(order, planUploads(values.lines, values.extraFiles))) onCreated(order);
  }

  async function retryUploads() {
    if (files.order && (await files.retry())) onCreated(files.order);
  }

  return {
    search,
    setSearch,
    sources: sources.data ?? [],
    sourcesLoading: sources.isLoading || sources.isFetching,
    sourcesError: sources.error
      ? adminApiErrorMessage(sources.error, 'Не вдалося завантажити КП.')
      : null,
    quoteId,
    pick: (id: number | null) => {
      setStage('edit');
      setQuoteId(id);
      setErrors(noErrors);
      setMessage(null);
      requestId.renew();
    },
    draft: loadedDraft,
    draftLoading: quoteId !== null && (draft.isLoading || draft.isFetching),
    draftError: draft.error ? adminApiErrorMessage(draft.error, 'Не вдалося відкрити КП.') : null,
    values,
    errors,
    message,
    saving: creation.isLoading || files.running,
    progress: values ? fillProgress(values.lines) : { filled: 0, total: 0 },
    added: values ? addedLines(values.lines) : [],
    stage,
    preview,
    fabric,
    review,
    backToEdit: () => setStage('edit'),
    addItem,
    removeItem,
    createdOrder: files.order,
    uploads: files.uploads,
    retryUploads,
    openCreated: () => files.order && onCreated(files.order),
    change,
    changeLine,
    submit,
  };
}
