import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
import type { FilterCondition, DateRange, SelectOption } from '@/types/filter';
import { getOperatorValue } from '@/types/filter';

interface FilterBadgeProps {
    condition: FilterCondition;
    columnLabel: string;
    onRemove: () => void;
    options?: SelectOption[];
}

export default function FilterBadge({ condition, columnLabel, onRemove, options }: FilterBadgeProps) {
    const isProfile = condition.column === 'name' || condition.column === 'assignee';
    const [asyncMatches, setAsyncMatches] = useState<SelectOption[] | null>(null);
    const [loading, setLoading] = useState(false);

    // If it's a string text search for a profile column, asynchronously fetch the matching avatars!
    useEffect(() => {
        if (isProfile && typeof condition.value === 'string' && condition.value.trim() !== '') {
            setLoading(true);
            axios.get(`/clients/filter-suggestions?column=${condition.column}&keyword=${encodeURIComponent(condition.value)}`)
                .then(r => {
                    setAsyncMatches(r.data);
                })
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        } else {
            setAsyncMatches(null);
        }
    }, [condition.value, condition.column, isProfile]);

    const getLabelAndAvatar = (val: string) => {
        const opt = options?.find(o => String(o.value) === String(val) || o.label === val);
        return {
            label: opt?.label || String(val),
            avatar: opt?.avatar || null
        };
    };

    const formatValue = (value: string | string[] | DateRange): React.ReactNode => {
        if (Array.isArray(value)) {
            const labels = value.map(v => getLabelAndAvatar(v).label);
            if (labels.length <= 2) {
                return labels.join(', ');
            }
            return `${labels.slice(0, 2).join(', ')} +${labels.length - 2}`;
        }

        if (typeof value === 'object' && value !== null && 'from' in value && 'to' in value) {
            return `${value.from} to ${value.to}`;
        }

        return getLabelAndAvatar(String(value)).label;
    };

    // Format condition for display (convert "Equal to (=)" to "=")
    const formatCondition = () => {
        // For number types with descriptive labels
        const match = condition.condition.match(/^(.+)\(([^)]+)\)$/);
        if (match) {
            return match[2].trim();
        }
        return condition.condition;
    };

    // Special rendering for Profile badges
    if (isProfile) {
        let items: { label: string, avatar?: string | null }[] = [];

        // Handle array values for multi-value text input
        if (Array.isArray(condition.value)) {
            items = condition.value.map(v => getLabelAndAvatar(v));
        } else if (typeof condition.value === 'string' && asyncMatches !== null) {
            items = asyncMatches;
        } else if (typeof condition.value === 'string' && condition.value.trim() !== '') {
            items = [getLabelAndAvatar(condition.value)];
        }

        if (loading) {
            return (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0F0FF] border border-[#D4D4F0] text-[#5555B6] rounded-full text-sm font-medium">
                    <Loader2 className="w-4 h-4 animate-spin text-[#5555B6]" />
                    <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="ml-1 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors">
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            );
        }

        if (items.length === 0 && condition.value) {
            return (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0F0FF] border border-[#D4D4F0] text-[#5555B6] rounded-full text-sm font-medium">
                    <span className="text-gray-500 italic text-xs">No matches</span>
                    <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="ml-1 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors">
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            );
        }

        const displayCount = Math.min(items.length, 2);
        const avatars = items.slice(0, displayCount);
        const extraCount = items.length - displayCount;

        return (
            <div className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 bg-[#F0F0FF] border border-[#D4D4F0] text-[#5555B6] rounded-full text-sm font-medium">
                <div className="flex items-center gap-1.5">
                    <span className="text-gray-600 truncate max-w-[80px]">{columnLabel}</span>
                    <span className="text-gray-400 shrink-0">{formatCondition()}</span>
                    <div className="flex -space-x-1.5">
                        {avatars.map((item, idx) => (
                            <div key={idx} className="w-6 h-6 shrink-0 rounded-full border border-[#D4D4F0] z-10 overflow-hidden relative bg-white" style={{ zIndex: 10 - idx }} title={item.label}>
                                {item.avatar ? (
                                    <img src={item.avatar} alt={item.label} className="w-full h-full object-cover" />
                                ) : (
                                    <span data-slot="avatar-fallback" className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[10px] font-semibold uppercase">
                                        {item.label.charAt(0) || '?'}
                                    </span>
                                )}
                            </div>
                        ))}
                        {extraCount > 0 && (
                            <div className="w-6 h-6 shrink-0 rounded-full border border-[#D4D4F0] relative bg-[#F0F0FF] flex items-center justify-center" style={{ zIndex: 0 }} title={`+${extraCount} more`}>
                                <span className="text-[10px] font-semibold text-[#5555B6]">+{extraCount}</span>
                            </div>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className="ml-0.5 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            </div>
        );
    }

    // Special rendering for multi-tag badges with overflow counter
    if (Array.isArray(condition.value)) {
        const displayCount = Math.min(condition.value.length, 2);
        const displayedTags = condition.value.slice(0, displayCount);
        const extraCount = condition.value.length - displayCount;

        return (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0F0FF] border border-[#D4D4F0] text-[#5555B6] rounded-full text-sm font-medium">
                <span className="text-gray-600 truncate max-w-[80px]">{columnLabel}</span>
                <span className="text-gray-400 shrink-0">{formatCondition()}</span>
                <div className="flex items-center gap-1">
                    <span className="text-[#5555B6] font-semibold truncate max-w-[150px]">
                        {displayedTags.join(', ')}
                    </span>
                    {extraCount > 0 && (
                        <span className="text-[10px] font-semibold text-[#5555B6]">+{extraCount}</span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className="ml-0.5 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                    aria-label="Remove filter"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            </div>
        );
    }

    return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0F0FF] border border-[#D4D4F0] text-[#5555B6] rounded-full text-sm font-medium">
            <span className="text-gray-600 truncate max-w-[100px]">{columnLabel}</span>
            <span className="text-gray-400 shrink-0">{formatCondition()}</span>
            <span className="text-[#5555B6] font-semibold max-w-[200px] truncate flex items-center">
                {formatValue(condition.value)}
            </span>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
                className="ml-0.5 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Remove filter"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
