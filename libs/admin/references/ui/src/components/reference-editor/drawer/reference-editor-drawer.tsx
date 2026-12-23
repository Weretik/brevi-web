import { Drawer } from '@mui/material';

import { ReferenceEditorFrame } from './reference-editor-frame';
import { InlineEditorPanel } from '../inline/inline-editor-panel';
import { useInlineEditorHost } from '../inline/inline-editors';

import type { ReferenceEditorDrawerProps } from './reference-editor-drawer-props';

export type {
  ReferenceEditorDrawerProps,
  ReferenceEditorProps,
  ReferenceViewerProps,
} from './reference-editor-drawer-props';

/**
 * The «Цех» side panel of a row: a form that saves (read-only until «Редагувати»), or with no
 * editor props a view-only panel with «Закрити» alone. A save never closes it: the caller passes the
 * `notice` of `useSavedNotice`, and only the person closes the panel. Under `InlineEditors` it is a block of
 * the page instead of a side panel.
 */
export function ReferenceEditorDrawer(props: ReferenceEditorDrawerProps) {
  const { titleId, paperWidth, saving = false, notice = null, onClose } = props;
  const inline = useInlineEditorHost();
  if (inline)
    return (
      <InlineEditorPanel host={inline} titleId={titleId} width={paperWidth} notice={notice}>
        <ReferenceEditorFrame {...props} />
      </InlineEditorPanel>
    );
  return (
    <Drawer
      anchor="right"
      open
      onClose={() => {
        if (!saving) onClose();
      }}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': titleId,
          sx: {
            width: { xs: '100%', sm: paperWidth },
            maxWidth: '100vw',
            bgcolor: 'background.default',
          },
        },
      }}
    >
      <ReferenceEditorFrame {...props} />
    </Drawer>
  );
}
