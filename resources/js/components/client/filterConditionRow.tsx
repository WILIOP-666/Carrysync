import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import DynamicValueInput from './dynamicValueInput';
import type { FilterColumn, FilterCondition, DateRange, ColumnType } from '@/types/filter';
import { CONDITION_OPERATORS, getOperatorValue, getOperatorDisplayLabel } from '@/types/filter';

interface FilterConditionRowProps {
    condition: FilterCondition;
    columns: FilterColumn[];
    index: number;
    onChange: (index: number, field: string, value: string | string[] | DateRange) => void;
    onRemove: (index: number) => void;
    showRemove: boolean;
    validationError?: string;
    isFirst: boolean;
}

const FilterConditionRow = React.memo(function FilterConditionRow({
    condition,
    columns,
    index,
    onChange,
    onRemove,
    showRemove,
    validationError,
    isFirst,
}: FilterConditionRowProps) {
    // Find the selected column configuration
    const selectedColumn = useMemo(() => {
        return columns.find((col) => col.key === condition.column);
    }, [columns, condition.column]);

    // Get the available operators for the selected column type
    const availableOperators = useMemo(() => {
        if (!selectedColumn) return [];
        return CONDITION_OPERATORS[selectedColumn.type] || [];
    }, [selectedColumn]);

    // Handle column change - reset condition and value
    const handleColumnChange = (columnKey: string) => {
        onChange(index, 'column', columnKey);

        const newColumn = columns.find((col) => col.key === columnKey);
        if (newColumn) {
            const operators = CONDITION_OPERATORS[newColumn.type] || [];
            onChange(index, 'condition', operators[0] || '');

            if (newColumn.type === 'multi-tag') {
                onChange(index, 'value', []);
            } else {
                onChange(index, 'value', '');
            }
        }
    };

    // Handle condition change
    const handleConditionChange = (newCondition: string) => {
        onChange(index, 'condition', newCondition);

        if (newCondition === 'between' && selectedColumn?.type === 'date') {
            onChange(index, 'value', { from: '', to: '' });
        } else if (condition.condition === 'between' && newCondition !== 'between') {
            onChange(index, 'value', '');
        }
    };

    // Handle value change
    const handleValueChange = (newValue: string | string[] | DateRange) => {
        onChange(index, 'value', newValue);
    };

    // Render operator label with gray symbol for number type
    const renderOperatorLabel = (label: string) => {
        if (selectedColumn?.type === 'number') {
            const match = label.match(/^(.+)\(([^)]+)\)$/);
            if (match) {
                return (
                    <div className="flex items-center gap-1">
                        <span>{match[1].trim()}</span>
                        <span className="text-crm-grey-muted-text">({match[2]})</span>
                    </div>
                );
            }
        }
        return label;
    };

    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2">
                {/* Where / AND prefix label */}
                <div className="w-12 flex-shrink-0">
                    {isFirst ? (
                        <span className="text-sm text-gray-500">Where</span>
                    ) : (
                        <Select defaultValue="AND">
                            <SelectTrigger className="h-8 text-xs border-gray-300 rounded-md w-14 px-1.5">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="AND">AND</SelectItem>
                                <SelectItem value="OR">OR</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                </div>

                {/* Column Selector */}
                <Select
                    value={condition.column}
                    onValueChange={handleColumnChange}
                >
                    <SelectTrigger className="h-9 text-xs w-[130px] flex-shrink-0 border-gray-300 rounded-md">
                        <SelectValue placeholder="Column" />
                    </SelectTrigger>
                    <SelectContent>
                        {columns.map((col) => (
                            <SelectItem key={col.key} value={col.key}>
                                {col.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Condition Selector */}
                <Select
                    value={condition.condition}
                    onValueChange={handleConditionChange}
                    disabled={!condition.column}
                >
                    <SelectTrigger className="h-9 text-xs w-[140px] flex-shrink-0 border-gray-300 rounded-md">
                        <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent>
                        {availableOperators.map((op) => (
                            <SelectItem key={op} value={op}>
                                {renderOperatorLabel(op)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Value Input */}
                <DynamicValueInput
                    columnType={selectedColumn?.type || 'text'}
                    condition={condition.condition}
                    value={condition.value}
                    onChange={handleValueChange}
                    options={selectedColumn?.options}
                    validationError={validationError}
                    disabled={!condition.column || !condition.condition}
                    columnKey={condition.column}
                />

                {/* Remove Button (X icon) */}
                {showRemove && (
                    <button
                        type="button"
                        onClick={() => onRemove(index)}
                        className="flex-shrink-0 h-5 w-5 flex items-center justify-center text-red-400 hover:text-red-600 transition-colors"
                        aria-label="Remove filter condition"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            {/* Validation Error */}
            {validationError && (
                <p className="text-red-500 text-[10px] ml-14">{validationError}</p>
            )}
        </div>
    );
});

export default FilterConditionRow;
