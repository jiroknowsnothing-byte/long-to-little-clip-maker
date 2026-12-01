import { Link, useRouterState } from "@tanstack/react-router";
import { Film, LayoutDashboard, PlusCircle, Settings, Clapperboard } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Logo, LogoMark } from "./Logo";

const items = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Create Clips", url: "/dashboard/create", icon: PlusCircle },
  { title: "Results", url: "/dashboard/results", icon: Clapperboard },
  { title: "My Clips", url: "/dashboard/clips", icon: Film },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">{collapsed ? <LogoMark /> : <Logo />}</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={path === item.url || path === item.url + "/"} tooltip={item.title}>
                    <Link to={item.url}><item.icon /><span>{item.title}</span></Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="p-4">
          <div className="glass rounded-xl p-4 text-xs">
            <p className="font-medium">Free plan</p>
            <p className="mt-1 text-muted-foreground">Unlimited · processed on your device</p>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
