import type { TaskPerson } from './manager-task';

/** The client or lead card whose tasks are shown; a task added there is about it. */
export type CardTaskSubject =
  | { readonly kind: 'customer'; readonly publicId: string; readonly name: string }
  | {
      readonly kind: 'lead';
      readonly id: number;
      readonly name: string;
      /** Who leads the lead: a new task goes to them by default. */
      readonly owner: TaskPerson | null;
    };

/** What the signed-in person may do with the tasks of a card («Права доступу»). */
export interface CardTaskAccess {
  readonly viewerUserId: number | null;
  /** «Мої завдання» view: the list itself. */
  readonly canSee: boolean;
  /** «Мій день» edit: a task for oneself. */
  readonly canAdd: boolean;
  /** «Завдання менеджерам» create: a task for any manager. */
  readonly canGive: boolean;
  /** «Завдання менеджерам» edit: change anybody's task. */
  readonly canManage: boolean;
  /** «Мої завдання» edit: «Виконано». */
  readonly canComplete: boolean;
}
