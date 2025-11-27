import { SettingsSidebar } from '@/components/settings-sidebar';
import { AppShell } from '@/components/app-shell';
import { AppTopbar } from '@/components/app-topbar';
import { type BreadcrumbItem } from '@/types';
import { type PropsWithChildren } from 'react';

export default function SettingsAppLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    return (
        <AppShell variant="sidebar">
            <div className="flex min-h-screen w-full flex-col bg-gray-200">
                <AppTopbar breadcrumbs={breadcrumbs} />
                <div className="flex flex-1">
                    <SettingsSidebar />
                    <main className="flex-1 overflow-auto ml-64">
                        {children}
                    </main>
                </div>
            </div>
        </AppShell>
    );
}
