import { type ReactNode } from 'react'

import { TableRouterContext, type TableRouter } from './table-router'

/** Supply a router snapshot at the closest shared route or layout boundary. */
export function TableQueryProvider({
  router,
  children,
}: {
  router: TableRouter
  children: ReactNode
}) {
  return <TableRouterContext.Provider value={router}>{children}</TableRouterContext.Provider>
}
