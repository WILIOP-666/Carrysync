// ─────────────────────────────────────────────────────────────────────────────
// Task Constants — status & priority configs (Jira Minimalist Style)
// ─────────────────────────────────────────────────────────────────────────────

import type { TaskStatus, TaskPriority } from './types';

export interface StatusConfig {
    id: TaskStatus;
    label: string;
    /** Header text color class */
    headerText: string;
    /** Border color for the column */
    borderColor: string;
    /** Whether to show a checkmark (like 'Done' in Jira) */
    showCheck?: boolean;
}

export const STATUS_CONFIGS: StatusConfig[] = [
    {
        id: 'to_do',
        label: 'TO DO',
        headerText: 'text-[#5E6C84]', // Jira muted gray
        borderColor: 'border-transparent',
    },
    {
        id: 'in_progress',
        label: 'IN PROGRESS',
        headerText: 'text-[#5E6C84]',
        borderColor: 'border-transparent',
    },
    {
        id: 'in_review',
        label: 'IN REVIEW',
        headerText: 'text-[#5E6C84]',
        borderColor: 'border-transparent',
    },
    {
        id: 'completed',
        label: 'DONE',
        headerText: 'text-[#5E6C84]',
        borderColor: 'border-transparent',
        showCheck: true,
    },
    {
        id: 'cancelled',
        label: 'CANCELLED',
        headerText: 'text-[#5E6C84]',
        borderColor: 'border-transparent',
    },
];

/** Quick lookup: status → config */
export const STATUS_CONFIG_MAP = Object.fromEntries(
    STATUS_CONFIGS.map(c => [c.id, c])
) as Record<TaskStatus, StatusConfig>;

// ── Status badge (used in table view) ──────────────────────────────────

export const STATUS_BADGE: Record<TaskStatus, string> = {
    'to_do': 'bg-[#F4F5F7] text-[#42526E] border-transparent',
    'in_progress': 'bg-[#DEEBFF] text-[#0747A6] border-transparent',
    'in_review': 'bg-[#EAE6FF] text-[#403294] border-transparent',
    'completed': 'bg-[#E3FCEF] text-[#006644] border-transparent',
    'cancelled': 'bg-[#FFEBE6] text-[#BF2600] border-transparent',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
    'to_do': 'To Do',
    'in_progress': 'In Progress',
    'in_review': 'In Review',
    'completed': 'Done',
    'cancelled': 'Cancelled',
};

// ── Priority ─────────────────────────────────────────────────────────────────

export const PRIORITY_STYLES: Record<TaskPriority, string> = {
    low: 'text-[#006644] bg-[#E3FCEF]',
    medium: 'text-[#0052CC] bg-[#DEEBFF]',
    high: 'text-[#FF8B00] bg-[#FFFAE6]',
    urgent: 'text-[#BF2600] bg-[#FFEBE6]',
};

export const PRIORITY_DOT: Record<TaskPriority, string> = {
    low: 'bg-[#36B37E]',
    medium: 'bg-[#0052CC]',
    high: 'bg-[#FF991F]',
    urgent: 'bg-[#FF5630]',
};

// Jira uses icons for priority, but we'll stick to labels with clean styles
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
};

// ── Tags (Categories in Jira style) ──────────────────────────────────────────
// We'll use these colors for the category badge
export const CATEGORY_STYLES: Record<string, string> = {
    'Billing': 'bg-[#DEEBFF] text-[#0747A6]', // Blue
    'Accounts': 'bg-[#EAE6FF] text-[#403294]', // Purple
    'Legal': 'bg-[#DEEBFF] text-[#0747A6]',
    'Meeting': 'bg-[#FFFAE6] text-[#FF8B00]', // Yellow/Orange
    'Follow Up': 'bg-[#E3FCEF] text-[#006644]', // Green
    'Review': 'bg-[#EAE6FF] text-[#403294]',
    'Reminder': 'bg-[#FFEBE6] text-[#BF2600]', // Red
    'Default': 'bg-[#F4F5F7] text-[#42526E]', // Gray
};

export function getCategoryStyle(category: string): string {
    return CATEGORY_STYLES[category] || CATEGORY_STYLES['Default'];
}

// ── Mocks ────────────────────────────────────────────────────────────────────

import type { Task } from './types';

export const MOCK_TASKS: Task[] = [
    {
        id: 1,
        title: 'Optimize experience for mobile web',
        clientName: 'Nisha Giri Puri',
        category: 'Billing',
        assignee: 'Raja Swarnakar',
        priority: 'low',
        dueDate: '24-09-2023',
        attachments: [{ name: 'Filename.pdf', size: '200kb', type: 'pdf' }],
        status: 'in_review',
    },
    {
        id: 2,
        title: 'Fast trip search',
        clientName: 'Nisha Giri Puri',
        category: 'Accounts',
        assignee: 'Raja Swarnakar',
        priority: 'high',
        dueDate: '24-09-2023',
        attachments: [],
        status: 'in_progress',
    },
    {
        id: 3,
        title: 'Software bug fix - App crashing',
        clientName: 'Nisha Giri Puri',
        category: 'Billing',
        assignee: 'Raja Swarnakar',
        priority: 'medium',
        dueDate: '24-09-2023',
        attachments: [],
        status: 'completed',
    },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

export function isImageType(type: string): boolean {
    return ['img', 'jpg', 'jpeg', 'png', 'gif', 'webp'].includes(type.toLowerCase());
}
