import { useSaveSiteSeoSettingsMutation } from '@admin/content/data-access';
import { seoSettingsFormOf, seoSettingsInputOf, validateSeoSettings } from '@admin/content/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { SeoSettings, SeoSettingsErrors, SeoSettingsFormValues } from '@admin/content/model';

/** The side panel of «Налаштування SEO сайту»: opens as a form filled from the saved settings. */
export function useSeoSettingsEditor(settings: SeoSettings, onSaved: (text: string) => void) {
  const [values, setValues] = useState<SeoSettingsFormValues>(() => seoSettingsFormOf(settings));
  const [errors, setErrors] = useState<SeoSettingsErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  // The server's answer carries the revision the next save must send.
  const [current, setCurrent] = useState(settings);
  const [save, saving] = useSaveSiteSeoSettingsMutation();

  async function submit() {
    const found = validateSeoSettings(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setMessage(null);
    try {
      const saved = await save(seoSettingsInputOf(current.revision, values)).unwrap();
      setCurrent(saved);
      setValues(seoSettingsFormOf(saved));
      const text = 'Налаштування SEO збережено. Сайт покаже їх протягом кількох хвилин.';
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти налаштування SEO.'));
    }
  }

  return { values, errors, message, notice, saving: saving.isLoading, change: setValues, submit };
}
