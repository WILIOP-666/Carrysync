import { ReactNode } from "react";
import { SidebarProvider, SidebarInset, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { BreadcrumbItem } from "@/types/index";
import Navbar from "@/components/navbar";
import { Breadcrumbs } from "@/components/breadcrumbs";

interface AppLayoutProps {
  children: ReactNode;
  breadcrumbs: BreadcrumbItem[];
}

function LayoutContent({ children, breadcrumbs}: AppLayoutProps) {
  const { state } = useSidebar();

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* === SIDEBAR === */}
      <div className="fixed top-[72px] h-[calc(100vh-72px)]">
        <AppSidebar />
      </div>

      {/* === MAIN CONTENT === */}
      <SidebarInset
        className={`
          flex-1 p-6 transition-all duration-300
          ${state === "expanded" ? "ml-[260px]" : "ml-[80px]"}
        `}
      >
        <div className="p-6">
            <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
        </div>
        {children}
      </SidebarInset>
    </div>
  );
}

export default function AppLayout({ children, breadcrumbs= [] }: AppLayoutProps) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full flex-col">
        {/* === FIXED NAVBAR === */}
        <div className="fixed top-0 left-0 w-full z-20 bg-white border-b shadow-sm h-[64px]">
          <Navbar />
        </div>

        {/* Spacer supaya konten gak ketutup navbar */}
        <div className="h-[64px]" />

        {/* === LAYOUT CONTENT === */}
        <LayoutContent breadcrumbs={breadcrumbs}>{children}</LayoutContent>
      </div>
    </SidebarProvider>
  );
}
