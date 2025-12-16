<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentType extends Model
{
    protected $primaryKey = 'document_type_id';
    protected $fillable = [
        'document_name',
        'status',
        'user_id'
    ];

    public function users() {
        return $this->belongsTo(User::class, 'users_id');
    }

    public function stagesDocument() {
        return $this->hasMany(StagesDocument::class, 'document_type_id');
    }
}
