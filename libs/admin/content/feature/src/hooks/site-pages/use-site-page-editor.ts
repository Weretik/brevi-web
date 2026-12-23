import { useSaveSitePageMutation } from '@admin/content/data-access';
import { sitePageFormOf, sitePageInputOf, validateSitePage } from '@admin/content/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { SitePage, SitePageErrors, SitePageFormValues } from '@admin/content/model';

/** The side panel of one page of «Сторінки сайту»: read view first, «Редагувати» opens the form. */
export function useSitePageEditor(page: SitePage, onSaved: (text: string) => void) {
  const [values, setValues] = useState<SitePageFormValues | null>(null);
  const [errors, setErrors] = useState<SitePageErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  // The server's answer carries the revision the next save must send.
  const [current, setCurrent] = useState(page);
  const [save, saving] = useSaveSitePageMutation();

  async function submit() {
    if (!values) return;
    const found = validateSitePage(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setMessage(null);
    try {
      const saved = await save(sitePageInputOf(current, values)).unwrap();
      setCurrent(saved);
      setValues(sitePageFormOf(saved));
      const text = `Тексти сторінки «${page.name}» збережено. Сайт покаже їх протягом кількох хвилин.`;
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти тексти сторінки.'));
    }
  }

  return {
    values,
    errors,
    message,
    notice,
    saving: saving.isLoading,
    change: setValues,
    enableEditing: () => setValues(sitePageFormOf(current)),
    submit,
  };
}
