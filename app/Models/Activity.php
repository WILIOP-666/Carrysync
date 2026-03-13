<?php

namespace App\Models;

use App\Models\ActivityAttachment;
use App\Models\WorkflowStages;
use App\Models\Application;
use App\Models\User;
use App\Enums\ActivityType;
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
        'activity_type' => \App\Enums\ActivityType::class,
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
            'activity_type' => ActivityType::STAGE_MOVED,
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
    public static function logNoteAction(
        string|int $applicationId,
        string|int|null $stageId,
        int $userId,
        ActivityType $type,
        string $title,
        ?string $content = null,
        array $metadata = []
    ): self {
        $titles = [
            ActivityType::NOTE_CREATED->value => "Created Note: {$title}",
            ActivityType::NOTE_UPDATED->value => "Updated Note: {$title}",
            ActivityType::NOTE_DELETED->value => "Deleted Note: {$title}",
        ];

        // Find existing activity for in-place update if it's an update or delete
        if (isset($metadata['note_id']) && in_array($type, [ActivityType::NOTE_UPDATED, ActivityType::NOTE_DELETED])) {
            $existingActivity = self::where('application_id', $applicationId)
                ->where(function ($query) use ($metadata) {
                    $query->where('metadata->note_id', (string)$metadata['note_id'])
                          ->orWhere('metadata->note_id', (int)$metadata['note_id']);
                })
                ->orderBy('created_at', 'desc')
                ->first();

            if ($existingActivity) {
                $existingActivity->activity_type = $type;
                $existingActivity->title = $titles[$type->value] ?? $title;
                $existingActivity->description = $content;
                $existingActivity->metadata = array_merge($existingActivity->metadata ?? [], $metadata);
                $existingActivity->created_at = now(); // Move to top of timeline
                $existingActivity->save();
                
                return $existingActivity;
            }
        }

        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => $type,
            'title' => $titles[$type->value] ?? $title,
            'description' => $content,
            'metadata' => $metadata,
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
        array $toRecipients,
        array $ccRecipients = []
    ): self {
        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => ActivityType::EMAIL_SENT,
            'title' => $subject,
            'description' => $body,
            'metadata' => [
                'to_recipients' => $toRecipients,
                'cc_recipients' => $ccRecipients,
            ],
        ]);
    }

    /**
     * Create a document activity.
     */
    public static function logDocumentAction(
        int $applicationId,
        ?int $stageId,
        int $userId,
        ActivityType $type,
        string $title,
        ?string $description = null,
        array $metadata = []
    ): self {
        $titles = [
            ActivityType::DOCUMENT_UPLOADED->value => "Uploaded Document: {$title}",
            ActivityType::DOCUMENT_DELETED->value => "Deleted Document: {$title}",
            ActivityType::DOCUMENT->value => "Document action: {$title}",
        ];

        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => $type,
            'title' => $titles[$type->value] ?? $title,
            'description' => $description,
            'metadata' => $metadata,
        ]);
    }

    /**
     * Create a task activity.
     */
    public static function logTaskAction(
        int $applicationId,
        int $stageId,
        int $userId,
        ActivityType $type,
        string $title,
        ?string $description = null,
        array $metadata = []
    ): self {
        $titles = [
            ActivityType::TASK_CREATED->value => "Created Task: {$title}",
            ActivityType::TASK_UPDATED->value => "Updated Task: {$title}",
            ActivityType::TASK_DELETED->value => "Deleted Task: {$title}",
        ];

        // Find existing activity for in-place update if it's an update or delete
        if (isset($metadata['task_id']) && in_array($type, [ActivityType::TASK_UPDATED, ActivityType::TASK_DELETED])) {
            $existingActivity = self::where('application_id', $applicationId)
                ->where(function ($query) use ($metadata) {
                    $query->where('metadata->task_id', (string)$metadata['task_id'])
                          ->orWhere('metadata->task_id', (int)$metadata['task_id']);
                })
                ->orderBy('created_at', 'desc')
                ->first();

            if ($existingActivity) {
                $existingActivity->activity_type = $type;
                $existingActivity->title = $titles[$type->value] ?? $title;
                $existingActivity->description = $description;
                $existingActivity->metadata = array_merge($existingActivity->metadata ?? [], $metadata);
                $existingActivity->created_at = now(); // Move to top of timeline
                $existingActivity->save();
                
                return $existingActivity;
            }
        }

        return self::create([
            'application_id' => $applicationId,
            'stage_id' => $stageId,
            'user_id' => $userId,
            'activity_type' => $type,
            'title' => $titles[$type->value] ?? $title,
            'description' => $description,
            'metadata' => $metadata,
        ]);
    }
}