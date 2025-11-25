<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    use HasFactory;

    protected $fillable = [
        'url', 	
        'master_category_id', 
        'partner_type_id', 
        'partner_type', 
        'partner_name', 
        'currency', 
        'bussiness_registration_number', 
        'street', 
        'city', 
        'state', 
        'zip', 
        'country', 
        'phone', 
        'email', 
        'fax', 
        'website', 
        'partner_branch_id'
    ];

    public function partnerBranches() {
        return $this->hasMany(PartnerBranch::class, 'partner_id');
    }
}
