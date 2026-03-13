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
            <Card className="border border-crm-primary-normal shadow-md bg-white p-0 overflow-hidden ring-2 border-crm-stroke-light">
                <div className="flex items-center justify-between px-6 py-4 bg-white">
                    <div className="flex-1 flex items-center gap-3">
                        <div className="h-5 w-1 bg-crm-primary-normal rounded-full"></div>
                        <Input
                            autoFocus
                            placeholder="Write Title Here (e.g. Department)"
                            className="h-9 w-full md:w-1/2 border-crm-stroke-hard bg-crm-grey-input focus:bg-white transition-all font-semibold text-crm-grey-h1 placeholder:text-crm-grey-muted-text"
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
                            className="text-crm-grey-muted-text hover:text-crm-grey-h1 hover:bg-crm-stroke-light"
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={onSave}
                            className="bg-crm-primary-normal hover:bg-crm-primary-dark-hover text-white gap-1"
                        >
                            <Check className="size-4" /> Save
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
