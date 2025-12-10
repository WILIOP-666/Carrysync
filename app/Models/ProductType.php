<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductType extends Model
{
     protected $table = 'product_types';
    protected $primaryKey = 'product_type_id';
    protected $fillable = [
        'type', 	
    ];

    public function products() {
        return $this->hasMany(Products::class, 'product_type_id', 'product_type_id');
    }
}
