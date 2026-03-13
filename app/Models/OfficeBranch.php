<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OfficeBranch extends Model
{
    protected $table = 'office_branches';
    protected $primaryKey = 'office_branch_id';
    protected $fillable = [
       'office_name', 
       'website', 
       'branch_type', 
       'registered_business_name', 
       'registration_number', 
       'is_active', 
       'profile_url', 
       'address_type', 
       'is_default', 
       'address',
       'country', 
       'state', 
       'city', 
       'zipcode', 
       'contact_type', 
       'phone_number', 
       'is_prefered_number', 
       'email_type', 
       'email_address',
       'is_prefered_email', 
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_default' => 'boolean',
        'is_prefered_number' => 'boolean',
        'is_prefered_email' => 'boolean',
    ];

    public function workflowOffice() {
        return $this->hasMany(WorkflowStage::class, 'workflow_id');
    }

    public function users() {
        return $this->hasMany(User::class, 'office_branch_id', 'office_branch_id');
    }

    public function phones() {
        return $this->hasMany(BranchPhone::class, 'office_branch_id', 'office_branch_id');
    }

    public function emails() {
        return $this->hasMany(BranchEmail::class, 'office_branch_id', 'office_branch_id');
    }
}
