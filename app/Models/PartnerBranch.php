<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PartnerBranch extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 
        'email', 
        'country', 
        'city',
        'partner_id',
    ];

    public function partner() {
        return $this->belongsTo(Partner::class, 'partner_id');
    }
}
