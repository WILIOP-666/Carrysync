<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkflowStages extends Model
{
    protected $primaryKey = 'workflow_stage_id';
    
    protected $fillable = [
        'stages_name',
        'workflow_id',
        'is_win_stage',
        'is_active',
        'stage_order',
        'stage_description',
        'required_documents',
        'is_required',
    ];

    protected $casts = [
        'is_win_stage' => 'boolean',
        'is_active' => 'boolean',
        'is_required' => 'boolean',
        'required_documents' => 'array',
    ];

    /**
     * Get the workflow that owns this stage.
     */
    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class, 'workflow_id', 'workflow_id');
    }

    /**
     * Get the documents for this stage.
     */
    public function documents(): HasMany
    {
        return $this->hasMany(StagesDocument::class, 'stages_id', 'workflow_stage_id');
    }

    /**
     * Get all application stages for this workflow stage.
     */
    public function applicationStages(): HasMany
    {
        return $this->hasMany(ApplicationStage::class, 'stage_id', 'workflow_stage_id');
    }

    /**
     * Get all activities for this stage.
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'stage_id', 'workflow_stage_id');
    }

    /**
     * Get the next stage in the workflow.
     */
    public function nextStage(): ?self
    {
        return self::where('workflow_id', $this->workflow_id)
            ->where('stage_order', '>', $this->stage_order)
            ->where('is_active', true)
            ->orderBy('stage_order')
            ->first();
    }

    /**
     * Get the previous stage in the workflow.
     */
    public function previousStage(): ?self
    {
        return self::where('workflow_id', $this->workflow_id)
            ->where('stage_order', '<', $this->stage_order)
            ->where('is_active', true)
            ->orderByDesc('stage_order')
            ->first();
    }

    /**
     * Check if this is the first stage.
     */
    public function isFirstStage(): bool
    {
        $firstStage = self::where('workflow_id', $this->workflow_id)
            ->where('is_active', true)
            ->orderBy('stage_order')
            ->first();
            
        return $firstStage && $firstStage->workflow_stage_id === $this->workflow_stage_id;
    }

    /**
     * Check if this is the last stage.
     */
    public function isLastStage(): bool
    {
        return !$this->nextStage();
    }

    /**
     * Accessor for stage name (to standardize with new code)
     */
    public function getStageNameAttribute(): string
    {
        return $this->stages_name;
    }

    /**
     * Accessor for stage ID (to standardize with new code)
     */
    public function getStageIdAttribute(): int
    {
        return $this->workflow_stage_id;
    }
}