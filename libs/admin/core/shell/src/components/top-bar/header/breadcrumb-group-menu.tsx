import { ButtonBase, Menu, MenuItem } from '@mui/material';
import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { findCurrentEntry } from '../../../navigation/menu/routes/navigation-route';

import type { AdminNavigationGroup } from '../../../layout/admin-shell-contract';
import type { SxProps, Theme } from '@mui/material/styles';

interface BreadcrumbGroupMenuProps {
  group: AdminNavigationGroup;
  sx: SxProps<Theme>;
}

/**
 * A group has no page of its own, so its crumb opens the group's pages. The navigation it gets
 * holds only the pages the user may see.
 */
export function BreadcrumbGroupMenu({ group, sx }: BreadcrumbGroupMenuProps) {
  const { pathname } = useLocation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const current = findCurrentEntry([group], pathname)?.item.id;
  const close = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        aria-controls={anchor ? menuId : undefined}
        aria-expanded={anchor ? true : undefined}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={sx}
      >
        {group.label}
      </ButtonBase>
      <Menu anchorEl={anchor} id={menuId} onClose={close} open={Boolean(anchor)}>
        {group.items.map(
          (item) =>
            item.to && (
              <MenuItem
                component={Link}
                key={item.id}
                onClick={close}
                selected={item.id === current}
                to={item.to}
              >
                {item.label}
              </MenuItem>
            ),
        )}
      </Menu>
    </>
  );
}
