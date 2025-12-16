import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

export default function SortableStageItem({
    id,
    workflow_name,
    isWin,
    onNameChange,
    onToggleWin,
}: {
    id: number;
    workflow_name: string;
    isWin: boolean;
    onNameChange: (name: string) => void;
    onToggleWin: (val: boolean) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex items-center gap-3 rounded-md border bg-neutral-50 p-3"
        >
            {/* Drag handle */}
            <div
                {...attributes}
                {...listeners}
                className="cursor-grab p-1 text-gray-400 hover:text-gray-600"
            >
                <GripVertical size={16} />
            </div>

            {/* Stage name */}
            <Input
                value={workflow_name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Stage name"
                className="text-xs"
            />

            {/* Win stage toggle */}
            <div className="ml-auto flex items-center gap-2">
                <Switch checked={isWin} onCheckedChange={onToggleWin} />
                <span className="text-xs text-gray-600">Win Stage</span>
            </div>
        </div>
    );
}
