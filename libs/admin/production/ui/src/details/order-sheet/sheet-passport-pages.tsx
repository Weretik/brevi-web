import { Box } from '@mui/material';

import type { PassportPage } from '@admin/production/model';

/** On screen a 794 px page like the sheet; in print a whole A4 page that nothing is cut from. */
const pageSx = {
  bgcolor: '#fff',
  width: 794,
  maxWidth: '100%',
  mx: 'auto',
  mb: 3,
  boxShadow: '0 2px 14px rgba(0,0,0,.2)',
  breakBefore: 'page',
  breakInside: 'avoid',
  '& img': { display: 'block', width: '100%', maxHeight: '270mm', objectFit: 'contain' },
  '@media print': { boxShadow: 'none', width: '100%', m: 0 },
} as const;

/** The passport pages of a model as images, each starting a new printed page, after the sheet of its item. */
export function SheetPassportPages({ pages }: { pages: PassportPage[] }) {
  return (
    <>
      {pages.map((page, index) => (
        <Box key={`${page.url.slice(-32)}-${index}`} component="section" sx={pageSx}>
          <img src={page.url} alt={`Паспорт моделі, сторінка ${index + 1}`} />
        </Box>
      ))}
    </>
  );
}
