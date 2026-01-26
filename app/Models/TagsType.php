<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TagsType extends Model
{
    use HasFactory;

    protected $table = 'tags_types';

    protected $fillable = [
        'tags_type_name'
    ];

    // Relasi: Satu Type punya banyak Item
    public function items(): HasMany
    {
        return $this->hasMany(TagsItem::class, 'tags_types_id');
    }
}
