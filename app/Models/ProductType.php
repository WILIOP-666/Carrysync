<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\MasterCategory;

class ProductType extends Model
{
    protected $table = 'product_types';
    protected $primaryKey = 'product_type_id';

    protected $fillable = [
        'type',
        'master_category_id', // Tambahan
        'is_active'           // Tambahan
    ];

    public function products()
    {
        return $this->hasMany(Product::class, 'product_type_id', 'product_type_id');
    }

    // Relasi ke Master Category (Penting untuk UI)
    public function masterCategory()
    {
        return $this->belongsTo(MasterCategory::class, 'master_category_id', 'master_category_id');
    }

    public function masterCategory() {
        return $this->belongsTo(MasterCategory::class, 'master_category_id', 'master_category_id');
    }
}
