<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiscontinueReason extends Model
{
    protected $table = 'discontinue_reasons';
    protected $primaryKey = 'discontinue_reason_id';

    protected $fillable = [
        'reason_name',
        'is_active'
    ];
}
