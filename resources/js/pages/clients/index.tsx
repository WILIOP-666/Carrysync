import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import  clients  from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Clients',
        href: clients.index().url,
    },
];

export default function Index() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clients" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <h1>Clients</h1>
                <Link href={clients.create().url}><Button>Add</Button></Link>
                <Link href={clients.show().url}><Button>show</Button></Link>

                
            </div>
        </AppLayout>
    );
}
