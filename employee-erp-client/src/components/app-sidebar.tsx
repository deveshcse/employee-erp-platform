import * as React from "react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import { CommandIcon } from "lucide-react"
import { routesConfig } from "@/routes/routes.config"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const mainItems = routesConfig
    .filter(route => route.showInSidebar && route.category === 'main')
    .map(route => ({
      title: route.title,
      url: route.path,
      icon: route.icon ? <route.icon /> : undefined
    }));

  const documentItems = routesConfig
    .filter(route => route.showInSidebar && route.category === 'documents')
    .map(route => ({
      name: route.title,
      url: route.path,
      icon: route.icon ? <route.icon /> : undefined
    }));

  const secondaryItems = routesConfig
    .filter(route => route.showInSidebar && route.category === 'secondary')
    .map(route => ({
      title: route.title,
      url: route.path,
      icon: route.icon ? <route.icon /> : undefined
    }));

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <CommandIcon className="size-5!" />
                <span className="text-base font-semibold">Acme Inc.</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={mainItems} />
        <NavDocuments items={documentItems} />
        <NavSecondary items={secondaryItems} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
