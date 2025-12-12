<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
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
}
