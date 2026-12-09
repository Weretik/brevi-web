import { Box } from '@mui/material';

import type { PassportPage } from '@admin/production/model';

const pageSx = {
  breakAfter: 'page',
  '&:last-child': { breakAfter: 'auto' },
  '& img, & object': { width: '100%', maxHeight: '270mm', objectFit: 'contain' },
  '& object': { height: '270mm' },
} as const;

/** The passport pages of a model, one printed page each, after the sheet of its item. */
export function SheetPassportPages({ pages }: { pages: PassportPage[] }) {
  return (
    <>
      {pages.map((page, index) => (
        <Box key={`${page.url}-${index}`} component="section" sx={pageSx}>
          {page.kind === 'image' ? (
            <img src={page.url} alt={`Паспорт моделі, сторінка ${index + 1}`} />
          ) : (
            <object
              data={page.url}
              type="application/pdf"
              aria-label={`Паспорт моделі, сторінка ${index + 1}`}
            >
              <a href={page.url}>Паспорт моделі</a>
            </object>
          )}
        </Box>
      ))}
    </>
  );
}
