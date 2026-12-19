import type { SxProps, Theme } from '@mui/material';

/**
 * The A4 sheet of «Завдання на виробництво», drawn like the old «Цех» sample Ц-00083: small black text, thin grey
 * borders, labels with colons, a peach «Технічні зміни» row. On screen a 794 px page; in print it fills the page
 * and the next item (or its passport) starts on a new one. Scoped to `.po-sheet`, so it cannot touch the shell.
 */
export const sheetSx: SxProps<Theme> = {
  bgcolor: '#fff',
  color: '#111',
  width: 794,
  maxWidth: '100%',
  mx: 'auto',
  mb: 3,
  p: '32px 40px',
  boxSizing: 'border-box',
  fontSize: 12,
  lineHeight: 1.35,
  fontFamily: 'Roboto, Arial, Helvetica, sans-serif',
  boxShadow: '0 2px 14px rgba(0,0,0,.2)',
  '& .po-quote': { textAlign: 'center', mb: '6px' },
  '& .po-row': { display: 'flex', justifyContent: 'space-between', gap: '12px', mb: '4px' },
  '& .po-row b': { fontWeight: 700 },
  '& .po-right': { display: 'grid', gap: '2px', textAlign: 'right' },
  '& h2': { textAlign: 'center', fontSize: 20, fontWeight: 700, m: '2px 0 6px' },
  '& table': { width: '100%', borderCollapse: 'collapse', m: '12px 0 0' },
  '& tr': { breakInside: 'avoid' },
  '& td, & th': {
    border: '1px solid #9a9a9a',
    p: '3px 6px',
    verticalAlign: 'top',
    textAlign: 'left',
    fontWeight: 400,
  },
  '& td.po-k': { width: '24%' },
  '& td.po-label': { width: '24%', fontWeight: 700, verticalAlign: 'middle' },
  '& .po-changes th': { bgcolor: '#fde3cf', fontWeight: 700 },
  '& .po-cap': { fontWeight: 700, m: '14px 0 4px' },
  '& .po-cap + table': { mt: 0 },
  '& .po-remark': { color: '#b4471a', m: '8px 0 0' },
  '& .po-text': { whiteSpace: 'pre-line', overflowWrap: 'anywhere' },
  '& .po-passport': { mt: '14px', fontSize: 11, fontWeight: 700 },
  '@media print': {
    boxShadow: 'none',
    width: '100%',
    m: 0,
    p: 0,
    breakBefore: 'page',
    '&:first-of-type': { breakBefore: 'auto' },
    '-webkit-print-color-adjust': 'exact',
    printColorAdjust: 'exact',
  },
};
