import { NavMain } from '@/components/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarHeader,
    SidebarInput,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '@/components/ui/select';

import { IconAssets } from '@/components/icon-assets';
import { dashboard } from '@/routes';
import applications from '@/routes/applications';
import clients from '@/routes/clients';
import companys from '@/routes/companys';
import manageEmail from '@/routes/manage-email';
import partners from '@/routes/partners';
import products from '@/routes/products';
import role from '@/routes/roles';
import tasks from '@/routes/tasks';
import users from '@/routes/users';
import workflows from '@/routes/workflows';
import tags from '@/routes/tags';
import serviceSettings from '@/routes/serviceSettings';
import type { NavGroup, NavItem } from '@/types/index';

type ModuleMenus = Record<string, (NavItem | NavGroup)[]>;

const SIDEBAR_MODULES: ModuleMenus = {
    CRM: [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: () => <IconAssets name="dashboard-outline" />,
            activeIcon: () => <IconAssets name="dashboard-square-add" />,
        },
        // {
        //     title: 'Office Check-In',
        //     href: '#',
        //     icon: () => <IconAssets name="Office Check in" />,
        //     activeIcon: () => <IconAssets name="Office Check in" />,
        // },
        // {
        //     title: 'Enquiries',
        //     href: '#',
        //     icon: () => <IconAssets name="Enquiries" />,
        //     activeIcon: () => <IconAssets name="Enquiries" />,
        // },
        {
            title: 'Clients',
            href: clients.index().url,
            icon: () => <IconAssets name="Clients" />,
            activeIcon: () => <IconAssets name="client-bold" />,
        },
        {
            title: 'Services',
            href: '#',
            icon: () => <IconAssets name="Services" />,
            activeIcon: () => <IconAssets name="Services" />,
        },
        {
            title: 'Partners',
            href: partners.index().url,
            icon: () => <IconAssets name="Partners" />,
            activeIcon: () => <IconAssets name="Partners" />,
        },
        {
            title: 'Products',
            href: products.index().url,
            icon: () => <IconAssets name="Products" />,
            activeIcon: () => <IconAssets name="Products" />,
        },
        {
            title: 'Applications',
            href: applications.index().url,
            icon: () => <IconAssets name="application-outline" />,
            activeIcon: () => <IconAssets name="application-bold" />,
        },
        // {
        //     title: 'Quotation',
        //     href: "#",
        //     icon: () => <IconAssets name="Quotation" />,
        //     activeIcon: () => <IconAssets name="Quotation" />,
        // },
        {
            title: 'Accounts',
            icon: () => <IconAssets name="Accounts" />,
            items: [
                { title: 'Invoice', href: '#' },
                { title: 'Payments', href: '#' },
            ],
        },
        {
            title: 'Team',
            icon: () => <IconAssets name="Team" />,
            items: [
                { title: 'Users', href: users.index().url },
                { title: 'Permissions', href: role.index().url },
            ],
        },
        // {
        //     title: 'Agents',
        //     href: "#",
        //     icon: () => <IconAssets name="Agents" />,
        //     activeIcon: () => <IconAssets name="Agents" />,
        // },
        {
            title: 'Tasks',
            href: tasks.index().url,
            icon: () => <IconAssets name="Tasks" />,
            activeIcon: () => <IconAssets name="task-bold" />,
        },
        {
            title: 'Reports',
            icon: () => <IconAssets name="Team" />,
            activeIcon: () => <IconAssets name="team-bold" />,
            items: [
                { title: 'Users', href: "#" },
                { title: 'Permissions', href: "#" },
            ],
        },
    ],

    Settings: [
        {
            title: 'Company',
            href: companys.index().url,
            icon: () => <IconAssets name="Company" />,
            activeIcon: () => <IconAssets name="Company-bold" />,
        },
        {
            title: 'Users',
            href: "#",
            icon: () => <IconAssets name="profile-2user" />,
            activeIcon: () => <IconAssets name="profile-2user" />,
        },
        {
            title: 'Manage Tags',
            href: tags.index().url,
            icon: () => <IconAssets name="Manage Tags" />,
            activeIcon: () => <IconAssets name="Manage Tags-bold" />,
        },
        {
            title: 'Services',
            href: serviceSettings.index().url,
            icon: () => <IconAssets name="service" />,
            activeIcon: () => <IconAssets name="service-bold" />,
        },
        {
            title: 'Workflows',
            href: workflows.index().url,
            icon: () => <IconAssets name="Workflow" />,
            activeIcon: () => <IconAssets name="Workflow-bold" />,
        },
        {
            title: 'Templates',
            href: '/templates',
            icon: () => <IconAssets name="Templates" />,
            activeIcon: () => <IconAssets name="Templates-bold" />,
        },
        {
            title: 'Accounts',
            href: "#",
            icon: () => <IconAssets name="Accounts" />,
            activeIcon: () => <IconAssets name="Accounts" />,
        },
        {
            title: 'Email',
            href: manageEmail.index().url,
            icon: () => <IconAssets name="mail-setting" />,
            activeIcon: () => <IconAssets name="mail-setting" />,
        },
        {
            title: 'Subscription',
            href: '#',
            icon: () => <IconAssets name="Quotation" />,
            activeIcon: () => <IconAssets name="Quotation-bold" />,
        },
        {
            title: 'Import Files',
            href: '#',
            icon: () => <IconAssets name="Import" />,
            activeIcon: () => <IconAssets name="Import" />,
        },
        {
            title: 'Custom Fields',
            href: '#',
            icon: () => <IconAssets name="Custom Fields" />,
            activeIcon: () => <IconAssets name="Custom Fields" />,
        },
        {
            title: 'Advanced Automation',
            href: '#',
            icon: () => <IconAssets name="Automation" />,
            activeIcon: () => <IconAssets name="Automation" />,
        },
        {
            title: 'API & Integrations',
            href: '#',
            icon: () => <IconAssets name="api" />,
            activeIcon: () => <IconAssets name="api" />,
        },
    ],
};

