import { usePageRights } from '@admin/shared/ui';
import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

import { SavedNoticeBar } from './saved-notice-bar';

import type { ReferenceEditorDrawerProps } from './reference-editor-drawer-props';
import type { FormEvent } from 'react';

export type {
  ReferenceEditorDrawerProps,
  ReferenceEditorProps,
  ReferenceViewerProps,
} from './reference-editor-drawer-props';

/**
 * The «Цех» side panel of a row: a form that saves (read-only until «Редагувати»), or with no
 * editor props a view-only panel with «Закрити» alone. A save never closes it: the caller passes the
 * `notice` of `useSavedNotice`, and only the person closes the panel.
 */
export function ReferenceEditorDrawer({
  titleId,
  title,
  description,
  formId,
  paperWidth,
  readOnly,
  saving = false,
  saveDisabled = false,
  submitLabel = 'Зберегти',
  editLabel = 'Редагувати',
  editRight = 'edit',
  readActions,
  notice = null,
  children,
  onClose,
  onEdit,
  onSubmit,
}: ReferenceEditorDrawerProps) {
  const { can } = usePageRights();
  const showEdit = Boolean(onEdit && editLabel) && (editRight === null || can(editRight));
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
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}>
        <Stack
          component="header"
          direction="row"
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, px: 3, py: 2.5 }}
        >
          <Box>
            <Typography id={titleId} component="h2" variant="h6">
              {title}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {description}
            </Typography>
          </Box>
          <IconButton aria-label="Закрити панель" disabled={saving} onClick={onClose} edge="end">
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />

        <Box
          component={onSubmit ? 'form' : 'div'}
          id={formId}
          onSubmit={
            onSubmit &&
            ((event: FormEvent) => {
              event.preventDefault();
              void onSubmit();
            })
          }
          sx={{ flex: 1, overflowY: 'auto', p: 3 }}
        >
          {children}
        </Box>

        {notice && <SavedNoticeBar key={notice.id} text={notice.text} />}
        <Divider />
        <Stack
          component="footer"
          direction="row"
          sx={{ justifyContent: 'flex-end', gap: 1, px: 3, py: 2 }}
        >
          <Button type="button" onClick={onClose} disabled={saving}>
            {readOnly || notice ? 'Закрити' : 'Скасувати'}
          </Button>
          {readOnly && readActions}
          {readOnly ? (
            showEdit && (
              <Button key="edit" type="button" variant="contained" onClick={onEdit}>
                {editLabel}
              </Button>
            )
          ) : (
            <Button
              key="save"
              variant="contained"
              type="submit"
              form={formId}
              disabled={saving || saveDisabled}
            >
              {saving && <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />}
              {submitLabel}
            </Button>
          )}
        </Stack>
      </Box>
    </Drawer>
  );
}
