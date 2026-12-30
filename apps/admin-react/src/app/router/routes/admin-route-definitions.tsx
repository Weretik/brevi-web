import { activityLogRoutes } from '@admin/activity-log/feature';
import { createContentRoutes } from '@admin/content/feature';
import { correspondenceRoutes } from '@admin/correspondence/feature';
import { createCounterpartiesRoutes } from '@admin/counterparties/feature';
import { createDashboardRoutes } from '@admin/dashboard/feature';
import { dealsRoutes } from '@admin/deals/feature';
import { createEmbroideryRoutes } from '@admin/embroidery/feature';
import { createLeadsRoutes, myDayPath } from '@admin/leads/feature';
import { managerPayrollRoutes } from '@admin/manager-payroll/feature';
import { mediaRoutes } from '@admin/media/feature';
import {
  createProductionOrderRoutes,
  createProductionReportRoutes,
  createProductionRoutes,
  productionFileRoutes,
  QuoteProductionOrders,
} from '@admin/production/feature';
import { productsRoutes } from '@admin/products/feature';
import { createQuotesRoutes } from '@admin/quotes/feature';
import { createReferencesRoutes } from '@admin/references/feature';
import { remindersRoutes } from '@admin/reminders/feature';
import { backgroundTasksRoutes } from '@admin/scheduling/feature';
import { shippingRoutes } from '@admin/shipping/feature';
import { createTasksRoutes } from '@admin/tasks/feature';
import { telephonyRoutes } from '@admin/telephony/feature';
import { createWarehouseRoutes } from '@admin/warehouse/feature';

import { useSiteCategoriesViewer } from '../../slots/content/site/use-site-categories-viewer';
import { useSiteCompanyViewer } from '../../slots/content/site/use-site-company-viewer';
import {
  useSiteCertificatesViewer,
  useSiteWorksViewer,
} from '../../slots/content/site/use-site-gallery-viewers';
import { useSitePagesViewer } from '../../slots/content/site/use-site-pages-viewer';
import { useArticlesViewer } from '../../slots/content/viewers/use-articles-viewer';
import { useContentProductsViewer } from '../../slots/content/viewers/use-content-products-viewer';
import { useRedirectsViewer } from '../../slots/content/viewers/use-redirects-viewer';
import { useSeoSettingsViewer } from '../../slots/content/viewers/use-seo-settings-viewer';
import {
  useCustomerCardAccess,
  useSupplierCardAccess,
} from '../../slots/counterparties/use-counterparty-card-access';
import { useDashboardViewer } from '../../slots/dashboard/use-dashboard-viewer';
import { useEmbroideryViewer } from '../../slots/embroidery/use-embroidery-viewer';
import { LeadLettersSlot } from '../../slots/leads/lead-letters-slot';
import {
  useLeadStatsViewer,
  useLeadViewer,
  useSiteRequestViewer,
} from '../../slots/leads/use-lead-viewer';
import { MyDayWorkspace } from '../../slots/my-day/my-day-workspace';
import { useProductionOrderActor } from '../../slots/production/use-production-order-actor';
import { useWorkshopPeopleAccess } from '../../slots/production/use-workshop-people-access';
import { useQuoteActor } from '../../slots/quotes/use-quote-actor';
import { useQuoteSupplierCard } from '../../slots/quotes/use-quote-supplier-card';
import { LeadTasksSlot } from '../../slots/tasks/lead-tasks-slot';
import { useTaskViewer } from '../../slots/tasks/use-task-viewer';
import { useWarehouseAccess } from '../../slots/warehouse/use-warehouse-access';

/** Task pages need a role check, so the router wraps them instead of listing them above. */
export const tasksRoutes = createTasksRoutes({ useTaskViewer });

/** «Мій день» holds «Сьогодні» (leads, `/crm/my-day`) and «Усі завдання» (the task board, `/crm/tasks`). */
const leadsRoutes = createLeadsRoutes({
  useLeadViewer,
  useLeadStatsViewer,
  useSiteRequestViewer,
  // What other domains add to a lead card: its tasks and its letters.
  renderLeadTasks: (lead) => (
    <>
      <LeadTasksSlot lead={lead} />
      <LeadLettersSlot lead={lead} />
    </>
  ),
}).map((route) =>
  route.path === myDayPath
    ? { ...route, element: <MyDayWorkspace tab="today">{route.element}</MyDayWorkspace> }
    : route,
);

/** «Менеджер сервісу › Завдання»: the same board as the tab «Усі завдання». */
export const tasksBoardRoutes = tasksRoutes.board.map((route) => ({
  path: route.path,
  element: <MyDayWorkspace tab="tasks">{route.element}</MyDayWorkspace>,
}));

export const adminRouteDefinitions = [
  ...createDashboardRoutes({ useViewer: useDashboardViewer }),
  ...createReferencesRoutes(),
  ...createCounterpartiesRoutes({ useCustomerCardAccess, useSupplierCardAccess }),
  ...createQuotesRoutes({
    useQuoteActor,
    useSupplierCard: useQuoteSupplierCard,
    workshopCard: QuoteProductionOrders,
  }),
  ...leadsRoutes,
  ...dealsRoutes,
  ...managerPayrollRoutes,
  ...productsRoutes,
  ...remindersRoutes,
  ...mediaRoutes,
  ...productionFileRoutes,
  ...createContentRoutes({
    useContentProductsViewer,
    useSiteCategoriesViewer,
    useArticlesViewer,
    useRedirectsViewer,
    useSeoSettingsViewer,
    useSitePagesViewer,
    useSiteCompanyViewer,
    useSiteWorksViewer,
    useSiteCertificatesViewer,
  }),
  ...createWarehouseRoutes({ useAccess: useWarehouseAccess }),
  ...backgroundTasksRoutes,
  ...activityLogRoutes,
  ...telephonyRoutes,
  ...correspondenceRoutes,
  ...shippingRoutes,
];

/** «Ціна вишивки» is for Admin and Manager, so the router wraps it too. */
export const embroideryRoutes = createEmbroideryRoutes({ useEmbroideryViewer });

/** «Швейний цех» pages need the WorkshopChief or Admin role, so the router wraps them too. */
export const productionRoutes = createProductionRoutes({
  useOrderActor: useProductionOrderActor,
  usePeopleAccess: useWorkshopPeopleAccess,
});

/** «Звіти цеху» are for Admin (the director holds Admin), so the router wraps them too. */
export const productionReportRoutes = createProductionReportRoutes();

/** «Виробничі завдання» need Admin, Manager or WorkshopChief, so the router wraps them too. */
export const productionOrderRoutes = createProductionOrderRoutes({
  useOrderActor: useProductionOrderActor,
});
