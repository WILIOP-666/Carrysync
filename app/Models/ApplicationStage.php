<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApplicationStage extends Model
{
    use HasFactory;

    protected $primaryKey = 'application_stage_id';

    protected $fillable = [
        'application_id',
        'stage_id',
        'status',
        'started_at',
        'completed_at',
        'completed_by',
        'notes',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Get the application that owns this stage.
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class, 'application_id', 'application_id');
    }

    /**
     * Get the workflow stage.
     */
    public function stage(): BelongsTo
    {
        return $this->belongsTo(WorkflowStages::class, 'stage_id', 'workflow_stage_id');
    }

    /**
     * Get the user who completed this stage.
     */
    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    /**
     * Mark this stage as completed.
     */
    public function markAsCompleted(int $userId): void
    {
        $this->update([
            'status' => 'completed',
            'completed_at' => now(),
            'completed_by' => $userId,
        ]);
    }

    /**
     * Mark this stage as in progress.
     */
    public function markAsInProgress(): void
    {
        $this->update([
            'status' => 'in_progress',
            'started_at' => $this->started_at ?? now(),
        ]);
    }

    /**
     * Check if stage is completed.
     */
    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }
}