import {
  APPLICATION_OTHER_PLACE,
  applicationPlaces,
  choosePlace,
  placeChoice,
} from '@admin/production/model';
import { MenuItem, TextField } from '@mui/material';

import type { ItemApplicationFormValues } from '@admin/production/model';

interface Props {
  id: string;
  application: ItemApplicationFormValues;
  disabled: boolean;
  onChange: (application: ItemApplicationFormValues) => void;
}

/** «Місце» of an application: a list of the usual places, «Інше» opens a text field. */
export function ProductionItemPlaceField({ id, application, disabled, onChange }: Props) {
  const choice = placeChoice(application);
  return (
    <>
      <TextField
        id={id}
        select
        label="Місце"
        disabled={disabled}
        value={choice}
        onChange={(event) =>
          onChange({ ...application, ...choosePlace(application, event.target.value) })
        }
      >
        <MenuItem value="">Не вказано</MenuItem>
        {[...applicationPlaces, APPLICATION_OTHER_PLACE].map((place) => (
          <MenuItem key={place} value={place}>
            {place}
          </MenuItem>
        ))}
      </TextField>
      {choice === APPLICATION_OTHER_PLACE && (
        <TextField
          id={`${id}-other`}
          label="Своє місце"
          disabled={disabled}
          value={application.place}
          onChange={(event) =>
            onChange({ ...application, place: event.target.value, placeOther: true })
          }
        />
      )}
    </>
  );
}
