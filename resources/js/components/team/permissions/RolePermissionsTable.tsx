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

// --- INTERFACES ---
export interface PermissionGroup {
    id: string | number;
    name: string;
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

    // --- LOGIC HELPERS ---
    const toggleModule = (id: string) => {
        setExpandedModules(prev =>
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const expandAll = () => setExpandedModules(data.map(m => m.id));
    const collapseAll = () => setExpandedModules([]);
    const isSelected = (id?: string | number) => id !== undefined && selectedIds.includes(id);

    const toggleId = (id: string | number) => {
        if (selectedIds.includes(id)) onChange(selectedIds.filter(i => i !== id));
        else onChange([...selectedIds, id]);
    };

    const toggleIds = (ids: (string | number)[], shouldSelect: boolean) => {
        if (shouldSelect) {
            const toAdd = ids.filter(id => !selectedIds.includes(id));
            onChange([...selectedIds, ...toAdd]);
        } else {
            onChange(selectedIds.filter(i => !ids.includes(i)));
        }
    };

    const getModuleIds = (module: ModuleData, action?: ActionType) => {
        const ids: (string | number)[] = [];
        module.permissions.forEach(p => {
            if (action) {
                if (p.actions[action]) ids.push(p.actions[action]!);
            } else {
                Object.values(p.actions).forEach(id => { if (id) ids.push(id); });
            }
        });
        return ids;
    };

    const getAllIds = (action?: ActionType) => {
        const ids: (string | number)[] = [];
        data.forEach(m => ids.push(...getModuleIds(m, action)));
        return ids;
    };

    const isModuleActionSelected = (module: ModuleData, action: ActionType) => {
        const ids = getModuleIds(module, action);
        if (ids.length === 0) return false;
        return ids.every(id => isSelected(id));
    };

    const handleModuleActionChange = (module: ModuleData, action: ActionType, checked: boolean) => {
        const ids = getModuleIds(module, action);
        toggleIds(ids, checked);
    };

    const isGlobalActionSelected = (action: ActionType) => {
        const ids = getAllIds(action);
        if (ids.length === 0) return false;
        return ids.every(id => isSelected(id));
    };

    const handleGlobalActionChange = (action: ActionType, checked: boolean) => {
        const ids = getAllIds(action);
        toggleIds(ids, checked);
    };

    // --- FIXED WIDTH CLASS ---
    // KUNCI KELURUSAN: Menggunakan width pasti (w-24) untuk setiap kolom action
    // Baik di header maupun di body.
    const ACTION_COL_WIDTH = "w-24";

    return (
        <div className="flex flex-col gap-4">
            {/* 1. TOP BAR (Title & Collapse Actions) */}
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-crm-grey-h1">
                    Select Permissions
                </h3>
                <div className="flex items-center gap-2">
                    {headerAction}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-crm-stroke-hard rounded-md text-sm text-crm-grey-h2 hover:bg-crm-grey-backdrop hover:text-crm-grey-h1 transition-colors shadow-sm">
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

            {/* 2. MAIN CONTAINER (White Box with Border) */}
            <div className="bg-white border border-crm-stroke-hard rounded-xl shadow-sm overflow-hidden">

                {/* --- A. HEADER SECTION (Global Control) --- */}
                {/* Fixed alignment: px-10 (40px) matches p-6 (24px) parent + p-4 (16px) inner module card */}
                <div className="py-6 px-10 border-b border-crm-stroke-light flex-shrink-0">
                    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
                        {/* Title & Desc */}
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-bold text-crm-grey-h1 text-lg">Interlace</h3>
                                {/* HELP CIRCLE DI SINI */}
                                <div className="cursor-help" title="Global Permissions Info">
                                    <img
                                        src="/assets/img/help-circle.svg"
                                        alt="Help"
                                        className="w-5 h-5"
                                    />
                                </div>
                            </div>
                            <p className="text-sm text-crm-grey-muted-text">
                                Enabling these permissions will impact all the hierarchical levels listed below.
                            </p>
                        </div>

                        {/* Global Checkboxes (Aligned Right) */}
                        <div className="flex items-center">
                            {ACTIONS.map(action => (
                                <div key={action} className={`${ACTION_COL_WIDTH} flex flex-col items-center gap-3`}>
                                    <span className="text-sm font-medium text-crm-grey-h2 capitalize">
                                        {action}
                                    </span>
                                    <label className={`w-6 h-6 rounded border flex flex-shrink-0 items-center justify-center transition-all cursor-pointer ${isGlobalActionSelected(action)
                                        ? 'bg-crm-primary-normal border-crm-primary-normal'
                                        : 'border-crm-stroke-hard bg-white hover:border-crm-primary-normal'
                                        }`}>
                                        <input
                                            type="checkbox"
                                            className="hidden"
                                            checked={isGlobalActionSelected(action)}
                                            onChange={(e) => handleGlobalActionChange(action, e.target.checked)}
                                        />
                                        {isGlobalActionSelected(action) && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* --- B. MODULE LIST SECTION --- */}
                <div className="p-6 flex flex-col gap-4 bg-white flex-grow">
                    {data.map((module) => {
                        const isExpanded = expandedModules.includes(module.id);
                        // Master Toggle Logic: Active only if ALL permissions in this module are selected
                        const allModuleIds = getModuleIds(module);
                        const isActive = allModuleIds.length > 0 && allModuleIds.every(id => isSelected(id));

                        return (
                            <div
                                key={module.id}
                                // ITEM MODULENYA BERWARNA ABU (bg-gray-50)
                                className="bg-crm-selected-table border border-crm-stroke-hard rounded-lg overflow-hidden transition-all hover:border-crm-primary-normal"
                            >
                                {/* Module Row Header */}
                                <div
                                    className="p-4 flex items-center justify-between cursor-pointer"
                                    onClick={() => toggleModule(module.id)}
                                >
                                    {/* Left: Checkbox + Info */}
                                    <div className="flex items-center gap-4">
                                        {/* Main Toggle (Read) */}
                                        <div
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleIds(allModuleIds, !isActive);
                                            }}
                                            className={`w-6 h-6 rounded border flex flex-shrink-0 items-center justify-center cursor-pointer transition-all ${isActive
                                                ? 'bg-crm-primary-normal border-crm-primary-normal'
                                                : 'border-crm-stroke-hard bg-white hover:border-crm-primary-normal'
                                                }`}
                                        >
                                            {isActive && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                                        </div>

                                        <div>
                                            <div className="font-bold text-crm-grey-h1 text-base">{module.name}</div>
                                            <div
                                                className="text-sm text-crm-blue-normal hover:text-crm-blue-dark-hover flex items-center gap-1 hover:underline mt-1 font-medium"
                                            >
                                                {isExpanded ? 'Hide' : 'Show'} {module.permissions.length} Permissions
                                                <IconAssets
                                                    name="chevron-down"
                                                    className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Module Actions (Aligned with Global Header) */}
                                    <div className="flex items-center">
                                        {ACTIONS.map(action => (
                                            <div key={action} className={`${ACTION_COL_WIDTH} flex justify-center`}>
                                                <div className="flex flex-col items-center gap-2">
                                                    {/* Label kecil di mobile, hidden di desktop agar lurus dengan header */}
                                                    <span className="text-xs text-crm-grey-muted-text xl:hidden capitalize">{action}</span>

                                                    <div
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleModuleActionChange(module, action, !isModuleActionSelected(module, action));
                                                        }}
                                                        className={`w-6 h-6 rounded-md border flex flex-shrink-0 items-center justify-center transition-all cursor-pointer ${isModuleActionSelected(module, action)
                                                            ? 'bg-crm-primary-normal border-crm-primary-normal'
                                                            : 'border-crm-stroke-hard bg-white hover:border-crm-primary-normal'
                                                            }`}>
                                                        {isModuleActionSelected(module, action) && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Expanded Permissions List */}
                                {isExpanded && (
                                    <div className="bg-white border-t border-crm-stroke-hard px-2 pb-4 pt-2">
                                        {module.permissions.map(perm => (
                                            <div key={perm.id} className="flex items-center justify-between py-3 border-b border-crm-stroke-light last:border-0 hover:bg-crm-hover-table-selection rounded px-2 transition-colors">
                                                <div className="text-sm font-medium text-crm-grey-h2 pl-10">
                                                    {perm.name}
                                                </div>
                                                <div className="flex items-center">
                                                    {ACTIONS.map(action => (
                                                        <div key={action} className={`${ACTION_COL_WIDTH} flex justify-center`}>
                                                            <div
                                                                onClick={() => perm.actions[action] && toggleId(perm.actions[action]!)}
                                                                className={`w-5 h-5 rounded border flex flex-shrink-0 items-center justify-center transition-all ${isSelected(perm.actions[action])
                                                                    ? 'bg-crm-primary-normal border-crm-primary-normal cursor-pointer'
                                                                    : perm.actions[action]
                                                                        ? 'border-crm-stroke-hard bg-white hover:border-crm-primary-normal cursor-pointer'
                                                                        : 'border-transparent bg-transparent cursor-default'
                                                                    }`}
                                                            >
                                                                {perm.actions[action] ? (
                                                                    <>
                                                                        {isSelected(perm.actions[action]) && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                                                                    </>
                                                                ) : (
                                                                    <span className="block w-2 h-0.5 bg-crm-stroke-hard rounded-full"></span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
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