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
                <div className="h-[64px]" />
                <div className="flex flex-1 overflow-hidden">
                    <div className="fixed top-[72px] h-[calc(100vh-72px)]">
                        <AppSidebar />
                    </div>
                    <SidebarInset className="flex-1 p-6 ml-[260px]">
                        <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
                        {children}
                    </SidebarInset>
                </div>
            </div>
        </SidebarProvider>
    );
}
