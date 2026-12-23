import { Navigate, useSearchParams } from 'react-router-dom';

import type { ReactNode } from 'react';

/** `/production/orders?order=5` opened a quick side panel before 2026-12-23; such a link opens the order page now. */
export function ProductionOrderOldLink({ children }: { children: ReactNode }) {
  const [params] = useSearchParams();
  const orderId = Number(params.get('order'));
  if (Number.isInteger(orderId) && orderId > 0)
    return <Navigate to={`/production/orders/${orderId}`} replace />;
  return children;
}
