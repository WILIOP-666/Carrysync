<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PartnerContact extends Model
{
    protected $table = 'partner_contacts';
    protected $primaryKey = 'contact_id';
    protected $fillable = [
        'partner_id', 'branch_id', 'name', 'email',
        'phone', 'fax', 'department', 'position', 'is_primary',
    ];

    protected $casts = ['is_primary' => 'boolean'];

    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }

    public function branch()
    {
        return $this->belongsTo(PartnerBranch::class, 'branch_id', 'partner_branch_id');
    }
}
