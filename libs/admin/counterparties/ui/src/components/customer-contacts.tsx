import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Link, Stack, Typography } from '@mui/material';

import type { CustomerContact } from '@admin/counterparties/model';

export interface CustomerContactsProps {
  contacts: readonly CustomerContact[];
  canEdit: boolean;
  onEdit: (contact?: CustomerContact) => void;
}

/** The primary contact first, then the active ones, the inactive last. */
function ordered(contacts: readonly CustomerContact[]): CustomerContact[] {
  const rank = (contact: CustomerContact) => (contact.isPrimary ? 0 : contact.active ? 1 : 2);
  return [...contacts].sort((a, b) => rank(a) - rank(b));
}

function ContactCard({
  contact,
  canEdit,
  onEdit,
}: { contact: CustomerContact } & Omit<CustomerContactsProps, 'contacts'>) {
  const phones = contact.channels.filter((channel) => channel.kind === 'phone');
  const emails = contact.channels.filter((channel) => channel.kind === 'email');
  const note = [
    contact.isPrimary ? 'основний' : null,
    contact.active ? null : 'неактивний',
    contact.position,
  ];
  return (
    <Box
      component="li"
      sx={{
        py: 1,
        borderTop: 1,
        borderColor: 'divider',
        '&:first-of-type': { borderTop: 0, pt: 0 },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{contact.name}</Typography>
          {note.some(Boolean) && (
            <Typography variant="body2" color="text.secondary">
              {note.filter(Boolean).join(' · ')}
            </Typography>
          )}
        </Box>
        {canEdit && (
          <Button
            size="small"
            aria-label={`Редагувати контакт ${contact.name}`}
            onClick={() => onEdit(contact)}
          >
            Редагувати
          </Button>
        )}
      </Stack>
      {phones.map((phone) => (
        <Link
          key={phone.value}
          href={`tel:${phone.value.replace(/[^\d+]/g, '')}`}
          sx={{ display: 'block', fontSize: 16 }}
        >
          {phone.value}
        </Link>
      ))}
      {emails.map((email) => (
        <Link
          key={email.value}
          href={`mailto:${email.value}`}
          sx={{ display: 'block', overflowWrap: 'anywhere' }}
        >
          {email.value}
        </Link>
      ))}
    </Box>
  );
}

/**
 * «Контакти» of a client card (правка 19.12 п.2): the primary contact's name first, under each name
 * its own phones and e-mails, so it is clear whose they are; «Додати контакт» and «Редагувати».
 */
export function CustomerContacts({ contacts, canEdit, onEdit }: CustomerContactsProps) {
  return (
    <Stack spacing={1}>
      {!contacts.length && <Typography color="text.secondary">Контактів ще немає.</Typography>}
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {ordered(contacts).map((contact) => (
          <ContactCard key={contact.publicId} contact={contact} canEdit={canEdit} onEdit={onEdit} />
        ))}
      </Box>
      {canEdit && (
        <Box>
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={() => onEdit()}>
            Додати контакт
          </Button>
        </Box>
      )}
    </Stack>
  );
}
