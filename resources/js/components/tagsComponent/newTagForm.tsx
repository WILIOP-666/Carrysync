import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import ColorSelector, { DEFAULT_PRESET_COLORS } from '@/components/ui/color-selector';

interface NewTagFormProps {
    onSave: (name: string, color: string) => void;
    onCancel: () => void;
}

export default function NewTagForm({ onSave, onCancel }: NewTagFormProps) {
    const [newItemName, setNewItemName] = useState("");
    const [newTagColor, setNewTagColor] = useState(DEFAULT_PRESET_COLORS[0]);

    // Auto focus logic can be handled by autoFocus prop on Input mainly

    const handleSave = () => {
        if (!newItemName.trim()) return;
        onSave(newItemName, newTagColor);
        // Reset local state if needed, though parent likely unmounts this
        setNewItemName("");
        setNewTagColor(DEFAULT_PRESET_COLORS[0]);
    };

    return (
        <div className="flex items-center gap-4 px-6 py-3 bg-crm-grey-backdrop animate-in fade-in slide-in-from-top-1 border-t border-crm-stroke-light relative">
            <div className="relative">
                <div className="relative">
                    <ColorSelector
                        selectedColor={newTagColor}
                        onSelect={setNewTagColor}
                        side="bottom"
                        align="center"
                        popoverContentProps={{ avoidCollisions: false }}
                    />
                </div>
            </div>
            <div className="relative flex-1">
                <Input
                    autoFocus
                    placeholder="Enter Status Name Here (Press Enter)"
                    className="h-9 border-none bg-transparent shadow-none focus-visible:ring-0 px-0 text-sm placeholder:text-crm-grey-muted-text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave();
                        if (e.key === 'Escape') onCancel();
                    }}
                />
            </div>
            <button onClick={onCancel} className="text-crm-grey-muted-text hover:text-crm-grey-h1 hover:bg-crm-stroke-light rounded-md transition-colors p-1"><X className="size-4" /></button>
        </div>
    );
}
