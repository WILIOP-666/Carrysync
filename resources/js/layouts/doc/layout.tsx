import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    Layers,
    GitBranch,
    Database,
    Route,
    Code2,
    Component,
    Puzzle,
    Palette,
    BookOpen,
    ArrowLeft,
    Menu,
    X,
    Home,
    Folders,
    GitPullRequest,
    ClipboardCheck,
    Shield,
    Box,
    Users,
    Globe,
    Building2,
    Tag,
    type LucideIcon,
} from 'lucide-react';
import { type PropsWithChildren, useState } from 'react';
import DocSearch from '@/layouts/doc/doc-search';

type DocNavGroup = {
    label: string;
    items: {
        title: string;
        href: string;
        icon: LucideIcon;
    }[];
};

const sidebarNavGroups: DocNavGroup[] = [
    {
        label: 'Getting Started',
        items: [
            { title: 'Introduction', href: '/documentation', icon: Home },
        ],
    },
    {
        label: 'Overview',
        items: [
            { title: 'Architecture', href: '/documentation/architecture', icon: Layers },
            { title: 'Project Structure', href: '/documentation/structure', icon: Folders },
            { title: 'Branch Guideline', href: '/documentation/branch-guideline', icon: GitBranch },
            { title: 'PR Guideline', href: '/documentation/pr-guideline', icon: GitPullRequest },
            { title: 'QA Guideline', href: '/documentation/qa-guideline', icon: ClipboardCheck },
        ],
    },
    {
        label: 'Backend',
        items: [
            { title: 'Data Models', href: '/documentation/data-models', icon: Database },
            { title: 'API & Routes', href: '/documentation/api-routes', icon: Route },
        ],
    },
    {
        label: 'Frontend',
        items: [
            { title: 'Frontend Guide', href: '/documentation/frontend', icon: Code2 },
            { title: 'Component Guide', href: '/documentation/components', icon: Component },
            { title: 'UI Library', href: '/documentation/ui-library', icon: Puzzle },
        ],
    },
    {
        label: 'Design',
        items: [
            { title: 'Style Guide', href: '/documentation/style-guide', icon: Palette },
        ],
    },
    {
        label: 'Feature Guides',
        items: [
            { title: 'Social Authentication', href: '/documentation/social-auth', icon: Shield },
            { title: 'Client Management', href: '/documentation/client-management', icon: Users },
            { title: 'Application Management', href: '/documentation/application-management', icon: Box },
            { title: 'Workflow System', href: '/documentation/workflow-system', icon: BookOpen },
            { title: 'Partners', href: '/documentation/partners', icon: Globe },
            { title: 'Team & Permissions', href: '/documentation/team-permissions', icon: Shield },
            { title: 'Company & Branch', href: '/documentation/company-branch', icon: Building2 },
            { title: 'Manage Tags', href: '/documentation/manage-tags', icon: Tag },
        ],
    },
];

export type TocItem = {
    id: string;
    label: string;
    level?: number;
};

type DocLayoutProps = PropsWithChildren<{
    toc?: TocItem[];
}>;

export default function DocLayout({ children, toc }: DocLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (typeof window === 'undefined') {
        return null;
    }

    const currentPath = window.location.pathname;

    return (
        <div className="flex min-h-screen flex-col bg-white">
            {/* ━━ Top Navbar ━━ */}
            <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/80">
                <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
                    {/* Mobile toggle */}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
                    >
                        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>

                    {/* Logo */}
                    <Link href="/documentation" className="flex items-center gap-2.5 shrink-0">
                        <img src="/Assets/img/app-logo/interlace.png" alt="Logo" className="h-9 w-9 border border-gray-100 rounded-full" />
                        <div className="hidden sm:block">
                            <p className="text-sm font-bold text-gray-800 leading-none">Interlace CRM</p>
                            <p className="text-[10px] text-gray-400 leading-tight">Documentation</p>
                        </div>
                    </Link>

                    {/* Search */}
                    <div className="flex-1 flex justify-center">
                        <div className="w-full max-w-xs">
                            <DocSearch />
                        </div>
                    </div>

                    {/* Back to CRM */}
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 shrink-0"
                    >
                        <ArrowLeft className="h-3 w-3" />
                        <span className="hidden sm:inline">Back to CRM</span>
                    </Link>
                </div>
            </header>

            <div className="flex flex-1">
                {/* ━━ Mobile Sidebar Overlay ━━ */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* ━━ Left Sidebar ━━ */}
                <aside
                    className={cn(
                        'fixed inset-y-14 left-0 z-30 w-60 shrink-0 border-r border-gray-200/60 bg-white transition-transform duration-300 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:translate-x-0',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
                    )}
                >
                    <div className="h-full overflow-y-auto px-4 py-6">
                        <nav className="space-y-5">
                            {sidebarNavGroups.map((group) => (
                                <div key={group.label}>
                                    <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                        {group.label}
                                    </p>
                                    <div className="flex flex-col space-y-0.5">
                                        {group.items.map((item) => {
                                            const isActive = currentPath === item.href;
                                            return (
                                                <Button
                                                    key={item.href}
                                                    size="sm"
                                                    variant="ghost"
                                                    asChild
                                                    className={cn(
                                                        'h-8 w-full justify-start gap-2 px-2 text-xs font-normal text-gray-600 hover:text-[#6363AE] hover:bg-[#6363AE]/5',
                                                        isActive && 'bg-[#6363AE]/10 text-[#6363AE] font-medium',
                                                    )}
                                                >
                                                    <Link
                                                        href={item.href}
                                                        onClick={() => setSidebarOpen(false)}
                                                    >
                                                        <item.icon className="h-3.5 w-3.5 shrink-0" />
                                                        {item.title}
                                                    </Link>
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </nav>
                    </div>
                </aside>

                {/* ━━ Main Content ━━ */}
                <main className="flex-1 overflow-x-hidden">
                    <div className={cn(
                        'mx-auto px-6 py-8 sm:px-8 lg:px-10',
                        toc && toc.length > 0 ? 'max-w-4xl' : 'max-w-5xl',
                    )}>
                        {children}
                    </div>
                </main>

                {/* ━━ Right TOC Sidebar ━━ */}
                {toc && toc.length > 0 && (
                    <aside className="hidden w-52 shrink-0 xl:block">
                        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto px-4 py-8">
                            <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                On this page
                            </p>
                            <nav className="flex flex-col space-y-1">
                                {toc.map((item) => (
                                    <a
                                        key={item.id}
                                        href={`#${item.id}`}
                                        className={cn(
                                            'text-xs text-gray-500 hover:text-[#6363AE] transition-colors py-0.5',
                                            item.level === 2 ? 'pl-3' : '',
                                        )}
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </aside>
                )}
            </div>
        </div>
    );
}
