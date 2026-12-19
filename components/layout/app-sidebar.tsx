'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/logo'
import { UserAvatar } from '@/components/shared/user-avatar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useConversations, useCurrentUser, useNotifications } from '@/hooks/use-data'
import { adminNav, learnNav, mainNav, type NavItem } from '@/lib/navigation'

function NavGroup({ label, items, badges }: { label: string; items: NavItem[]; badges: Record<string, number> }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            const badge = badges[item.href]
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={active}
                  tooltip={item.title}
                  render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {badge ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function AppSidebar() {
  const { data: user } = useCurrentUser()
  const { data: conversations } = useConversations()
  const { data: notifications } = useNotifications()

  const badges: Record<string, number> = {
    '/chat': conversations?.reduce((sum, c) => sum + c.unread, 0) ?? 0,
    '/notifications': notifications?.filter((n) => !n.read).length ?? 0,
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center px-3">
        <Logo href="/dashboard" className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
      </SidebarHeader>
      <SidebarContent>
        <NavGroup label="Platform" items={mainNav} badges={badges} />
        <NavGroup label="Learn" items={learnNav} badges={badges} />
        {user?.role === 'admin' && <NavGroup label="Admin" items={adminNav} badges={badges} />}
      </SidebarContent>
      <SidebarFooter>
        {user && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip={user.name} render={<Link href="/profile" />}>
                <UserAvatar name={user.name} src={user.avatar} size="sm" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
