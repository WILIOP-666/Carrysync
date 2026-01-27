import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check } from 'lucide-react';
import { RefObject } from 'react';

interface CreateTagGroupFormProps {
    isVisible: boolean;
    inputRef: RefObject<HTMLDivElement | null>;
    value: string;
    onChange: (value: string) => void;
    onSave: () => void;
    onCancel: () => void;
}

export default function CreateTagGroupForm({
    isVisible,
    inputRef,
    value,
    onChange,
    onSave,
    onCancel
}: CreateTagGroupFormProps) {
    if (!isVisible) return null;

    return (
        <div ref={inputRef} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <Card className="border border-blue-200 shadow-md bg-white p-0 overflow-hidden ring-2 ring-blue-100">
                <div className="flex items-center justify-between px-6 py-4 bg-white">
                    <div className="flex-1 flex items-center gap-3">
                        <div className="h-5 w-1 bg-[#5c5c9a] rounded-full"></div>
                        <Input
                            autoFocus
                            placeholder="Write Title Here (e.g. Department)"
                            className="h-9 w-full md:w-1/2 border-gray-200 bg-gray-50 focus:bg-white transition-all font-semibold text-gray-900 placeholder:font-normal"
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') onSave();
                                if (e.key === 'Escape') onCancel();
                            }}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onCancel}
                            className="text-gray-500 hover:text-red-600 hover:bg-red-50"
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={onSave}
                            className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white gap-1"
                        >
                            <Check className="size-4" /> Save
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
