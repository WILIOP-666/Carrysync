<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Workflow extends Model
{
    protected $table = 'workflows';
    protected $primaryKey = 'workflow_id';
    protected $fillable = [
        'workflow_name',
        'accessible_to',
        'is_active'
    ];

    public function stages() {
        return $this->hasMany(WorkflowStages::class, 'workflow_id');
    }

    public function offices()
    {
        return $this->belongsToMany(OfficeBranch::class, 'workflow_offices', 'workflow_id', 'office_branch_id');
    }

     public function partners()
    {
        return $this->belongsToMany(
            Partner::class,
            'partner_workflows',
            'workflow_id',
            'partner_id'
        );
    }
}
