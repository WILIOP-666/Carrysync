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
import { usePage } from '@inertiajs/react';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs: BreadcrumbItem[];
}

function LayoutContent({ children, breadcrumbs }: AppLayoutProps) {
    const { state } = useSidebar();

    return (
        <div className="flex flex-1 overflow-hidden bg-gray-200">
            {/* === SIDEBAR === */}
            <div className="fixed top-[64px] h-[calc(100vh-64px)]">
                <AppSidebar />
            </div>

            {/* === MAIN CONTENT === */}
            <SidebarInset
                className={`flex-1 transition-all duration-300 ${state === 'expanded' ? 'ml-[260px]' : 'ml-[80px]'} `}
            >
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
    const { flash } = usePage<any>().props;
    const [notification, setNotification] = useState<NotificationState | null>(null);

    useEffect(() => {
        if (flash.success) {
            setNotification({ type: 'success', message: flash.success });
            const timer = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(timer);
        } else if (flash.error) {
            setNotification({ type: 'error', message: flash.error });
            const timer = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    return (
        <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen w-full flex-col bg-gray-200">
                <BannerNotification
                    notification={notification}
                    onClose={() => setNotification(null)}
                />

                {/* === FIXED NAVBAR === */}
                <div className="fixed top-0 left-0 z-20 w-full border-b bg-white ">
                    <Navbar />
                </div>

                {/* Spacer supaya konten gak ketutup navbar */}
                <div className="    h-6" />

                {/* === LAYOUT CONTENT === */}
                <LayoutContent breadcrumbs={breadcrumbs}>
                    {children}
                </LayoutContent>
            </div>
        </SidebarProvider>
    );
}
