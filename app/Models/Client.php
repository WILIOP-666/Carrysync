<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Client extends Model
{
    use HasFactory;

    // Tentukan primary key jika bukan 'id'
    protected $primaryKey = 'client_id';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'dob',
        'rating',
        'assignee_id', 
    ];

    protected $casts = [
    'dob' => 'date',
    'created_at' => 'datetime',
    'updated_at' => 'datetime',
];

    /**
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * Relasi ke Education Background
     * Satu client bisa punya banyak riwayat pendidikan (hasMany)
     */
    public function educations(): HasMany
    {
        return $this->hasMany(EducationBackground::class, 'client_id', 'client_id');
    }

    /**
     * Relasi ke English Test Scores
     */
    public function englishScores(): HasMany
    {
        return $this->hasMany(EnglishTestScore::class, 'client_id', 'client_id');
    }

    /**
     * Relasi ke Other Test Scores (SAT, GRE, dsb)
     */
    public function otherScores(): HasMany
    {
        return $this->hasMany(OtherTestScore::class, 'client_id', 'client_id');
    }

    /**
     * Relasi ke Applications (Proses Visa/Sekolah)
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'client_id', 'client_id');
    }
}