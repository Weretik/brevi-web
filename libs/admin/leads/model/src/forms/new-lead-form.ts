/** «Додати ліда»: a lead found outside the sheet, such as an incoming call. */
export interface NewLeadFormValues {
  readonly company: string;
  readonly phone: string;
  readonly email: string;
  readonly region: string;
  readonly industry: string;
  readonly whomToCall: string;
  readonly comment: string;
  /** «Взяти собі»: the lead starts as the author's own. */
  readonly takeForMe: boolean;
}

export const emptyNewLeadForm = (takeForMe: boolean): NewLeadFormValues => ({
  company: '',
  phone: '',
  email: '',
  region: '',
  industry: '',
  whomToCall: '',
  comment: '',
  takeForMe,
});
