import { useState } from 'react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export const DEFAULT_PRESET_COLORS = [
    '#101828', // Dark (Default)
    '#6363AE', // Purple
    '#F79009', // Orange
    '#079455', // Green
    '#FF452C', // Red
];

interface ColorSelectorProps {
    selectedColor: string;
    onSelect: (color: string) => void;
    colors?: string[];
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    className?: string;
    triggerClassName?: string;
}

export default function ColorSelector({
    selectedColor,
    onSelect,
    colors = DEFAULT_PRESET_COLORS,
    side = "top",
    align = "start",
    className,
    triggerClassName,
    ...popoverContentProps
}: ColorSelectorProps & { popoverContentProps?: React.ComponentProps<typeof PopoverContent> }) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSelect = (color: string) => {
        onSelect(color);
        setIsOpen(false);
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        "size-5 rounded-full shadow-sm ring-1 ring-inset ring-gray-300 hover:ring-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary block",
                        triggerClassName
                    )}
                    style={{ backgroundColor: selectedColor }}
                    title="Change Color"
                />
            </PopoverTrigger>
            <PopoverContent
                className={cn("w-auto p-2", className)}
                align={align}
                side={side}
                {...popoverContentProps}
            >
                <div className="flex gap-2">
                    {colors.map((color) => (
                        <button
                            key={color}
                            onClick={() => handleSelect(color)}
                            className="size-6 rounded-full shadow-sm ring-1 ring-inset ring-black/5 hover:scale-110 transition-transform flex items-center justify-center"
                            style={{ backgroundColor: color }}
                        >
                            {selectedColor === color && <Check className="size-3 text-white stroke-[3]" />}
                        </button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
