export interface User {
    id: string;
    name: string;
}

export interface Attachment {
    id: string;
    name: string;
    size: string;
    type: string;
    download_url: string;
}

export interface ActivityMetadata {
    from_stage_name?: string;
    to_stage_name?: string;
    recipients?: string[];
    cc?: string[];
    task_id?: string;
    status?: string;
    priority?: string;
    note_id?: string;
    attachment_ids?: string[];
    previous_activity_id?: string;
}

export interface Activity {
    id: string;
    application_id?: string;
    stage_id?: string;
    type: string; // Simplified to string as we now use granular Enum-based types
    title: string;
    description: string;
    created_at: string;
    user: User;
    stage?: {
        id: string;
        name: string;
    };
    metadata?: ActivityMetadata;
    attachments?: Attachment[];
}

export interface PaginationData {
    current_page: number;
    last_page: number;
    total: number;
    has_more: boolean;
}

export interface Stage {
    id: string;
    name: string;
    description?: string;
    order: number;
    status: 'completed' | 'in_progress' | 'pending';
    is_current: boolean;
    started_at?: string;
    completed_at?: string;
}
