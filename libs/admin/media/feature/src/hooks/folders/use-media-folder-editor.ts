import {
  useCreateMediaFolderMutation,
  useUpdateMediaFolderMutation,
} from '@admin/media/data-access';
import {
  mediaFolderOptions,
  mediaFolderSubtreeHeight,
  validateMediaFolderName,
  validateMediaFolderParent,
} from '@admin/media/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { MediaFolder, MediaFolderDraft, MediaFolderNode } from '@admin/media/model';

type Mode = { kind: 'create' } | { kind: 'edit'; folder: MediaFolder };

const findNode = (nodes: readonly MediaFolderNode[], id: number): MediaFolderNode | null => {
  for (const node of nodes) {
    const found = node.folder.id === id ? node : findNode(node.children, id);
    if (found) return found;
  }
  return null;
};

/** Side panel for a folder: create (optionally inside a parent) or rename and move. */
export function useMediaFolderEditor(
  tree: readonly MediaFolderNode[],
  onSaved: (folder: MediaFolder) => void,
) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [draft, setDraft] = useState<MediaFolderDraft>({ name: '', parentId: null });
  const [touched, setTouched] = useState(false);
  const { notice, showNotice, clearNotice } = useSavedNotice();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [createFolder, createState] = useCreateMediaFolderMutation();
  const [updateFolder, updateState] = useUpdateMediaFolderMutation();

  // A folder created here is in the tree after the reload; until then it has no subfolders.
  const editedNode =
    mode?.kind === 'edit'
      ? (findNode(tree, mode.folder.id) ?? {
          folder: mode.folder,
          depth: 0,
          children: [],
          totalCount: 0,
        })
      : null;
  // A folder cannot move into itself or its subfolders, so those are not offered.
  const parentOptions = mediaFolderOptions(tree, editedNode?.folder.id ?? null);
  const nameError = touched ? validateMediaFolderName(draft.name) : null;
  const parentError = validateMediaFolderParent(
    draft,
    editedNode,
    parentOptions,
    editedNode ? mediaFolderSubtreeHeight(editedNode) : 1,
  );

  async function submit() {
    setTouched(true);
    if (validateMediaFolderName(draft.name) || parentError || !mode) return;
    setSaveError(null);
    try {
      const saved =
        mode.kind === 'create'
          ? await createFolder(draft).unwrap()
          : await updateFolder({ id: mode.folder.id, draft }).unwrap();
      // The panel stays on the created folder, so another save renames it and never adds a second one.
      setMode({ kind: 'edit', folder: saved });
      setDraft({ name: saved.name, parentId: saved.parentId });
      showNotice(mode.kind === 'create' ? `Папку «${saved.name}» створено.` : 'Папку збережено.');
      onSaved(saved);
    } catch (cause) {
      setSaveError(adminApiErrorMessage(cause, 'Не вдалося зберегти папку.'));
    }
  }

  const start = (next: Mode, nextDraft: MediaFolderDraft) => {
    setMode(next);
    setDraft(nextDraft);
    setTouched(false);
    clearNotice();
    setSaveError(null);
  };

  return {
    mode,
    draft,
    parentOptions,
    nameError,
    parentError,
    saveError,
    notice,
    saving: createState.isLoading || updateState.isLoading,
    create: (parentId: number | null) => start({ kind: 'create' }, { name: '', parentId }),
    edit: (node: MediaFolderNode) =>
      start(
        { kind: 'edit', folder: node.folder },
        { name: node.folder.name, parentId: node.folder.parentId },
      ),
    change: setDraft,
    close: () => setMode(null),
    submit,
  };
}
