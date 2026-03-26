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
 */
export const CONDITION_OPERATORS: Record<ColumnType, string[]> = {
    text: ['contains', 'does not contain', 'is', 'is not'],
    number: ['=', '!=', '>', '<', '>=', '<='],
    date: ['before', 'after', 'between'],
    select: ['is', 'is not'],
    'multi-tag': ['contains any', 'contains all'],
};
