import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Button, Stack } from '@mui/material';

import { QuoteItemMenu } from './quote-item-menu';
import { QuoteItemPhoto } from './quote-item-photo';
import { QuoteItemTitle } from './quote-item-title';

import type { QuoteItemDraft } from '@admin/quotes/model';

interface Props {
  item: QuoteItemDraft;
  position: number;
  /** The item name for screen readers. */
  label: string;
  isFirst: boolean;
  isLast: boolean;
  onChange: (patch: Partial<QuoteItemDraft>) => void;
  onEditComposition: () => void;
  onChangePhoto?: () => void;
  onShowChanges?: () => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
}

/**
 * The top of a КП item: photo (none for a «Вишивка або нанесення» row), title, «Змінити склад» of a model and the
 * item menu.
 */
export function QuoteItemHeader({
  item,
  position,
  label,
  isFirst,
  isLast,
  onChange,
  onEditComposition,
  onChangePhoto,
  onShowChanges,
  onMove,
  onRemove,
}: Props) {
  return (
    <Stack direction="row" sx={{ gap: 2, alignItems: 'flex-start', p: 2, pb: 1.5 }}>
      {item.kind !== 'Decoration' && (
        <QuoteItemPhoto photoUrl={item.photoUrl} label={label} onChange={onChangePhoto} />
      )}
      <QuoteItemTitle
        item={item}
        position={position}
        onChange={onChange}
        onShowChanges={onShowChanges}
      />
      {(item.kind === 'Sewing' || item.kind === 'CustomSewing') && (
        <Button
          variant="outlined"
          startIcon={<EditOutlinedIcon />}
          onClick={onEditComposition}
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        >
          Змінити склад
        </Button>
      )}
      <QuoteItemMenu
        label={label}
        onChangePhoto={onChangePhoto}
        isFirst={isFirst}
        isLast={isLast}
        onMove={onMove}
        onRemove={onRemove}
      />
    </Stack>
  );
}
