import type { NavItem, NavGroup } from "@/types/index";
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from "@/components/ui/collapsible";

import {
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
} from "@/components/ui/sidebar";

import { resolveUrl } from "@/lib/utils";
import { Link, usePage } from "@inertiajs/react";
import { ChevronRight } from "lucide-react";
import { KebabIcon } from "@/components/icon-assets";
import { cn } from "@/lib/utils";

export function NavMain({ items }: { items: (NavItem | NavGroup)[] }) {
    const page = usePage();

    const isGroup = (item: NavItem | NavGroup): item is NavGroup =>
        "items" in item;

    return (
        <SidebarMenu className="mt-2 space-y-1.5">
            {items.map((item: NavItem | NavGroup) => {
                const active = !isGroup(item)
                    ? page.url.startsWith(resolveUrl(item.href))
                    : false;

                // ----------------------------
                // GROUP MENU (with submenu)
                // ----------------------------
                if (isGroup(item)) {
                    return (
                        <SidebarMenuItem key={item.title} className="w-full">
                            <Collapsible
                                className="group/collapsible w-full">
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        className={cn(
                                            "h-9 px-3 py-2 flex items-center justify-between w-full rounded-lg group relative transition-all",
                                            "text-base leading-4 font-medium",
                                            "hover:bg-gray-50",
                                            "data-[state=open]:bg-gray-100 data-[state=open]:border-l-4 data-[state=open]:border-slate-500"
                                        )}>
                                        <div className="flex items-center gap-2">
                                            {item.icon && <item.icon />}
                                            <span className="text-base">{item.title}</span>

                                            {/* CHEVRON placed directly beside text */}
                                            <ChevronRight
                                                className={cn(
                                                    "ml-1 h-4 w-4 text-gray-400 transition-transform duration-200",
                                                    "group-data-[state=open]/collapsible:rotate-90"
                                                )}
                                            />
                                        </div>

                                        {/* Kebab always visible (right-aligned) */}
                                        <span
                                            className={cn(
                                                "flex items-center justify-center w-4 h-4",
                                                "opacity-60 absolute right-3"
                                            )}
                                        >
                                            <KebabIcon />
                                        </span>
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub className="ml-8 border-l pl-3 space-y-1 my-1">
                                        {item.items.map((sub: NavItem) => (
                                            <SidebarMenuSubItem key={sub.title}>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    size="sm"
                                                    isActive={page.url.startsWith(
                                                        resolveUrl(sub.href)
                                                    )}
                                                    className="h-7 px-2 text-sm rounded-md hover:bg-gray-50"
                                                >
                                                    <Link href={sub.href}>
                                                        {sub.title}
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        ))}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </Collapsible>
                        </SidebarMenuItem>
                    );
                }

                // ----------------------------
                // NORMAL MENU (no submenu)
                // ----------------------------
                return (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={active}
                            className={cn(
                                "h-9 px-3 py-2 flex items-center justify-between w-full rounded-lg group relative transition-all",
                                "text-[13px] leading-4 font-medium",
                                "hover:bg-gray-50",
                                active &&
                                    "bg-gray-100 border-l-4 border-slate-500 text-slate-700"
                            )}
                        >
                            <Link href={item.href} className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                    {active
                                        ? (item.activeIcon ? <item.activeIcon /> : item.icon && <item.icon />)
                                        : (item.icon && <item.icon />)
                                    }
                                    <span>{item.title}</span>
                                </div>

                                <span
                                    className={cn(
                                        "flex items-center justify-center w-4 h-4 rounded",
                                        active ? "opacity-100" : "opacity-60"
                                    )}
                                >
                                    <KebabIcon />
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                );
            })}
        </SidebarMenu>
    );
}
