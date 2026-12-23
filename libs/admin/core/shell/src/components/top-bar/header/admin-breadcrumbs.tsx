import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Breadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import { BreadcrumbGroupMenu } from './breadcrumb-group-menu';
import { findCurrentEntry } from '../../../navigation/menu/routes/navigation-route';
import { homeLabel } from '../../../navigation/menu/tree/admin-home-tile';

import type { AdminNavigationGroup } from '../../../layout/admin-shell-contract';

interface AdminBreadcrumbsProps {
  navigation: readonly AdminNavigationGroup[];
}

const crumbSx = { fontSize: 14, fontWeight: 500, lineHeight: 1.5 };

/** On phones only the last crumb fits. */
const parentSx = { ...crumbSx, display: { xs: 'none', sm: 'block' } };

const clickableSx = {
  borderRadius: 0.5,
  '&:hover': { color: 'text.primary', textDecoration: 'underline' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
};

/**
 * Where the user is: group and page from the navigation that owns the current route. Every crumb
 * but the open page itself leads somewhere; on a page inside a section the section is a link.
 */
export function AdminBreadcrumbs({ navigation }: AdminBreadcrumbsProps) {
  const { pathname } = useLocation();
  const entry = pathname === '/' ? undefined : findCurrentEntry(navigation, pathname);
  const page = entry ? entry.item : { label: homeLabel, to: '/' };

  const link = (label: string, to: string, last = false) => (
    <Link
      color={last ? 'text.primary' : 'text.secondary'}
      component={RouterLink}
      noWrap
      sx={{
        ...(last ? { ...crumbSx, display: 'block', fontWeight: 600 } : parentSx),
        ...clickableSx,
      }}
      to={to}
      underline="none"
    >
      {label}
    </Link>
  );

  return (
    <Breadcrumbs
      aria-label="Розташування"
      separator={<NavigateNextIcon fontSize="small" />}
      sx={{
        flexGrow: 1,
        minWidth: 0,
        '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' },
        // Lets a long page name shrink and keeps the focus outline inside the item.
        '& .MuiBreadcrumbs-li': { minWidth: 0, py: 0.5, px: 0.25 },
        '& .MuiBreadcrumbs-separator': { display: { xs: 'none', sm: 'flex' } },
      }}
    >
      {entry ? (
        <BreadcrumbGroupMenu
          group={entry.group}
          sx={{ ...parentSx, ...clickableSx, color: 'text.secondary', whiteSpace: 'nowrap' }}
        />
      ) : (
        link('Brevi', '/')
      )}
      {page.to === pathname || !page.to ? (
        <Typography
          aria-current="location"
          color="text.primary"
          component="span"
          noWrap
          sx={{ ...crumbSx, display: 'block', fontWeight: 600 }}
        >
          {page.label}
        </Typography>
      ) : (
        link(page.label, page.to, true)
      )}
    </Breadcrumbs>
  );
}
