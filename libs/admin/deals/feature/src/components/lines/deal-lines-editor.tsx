import { emptyDealLine, productDealLine } from '@admin/deals/model';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useState } from 'react';

import { DealLineRow } from './deal-line-row';
import { DealCatalogPicker } from '../pickers/deal-catalog-picker';
import { DealQuotePicker } from '../pickers/deal-quote-picker';

import type { DealFormLine, DealProductChoice } from '@admin/deals/model';

interface Props {
  lines: DealFormLine[];
  currency: string;
  /** The deal's client: «Додати з КП» offers only its КП. */
  customerId: string | null;
  error?: string;
  disabled: boolean;
  onChange: (lines: DealFormLine[]) => void;
}

/**
 * Lines of a deal (правка 24): products of the catalogue, of the client's КП, or one-off products;
 * each sum is quantity × price and the deal's sum is theirs (DEAL-002 D3).
 */
export function DealLinesEditor({ lines, currency, customerId, error, disabled, onChange }: Props) {
  const [picker, setPicker] = useState<'catalog' | 'quote' | null>(null);
  const set = (key: string, patch: Partial<DealFormLine>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  const add = (products: DealProductChoice[]) =>
    onChange([...lines, ...products.map(productDealLine)]);

  return (
    <Stack sx={{ gap: 1.5 }}>
      {error && <Alert severity="error">{error}</Alert>}
      {lines.map((line, index) => (
        <DealLineRow
          key={line.key}
          line={line}
          index={index}
          currency={currency}
          disabled={disabled}
          onChange={(patch) => set(line.key, patch)}
          onRemove={() => onChange(lines.filter((item) => item.key !== line.key))}
        />
      ))}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button startIcon={<AddIcon />} disabled={disabled} onClick={() => setPicker('catalog')}>
          Додати з каталогу
        </Button>
        <Button
          startIcon={<AddIcon />}
          disabled={disabled || !customerId}
          title={customerId ? undefined : 'Спершу оберіть клієнта'}
          onClick={() => setPicker('quote')}
        >
          Додати з КП
        </Button>
        <Button
          startIcon={<AddIcon />}
          disabled={disabled}
          onClick={() => onChange([...lines, emptyDealLine()])}
        >
          Додати разовий товар
        </Button>
      </Box>
      {picker === 'catalog' && (
        <DealCatalogPicker onClose={() => setPicker(null)} onPick={(product) => add([product])} />
      )}
      {picker === 'quote' && customerId && (
        <DealQuotePicker customerId={customerId} onClose={() => setPicker(null)} onPick={add} />
      )}
    </Stack>
  );
}
