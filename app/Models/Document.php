<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $fillable = [
        'user_id',
        'client_id',
        'document_name',
        'file',
    ];

    public function uploadedBy()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
