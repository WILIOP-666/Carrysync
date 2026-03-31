<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    protected $primaryKey = 'promotion_id';

    protected $fillable = [
        'partner_id',
        'title',
        'description',
        'start_date',
        'expiry_date',
        'related_to',
        'products',
    ];

    protected $casts = [
        'products'    => 'array',
        'start_date'  => 'date',
        'expiry_date' => 'date',
    ];

    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }
}
