<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Activity extends Model
{
    use HasFactory;

    protected $primaryKey = 'activity_id';

    protected $fillable = [
        'application_id',
        'stage_id',
        'user_id',
        'activity_type',
        'title',
        'description',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
        'created_at' => 'datetime',
    ];

    /**
     * Get the application that owns this activity.
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class, 'application_id', 'application_id');
    }

    /**
     * Get the stage this activity belongs to.
     */
    public function stage(): BelongsTo
    {
        return $this->belongsTo(WorkflowStages::class, 'stage_id', 'workflow_stage_id');
    }

    /**
     * Get the user who created this activity.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the attachments for this activity.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(ActivityAttachment::class, 'activity_id', 'activity_id');
    }

    /**
     * Create a stage move activity.
     */
    public static function createStageMove(
        int $applicationId,
        int $fromStageId,
        int $toStageId,
        int $userId
    ): self {
        $fromStage = WorkflowStages::find($fromStageId);
        $toStage = WorkflowStages::find($toStageId);

        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $toStageId,
            'user_id' => $userId,
            'activity_type' => 'stage_move',
            'title' => 'Moved stage',
            'description' => "from {$fromStage->stages_name} to {$toStage->stages_name}",
            'metadata' => [
                'from_stage_id' => $fromStageId,
                'to_stage_id' => $toStageId,
                'from_stage_name' => $fromStage->stages_name,
                'to_stage_name' => $toStage->stages_name,
            ],
        ]);
    }

    /**
     * Create a note activity.
     */
    public static function createNote(
        int $applicationId,
        int $stageId,
        int $userId,
        string $title,
        string $content
    ): self {
        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => 'note',
            'title' => $title,
            'description' => $content,
        ]);
    }

    /**
     * Create an email activity.
     */
    public static function createEmail(
        int $applicationId,
        int $stageId,
        int $userId,
        string $subject,
        string $body,
        array $recipients,
        array $cc = []
    ): self {
        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => 'email',
            'title' => $subject,
            'description' => $body,
            'metadata' => [
                'recipients' => $recipients,
                'cc' => $cc,
            ],
        ]);
    }

    /**
     * Create a document activity.
     */
    public static function createDocument(
        int $applicationId,
        int $stageId,
        int $userId,
        array $files
    ): self {
        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => 'document',
            'title' => 'Added documents',
            'description' => count($files) . ' document(s) uploaded',
            'metadata' => [
                'file_count' => count($files),
            ],
        ]);
    }
}