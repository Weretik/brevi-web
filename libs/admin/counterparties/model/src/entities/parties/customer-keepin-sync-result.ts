/** Outcome of «Оновити з KeepinCRM» for clients; `applied` is false for a preview. */
export interface CustomerKeepinSyncResult {
  readonly applied: boolean;
  readonly received: number;
  readonly created: number;
  readonly updated: number;
  readonly unchanged: number;
  /** Linked clients missing from KeepinCRM, marked not used. */
  readonly deactivated: readonly string[];
  readonly deleted: readonly string[];
  readonly hiddenInUse: readonly string[];
  /** Client details and contacts changed in Brevi that the sync left as they are. */
  readonly keptBreviEdits: number;
  /** KeepinCRM clients without a creation date in the answer. */
  readonly withoutCreatedAt: number;
}