export function AppSidebar() {
    const page = usePage();
    const [module, setModule] = useState<keyof ModuleMenus>('CRM');

    useEffect(() => {
        const currentUrl = page.url;

        const isMatch = (href?: string | any) => {
            if (!href || href === '#') return false;
            try {
                // Determine target path
                const path = href.startsWith('http') ? new URL(href).pathname : href.split('?')[0];

                // Special handling for dashboard/root
                if (path === '/') return currentUrl === '/' || currentUrl === '/dashboard';

                return currentUrl === path || currentUrl.startsWith(`${path}/`) || currentUrl.startsWith(`${path}?`);
            } catch (e) {
                return false;
            }
        };

        const settingsMatch = SIDEBAR_MODULES.Settings.some((item) => {
            if ('items' in item && item.items) {
                return item.items.some((sub) => isMatch(typeof sub.href === 'string' ? sub.href : ''));
            }
            return isMatch(typeof item.href === 'string' ? item.href : '');
        });

        if (settingsMatch) {
            setModule('Settings');
        } else {
            const crmMatch = SIDEBAR_MODULES.CRM.some((item) => {
                if ('items' in item && item.items) {
                    return item.items.some((sub) => isMatch(typeof sub.href === 'string' ? sub.href : ''));
                }
                return isMatch(typeof item.href === 'string' ? item.href : '');
            });
            if (crmMatch) {
                setModule('CRM');
            }
        }
    }, [page.url]);

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-gray-200 bg-white transition-all duration-300"
        >
            {/* === HEADER === */}
            <SidebarHeader className="flex flex-col gap-3 px-2 py-2">
                <Select
                    value={module}
                    onValueChange={(v: any) => setModule(v)}>
                    <SelectTrigger className="flex h-7 w-full items-center justify-between rounded border-none bg-transparent px-2 text-xs font-semibold shadow-none transition-all duration-200 group-data-[state=collapsed]:justify-center group-data-[state=collapsed]:text-[10px] hover:bg-gray-100 [&>svg]:hidden">
                        <span className="group-data-[state=collapsed]:truncate-none truncate text-gray-800 transition-all duration-300">
                            {module}
                        </span>
                    </SelectTrigger>

                    <SelectContent>
                        {Object.keys(SIDEBAR_MODULES).map((key) => (
                            <SelectItem
                                key={key}
                                value={key}
                                className="text-xs">
                                {key}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* === SEARCH === */}
                <div className="relative mt-1 w-full group-data-[state=collapsed]:hidden group-data-[state=expanded]:block ">
                    <IconAssets
                        name="Search"
                        className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400 transition-all duration-200 group-data-[state=collapsed]:left-1/2 group-data-[state=collapsed]:-translate-x-1/2"
                    />
                    <SidebarInput
                        placeholder="Search"
                        className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-10 text-xs transition-all duration-300 group-data-[state=collapsed]:h-8 group-data-[state=collapsed]:w-8 group-data-[state=collapsed]:border-none group-data-[state=collapsed]:bg-transparent group-data-[state=collapsed]:pl-0 group-data-[state=collapsed]:text-transparent group-data-[state=collapsed]:placeholder-transparent"
                    />
                </div>
            </SidebarHeader>



            {/* === MAIN CONTENT === */}
            <SidebarContent className="scrollbar-thin scrollbar-thumb-gray-300/60 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 relative max-h-[calc(100vh-6rem)] overflow-y-auto transition-all duration-300">
                <SidebarGroup>
                    <NavMain
                        items={SIDEBAR_MODULES[module].map((item) =>
                            item.title === '—divider—'
                                ? {
                                    title: '',
                                    href: '#' as any,
                                    icon: () => (
                                        <hr className="my-2 border-gray-200" />
                                    ),
                                } as any
                                : item,
                        )}
                    />

                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}
