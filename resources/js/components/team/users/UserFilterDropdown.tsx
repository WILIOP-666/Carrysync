import { IconAssets } from "@/components/icon-assets";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";

interface UserFilterDropdownProps {
    selectedRoles: string[];
    setSelectedRoles: React.Dispatch<React.SetStateAction<string[]>>;
    selectedBranches: string[];
    setSelectedBranches: React.Dispatch<React.SetStateAction<string[]>>;
    selectedStatus: string[];
    setSelectedStatus: React.Dispatch<React.SetStateAction<string[]>>;
    sortedRoles: any[];
    sortedBranches: any[];
    statusOptions: string[];
    badgeStyles: Record<string, string>;
    statusColorMap: Record<string, string>;
}

export default function UserFilterDropdown({
    selectedRoles,
    setSelectedRoles,
    selectedBranches,
    setSelectedBranches,
    selectedStatus,
    setSelectedStatus,
    sortedRoles,
    sortedBranches,
    statusOptions,
    badgeStyles,
    statusColorMap,
}: UserFilterDropdownProps) {
    const filterCount = selectedRoles.length + selectedBranches.length + selectedStatus.length;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className={`border rounded-md py-2 px-3 text-sm flex items-center gap-2 ${filterCount > 0
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'text-gray-600'
                        }`}
                >
                    {filterCount > 0 ? (
                        <span className="flex items-center justify-center bg-indigo-600 text-white text-[10px] w-5 h-5 rounded-full">
                            {filterCount}
                        </span>
                    ) : null}
                    Filter Options
                    <IconAssets name="chevron-down" className="w-4 h-4 opacity-70" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[160px]">
                <DropdownMenuLabel>Filter Users By</DropdownMenuLabel>
                <DropdownMenuSeparator />

                {/* ROLE SUBMENU */}
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>Role</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                        <DropdownMenuLabel>Select Roles</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {sortedRoles.map((role: any) => (
                            <DropdownMenuItem
                                key={role.role_name}
                                onSelect={(e) => {
                                    e.preventDefault();
                                    const checked = selectedRoles.includes(role.role_name);
                                    setSelectedRoles((prev) =>
                                        checked ? prev.filter((r) => r !== role.role_name) : [...prev, role.role_name]
                                    );
                                }}
                                className="flex items-center gap-2 cursor-pointer"
                            >
                                <Checkbox
                                    checked={selectedRoles.includes(role.role_name)}
                                    onCheckedChange={(checked) => {
                                        setSelectedRoles((prev) =>
                                            checked ? [...prev, role.role_name] : prev.filter((r) => r !== role.role_name)
                                        );
                                    }}
                                    className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                                />
                                <span
                                    className={`px-3 py-1 rounded-full text-xs ${badgeStyles[role.color] || "bg-gray-100 text-gray-700"
                                        } w-full text-center block`}
                                >
                                    {role.role_name}
                                </span>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* BRANCH SUBMENU */}
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>Branch</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                        <DropdownMenuLabel>Select Branches</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {sortedBranches.map((branch: any) => (
                            <DropdownMenuItem
                                key={branch.office_name}
                                onSelect={(e) => {
                                    e.preventDefault();
                                    const checked = selectedBranches.includes(branch.office_name);
                                    setSelectedBranches((prev) =>
                                        checked
                                            ? prev.filter((b) => b !== branch.office_name)
                                            : [...prev, branch.office_name]
                                    );
                                }}
                                className="flex items-center gap-2 cursor-pointer"
                            >
                                <Checkbox
                                    checked={selectedBranches.includes(branch.office_name)}
                                    onCheckedChange={(checked) => {
                                        setSelectedBranches((prev) =>
                                            checked
                                                ? [...prev, branch.office_name]
                                                : prev.filter((b) => b !== branch.office_name)
                                        );
                                    }}
                                    className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                                />
                                <span
                                    className={`px-3 py-1 rounded-full text-xs ${badgeStyles[branch.color] || "bg-gray-100 text-gray-700"
                                        } w-full text-center block`}
                                >
                                    {branch.office_name}
                                </span>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* STATUS SUBMENU */}
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>Status</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                        <DropdownMenuLabel>Select Status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {statusOptions.map((status) => {
                            const color = statusColorMap[status] || "gray";
                            return (
                                <DropdownMenuItem
                                    key={status}
                                    onSelect={(e) => {
                                        e.preventDefault();
                                        const checked = selectedStatus.includes(status);
                                        setSelectedStatus((prev) =>
                                            checked ? prev.filter((s) => s !== status) : [...prev, status]
                                        );
                                    }}
                                    className="flex items-center gap-2 cursor-pointer"
                                >
                                    <Checkbox
                                        checked={selectedStatus.includes(status)}
                                        onCheckedChange={(checked) => {
                                            setSelectedStatus((prev) =>
                                                checked ? [...prev, status] : prev.filter((s) => s !== status)
                                            );
                                        }}
                                        className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                                    />
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"
                                            } w-full text-center block`}
                                    >
                                        {status}
                                    </span>
                                </DropdownMenuItem>
                            );
                        })}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>

                {filterCount > 0 && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onSelect={() => {
                                setSelectedRoles([]);
                                setSelectedBranches([]);
                                setSelectedStatus([]);
                            }}
                            className="text-red-600 justify-center font-medium cursor-pointer focus:bg-red-50"
                        >
                            Clear All Filters
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
