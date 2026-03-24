<?php

namespace App\Enums;

enum ActivityType: string
{
    case STAGE_MOVED = 'stage_moved';
    
    // Notes
    case NOTE_CREATED = 'note_created';
    case NOTE_UPDATED = 'note_updated';
    case NOTE_DELETED = 'note_deleted';
    
    // Documents
    case DOCUMENT_UPLOADED = 'document_uploaded';
    case DOCUMENT_DELETED = 'document_deleted';
    
    // Tasks
    case TASK_CREATED = 'task_created';
    case TASK_UPDATED = 'task_updated';
    case TASK_DELETED = 'task_deleted';
    
    // Email
    case EMAIL_SENT = 'email_sent';
    
    // Schedule Payment (Future)
    case SCHEDULE_PAYMENT_CREATED = 'schedule_payment_created';
    case SCHEDULE_PAYMENT_UPDATED = 'schedule_payment_updated';
    case SCHEDULE_PAYMENT_DELETED = 'schedule_payment_deleted';

    // Legacy / Fallback types if needed
    case NOTE = 'note';
    case DOCUMENT = 'document';
    case STAGE_MOVE = 'stage_move';
    case EMAIL = 'email';
}
