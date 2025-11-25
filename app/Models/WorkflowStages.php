<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkflowStages extends Model
{
    protected $fillable = [
       'stages_name',
        'partner_id',
        'workflow_id',
        'is_win_stage',
        'stage_order'
    ];

    public function workflow() {
        return $this->belongsTo(Workflow::class, 'workflow_id');
    }
}
