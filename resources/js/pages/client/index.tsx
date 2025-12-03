import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import client from '@/routes/client';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Clients',
        href: client.index().url,
    },
];

export default function ClientIndexPage() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clients" />

            {/* Container utama konten halaman */}
            <div className="flex flex-col gap-6 p-6">

                
            </div>
        </AppLayout>
    );
}
