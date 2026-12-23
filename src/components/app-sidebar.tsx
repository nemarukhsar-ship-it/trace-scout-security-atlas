import { Link, useRouterState } from "@tanstack/react-router";
import { Clock, FileText, LayoutDashboard, Settings, Sparkles, Upload } from "lucide-react";

import { LogoMark } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { title: "Overview", url: "/", icon: LayoutDashboard },
  { title: "Upload Logs", url: "/upload", icon: Upload },
  { title: "Attack Timeline", url: "/timeline", icon: Clock },
  { title: "AI Summary & Fixes", url: "/summary", icon: Sparkles },
  { title: "Reports History", url: "/reports", icon: FileText },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
        <Link to="/" className="flex items-center gap-2.5" aria-label="TraceOS overview">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/30">
            <LogoMark className="size-5" />
          </span>
          {!collapsed && (
            <span className="text-base font-semibold tracking-tight text-foreground">
              Trace<span className="text-primary">OS</span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-9 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                    >
                      <Link to={item.url} onClick={() => setOpenMobile(false)}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="border-t border-sidebar-border p-3">
          <div className="rounded-lg border border-sidebar-border bg-background/40 p-3">
            <p className="text-xs font-medium text-foreground">Demo mode</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Results shown come from a sample attack dataset.
            </p>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
