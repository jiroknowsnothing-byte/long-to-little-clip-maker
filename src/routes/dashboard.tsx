import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "@/components/cf/AppSidebar";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Video Workspace — ClipForge" },
    { name: "description", content: "Your free local video clipping, AI moments and subtitle workspace." },
    { property: "og:title", content: "Video Workspace — ClipForge" },
    { property: "og:description", content: "Free local video clipping, AI moments and editable subtitles." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="relative flex flex-1 flex-col">
          <div className="pointer-events-none absolute -top-32 right-0 h-80 w-[600px] rounded-full bg-brand opacity-10 blur-3xl" />
          <header className="relative z-10 flex h-14 items-center justify-between border-b px-4 backdrop-blur">
            <SidebarTrigger />
            <Button asChild size="sm" className="bg-brand shadow-glow"><Link to="/dashboard/create"><Plus /> New project</Link></Button>
          </header>
          <main className="relative z-10 flex-1 p-6 md:p-8"><Outlet /></main>
        </div>
      </div>
    </SidebarProvider>
  );
}
