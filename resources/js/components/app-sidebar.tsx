import { footerNavItems, mainNavItems } from '@/components/nav-config';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { useState } from "react";
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarInput,
    SidebarTrigger,
} from "@/components/ui/sidebar";

import {
    Select,
    SelectTrigger,
    SelectItem,
    SelectContent
} from "@/components/ui/select";

import type { NavItem, NavGroup } from "@/types/index";

import { IconAssets } from "@/components/icon-assets";

import { dashboard } from "@/routes";
import partners from "@/routes/partners";
import products from "@/routes/products";
import workflows from "@/routes/workflows";
import companys from "@/routes/companys";
import clients from "@/routes/clients";

type ModuleMenus = Record<string, (NavItem | NavGroup)[]>;

const SIDEBAR_MODULES: ModuleMenus = {
    CRM: [
        { title: "Dashboard", href: dashboard(), icon: () => <IconAssets name="dashboard-square-add" /> },
        { title: "Office Check-In", href: "#", icon: () => <IconAssets name="Office Check in" /> },
        { title: "Enquiries", href: "#", icon: () => <IconAssets name="Enquiries" /> },
        { title: "Clients", href: clients.index().url, icon: () => <IconAssets name="Clients" /> },
        { title: "Services", href: "#", icon: () => <IconAssets name="Services" /> },
        { title: "Partners", href: partners.index().url, icon: () => <IconAssets name="Partners" /> },
        { title: "Products", href: products.index().url, icon: () => <IconAssets name="Products" /> },
        { title: "Applications", href: "#", icon: () => <IconAssets name="applications" /> },
        { title: "Tasks", href: "#", icon: () => <IconAssets name="Tasks" /> },

        {
            title: "Accounts",
            icon: () => <IconAssets name="Accounts" />,
            items: [
                { title: "Invoice", href: "#" },
                { title: "Payments", href: "#" },
            ],
        },

        {
            title: "Team",
            icon: () => <IconAssets name="Team" />,
            items: [
                { title: "Users", href: "#" },
                { title: "Permissions", href: "#" },
            ],
        },
    ],

    Settings: [
        { title: "Company", href: companys.index().url, icon: () => <IconAssets name="Company" /> },
        { title: "Manage Tags", href: "#", icon: () => <IconAssets name="Manage Tags" /> },
        { title: "Workflows", href: workflows.index().url, icon: () => <IconAssets name="Workflow" /> },
        { title: "Templates", href: "#", icon: () => <IconAssets name="Templates" /> },
        { title: "Email", href: "#", icon: () => <IconAssets name="mail-setting" /> },
        { title: "Subscription", href: "#", icon: () => <IconAssets name="Quotation" /> },
        { title: "Import Files", href: "#", icon: () => <IconAssets name="Import" /> },
        { title: "Custom Fields", href: "#", icon: () => <IconAssets name="Custom Fields" /> },
        { title: "Advanced Automation", href: "#", icon: () => <IconAssets name="Automation" /> },
        { title: "API & Integrations", href: "#", icon: () => <IconAssets name="api" /> },
    ],
};

export function AppSidebar() {
    const [module, setModule] = useState<keyof ModuleMenus>("CRM");

    return (
        <Sidebar collapsible="icon" variant="inset">

            {/* SIDEBAR HEADER */}
            <SidebarHeader className="px-2 py-2 flex flex-col gap-3">

                {/* TOP ROW */}
                <div className="flex items-center justify-between w-full">

                    {/* UNIVERSAL DROPDOWN (EXPANDED + COLLAPSED) */}
                    <Select value={module} onValueChange={(v: any) => setModule(v)}>
                        <SelectTrigger
                            className="
                                h-6 w-full px-2 text-xs bg-transparent border-none shadow-none
                                hover:bg-gray-100 rounded flex items-center gap-1

                                group-data-[state=collapsed]:justify-center
                                group-data-[state=collapsed]:px-1
                            "
                        >
                            {/* TEXT — RESPONSIVE */}
                            <span
                                className="
                                    text-xs font-semibold truncate
                                    group-data-[state=open]:max-w-[70px]
                                    group-data-[state=open]:block

                                    group-data-[state=collapsed]:text-[11px]
                                    group-data-[state=collapsed]:text-center
                                    group-data-[state=collapsed]:max-w-[35px]
                                    group-data-[state=collapsed]:uppercase
                                "
                            >
                                {module.slice(0, 3)}
                            </span>

                        </SelectTrigger>

                        <SelectContent>
                            {Object.keys(SIDEBAR_MODULES).map((key) => (
                                <SelectItem key={key} value={key} className="text-xs">
                                    {key}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* TOGGLE */}
                    <SidebarTrigger className="p-1 ml-1 rounded hover:bg-gray-100 transition">
                        <IconAssets
                            name="chevron-left"
                            className="
                                w-3 h-3
                                group-data-[state=open]:block
                                group-data-[state=collapsed]:hidden
                            "
                        />
                        <IconAssets
                            name="chevron-right"
                            className="
                                w-3 h-3
                                group-data-[state=open]:hidden
                                group-data-[state=collapsed]:block
                            "
                        />
                    </SidebarTrigger>

                </div>

                {/* SEARCH — RESPONSIVE */}
                <div className="relative w-full mt-1">

                    {/* ICON */}
                    <IconAssets
                        name="Search"
                        className="
                            absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400
                            group-data-[state=collapsed]:left-1/2
                            group-data-[state=collapsed]:-translate-x-1/2
                        "
                    />

                    {/* SEARCH INPUT */}
                    <SidebarInput
                        placeholder="Search..."
                        className="
                            h-9 w-full pl-10 text-xs rounded-lg border border-gray-200 bg-white

                            /* Collapsed mode adjustments */
                            group-data-[state=collapsed]:h-7
                            group-data-[state=collapsed]:pl-8
                            group-data-[state=collapsed]:rounded-md
                            group-data-[state=collapsed]:text-transparent
                            group-data-[state=collapsed]:placeholder-transparent
                        "
                    />
                </div>

            </SidebarHeader>

            {/* MAIN SIDEBAR MENU */}
            <SidebarContent>
                <SidebarGroup>
                    <NavMain items={SIDEBAR_MODULES[module]} />
                </SidebarGroup>
            </SidebarContent>

            {/* FOOTER */}
            <SidebarFooter className="mt-auto border-t border-gray-200 pt-3">
                <NavFooter
                    items={[
                        { title: "Roadmap", href: "#", icon: () => <IconAssets name="Roadmap" /> },
                        { title: "Change Log", href: "#", icon: () => <IconAssets name="Log" /> },
                        { title: "Nipuna Support", href: "#", icon: () => <IconAssets name="Reports" /> },
                    ]}
                />
            </SidebarFooter>

        </Sidebar>
    );
}
