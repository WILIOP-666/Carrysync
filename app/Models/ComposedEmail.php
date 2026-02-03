<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ComposedEmail extends Model
{
    protected $table = 'composed_emails';
    protected $primaryKey = 'composed_email_id';

    protected $fillable = [
        'application_id',
        'workflow_id',
        'stages_id',
        'sender',
        'assignee_id',
        'subject',
        'description',
        'meta',
    ];

    protected $casts = [
        'meta' => 'array',
    ];

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function getRouteKeyName(): string
    {
        return 'composed_email_id';
    }
}
