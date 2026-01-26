import {
    Check,
    X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useState, useEffect } from 'react';

// NOTE: Duplicated temporarily. Ideally export from a constants file.
const PRESET_COLORS = [
    '#101828', // Dark (Default)
    '#6363AE', // Purple
    '#F79009', // Orange
    '#079455', // Green
    '#FF452C', // Red
];

interface NewTagFormProps {
    onSave: (name: string, color: string) => void;
    onCancel: () => void;
}

export default function NewTagForm({ onSave, onCancel }: NewTagFormProps) {
    const [newItemName, setNewItemName] = useState("");
    const [newTagColor, setNewTagColor] = useState(PRESET_COLORS[0]);
    const [showColorPicker, setShowColorPicker] = useState(false);

    // Auto focus logic can be handled by autoFocus prop on Input mainly

    const handleSave = () => {
        if (!newItemName.trim()) return;
        onSave(newItemName, newTagColor);
        // Reset local state if needed, though parent likely unmounts this
        setNewItemName("");
        setNewTagColor(PRESET_COLORS[0]);
    };

    return (
        <div className="flex items-center gap-4 px-6 py-3 bg-gray-50/50 animate-in fade-in slide-in-from-top-1 border-t border-gray-100 relative">
            <div className="relative">
                <Popover open={showColorPicker} onOpenChange={setShowColorPicker}>
                    <PopoverTrigger asChild>
                        <button
                            className="size-5 rounded-full shadow-sm ring-1 ring-inset ring-gray-300 hover:ring-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary block"
                            style={{ backgroundColor: newTagColor }}
                        />
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2" align="start" side="top">
                        <div className="flex gap-2">
                            {PRESET_COLORS.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => { setNewTagColor(color); setShowColorPicker(false); }}
                                    className="size-6 rounded-full shadow-sm ring-1 ring-inset ring-black/5 hover:scale-110 transition-transform flex items-center justify-center"
                                    style={{ backgroundColor: color }}
                                >
                                    {newTagColor === color && <Check className="size-3 text-white stroke-[3]" />}
                                </button>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <div className="relative flex-1">
                <Input
                    autoFocus
                    placeholder="Enter Status Name Here (Press Enter)"
                    className="h-9 border-none bg-transparent shadow-none focus-visible:ring-0 px-0 text-sm placeholder:text-gray-400"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave();
                        if (e.key === 'Escape') onCancel();
                    }}
                />
            </div>
            <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors p-1"><X className="size-4" /></button>
        </div>
    );
}
