import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

// ===============================
// User / Authentication
// ===============================
export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    office_branch_id?: number;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Auth {
    user: User;
}

// ===============================
// Shared Data (Inertia)
// ===============================
export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

// ===============================
// Breadcrumb
// ===============================
export interface BreadcrumbItem {
    title: string;
    href: string;
}

// ===============================
// Navigation Types
// ===============================
export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: (() => JSX.Element) | LucideIcon | null;
    activeIcon?: (() => JSX.Element) | LucideIcon | null;
    isActive?: boolean;
}

export interface NavGroup {
    title: string;
    icon?: (() => JSX.Element) | LucideIcon | null;
    items: NavItem[];
}

export { }; // Ensure it's treated as a module

declare global {
    var route: (name?: string, params?: unknown, absolute?: boolean) => string;
}
