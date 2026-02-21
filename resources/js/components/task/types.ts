// ─────────────────────────────────────────────────────────────────────────────
// Shared Task Types
// Used by: pages/task/index.tsx, components/task/kanban/*
// ─────────────────────────────────────────────────────────────────────────────

export type TaskStatus = 'to_do' | 'in_progress' | 'in_review' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Attachment {
    name: string;
    size: string;
    /** e.g. 'pdf' | 'jpg' | 'png' | 'img' */
    type: string;
}

export interface Task {
    id: string | number;
    title: string;
    clientName: string;
    clientAvatar?: string;
    category: string;
    assignee: string;
    assigneeAvatar?: string;
    priority: TaskPriority;
    dueDate: string;
    attachments: Attachment[];
    status: TaskStatus;
    addedFrom?: string;
}

export interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

export interface ServerFilters {
    branch: string | null;
    date: string | null;
    date_from: string | null;
    date_to: string | null;
}
