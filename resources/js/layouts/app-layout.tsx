import { AppSidebar } from '@/components/app-sidebar';
import { Breadcrumbs } from '@/components/breadcrumbs';
import Navbar from '@/components/navbar';
import {
    SidebarInset,
    SidebarProvider,
    useSidebar,
} from '@/components/ui/sidebar';
import { BreadcrumbItem } from '@/types/index';
import { ReactNode, useEffect, useState } from 'react';
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import { ConfirmationProvider } from '@/contexts/ConfirmationContext';
import { NotificationProvider } from '@/contexts/NotificationContext';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs: BreadcrumbItem[];
}

function LayoutContent({ children, breadcrumbs }: AppLayoutProps) {
    const { state } = useSidebar();

    return (
        <div className="flex flex-1 bg-gray-200">
            {/* === SIDEBAR === */}
            <div className="fixed top-[64px] h-[calc(100vh-64px)]">
                <AppSidebar />
            </div>

            {/* === MAIN CONTENT === */}
            <SidebarInset
                className={`flex-1 min-w-0 transition-all duration-300 ${state === 'expanded' ? 'ml-[220px]' : 'ml-[55px]'} `}>
                <div className="p-6">
                    <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
                </div>
                {children}
            </SidebarInset>
        </div>
    );
}

export default function AppLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        // sidebar provider
        <SidebarProvider defaultOpen={true}>
            <NotificationProvider>
                <ConfirmationProvider>
                    <div className="flex min-h-screen w-full flex-col bg-gray-200">

                        {/* === FIXED NAVBAR === */}
                        <div className="fixed top-0 left-0 z-20 w-full border-b bg-white ">
                            <Navbar />
                        </div>

                        {/* === LAYOUT CONTENT === */}
                        <LayoutContent breadcrumbs={breadcrumbs}>
                            {children}
                        </LayoutContent>
                    </div>
                </ConfirmationProvider>
            </NotificationProvider>
        </SidebarProvider>
    );
}
