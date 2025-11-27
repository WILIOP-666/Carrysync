import { usePage, Link } from "@inertiajs/react";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";

export function NavUser() {
    const { props } = usePage();
    const auth: any = props.auth;

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton asChild className="text-sm">
                    <Link href="/profile">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full">
                                {auth?.user?.name?.[0] || "U"}
                            </div>
                            <span>{auth?.user?.name}</span>
                        </div>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
