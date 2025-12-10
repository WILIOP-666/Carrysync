import { ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { BreadcrumbItem } from "@/types/index";
import Navbar from "@/components/navbar";
import { Breadcrumbs } from "@/components/breadcrumbs";

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs }: AppLayoutProps) {
    return (
        <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen w-full flex-col">
                {/* Fixed Navbar */}
                <div className="fixed top-0 left-0 w-full z-20 bg-white border-b shadow-sm h-[64px]">
                    <Navbar />
                </div>
                
                {/* Spacer for fixed navbar */}
                <div className="h-[64px]" />
                
                {/* Main content area */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Fixed Sidebar */}
                    <div className="fixed top-[72px] h-[calc(100vh-72px)]">
                        <AppSidebar />
                    </div>
                    
                    {/* Main content with margin for sidebar */}
                    <SidebarInset className="flex-1 p-6 ml-[260px] overflow-y-auto">
                        <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
                        {children}
                    </SidebarInset>
                </div>
            </div>
        </SidebarProvider>
    );
}