import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ukUA } from '@mui/x-data-grid/locales';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useGridLocaleText } from './use-grid-locale-text';

import type { ReactNode } from 'react';

const theme = createTheme({}, ukUA);

describe('useGridLocaleText', () => {
  it('keeps the Ukrainian theme labels next to the given overrides', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useGridLocaleText({ noRowsLabel: 'Порожньо' }), {
      wrapper,
    });

    expect(result.current.noRowsLabel).toBe('Порожньо');
    expect(result.current.paginationRowsPerPage).toBe('Рядків на сторінці:');
  });
});
