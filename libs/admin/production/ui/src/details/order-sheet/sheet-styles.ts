import type { SxProps, Theme } from '@mui/material';

/**
 * The A4 sheet of «Завдання на виробництво». On screen it is a 794 px page; in print it fills the page and the
 * next item starts on a new one. Scoped to `.po-sheet`, so it cannot touch the admin shell.
 */
export const sheetSx: SxProps<Theme> = {
  bgcolor: '#fff',
  color: '#111',
  width: 794,
  maxWidth: '100%',
  mx: 'auto',
  mb: 3,
  p: '40px 48px',
  boxSizing: 'border-box',
  fontSize: 13,
  fontFamily: 'Arial, Helvetica, sans-serif',
  boxShadow: '0 2px 14px rgba(0,0,0,.2)',
  '& .po-head': { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#444' },
  '& h2': { textAlign: 'center', fontSize: 22, letterSpacing: '.04em', m: '18px 0 12px' },
  '& .po-meta': { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', mb: '14px' },
  '& .po-meta b': {
    display: 'block',
    fontSize: 10,
    textTransform: 'uppercase',
    color: '#777',
    letterSpacing: '.05em',
  },
  '& table': { width: '100%', borderCollapse: 'collapse', mb: '10px', breakInside: 'avoid' },
  '& td, & th': { border: '1px solid #555', p: '6px 9px', verticalAlign: 'top', textAlign: 'left' },
  '& th': { bgcolor: '#eee', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.04em' },
  '& td.po-k': { bgcolor: '#f4f4f4', width: '24%', fontWeight: 600 },
  '& .po-changes th': { bgcolor: '#ffe3c2' },
  '& .po-cap': { fontWeight: 700, m: '12px 0 4px' },
  '& .po-remark': { color: '#b42318', fontWeight: 700, m: '0 0 10px' },
  '& .po-text': { whiteSpace: 'pre-line', minHeight: 24 },
  '& .po-foot': { fontSize: 11, color: '#666', mt: '12px' },
  '@media print': {
    boxShadow: 'none',
    width: '100%',
    m: 0,
    p: 0,
    breakAfter: 'page',
    '&:last-child': { breakAfter: 'auto' },
    '-webkit-print-color-adjust': 'exact',
    printColorAdjust: 'exact',
  },
};
