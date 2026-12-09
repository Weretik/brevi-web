import { Stack, TextField } from '@mui/material';

import type { ProductionItemFormValues } from '@admin/production/model';
import type { ReactNode } from 'react';

interface Props {
  idPrefix: string;
  values: ProductionItemFormValues;
  disabled: boolean;
  /** Files of «Розміри»; the create form attaches them, the item drawer does not. */
  sizesAttachments?: ReactNode;
  onChange: (values: ProductionItemFormValues) => void;
}

/** Sizes, technical changes and the comment of an item. */
export function ProductionItemNotes({
  idPrefix,
  values,
  disabled,
  sizesAttachments,
  onChange,
}: Props) {
  const set = <K extends keyof ProductionItemFormValues>(
    key: K,
    value: ProductionItemFormValues[K],
  ) => onChange({ ...values, [key]: value });
  return (
    <>
      <Stack sx={{ gap: 1 }}>
        <TextField
          id={`${idPrefix}-sizes`}
          label="Розміри"
          multiline
          minRows={2}
          disabled={disabled}
          value={values.sizesText}
          helperText="Наприклад: M — 3, L — 2 або ПІБ і розмір"
          onChange={(event) => set('sizesText', event.target.value)}
        />
        {sizesAttachments}
      </Stack>
      <TextField
        id={`${idPrefix}-changes`}
        label="Технічні зміни"
        multiline
        minRows={2}
        disabled={disabled}
        value={values.technicalChanges}
        onChange={(event) => set('technicalChanges', event.target.value)}
      />
      <TextField
        id={`${idPrefix}-comment`}
        label="Коментар до позиції"
        multiline
        minRows={1}
        disabled={disabled}
        value={values.comment}
        onChange={(event) => set('comment', event.target.value)}
      />
    </>
  );
}
