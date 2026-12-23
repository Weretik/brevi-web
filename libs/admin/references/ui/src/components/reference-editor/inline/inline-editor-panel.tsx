import { Paper } from '@mui/material';
import { useEffect, useRef } from 'react';

import { SidePanelEditors } from './inline-editors';
import { useUnsavedReport } from './use-unsaved-report';

import type { InlineEditorHost } from './inline-editors';
import type { SavedNotice } from '../drawer/use-saved-notice';
import type { MouseEvent, ReactNode } from 'react';

interface Props {
  host: InlineEditorHost;
  titleId: string;
  width: number;
  notice: SavedNotice | null;
  children: ReactNode;
}

/** A choice of a select or an autocomplete: its list is a portal, and the click bubbles here through React. */
const isOption = (event: MouseEvent) =>
  event.target instanceof Element && event.target.closest('[role="option"]') !== null;

/**
 * An editor drawn as a block of the page. It scrolls into view and takes the focus when it opens, and tells the
 * page when a field has changed since the last save.
 */
export function InlineEditorPanel({ host, titleId, width, notice, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const change = useUnsavedReport(host, titleId, notice);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, []);

  return (
    <Paper
      ref={panel}
      variant="outlined"
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      onChange={change}
      onClick={(event) => {
        if (isOption(event)) change();
      }}
      sx={{
        width: '100%',
        maxWidth: width,
        mt: 2,
        borderColor: 'primary.main',
        bgcolor: 'background.default',
        scrollMarginBlock: 80,
        '&:focus': { outline: 'none' },
      }}
    >
      <SidePanelEditors>{children}</SidePanelEditors>
    </Paper>
  );
}
