<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OtherTestScore extends Model
{
    protected $guarded = [];

    /**
     * Relasi ke Client (Siswa/Pemilik Skor)
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }

    /**
     * BARU: Relasi ke Tabel Master (Untuk mengambil nama SAT I, GRE, GMAT, dll)
     */
    public function masterTest(): BelongsTo
    {
        // 'other_test_id' adalah nama kolom di tabel other_test_scores
        return $this->belongsTo(MasterOtherTest::class, 'other_test_id');
    }
}