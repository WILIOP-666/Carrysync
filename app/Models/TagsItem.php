<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TagsItem extends Model
{
    use HasFactory;

    protected $table = 'tags_items';

    protected $fillable = [
        'tags_types_id',
        'tags_item_name',
        'item_color',
        'status'
    ];

    protected $casts = [
        'status' => 'boolean', // Pastikan outputnya true/false, bukan 1/0
    ];

    // Relasi: Item milik satu Type
    public function type(): BelongsTo
    {
        return $this->belongsTo(TagsType::class, 'tags_types_id');
    }
}
