<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterCategory extends Model
{
    protected $table = 'master_categorys';
    protected $primaryKey = 'master_category_id';
    protected $fillable = [	
        'category', 
    ];

    public function partner() {
        return $this->hasMany(Partner::class, 'master_category_id');
    }

    public function partnerType() {
        return $this->hasMany(Partner::class, 'master_category_id');
    }
}
