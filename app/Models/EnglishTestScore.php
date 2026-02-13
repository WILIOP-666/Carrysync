<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EnglishTestScore extends Model
{
    protected $table = 'english_test_scores'; // Sesuaikan dengan HeidiSQL
    protected $guarded = [];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }

    // Relasi ini yang akan dipanggil di Controller: ->with('masterTest')
    public function masterTest(): BelongsTo
    {
        // 'english_test_id' adalah kolom di tabel english_test_scores
        // id adalah primary key di tabel master_english_tests
        return $this->belongsTo(MasterEnglishTest::class, 'english_test_id', 'id');
    }
}