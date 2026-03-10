<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PartnerAgreement extends Model
{
    use HasFactory;

    protected $table = 'partner_agreements';
    protected $primaryKey = 'agreement_id';
    protected $fillable = [
        'partner_id', 
        'contract_expiry_date', 	
        'representing_regions', 
        'commission_percentage', 
        'default_super_agent_id', 
    ];

    protected $casts = [
        'representing_regions' => 'array',
    ];

    public function partner(){
        return $this->belongsTo(Partner::class, 'partner_id');
    }

}
