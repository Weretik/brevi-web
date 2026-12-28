import { Autocomplete, TextField } from '@mui/material';

import type { TaskCustomerOption, TaskFormValues, TaskLeadOption } from '@admin/tasks/model';

/** What the task can be about, found while typing. */
export interface TaskLinks {
  readonly customers: readonly TaskCustomerOption[];
  readonly onCustomerSearch: (text: string) => void;
  /** null without «Ліди» view: the field shows only a lead that is already set. */
  readonly leads: readonly TaskLeadOption[] | null;
  readonly onLeadSearch: (text: string) => void;
}

interface Props {
  values: Pick<TaskFormValues, 'customer' | 'lead'>;
  disabled: boolean;
  links: TaskLinks;
  onChange: (patch: Partial<Pick<TaskFormValues, 'customer' | 'lead'>>) => void;
}

/** «Клієнт» and «Лід» of a task: both optional, searched on the server. */
export function TaskLinkFields({ values, disabled, links, onChange }: Props) {
  return (
    <>
      <Autocomplete
        options={links.customers as TaskCustomerOption[]}
        value={values.customer}
        disabled={disabled}
        getOptionLabel={(option) => option.name}
        isOptionEqualToValue={(option, value) => option.publicId === value.publicId}
        filterOptions={(options) => options}
        noOptionsText="Почніть вводити назву клієнта"
        onInputChange={(_event, text, reason) => {
          if (reason === 'input') links.onCustomerSearch(text);
        }}
        onChange={(_event, customer) => onChange({ customer })}
        renderInput={(params) => (
          <TextField {...params} label="Клієнт" helperText="Необов'язково, з «Контрагентів»" />
        )}
      />
      {(links.leads !== null || values.lead) && (
        <Autocomplete
          options={(links.leads ?? []) as TaskLeadOption[]}
          value={values.lead}
          disabled={disabled}
          getOptionLabel={(option) => option.company}
          getOptionKey={(option) => option.id}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          filterOptions={(options) => options}
          noOptionsText="Почніть вводити назву ліда"
          onInputChange={(_event, text, reason) => {
            if (reason === 'input') links.onLeadSearch(text);
          }}
          onChange={(_event, lead) => onChange({ lead })}
          renderInput={(params) => (
            <TextField {...params} label="Лід" helperText="Необов'язково, з «Лідів»" />
          )}
        />
      )}
    </>
  );
}
