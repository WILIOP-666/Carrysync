<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OfficeBranch extends Model
{
    protected $table = 'office_branches';
    protected $primaryKey = 'office_branch_id';
    protected $fillable = [
       'company_name', 
       'website', 
       'branch_type', 
       'registered_business_name', 
       'registration_number', 
       'is_active', 
       'profile_url', 
       'address_type', 
       'is_default', 
       'address', 
       'state', 
       'city', 
       'zipcode', 
       'contact_type', 
       'phone_number', 
       'is_prefered_number', 
       'email_type', 
       'email_address' 
    ];

    public function workflowOffice() {
        return $this->hasMany(WorkflowStage::class, 'workflow_id');
    }
}
