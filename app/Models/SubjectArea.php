<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubjectArea extends Model
{
    protected $guarded = [];

    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class, 'subject_area_id');
    }
}
