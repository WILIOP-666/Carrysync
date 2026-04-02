// Filter type definitions for Client Smart Filter system

/**
 * Column data types supported by the filter system
 */
export type ColumnType = 'text' | 'number' | 'date' | 'select' | 'multi-tag';

/**
 * Filter column configuration
 */
export interface FilterColumn {
    key: string;           // Database column name
    label: string;         // Display name
    type: ColumnType;      // Data type
    options?: SelectOption[]; // For select/multi-select columns
}

/**
 * Select option for dropdown columns
 */
export interface SelectOption {
    value: string;
    label: string;
    avatar?: string;
}

/**
 * Single filter condition
 */
export interface FilterCondition {
    column: string;
    condition: string;
    value: string | string[] | DateRange;
}

/**
 * Date range for "between" conditions
 */
export interface DateRange {
    from: string;
    to: string;
}

/**
 * Saved filter configuration
 */
export interface SavedFilter {
    id: number;
    name: string;
    filters: FilterCondition[];
    created_at: string;
    updated_at: string;
}

/**
 * Condition operators available for each column type
 * Maps ColumnType to array of valid operators
 * For number type, uses format: "Label (symbol)" where symbol is gray
 */
export const CONDITION_OPERATORS: Record<ColumnType, string[]> = {
    text: ['contains', 'does not contain', 'is', 'is not'],
    number: ['equal to (=)', 'less than (<)', 'greater than (>)', 'not equal to (/=)'],
    date: ['before', 'after', 'between'],
    select: ['is', 'is not'],
    'multi-tag': ['contains any', 'contains all'],
};

/**
 * Map operator display labels to actual operator values for number type
 */
export const NUMBER_OPERATOR_VALUES: Record<string, string> = {
    'equal to (=)': '=',
    'less than (<)': '<',
    'greater than (>)': '>',
    'not equal to (/=)': '!=',
};

/**
 * Get operator value from display label
 */
export function getOperatorValue(condition: string, columnType: ColumnType): string {
    if (columnType === 'number' && condition in NUMBER_OPERATOR_VALUES) {
        return NUMBER_OPERATOR_VALUES[condition];
    }
    return condition;
}

/**
 * Get display label from operator value
 */
export function getOperatorDisplayLabel(condition: string, columnType: ColumnType): string {
    if (columnType === 'number') {
        const displayLabel = Object.entries(NUMBER_OPERATOR_VALUES).find(([_, value]) => value === condition)?.[0];
        return displayLabel || condition;
    }
    return condition;
}
