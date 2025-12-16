import type { NavItem } from "@/types/index";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar";
import { resolveUrl } from "@/lib/utils";

export function NavFooter({ items }: { items: NavItem[] }) {
    return (
        <SidebarGroup className="px-2">
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item: NavItem) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton asChild className="text-gray-500 hover:text-gray-900">
                                <a href={resolveUrl(item.href)} target="_blank" rel="noopener noreferrer">
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
