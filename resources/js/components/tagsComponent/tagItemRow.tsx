import {
    HelpCircle,
    Trash2
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import InlineEdit from '@/components/ui/inline-edit';
import ColorSelector, { DEFAULT_PRESET_COLORS } from '@/components/ui/color-selector';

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

    return (
        <div className="group flex items-center justify-between px-6 py-3 hover:bg-crm-hover-table-selection transition-colors">
            <div className="flex items-center gap-4 relative">
                {/* Color Picker */}
                <ColorSelector
                    selectedColor={item.color}
                    onSelect={(color) => onUpdateColor(item.id, color)}
                    side="bottom"
                    align="center"
                    colors={DEFAULT_PRESET_COLORS}
                />

                {/* Name Edit */}
                <InlineEdit
                    value={item.name}
                    onSave={(val) => onUpdateName(item.id, val)}
                    className="text-xs font-medium text-crm-grey-h2"
                />
            </div>

            {/* ACTIONS ITEM */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                    <Switch
                        checked={item.is_active}
                        onCheckedChange={(checked) => onToggleActive(item.id, checked)}
                        className="data-[state=checked]:bg-crm-success-500 scale-90"
                    />
                    <span className="text-xs text-crm-grey-muted-text w-12">{item.is_active ? 'Active' : 'Inactive'}</span>

                    {/* NEW CONTAINER: Combine Help & Trash to appear together */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        {/* DELETE ITEM ICON */}
                        <TooltipProvider>
                            <Tooltip delayDuration={300}>
                                <TooltipTrigger asChild>
                                    <button
                                        onClick={() => onDelete(item.id, item.name)}
                                        className="h-8 w-8 flex items-center justify-center text-crm-grey-muted-text hover:text-crm-danger-600 hover:bg-crm-danger-50 rounded-md transition-colors"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Delete Item</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        {/* Help Icon with Tooltip */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <HelpCircle className="size-4 text-crm-grey-muted-text cursor-default hover:text-crm-grey-h2 transition-colors" />
                                </TooltipTrigger>
                                <TooltipContent>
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
