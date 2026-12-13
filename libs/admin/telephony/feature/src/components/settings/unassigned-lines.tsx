import { usePageRights } from '@admin/shared/ui';
import { Alert, Button, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';

import type { UnassignedLine } from '@admin/telephony/model';

/**
 * Internal numbers seen in calls without a manager: a problem with its reason, so their calls show only
 * Binotel's name. «Прив'язати» opens the drawer with the number filled in.
 */
export function UnassignedLines({
  lines,
  onAssign,
}: {
  lines: UnassignedLine[];
  onAssign: (number: string) => void;
}) {
  const { canEdit } = usePageRights();
  if (lines.length === 0) return null;
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Alert severity="warning" sx={{ mb: 1 }}>
        Ці внутрішні номери є в дзвінках, але не прив’язані до менеджерів: у картках клієнтів видно
        лише ім’я з Binotel.
      </Alert>
      <List dense disablePadding>
        {lines.map((line) => (
          <ListItem
            key={line.number}
            secondaryAction={
              canEdit ? (
                <Button size="small" onClick={() => onAssign(line.number)}>
                  Прив’язати
                </Button>
              ) : undefined
            }
          >
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ fontFamily: 'var(--admin-font-mono)' }}>
                  {line.number}
                </Typography>
              }
              secondary={`${line.binotelName ?? 'Без імені'} · дзвінків: ${line.callCount}`}
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}
