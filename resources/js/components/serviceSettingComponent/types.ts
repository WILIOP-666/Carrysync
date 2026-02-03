export type TabType = 'Products' | 'Partners' | 'Discontinue';

export interface ServiceItem {
    id: number;
    category: string;
    type: string;
    status: string;
    name?: string;     
    isActive?: boolean;
}

export type FilterStatusType = 'All' | 'Active' | 'Inactive';

export type EditingCell = {
    id: number;
    field: keyof ServiceItem;
} | null;

export type NotificationState = {
    type: 'success' | 'error';
    message: string;
} | null;
