<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BranchPhone extends Model
{
    protected $fillable = [
        'office_branch_id',
        'contact_type',
        'phone_code',
        'phone_number',
        'is_prefered',
    ];

    protected $casts = [
        'is_prefered' => 'boolean',
    ];

    public function officeBranch()
    {
        return $this->belongsTo(OfficeBranch::class, 'office_branch_id', 'office_branch_id');
    }
}
