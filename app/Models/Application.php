<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    protected $primaryKey = 'application_id';

    protected $fillable = [
        'application_name',
        'workflow_id',
        'partner_id',
        'product_id',
        'client_id',
        'sales_forecast',
        'status',
        'started_date',
    ];

    protected $casts = [
        'started_date' => 'date',
        'sales_forecast' => 'integer',
    ];

    /**
     * Get the workflow that owns the application
     */
    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class, 'workflow_id', 'workflow_id');
    }

    /**
     * Get the partner that owns the application
     */
    public function partner(): BelongsTo
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }

    /**
     * Get the product that owns the application
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'product_id');
    }

    /**
     * Get the client that owns the application
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }

    /**
     * Get all application stages for this application
     */
    public function applicationStages(): HasMany
    {
        return $this->hasMany(ApplicationStage::class, 'application_id', 'application_id');
    }

    /**
     * Get all activities for this application
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'application_id', 'application_id');
    }

    /**
     * Get the current active stage
     */
    public function currentStage()
    {
        return $this->hasOne(ApplicationStage::class, 'application_id', 'application_id')
            ->where('status', 'in_progress')
            ->with('stage');
    }

    /**
     * Get all completed stages
     */
    public function completedStages()
    {
        return $this->applicationStages()
            ->where('status', 'completed')
            ->with('stage')
            ->orderBy('completed_at');
    }

    /**
     * Get the progress percentage
     */
    public function getProgressPercentageAttribute(): int
    {
        $totalStages = WorkflowStages::where('workflow_id', $this->workflow_id)
            ->where('is_active', true)
            ->count();

        $completedStages = $this->applicationStages()
            ->where('status', 'completed')
            ->count();

        if ($totalStages === 0) {
            return 0;
        }

        return (int) (($completedStages / $totalStages) * 100);
    }
}