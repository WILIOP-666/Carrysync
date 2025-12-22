<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StagesDocument extends Model
{
    protected $fillable = [
        'document_type',
        'url',
        'description',
        'allow_client',
        'mandatory',
        'stages_id',
        'document_type_id'
    ];

    public function stages() {
        return $this->belongsTo(WorkflowStages::class, 'stages_id');
    }

    public function documentType() {
        return $this->belongsTo(DocumentTypes::class, 'document_type_id');
    }
}
