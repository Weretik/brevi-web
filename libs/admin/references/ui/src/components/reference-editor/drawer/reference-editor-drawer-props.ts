import type { SavedNotice } from './use-saved-notice';
import type { PageAction } from '@admin/shared/ui';
import type { ReactNode } from 'react';

interface DrawerFrame {
  titleId: string;
  title: string;
  description: string;
  paperWidth: number;
  /** Extra buttons of the read-only footer, between «Закрити» and the main button. */
  readActions?: ReactNode;
  /** «Збережено» after a save: the panel stays open and shows it above the footer for a few seconds. */
  notice?: SavedNotice | null;
  children: ReactNode;
  onClose: () => void;
}

/** A row that is viewed and edited in the same panel: a form, «Редагувати» and «Зберегти». */
export interface ReferenceEditorProps extends DrawerFrame {
  formId: string;
  readOnly: boolean;
  saving: boolean;
  saveDisabled?: boolean;
  /** Text of the main button; «Зберегти» by default. */
  submitLabel?: string;
  /** Text of the read-only main button; «Редагувати» by default, null hides it. */
  editLabel?: string | null;
  /**
   * The «Права доступу» action the read-only main button needs (edit by default); it is hidden without it. Null for a
   * button that only opens or reads, such as «Відкрити повністю».
   */
  editRight?: PageAction | null;
  onEdit: () => void;
  onSubmit: () => void | Promise<void>;
}

/** A record that is only viewed (for example a deal from KeepinCRM): no form, only «Закрити». */
export interface ReferenceViewerProps extends DrawerFrame {
  readOnly: true;
  formId?: never;
  saving?: never;
  saveDisabled?: never;
  submitLabel?: never;
  editLabel?: never;
  editRight?: never;
  onEdit?: never;
  onSubmit?: never;
}

export type ReferenceEditorDrawerProps = ReferenceEditorProps | ReferenceViewerProps;
