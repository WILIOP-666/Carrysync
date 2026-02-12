import { cn, isSameUrl } from '@/lib/utils';
import { usePage } from '@inertiajs/react';
import {
    Building2,
    Users,
    Tag,
    Workflow,
    Wrench,
    FileText,
    UserCircle,
    Mail,
    CreditCard,
    Download,
    Settings,
    Puzzle,
    Cable,
} from 'lucide-react';
import { IconAssets } from '@/components/icon-assets';
import { Link } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';

interface SettingsNavItem {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const ServiceIcon = ({ className }: { className?: string }) => (
    <IconAssets name="service" className={className} />
);

const settingsNavItems: SettingsNavItem[] = [
    {
        title: 'Company',
        href: '/settings/company',
        icon: Building2,
    },
    {
        title: 'Users',
        href: '/settings/users',
        icon: Users,
    },
    {
        title: 'Manage Tags',
        href: '/settings/tags',
        icon: Tag,
    },
    {
        title: 'Workflows',
        href: '/settings/workflows',
        icon: Workflow,
    },
    {
        title: 'Services',
        href: '/settings/services',
        icon: ServiceIcon,
    },
    {
        title: 'Templates',
        href: '/settings/templates',
        icon: FileText,
    },
    {
        title: 'Accounts',
        href: '/settings/accounts',
        icon: UserCircle,
    },
    {
        title: 'Email',
        href: '/settings/email',
        icon: Mail,
    },
    {
        title: 'Subscription',
        href: '/settings/subscription',
        icon: CreditCard,
    },
    {
        title: 'Import Files',
        href: '/settings/import',
        icon: Download,
    },
    {
        title: 'Custom Fields',
        href: '/settings/custom-fields',
        icon: Settings,
    },
    {
        title: 'Advanced Autom...',
        href: '/settings/automation',
        icon: Puzzle,
    },
    {
        title: 'API & Integrations',
        href: '/settings/integrations',
        icon: Cable,
    },
];

export function SettingsSidebar() {
    const page = usePage();

    return (
        <aside className="fixed left-0 top-14 flex h-[calc(100vh-3.5rem)] w-64 flex-col border-r mt-2 rounded-md bg-background z-10">
            <div className="flex h-14 items-center border-b px-4">
                <h2 className="text-sm font-semibold">Setting</h2>
            </div>

            <div className="p-3">
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search"
                        className="h-9 pl-9 text-sm"
                    />
                </div>
            </div>

            <nav className="flex-1 space-y-0.5 overflow-auto px-2 pb-4">
                {settingsNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = isSameUrl(page.url, item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted',
                                isActive && 'bg-muted font-medium',
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <Icon className="size-4 shrink-0 text-muted-foreground" />
                                <span>{item.title}</span>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-6 opacity-0 group-hover:opacity-100"
                                onClick={(e) => e.preventDefault()}
                            >
                                <MoreHorizontal className="size-4" />
                            </Button>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
