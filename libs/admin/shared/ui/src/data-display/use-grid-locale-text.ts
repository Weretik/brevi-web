import { useTheme } from '@mui/material/styles';

import type { GridLocaleText } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

/**
 * Own `localeText` on a DataGrid replaces the theme's Ukrainian labels with the English defaults.
 * This keeps the theme labels (pagination, menus, footer) and overrides only the given ones.
 */
export function useGridLocaleText(overrides: Partial<GridLocaleText>): Partial<GridLocaleText> {
  const theme = useTheme();
  return { ...theme.components?.MuiDataGrid?.defaultProps?.localeText, ...overrides };
}
