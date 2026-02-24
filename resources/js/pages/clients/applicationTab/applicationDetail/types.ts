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
}

export interface Activity {
    id: string;
    application_id?: string;
    stage_id?: string;
    type: 'stage_move' | 'note' | 'document' | 'email';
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

export interface StageWithActivities extends Stage {
    activities: Activity[];
}
