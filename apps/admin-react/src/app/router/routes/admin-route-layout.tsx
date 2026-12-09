import { accountingRoutes } from '@admin/accounting/feature';
import { aiSettingsPath } from '@admin/ai/feature';
import { sessionRoleLabel } from '@admin/core/auth';
import { AdminLayout } from '@admin/core/shell';
import { purchasingRoutes } from '@admin/purchasing/feature';
import { accessPath, profilePath, usersPath } from '@admin/users/feature';

import {
  adminRouteDefinitions,
  embroideryRoutes,
  productionOrderRoutes,
  productionReportRoutes,
  productionRoutes,
  tasksBoardRedirect,
  tasksRoutes,
} from './admin-route-definitions';
import { useAdminColorMode } from '../../providers/color-mode-provider';
import { SupplierCardSlot } from '../../slots/counterparties/supplier-card-slot';
import { useHomeHint } from '../../slots/tasks/use-home-hint';
import { createNavigation } from '../navigation/navigation-config';

import type { SessionUser } from '@admin/core/auth';

const registeredPaths = new Set([
  ...[
    ...adminRouteDefinitions,
    ...embroideryRoutes,
    ...tasksRoutes.admin,
    ...tasksBoardRedirect,
    ...productionRoutes,
    ...productionOrderRoutes,
    ...productionReportRoutes,
    ...accountingRoutes,
    ...purchasingRoutes,
  ].map((route) => route.path),
  usersPath,
  accessPath,
  aiSettingsPath,
]);

export function AdminRouteLayout({ user }: { user: SessionUser }) {
  const { colorMode, changeColorMode } = useAdminColorMode();
  const navigation = createNavigation(registeredPaths, user);
  const homeHint = useHomeHint(user);

  return (
    <SupplierCardSlot>
      <AdminLayout
        colorMode={colorMode}
        homeHint={homeHint}
        navigation={navigation}
        onColorModeChange={changeColorMode}
        profileHref={profilePath}
        user={{
          avatarUrl: user.avatarUrl,
          email: user.email,
          fullName: user.fullName,
          roleLabel: sessionRoleLabel(user),
        }}
      />
    </SupplierCardSlot>
  );
}
