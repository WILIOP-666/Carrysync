<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterEnglishTest extends Model 
{
    // Pastikan nama tabel sesuai dengan yang ada di HeidiSQL (master_english_tests)
    protected $table = 'master_english_tests';
    
    protected $guarded = [];

    // Jika ingin memudahkan pencarian dari sisi Master
    public function scores()
    {
        return $this->hasMany(EnglishTestScore::class, 'english_test_id');
    }
}