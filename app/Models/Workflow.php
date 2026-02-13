<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Workflow extends Model
{
    use HasFactory;

    protected $table = 'workflows';
    protected $primaryKey = 'workflow_id';
    
    protected $fillable = [
        'workflow_name',
        'accessible_to',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Get the stages for this workflow
     */
    public function stages(): HasMany
    {
        return $this->hasMany(WorkflowStages::class, 'workflow_id', 'workflow_id');
    }

    /**
     * Get only active stages for this workflow
     */
    public function activeStages(): HasMany
    {
        return $this->stages()->where('is_active', true)->orderBy('stage_order');
    }

    /**
     * Get the offices for this workflow
     */
    public function offices(): BelongsToMany
    {
        return $this->belongsToMany(
            OfficeBranch::class,
            'workflow_offices',
            'workflow_id',
            'office_branch_id'
        );
    }

    /**
     * Get the partners for this workflow
     */
    public function partners(): BelongsToMany
    {
        return $this->belongsToMany(
            Partner::class,
            'partner_workflows',
            'workflow_id',
            'partner_id'
        );
    }

    /**
     * Get all applications using this workflow
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'workflow_id', 'workflow_id');
    }

    /**
     * Get the total number of stages in this workflow
     */
    public function getTotalStagesAttribute(): int
    {
        return $this->activeStages()->count();
    }

    /**
     * Get the first stage of this workflow
     */
    public function firstStage(): ?WorkflowStages
    {
        return $this->activeStages()->orderBy('stage_order')->first();
    }

    /**
     * Get the last stage of this workflow
     */
    public function lastStage(): ?WorkflowStages
    {
        return $this->activeStages()->orderByDesc('stage_order')->first();
    }
}