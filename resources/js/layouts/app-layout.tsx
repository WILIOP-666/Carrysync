import { ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { BreadcrumbItem } from "@/types/index";
import Navbar from "@/components/navbar";
import {Breadcrumbs} from "@/components/breadcrumbs";

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs  }: AppLayoutProps) {

    return (
        <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen w-full flex-col">
                <div className="fixed top-0 left-0 w-full z-20 bg-white border-b shadow-sm h-[64px]">
                    <Navbar />
                </div>
                <div className="h-16" />
                <div className="flex flex-1 h-[calc(100vh-64px)]">
                    <div className="fixed top-16 h-[calc(100vh-64px)]">
                        <AppSidebar />
                    </div>
                    <SidebarInset className="flex-1 ml-[260px] overflow-hidden">
                        <div className="p-6">
                            <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
                        </div>
                        {children}
                    </SidebarInset>
                </div>
            </div>
        </SidebarProvider>
    );
}
