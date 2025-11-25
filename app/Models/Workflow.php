<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Workflow extends Model
{
    protected $fillable = [
       'workflow_name',
        'description',
        'is_active'
    ];

    public function stages() {
        return $this->hasMany(WorkflowStage::class, 'workflow_id');
    }
}
