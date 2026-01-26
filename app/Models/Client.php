<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Client extends Model
{
    use HasFactory;
    protected $primaryKey = 'client_id';

    protected $fillable = [
        'name',
        'email',
        'assignee_id',
        'rating',
        'dob',
    ];

    protected $casts = [
        'dob' => 'date',
        'rating' => 'integer',
    ];

    /**
     * Get the applications for the client.
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'client_id', 'client_id');
    }
    /**
     * Get the user (assignee) for the client.
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id', 'id');
    }
}
