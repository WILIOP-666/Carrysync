import {
    Check,
    HelpCircle,
    Trash2
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import InlineEdit from './inlineEdit';
import { useState } from 'react';

// NOTE: Duplicated temporarily, ideally should be shared
const PRESET_COLORS = [
    '#101828', // Dark (Default)
    '#6363AE', // Purple
    '#F79009', // Orange
    '#079455', // Green
    '#FF452C', // Red
];

interface TagItemRowProps {
    item: any; // Ideally this should be a proper type from types.ts
    onUpdateName: (id: number, name: string) => void;
    onUpdateColor: (id: number, color: string) => void;
    onToggleActive: (id: number, isActive: boolean) => void;
    onDelete: (id: number, name: string) => void;
}

export default function TagItemRow({
    item,
    onUpdateName,
    onUpdateColor,
    onToggleActive,
    onDelete
}: TagItemRowProps) {
    const [editingColorId, setEditingColorId] = useState<number | null>(null);

    return (
        <div className="group flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-4 relative">
                {/* Color Picker */}
                <Popover
                    open={editingColorId === item.id}
                    onOpenChange={(isOpen) => setEditingColorId(isOpen ? item.id : null)}
                >
                    <PopoverTrigger asChild>
                        <button
                            className="size-5 rounded-full shadow-sm ring-1 ring-inset ring-black/5 hover:scale-110 transition-transform block"
                            style={{ backgroundColor: item.color }}
                            title="Change Color"
                        />
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2" align="start">
                        <div className="flex gap-2">
                            {PRESET_COLORS.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => {
                                        onUpdateColor(item.id, color);
                                        setEditingColorId(null);
                                    }}
                                    className="size-6 rounded-full shadow-sm ring-1 ring-inset ring-black/5 hover:scale-110 transition-transform flex items-center justify-center"
                                    style={{ backgroundColor: color }}
                                >
                                    {item.color === color && <Check className="size-3 text-white stroke-[3]" />}
                                </button>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Name Edit */}
                <InlineEdit
                    value={item.name}
                    onSave={(val) => onUpdateName(item.id, val)}
                    className="text-sm font-medium text-gray-700"
                />
            </div>

            {/* ACTIONS ITEM */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                    <Switch
                        checked={item.is_active}
                        onCheckedChange={(checked) => onToggleActive(item.id, checked)}
                        className="data-[state=checked]:bg-green-500 scale-90"
                    />
                    <span className="text-sm text-gray-500 w-12">{item.is_active ? 'Active' : 'Inactive'}</span>

                    {/* CONTAINER BARU: Gabung Help & Trash agar muncul bersamaan */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        {/* DELETE ITEM ICON */}
                        <button
                            onClick={() => onDelete(item.id, item.name)}
                            className="h-8 w-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete Item"
                        >
                            <Trash2 className="size-4" />
                        </button>

                        {/* Help Icon with Tooltip */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <HelpCircle className="size-4 text-gray-400 cursor-default hover:text-gray-600 transition-colors" />
                                </TooltipTrigger>
                                <TooltipContent showArrow={false} className="bg-gray-800 text-white text-xs border-none shadow-md">
                                    <p>{item.is_active ? 'Item is Active' : 'Item is Inactive'}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>

                </div>
            </div>
        </div>
    );
}
