<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PartnerBranch extends Model
{
    use HasFactory;

    protected $table = 'partner_branches';
    protected $primaryKey = 'partner_branch_id';
    protected $fillable = [
        'branch_name', 
        'email', 
        'country',
        'state',
        'city',
        'partner_id',
    ];

    public function partner() {
        return $this->belongsTo(Partner::class, 'partner_id');
    }

    public function products() {
        return $this->hasMany(Products::class, 'partner_branch_id');
    }

    public function contacts()
    {
        return $this->hasMany(PartnerContact::class, 'branch_id', 'partner_branch_id');
    } 
}
