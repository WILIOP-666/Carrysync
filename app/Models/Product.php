<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = 'products';
    protected $primaryKey = 'product_id';
    protected $fillable = [
        'name', 
        'sync', 
        'partner_id', 
        'revenue_type', 
        'duration', 
        'intake_month', 
        'description', 
        'notes', 
        'product_type_id', 
        'enrolled', 
        'in_progress'
    ];

    public function partner(){
        return $this->belongsTo(Partner::class,'partner_id');
    }

    public function productType(){
        return $this->belongsTo(ProductType::class,'product_type_id');
    }

    public function branches(){
        return $this->belongsToMany(PartnerBranch::class,'product_partner_branches','product_id','partner_branch_id');
    }
}
