<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BranchEmail extends Model
{
    protected $fillable = [
        'office_branch_id',
        'email_type',
        'email_address',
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
