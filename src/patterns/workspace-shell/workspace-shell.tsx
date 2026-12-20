import { Search } from 'lucide-react'
import type * as React from 'react'
import { Link as AriaLink, composeRenderProps } from 'react-aria-components'

import { Button } from '../../components/actions/button/button'
import { Kbd } from '../../components/navigation/kbd/kbd'
import { useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { cn } from '../../utils/cn'
import {
  AppShell,
  AppShellContent,
  AppShellMain,
  AppShellMobileHeader,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarFooter,
  AppShellSidebarHeader,
} from '../app-shell/app-shell'
import {
  MobileNavigation,
  MobileNavigationButton,
  MobileNavigationItem,
} from '../mobile-navigation/mobile-navigation'

export type WorkspaceNavItem = {
  /** Stable key. */
  id: string
  label: string
  /** Short label for the phone tab bar. */
  mobileLabel?: string
  href: string
  icon: React.ReactNode
  /** The app decides what is current; the shell never reads the router. */
  active?: boolean
}

export type WorkspaceNavGroup = {
  id: string
  /** Optional heading. Omit for a single ungrouped list. */
  label?: string
  items: readonly WorkspaceNavItem[]
}

export type WorkspaceShellProps = {
  groups: readonly WorkspaceNavGroup[]
  /** Brand block at the top of the sidebar and in the phone header. */
  brand: React.ReactNode
  /** Account menu, settings, save status... pinned at the bottom of the sidebar. */
  sidebarFooter?: React.ReactNode
  /** Right side of the phone header, e.g. the account avatar. */
  mobileHeaderActions?: React.ReactNode
  /** Opens the app's global search. Enables the desktop field and the phone search tab. */
  onSearch?: () => void
  searchLabel?: string
  /** Keyboard hint shown in the desktop search field. */
  searchShortcut?: string
  /** Destinations in the phone tab bar before the search tab. Defaults to the first four. */
  mobileItemIds?: readonly string[]
  /** Maximum phone tabs when `mobileItemIds` is not given. */
  mobileLimit?: number
  className?: string
  children: React.ReactNode
}

function SidebarLink({ item }: { item: WorkspaceNavItem }) {
  return (
    <AriaLink
      href={item.href}
      data-active={item.active || undefined}
      aria-current={item.active ? 'page' : undefined}
      className={composeRenderProps('', (value) =>
        cn(
          'text-muted-foreground flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none [&_svg]:size-[18px] [&_svg]:shrink-0',
          'data-hovered:bg-muted data-hovered:text-foreground data-focus-visible:ring-ring/60 data-focus-visible:ring-2',
          'data-[active=true]:bg-primary/10 data-[active=true]:text-primary',
          value,
        ),
      )}
    >
      {item.icon}
      <span className="truncate">{item.label}</span>
    </AriaLink>
  )
}

/**
 * Workspace layout used by Doscientos apps: grouped sidebar with search on desktop and, on
 * phones, a header plus a bottom bar of up to four destinations with search as the last tab.
 * Routing, permissions and search results stay in the app.
 */
export function WorkspaceShell({
  groups,
  brand,
  sidebarFooter,
  mobileHeaderActions,
  onSearch,
  searchLabel: searchLabelProp,
  searchShortcut = 'Ctrl K',
  mobileItemIds,
  mobileLimit = 4,
  className,
  children,
}: WorkspaceShellProps) {
  const { common, workspaceShell } = useUiMessages()
  const searchLabel = searchLabelProp ?? common.search
  const all = groups.flatMap((group) => group.items)
  const mobileItems = mobileItemIds
    ? mobileItemIds.flatMap((id) => all.find((item) => item.id === id) ?? [])
    : all.slice(0, mobileLimit)

  return (
    <AppShell className={cn('flex h-svh flex-col overflow-hidden md:flex-row', className)}>
      <AppShellSidebar className="bg-sidebar hidden h-full w-64 flex-col md:flex">
        <AppShellSidebarHeader className="px-4 pt-5 pb-3">{brand}</AppShellSidebarHeader>
        {onSearch ? (
          <div className="px-3 pb-2">
            <Button
              variant="outline"
              onPress={onSearch}
              className="text-muted-foreground w-full justify-start gap-2 font-normal"
            >
              <Search aria-hidden="true" className="size-4" />
              <span className="flex-1 text-left">{searchLabel}…</span>
              <Kbd>{searchShortcut}</Kbd>
            </Button>
          </div>
        ) : null}
        <AppShellSidebarContent className="space-y-4">
          {groups.map((group) => (
            <div key={group.id} className="space-y-1">
              {group.label ? (
                <p className="text-muted-foreground px-3 pt-1 pb-1 text-xs font-medium">
                  {group.label}
                </p>
              ) : null}
              {group.items.map((item) => (
                <SidebarLink key={item.id} item={item} />
              ))}
            </div>
          ))}
        </AppShellSidebarContent>
        {sidebarFooter ? (
          <AppShellSidebarFooter className="px-3 py-3">{sidebarFooter}</AppShellSidebarFooter>
        ) : null}
      </AppShellSidebar>

      <AppShellMobileHeader className="flex h-auto min-h-14 pt-[env(safe-area-inset-top)] md:hidden">
        <div className="flex min-w-0 flex-1 items-center">{brand}</div>
        {mobileHeaderActions}
      </AppShellMobileHeader>

      <AppShellMain className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <AppShellContent
          id="main-content"
          tabIndex={0}
          className="focus-visible:outline-ring mx-auto max-w-6xl p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 md:p-6"
        >
          {children}
        </AppShellContent>
      </AppShellMain>

      <MobileNavigation className="md:hidden" aria-label={workspaceShell.mobileNavigation}>
        {mobileItems.map((item) => (
          <MobileNavigationItem
            key={item.id}
            href={item.href}
            icon={item.icon}
            label={item.mobileLabel ?? item.label}
            active={item.active}
          />
        ))}
        {onSearch ? (
          <MobileNavigationButton
            icon={<Search />}
            label={searchLabel}
            aria-label={workspaceShell.searchAll}
            aria-haspopup="dialog"
            onPress={onSearch}
          />
        ) : null}
      </MobileNavigation>
    </AppShell>
  )
}
