export interface CustomerSummary {
  readonly publicId: string;
  readonly kind: 'organization' | 'person';
  readonly displayName: string;
  readonly legalName: string | null;
  readonly taxIdentity: string | null;
  readonly ownerId: number;
  readonly active: boolean;
  readonly revision: number;
  readonly updatedAt: string;
  /** KeepinCRM client ID; null for a client created in Brevi. */
  readonly keepinCrmId: string | null;
  /** Active contact, the primary one first (list only). */
  readonly contactName: string | null;
  /** Phones of the active contacts (list only). */
  readonly phones: readonly string[];
  /** Last applied KeepinCRM sync that saw this client (list only). */
  readonly keepinSyncedAt: string | null;
  /** «Вид діяльності» (таблиця п.61). */
  readonly activityType: string | null;
  /** «Кількість працівників»: a number or a range as written, such as «40–100» (п.62). */
  readonly employeeCount: string | null;
  /** «Відповідальний менеджер» (таблиця п.29): the staff name as saved, or a KeepinCRM name that matched no one. */
  readonly responsibleName: string | null;
}
