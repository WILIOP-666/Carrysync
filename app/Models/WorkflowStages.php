<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkflowStages extends Model
{
    protected $primaryKey = 'workflow_stage_id';
    protected $fillable = [
        'stages_name',
        'workflow_id',
        'is_win_stage',
        'is_active',
        'stage_order'
    ];

    public function workflow()
    {
        return $this->belongsTo(Workflow::class, 'workflow_id');
    }

    public function documents()
    {
        return $this->hasMany(StagesDocument::class, 'stages_id');
    }
}
