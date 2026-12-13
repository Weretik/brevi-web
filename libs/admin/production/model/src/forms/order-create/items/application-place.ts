/** «Місце» of an application: the choices of the dropdown; the backend stores the text. */
export const APPLICATION_OTHER_PLACE = 'Інше';

export const applicationPlaces = [
  'Спина',
  'Кишеня',
  'Груди',
  'Спина + кишеня',
  'Спина + груди',
] as const;

export interface PlaceFormState {
  place: string;
  /** «Інше» was chosen: the text field is shown even while it is still empty. */
  placeOther?: boolean;
}

const isListed = (place: string) => (applicationPlaces as readonly string[]).includes(place);

/** The dropdown value: a listed place, «Інше» (also for the old free text), or empty. */
export function placeChoice({ place, placeOther }: PlaceFormState): string {
  if (isListed(place)) return place;
  return placeOther || place.trim() ? APPLICATION_OTHER_PLACE : '';
}

/** The form state after the dropdown changed; the typed «Інше» text survives a switch to «Інше». */
export function choosePlace(current: PlaceFormState, choice: string): PlaceFormState {
  if (choice === APPLICATION_OTHER_PLACE)
    return { place: isListed(current.place) ? '' : current.place, placeOther: true };
  return { place: choice, placeOther: false };
}
