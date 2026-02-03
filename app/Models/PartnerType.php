<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PartnerType extends Model
{
    protected $table = 'partner_types';
    protected $primaryKey = 'partner_type_id';
    protected $fillable = [
        'master_category_id',
        'type',
        'is_active' // Tambahan
    ];

    public function masterCategory()
    {
        return $this->belongsTo(MasterCategory::class, 'master_category_id');
    }

    public function partner()
    {
        return $this->hasMany(Partner::class, 'partner_type_id');
    }
}
