import type { StaffAccount } from '@admin/users/model';
import type { StaffAccountAction } from '@admin/users/ui';

/** Text of the confirmation dialog for a role change, blocking or deletion. */
export type ConfirmableAction = Extract<
  StaffAccountAction,
  { type: 'changeRole' | 'setBlocked' | 'setCliAccess' | 'delete' }
>;

export interface PendingConfirmation {
  account: StaffAccount;
  action: ConfirmableAction;
  title: string;
  description: string;
  confirmLabel: string;
  destructive: boolean;
}

export const describeConfirmation = (
  account: StaffAccount,
  action: ConfirmableAction,
): PendingConfirmation => {
  if (action.type === 'changeRole') {
    return {
      account,
      action,
      title: 'Змінити роль?',
      description: `${account.email} отримає роль «${action.roleTitle}». Нова роль діятиме протягом 5 хвилин.`,
      confirmLabel: 'Змінити роль',
      destructive: false,
    };
  }

  if (action.type === 'setCliAccess') {
    return action.allowed
      ? {
          account,
          action,
          title: 'Увімкнути доступ через CLI?',
          description: `${account.email} зможе створювати токени та працювати з кабінетом через Brevi CLI з тими самими правами.`,
          confirmLabel: 'Увімкнути',
          destructive: false,
        }
      : {
          account,
          action,
          title: 'Вимкнути доступ через CLI?',
          description: `Усі токени ${account.email} одразу перестануть працювати. Вхід у кабінет через браузер залишиться.`,
          confirmLabel: 'Вимкнути',
          destructive: true,
        };
  }

  if (action.type === 'delete') {
    return {
      account,
      action,
      title: 'Видалити користувача?',
      description: `${account.email} буде видалено назавжди, а його сесії завершаться. Це не можна скасувати.`,
      confirmLabel: 'Видалити',
      destructive: true,
    };
  }

  return action.blocked
    ? {
        account,
        action,
        title: 'Заблокувати користувача?',
        description: `${account.email} більше не зможе увійти, а його сесії завершаться.`,
        confirmLabel: 'Заблокувати',
        destructive: true,
      }
    : {
        account,
        action,
        title: 'Розблокувати користувача?',
        description: `${account.email} знову зможе входити до кабінету.`,
        confirmLabel: 'Розблокувати',
        destructive: false,
      };
};
