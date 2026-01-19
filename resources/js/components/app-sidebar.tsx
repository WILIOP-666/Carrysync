import { useState } from "react";
import { NavMain } from "@/components/nav-main";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarInput,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
} from "@/components/ui/select";

import type { NavItem, NavGroup } from "@/types/index";
import { IconAssets } from "@/components/icon-assets";
import { dashboard } from "@/routes";
import partners from "@/routes/partners";
import products from "@/routes/products";
import workflows from "@/routes/workflows";
import companys from "@/routes/companys";
import clients from "@/routes/clients";
import composedEmail from "@/routes/composed-email";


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
    { title: "Email", href: composedEmail.index().url, icon: () => <IconAssets name="mail-setting" /> },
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
    <Sidebar
      collapsible="icon"
      variant="inset"
      className="border-r border-gray-200 bg-white transition-all duration-300"
    >
      {/* === HEADER === */}
    <SidebarHeader className="px-2 py-2 flex flex-col gap-3">
    <div className="relative flex items-center justify-between w-full">
        {/* === DROPDOWN CRM / SETTINGS === */}
        <Select value={module} onValueChange={(v: any) => setModule(v)}>
        <SelectTrigger
            className="
            h-7 w-full px-2 text-xs font-semibold bg-transparent border-none shadow-none
            hover:bg-gray-100 rounded flex items-center justify-between
            transition-all duration-200
            [&>svg]:hidden
            group-data-[state=collapsed]:text-[10px]
            group-data-[state=collapsed]:justify-center
            "
        >
            <span
            className="
                truncate text-gray-800
                transition-all duration-300
                group-data-[state=collapsed]:truncate-none
            "
            >
            {module}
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

        {/* === TOGGLE === */}
        <SidebarTrigger asChild>
        <button
            className={`
            flex items-center justify-center rounded transition-all duration-200
            bg-white text-gray-600 hover:bg-gray-100
            border border-gray-200 shadow-sm
            w-[18px] h-[18px] z-50
            absolute top-[8px] right-[6px]
            group-data-[state=collapsed]:fixed
            group-data-[state=collapsed]:top-[74px]
            group-data-[state=collapsed]:left-[54px]
            `}
        >
            <IconAssets
            name="chevron-left"
            className="
                w-[10px] h-[10px]
                group-data-[state=expanded]:block
                group-data-[state=collapsed]:hidden
            "
            />
            <IconAssets
            name="chevron-right"
            className="
                w-[10px] h-[10px]
                group-data-[state=expanded]:hidden
                group-data-[state=collapsed]:block
            "
            />
        </button>
        </SidebarTrigger>
    </div>

    {/* === SEARCH === */}
    <div className="relative w-full mt-1">
        <IconAssets
        name="Search"
        className="
            absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400
            group-data-[state=collapsed]:left-1/2 group-data-[state=collapsed]:-translate-x-1/2
            transition-all duration-200
        "
        />
        <SidebarInput
        placeholder="Search"
        className="
            h-9 w-full pl-10 text-xs rounded-lg border border-gray-200 bg-white
            transition-all duration-300
            group-data-[state=collapsed]:w-8 group-data-[state=collapsed]:h-8
            group-data-[state=collapsed]:pl-0
            group-data-[state=collapsed]:text-transparent group-data-[state=collapsed]:placeholder-transparent
            group-data-[state=collapsed]:border-none group-data-[state=collapsed]:bg-transparent
        "
        />
    </div>
    </SidebarHeader>

      {/* === MAIN CONTENT === */}
        <SidebarContent
        className="
            relative overflow-y-auto
            max-h-[calc(100vh-6rem)]
            scrollbar-thin
            scrollbar-thumb-gray-300/60
            scrollbar-track-transparent
            hover:scrollbar-thumb-gray-400
            transition-all duration-300
        "
        >
        <SidebarGroup>
            <NavMain
            items={SIDEBAR_MODULES[module].map((item) =>
                item.title === "—divider—"
                ? { title: "", href: "#", icon: () => <hr className="my-2 border-gray-200" /> }
                : item
            )}
            />
        </SidebarGroup>
        </SidebarContent>
    </Sidebar>
  );
}
