import { IconAssets } from '@/components/icon-assets';
import { useState } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Check } from 'lucide-react';

export type ActionType = 'read' | 'create' | 'update' | 'delete';
export const ACTIONS: ActionType[] = ['read', 'create', 'update', 'delete'];

export interface PermissionGroup {
    id: string | number; // Unique identifier for the group (e.g. 'clients')
    name: string;
    // Map action name to the specific Permission ID (db id)
    actions: {
        read?: string | number;
        create?: string | number;
        update?: string | number;
        delete?: string | number;
    };
}

export interface ModuleData {
    id: string;
    name: string;
    permissions: PermissionGroup[];
}

interface RolePermissionsTableProps {
    headerAction?: React.ReactNode;
    data: ModuleData[];
    selectedIds: (string | number)[];
    onChange: (ids: (string | number)[]) => void;
}

export default function RolePermissionsTable({
    headerAction,
    data,
    selectedIds,
    onChange
}: RolePermissionsTableProps) {
    const [expandedModules, setExpandedModules] = useState<string[]>([]);

    // Helper to toggle expansion
    const toggleModule = (id: string) => {
        setExpandedModules(prev =>
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const expandAll = () => {
        setExpandedModules(data.map(m => m.id));
    };

    const collapseAll = () => {
        setExpandedModules([]);
    };

    // Helper: Check if an ID is selected
    const isSelected = (id?: string | number) => id !== undefined && selectedIds.includes(id);

    // Toggle a single ID
    const toggleId = (id: string | number) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter(i => i !== id));
        } else {
            onChange([...selectedIds, id]);
        }
    };

    // Toggle multiple IDs (e.g. Select All for a module)
    const toggleIds = (ids: (string | number)[], shouldSelect: boolean) => {
        if (shouldSelect) {
            // Add all that aren't already there
            const toAdd = ids.filter(id => !selectedIds.includes(id));
            onChange([...selectedIds, ...toAdd]);
        } else {
            // Remove all
            onChange(selectedIds.filter(i => !ids.includes(i)));
        }
    };

    // --- LOGIC HELPERS ---

    const getModuleIds = (module: ModuleData, action?: ActionType) => {
        const ids: (string | number)[] = [];
        module.permissions.forEach(p => {
            if (action) {
                if (p.actions[action]) ids.push(p.actions[action]!);
            } else {
                Object.values(p.actions).forEach(id => {
                    if (id) ids.push(id);
                });
            }
        });
        return ids;
    };

    const getAllIds = (action?: ActionType) => {
        const ids: (string | number)[] = [];
        data.forEach(m => ids.push(...getModuleIds(m, action)));
        return ids;
    };


    // Module Row Checkbox Logic
    const isModuleActionSelected = (module: ModuleData, action: ActionType) => {
        const ids = getModuleIds(module, action);
        if (ids.length === 0) return false;
        return ids.every(id => isSelected(id));
    };

    const handleModuleActionChange = (module: ModuleData, action: ActionType, checked: boolean) => {
        const ids = getModuleIds(module, action);
        toggleIds(ids, checked);
    };

    // Global Checkbox Logic
    const isGlobalActionSelected = (action: ActionType) => {
        const ids = getAllIds(action);
        if (ids.length === 0) return false;
        return ids.every(id => isSelected(id));
    };

    const handleGlobalActionChange = (action: ActionType, checked: boolean) => {
        const ids = getAllIds(action);
        toggleIds(ids, checked);
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Header with Title and Actions */}
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">
                    Select Permissions
                </h3>
                <div className="flex items-center gap-2">
                    {/* Injected Action (e.g. Add New Module) */}
                    {headerAction}

                    {/* Expand/Collapse Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors">
                                {expandedModules.length === data.length ? 'Expand All' : 'Collapse All'}
                                <IconAssets name="chevron-down" className="w-3.5 h-3.5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem onClick={expandAll} className="cursor-pointer">
                                <span>Expand All</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={collapseAll} className="cursor-pointer">
                                <span>Collapse All</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="border rounded-lg bg-white overflow-hidden shadow-sm">
                {/* Header / Global Control */}
                <div className="p-4 border-b flex justify-between items-start bg-white">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-800 text-base">Nipuna Prabidhik Sewa</h3>
                            <div className="text-gray-400 cursor-help" title="Detailed description">
                                <IconAssets name="img/help-circle" className="w-4 h-4" />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">
                            Enabling these permissions will impact all the hierarchical levels listed below.
                        </p>
                    </div>

                    <div className="flex items-center gap-6">
                        {ACTIONS.map(action => (
                            <label key={action} className="flex items-center gap-2 cursor-pointer">
                                <span className="text-sm font-medium text-gray-600 capitalize">{action}</span>
                                <div className={`w-5 h-5 rounded border flex flex-shrink-0 items-center justify-center transition-all ${isGlobalActionSelected(action) ? 'bg-[#6363AE] border-[#6363AE]' : 'border-gray-300 hover:border-[#6363AE]'
                                    }`}>
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        checked={isGlobalActionSelected(action)}
                                        onChange={(e) => handleGlobalActionChange(action, e.target.checked)}
                                    />
                                    {isGlobalActionSelected(action) && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Modules List */}
                <div className="bg-gray-50/50">
                    {data.map((module) => {
                        const isExpanded = expandedModules.includes(module.id);

                        return (
                            <div key={module.id} className="border-b border-gray-100 last:border-0">
                                {/* Module Row */}
                                <div className="px-4 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded border flex flex-shrink-0 items-center justify-center cursor-pointer transition-all ${
                                            // Simplification: If all perms in module have READ, checked.
                                            isModuleActionSelected(module, 'read') ? 'bg-[#6363AE] border-[#6363AE]' : 'border-gray-300 hover:border-[#6363AE]'
                                            }`}>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                checked={isModuleActionSelected(module, 'read')}
                                                onChange={(e) => handleModuleActionChange(module, 'read', e.target.checked)} // Default to Read
                                            />
                                            {isModuleActionSelected(module, 'read') && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                                        </div>

                                        <div>
                                            <div className="font-semibold text-gray-800">{module.name}</div>
                                            <button
                                                onClick={() => toggleModule(module.id)}
                                                className="text-xs text-blue-600 flex items-center gap-1 hover:underline mt-0.5"
                                            >
                                                {isExpanded ? 'Hide' : 'Show'} {module.permissions.length} Permissions
                                                <IconAssets
                                                    name="chevron-down"
                                                    className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-12 pr-2">
                                        {ACTIONS.map(action => (
                                            <div key={action} className="flex flex-col items-center gap-1 w-12">
                                                <div className="flex flex-col items-center gap-1">
                                                    <span className="text-xs text-gray-500 font-medium mb-1">{action.charAt(0).toUpperCase() + action.slice(1)}</span>
                                                    <div className={`w-6 h-6 rounded-md border-2 flex flex-shrink-0 items-center justify-center transition-all cursor-pointer ${isModuleActionSelected(module, action) ? 'bg-[#6363AE] border-[#6363AE]' : 'border-gray-200 hover:border-[#6363AE]'
                                                        }`}>
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={isModuleActionSelected(module, action)}
                                                            onChange={(e) => handleModuleActionChange(module, action, e.target.checked)}
                                                        />
                                                        {isModuleActionSelected(module, action) && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Features List (Expanded) */}
                                {isExpanded && (
                                    <div className="pl-12 pr-4 pb-4">
                                        <div className="bg-white rounded-b-lg">
                                            {module.permissions.map(perm => (
                                                <div key={perm.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 pr-2">
                                                    <div className="text-sm font-medium text-gray-700">
                                                        {perm.name}
                                                    </div>
                                                    <div className="flex items-center gap-12">
                                                        {ACTIONS.map(action => (
                                                            <div key={action} className="flex justify-center w-12">
                                                                <div className={`w-5 h-5 rounded border flex flex-shrink-0 items-center justify-center cursor-pointer transition-all ${isSelected(perm.actions[action]) ? 'bg-[#6363AE] border-[#6363AE]' : 'border-gray-300 hover:border-[#6363AE]'
                                                                    }`}>
                                                                    {perm.actions[action] ? (
                                                                        <>
                                                                            <input
                                                                                type="checkbox"
                                                                                className="hidden"
                                                                                checked={isSelected(perm.actions[action])}
                                                                                onChange={() => toggleId(perm.actions[action]!)}
                                                                            />
                                                                            {isSelected(perm.actions[action]) && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                                                                        </>
                                                                    ) : (
                                                                        <span className="block w-2 h-0.5 bg-gray-200"></span>
                                                                    )}

                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
