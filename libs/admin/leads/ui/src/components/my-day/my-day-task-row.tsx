import { formatLeadNext } from '@admin/leads/model';
import { Box, Checkbox, Chip, Link, Stack, Typography } from '@mui/material';

import { LeadTonePill } from '../status/lead-tone-pill';
import { mono } from '../status/mono';

import type { MyDayTask } from '@admin/leads/model';

interface Props {
  task: MyDayTask;
  now: Date;
  busy: boolean;
  /** The checkbox: the task becomes «Готово». */
  onDone: (task: MyDayTask) => void;
  /** «Лід»: opens the lead card. */
  onOpenLead: (id: number) => void;
  /** «Клієнт»: the client card link. */
  clientHref: (publicId: string) => string;
}

function Subject({ task, onOpenLead, clientHref }: Omit<Props, 'now' | 'busy' | 'onDone'>) {
  if (task.leadId !== null)
    return (
      <>
        <Chip size="small" label="Лід" />
        <Link
          component="button"
          type="button"
          variant="caption"
          onClick={() => onOpenLead(task.leadId ?? 0)}
        >
          Відкрити картку ліда
        </Link>
      </>
    );
  if (task.customerPublicId)
    return (
      <>
        <Chip size="small" label="Клієнт" />
        <Link variant="caption" href={clientHref(task.customerPublicId)}>
          {task.customerName ?? 'Картка клієнта'}
        </Link>
      </>
    );
  return null;
}

/** A task of «Мій день»: the «Готово» checkbox, the title, its lead or client, who gave it and when it is due. */
export function MyDayTaskRow({ task, now, busy, onDone, onOpenLead, clientHref }: Props) {
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr)',
        alignItems: 'start',
        gap: 0.5,
        pl: 1,
        pr: 2,
        py: 0.75,
        borderTop: 1,
        borderColor: 'divider',
        '&:first-of-type': { borderTop: 0 },
      }}
    >
      <Checkbox
        checked={false}
        disabled={busy}
        onChange={() => onDone(task)}
        slotProps={{ input: { 'aria-label': `Готово: ${task.title}` } }}
      />
      <Box sx={{ minWidth: 0, pt: 0.75 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
          {task.title}
        </Typography>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap', mt: 0.5 }}>
          <Subject task={task} onOpenLead={onOpenLead} clientHref={clientHref} />
          {task.isUrgent && !task.isOverdue && (
            <LeadTonePill tone="warning">терміново</LeadTonePill>
          )}
          <Typography
            variant="caption"
            sx={{
              ...mono,
              color: task.isOverdue ? 'error.main' : 'text.secondary',
              fontWeight: task.isOverdue ? 600 : 400,
            }}
          >
            {task.isOverdue ? 'прострочено · ' : 'до '}
            {formatLeadNext(task.dueAt, now)}
          </Typography>
          {task.group === 'FromManager' && (
            <Typography variant="caption" color="text.secondary">
              від {task.authorName}
            </Typography>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
