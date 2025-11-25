import { Breadcrumbs } from '@/components/breadcrumbs';
import AppLogo from '@/components/app-logo';
import { Icon } from '@/components/icon';
import { footerNavItems, mainNavItems } from '@/components/nav-config';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { cn, isSameUrl, resolveUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { type BreadcrumbItem, type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Sun, Plus, Bell, Mail, Settings, ChevronDown, Search, LayoutGrid } from 'lucide-react';
import AppLogoNav from './app-logo-nav';

const navigationItems = mainNavItems.filter(
    (item): item is NavItem => 'href' in item,
);

interface AppTopbarProps {
    breadcrumbs?: BreadcrumbItem[];
}

export function AppTopbar({ breadcrumbs = [] }: AppTopbarProps) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-sidebar-border/70 bg-background backdrop-blur-sm">
            <div className="flex h-14 items-center gap-3 px-4 md:px-6">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 shrink-0"
                >
                    <LayoutGrid className="size-5" />
                    <span className="sr-only">Menu</span>
                </Button>
                <Link
                    href={dashboard()}
                    prefetch
                    className="flex items-center gap-2"
                >
                    <AppLogoNav />
                </Link>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                >
                    <ChevronDown className="size-4 opacity-60" />
                    <span className="sr-only">Dropdown</span>
                </Button>

                {/* <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">
                    {navigationItems.map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            prefetch
                            className={cn(
                                'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                                isSameUrl(page.url, item.href) &&
                                    'bg-muted text-foreground shadow-sm',
                            )}
                        >
                            {item.icon && <Icon iconNode={item.icon} />}
                            <span className="whitespace-nowrap">{item.title}</span>
                        </Link>
                    ))}
                </nav> */}
                <div className="">
                    <SidebarTrigger className="md:hidden" />
                </div>
                <div className="ml-auto flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Plus className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Add</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Bell className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Notifications</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Mail className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Mail</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Settings className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Settings</span>
                    </Button>
                    <div className="h-6 w-px bg-border mx-1" />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Sun className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Theme</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group h-9 w-9"
                    >
                        <Search className="size-4 opacity-80 group-hover:opacity-100" />
                        <span className="sr-only">Search</span>
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="h-10 gap-2 rounded-full pl-1 pr-2"
                            >
                                <Avatar className="size-8 overflow-hidden rounded-full">
                                    <AvatarImage
                                        src={auth.user.avatar}
                                        alt={auth.user.name}
                                    />
                                    <AvatarFallback className="rounded-full bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                                        {getInitials(auth.user.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <ChevronDown className="size-4 opacity-60" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            {/* {breadcrumbs.length > 0 && (
                <div className="flex h-10 items-center border-t border-sidebar-border/60 px-4 text-sm text-muted-foreground md:px-6">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            )} */}
        </header>
    );
}
