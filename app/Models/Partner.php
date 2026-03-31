<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    use HasFactory;

    protected $table = 'partners';
    protected $primaryKey = 'partner_id';
    protected $fillable = [
        'url', 	
        'master_category_id', 
        'partner_type_id', 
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

    public function workflows()
    {
        return $this->belongsToMany(
            Workflow::class,
            'partner_workflows',
            'partner_id',
            'workflow_id'
        );
    }

    public function masterCategory(){
        return $this->belongsTo(MasterCategory::class, 'master_category_id');
    }

    public function partnerType(){
        return $this->belongsTo(PartnerType::class, 'partner_type_id');
    }

    public function partnerBranches() {
        return $this->hasMany(PartnerBranch::class, 'partner_id', 'partner_id');
    }

    public function applications()
    {
        return $this->hasMany(Application::class, 'partner_id');
    }

    public function products() {
        return $this->hasMany(Product::class, 'partner_id', 'partner_id');
    }

    public function notes()
    {
        return $this->hasMany(Notes::class, 'partner_id', 'partner_id');
    }

    public function attachments()
    {
        return $this->hasMany(Attachment::class, 'partner_id', 'partner_id');
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'partner_id', 'partner_id');
    }      
    
    public function agreement() {
        return $this->hasOne(PartnerAgreement::class, 'partner_id', 'partner_id');
    }

    public function contacts()
    {
        return $this->hasMany(PartnerContact::class, 'partner_id', 'partner_id');
    }  

    public function tasks()
    {
        return $this->hasMany(Task::class, 'partner_id', 'partner_id');
    }

    public function promotions()
    {
        return $this->hasMany(Promotion::class, 'partner_id', 'partner_id');
    }
}
