import {
  useDeleteSiteCategoryMutation,
  useGetSiteCategoryQuery,
  useSaveSiteCategoryMutation,
} from '@admin/content/data-access';
import {
  hasSiteCategoryErrors,
  newSiteCategoryForm,
  siteCategoryFormOf,
  siteCategoryInputOf,
  siteCategoryName,
  validateSiteCategory,
} from '@admin/content/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { skipToken } from '@reduxjs/toolkit/query';
import { useState } from 'react';

import type {
  SiteCategory,
  SiteCategoryErrors,
  SiteCategoryFormValues,
} from '@admin/content/model';

/** What the side panel opened: a category of the tree, or a new one under `parentId` (null = top level). */
export type SiteCategoryTarget = { id: number } | { id: null; parentId: number | null };

/**
 * Side panel of one category. An existing one opens as a view and «Редагувати» opens the form; a new
 * one opens as the form at once. The save sends the revision the user opened; a newer change by
 * someone else comes back as an error to reopen.
 */
export function useSiteCategoryEditor(
  target: SiteCategoryTarget,
  onSaved: (text: string) => void,
  onDeleted: (text: string) => void,
) {
  // The server's answer to a save: it carries the next revision and turns a new category into an edit.
  const [saved, setSaved] = useState<SiteCategory | null>(null);
  const isNew = target.id === null && !saved;
  const query = useGetSiteCategoryQuery(target.id ?? skipToken);
  const category = saved ?? query.currentData ?? null;
  const [values, setValues] = useState<SiteCategoryFormValues | null>(() =>
    target.id === null ? newSiteCategoryForm(target.parentId) : null,
  );
  const [errors, setErrors] = useState<SiteCategoryErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [save, saveState] = useSaveSiteCategoryMutation();
  const [remove, removeState] = useDeleteSiteCategoryMutation();

  async function submit() {
    if (!values || saveState.isLoading || (!isNew && !category)) return;
    const found = validateSiteCategory(values, isNew);
    setErrors(found);
    if (hasSiteCategoryErrors(found)) return;
    setMessage(null);
    try {
      const answer = await save(siteCategoryInputOf(category, values)).unwrap();
      const name = siteCategoryName(answer.category);
      setSaved(answer);
      setValues(siteCategoryFormOf(answer));
      const text = isNew
        ? `Розділ «${name}» додано.${answer.category.showOnSite ? '' : ' Він прихований, доки не ввімкнете «На сайті».'}`
        : answer.category.onSite
          ? `Збережено: «${name}» показується на сайті.`
          : `Збережено: «${name}».`;
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти розділ.'));
    }
  }

  async function confirmDelete() {
    if (!category || removeState.isLoading) return;
    setMessage(null);
    try {
      await remove(category.category.id).unwrap();
      onDeleted(`Розділ «${siteCategoryName(category.category)}» видалено.`);
    } catch (error) {
      setConfirmingDelete(false);
      setMessage(adminApiErrorMessage(error, 'Не вдалося видалити розділ.'));
    }
  }

  return {
    isNew,
    category,
    loading: query.isLoading,
    loadError: query.error
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити розділ.')
      : null,
    mode: values ? ('edit' as const) : ('view' as const),
    enableEditing: () => {
      if (category) setValues(siteCategoryFormOf(category));
    },
    values,
    errors,
    change: (next: SiteCategoryFormValues) => {
      setValues(next);
      if (hasSiteCategoryErrors(errors)) setErrors(validateSiteCategory(next, isNew));
    },
    message,
    notice,
    saving: saveState.isLoading,
    submit,
    confirmingDelete,
    askDelete: () => setConfirmingDelete(true),
    cancelDelete: () => setConfirmingDelete(false),
    deleting: removeState.isLoading,
    confirmDelete,
  };
}
