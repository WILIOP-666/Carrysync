<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
class Task extends Model
{

    protected $table = 'tasks';
    protected $primaryKey = 'task_id';

    /**
     * Tell Laravel to resolve {task} route parameter by task_id.
     * Without this, route model binding defaults to 'id' which does not exist.
     */
    public function getRouteKeyName(): string
    {
        return 'task_id';
    }

    protected $fillable = [
        'application_id',
        'stage_id',
        'partner_id',
        'title',
        'category',
        'assignee_id',
        'priority',
        'status',
        'duedate',
        'description',
        'send_via',
        'before',
        'created_by',
    ];

    protected $casts = [
        'duedate' => 'datetime',
    ];

    // Relationships
    public function application()
    {
        return $this->belongsTo(Application::class, 'application_id', 'application_id');
    }

    public function stage()
    {
        return $this->belongsTo(WorkflowStages::class, 'stage_id', 'workflow_stage_id');
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function followers()
    {
        return $this->belongsToMany(User::class, 'task_followers', 'task_id', 'user_id')
            ->withTimestamps();
    }

    public function attachments()
    {
        return $this->hasMany(Attachment::class, 'task_id', 'task_id');
    }

    // Accessors
    public function getFormattedDueDateAttribute()
    {
        return $this->duedate ? $this->duedate->format('d-m-Y') : null;
    }

    public function getFormattedDueTimeAttribute()
    {
        return $this->duedate ? $this->duedate->format('h:i A') : null;
    }
}