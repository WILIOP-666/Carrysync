<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 
        'sync', 
        'partner_id', 
        'revenue_type', 
        'duration', 
        'intake_month', 
        'description', 
        'notes', 
        'product_type', 
        'enrolled', 
        'in_progress'
    ];
}
