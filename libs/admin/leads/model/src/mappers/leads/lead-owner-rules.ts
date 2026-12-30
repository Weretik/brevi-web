import type { LeadPerson, LeadViewer } from '../../entities/lead';

/** One option of the «Менеджер» select; `userId` null is «— вільно —». */
export interface LeadOwnerChoice {
  readonly userId: number | null;
  readonly label: string;
  readonly disabled: boolean;
  /** The signed-in manager himself: highlighted in the list. */
  readonly mine: boolean;
}

export const freeLeadLabel = '— вільно —';

/**
 * Who the viewer may put on a lead (LEAD-001, the server checks the same): Admin sets any manager or frees any lead;
 * a manager takes a free lead for himself or frees his own; nobody without «Ліди» edit changes anything. The manager
 * of a lead that became a client stays as it was (LEAD-003 R-08).
 */
export function leadOwnerChoices(
  owner: LeadPerson | null,
  managers: readonly LeadPerson[],
  viewer: LeadViewer,
  isConverted = false,
): readonly LeadOwnerChoice[] {
  const people =
    owner && !managers.some((x) => x.userId === owner.userId) ? [owner, ...managers] : managers;
  const mine = owner !== null && owner.userId === viewer.userId;
  const allowed = (userId: number | null) => {
    if (!viewer.canEdit || isConverted) return false;
    if (viewer.isAdmin) return true;
    if (owner === null) return userId === null || userId === viewer.userId;
    return mine && (userId === null || userId === viewer.userId);
  };
  return [
    { userId: null, label: freeLeadLabel, disabled: !allowed(null), mine: false },
    ...people.map((x) => ({
      userId: x.userId,
      label: x.name,
      disabled: !allowed(x.userId),
      mine: x.userId === viewer.userId,
    })),
  ];
}

/** The select is locked when the viewer may change nothing but the current value. */
export const canChangeLeadOwner = (choices: readonly LeadOwnerChoice[], owner: LeadPerson | null) =>
  choices.some((x) => !x.disabled && x.userId !== (owner?.userId ?? null));
