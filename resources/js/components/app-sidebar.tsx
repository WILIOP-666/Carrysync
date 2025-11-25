import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard} from '@/routes';
import  partners  from '@/routes/partners';
import { type NavItem, NavGroup } from '@/types';
import { Link } from '@inertiajs/react';
import {
    BookOpen, Folder, LayoutGrid, Newspaper, Building2, PackageSearch, FileUser,
    Quote, CircleDollarSign, UsersRound, ClipboardCheck, ChartPie, AlarmClockCheck, FileChartColumn, Workflow
} from 'lucide-react';
import AppLogo from './app-logo';
import products from '@/routes/products';
import workflows from '@/routes/workflows';

const mainNavItems: (NavItem | NavGroup)[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Office Check-In',
        href: '#',
        icon: AlarmClockCheck,
    },
    {
        title: 'Enquiries',
        href: '#',
        icon: FileChartColumn,
    },
    {
        title: 'Services',
        href: '#',
        icon: Newspaper,
    },
    {
        title: 'Partners',
        href: partners.index().url,
        icon: Building2,
    },
    {
        title: 'Products',
        href: products.index().url,
        icon: PackageSearch,
    },
    {
        title: 'Workflow',
        href: workflows.index().url,
        icon: Workflow,
    },
    {
        title: 'Applications',
        href: '#',
        icon: FileUser,
    },
    {
        title: 'Quotation',
        href: '#',
        icon: Quote,
    },
    {
        title: 'Accounts',
        icon: CircleDollarSign,
        items: [
            {
                title: 'Invoice',
                href: '#',
            },
            {
                title: 'Payments',
                href: '#',
            },
            {
                title: 'Group Invoice',
                href: '#',
            },
            {
                title: 'Invoice Schedule',
                href: '#',
            },
            {
                title: 'Income Sharing',
                href: '#',
            },
        ],
    },
    {
        title: 'Team',
        icon: UsersRound,
        items: [
            {
                title: 'Users',
                href: '#',
            },
            {
                title: 'Permissions',
                href: '#',
            },
        ],
    },
    {
        title: 'Agents',
        href: '#',
        icon: LayoutGrid,
    },
    {
        title: 'Tasks',
        href: '#',
        icon: ClipboardCheck,
    },
    {
        title: 'Reports',
        icon: ChartPie,
        items: [
            {
                title: 'Users',
                href: '#',
                icon: BookOpen,
            },
            {
                title: 'Projects',
                href: '#',
                icon: LayoutGrid,
            },
            {
                title: 'Reports',
                href: '#',
                icon: Folder,
            },
        ],
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
