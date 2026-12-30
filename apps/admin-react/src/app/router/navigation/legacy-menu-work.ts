import ContentCutOutlinedIcon from '@mui/icons-material/ContentCutOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

import type { LegacyNavigationGroup } from './legacy-menu';

/** «Робота»: managers, the sewing shop and the fabric warehouse. */
export const workGroups: readonly LegacyNavigationGroup[] = [
  {
    id: 'service-manager',
    icon: GroupsOutlinedIcon,
    section: 'Робота',
    label: 'Менеджер сервісу',
    items: [
      { id: 'my-day', label: 'Мій день', path: '/crm/my-day', access: ['my-day', 'tasks'] },
      // The board «Усі завдання», the second tab of «Мій день» (правка 74).
      { id: 'tasks', label: 'Завдання', path: '/crm/tasks', access: 'tasks' },
      { id: 'leads', label: 'Ліди', path: '/crm/leads', access: 'leads' },
      {
        id: 'site-requests',
        label: 'Заявки з сайту',
        path: '/crm/site-requests',
        access: 'site-requests',
      },
      {
        id: 'unsorted-letters',
        label: 'Нерозібрані листи',
        path: '/crm/unsorted-letters',
        access: 'unsorted-letters',
      },
      { id: 'quotes', label: 'Комерційні пропозиції', path: '/crm/quotes', access: 'quotes' },
      {
        id: 'embroidery-price',
        label: 'Ціна вишивки',
        path: '/crm/embroidery',
        access: 'embroidery',
      },
      {
        id: 'counterparties',
        label: 'Контрагенти',
        path: '/crm/counterparties',
        access: 'counterparties',
      },
      { id: 'deals', label: 'Угоди', path: '/crm/deals', access: 'deals' },
      // No role has it by default: only the director (MPAY-001 R-11).
      {
        id: 'manager-payroll',
        label: 'Зарплата менеджерів',
        path: '/crm/manager-payroll',
        access: 'manager-payroll',
      },
    ],
  },
  {
    id: 'sewing-shop',
    icon: ContentCutOutlinedIcon,
    section: 'Робота',
    label: 'Швейний цех',
    items: [
      {
        id: 'production-orders',
        label: 'Виробничі завдання',
        path: '/production/orders',
        access: 'production-orders',
      },
      {
        id: 'work-log',
        label: 'Журнал робіт',
        path: '/production/work',
        access: 'work-log',
      },
      {
        id: 'sewing-forecast',
        label: 'Прогноз пошиття',
        path: '/production/forecast',
        access: 'forecast',
      },
      {
        id: 'workshop-people',
        label: 'Персонал цеху',
        path: '/production/people',
        access: ['workshop-staff', 'timesheet'],
      },
      {
        id: 'workshop-payroll',
        label: 'Заробітна плата',
        path: '/production/payroll',
        access: 'payroll',
      },
      {
        id: 'fabric-norms',
        label: 'Норми витрати тканини',
        path: '/production/fabric-norms',
        access: 'fabric-norms',
      },
      {
        id: 'workshop-archive',
        label: 'Архів цеху',
        path: '/production/archive',
        access: 'workshop-archive',
      },
    ],
  },
  {
    // Own module Warehouse (WH-001…WH-005).
    id: 'fabric-warehouse',
    icon: Inventory2OutlinedIcon,
    section: 'Робота',
    label: 'Склад тканин',
    items: [
      {
        id: 'fabric-stock',
        label: 'Залишки',
        path: '/warehouse/stock',
        access: 'fabric-stock',
      },
      {
        id: 'fabric-movements',
        label: 'Рух тканини',
        path: '/warehouse/movements',
        access: 'fabric-stock',
      },
      // Tabs «Тканина» (бронь) and «Фурнітура»: each its own page of «Права доступу».
      {
        id: 'warehouse-to-order',
        label: 'Що замовити',
        path: '/warehouse/to-order',
        access: ['fabric-booking', 'hardware-order'],
      },
    ],
  },
];
