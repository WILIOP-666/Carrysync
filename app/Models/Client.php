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
        'office_branch_id',
        'rating',
        'dob',
        'phone',
        'added_from',
        'notes',
        'client_id',
        'client_portal',
        'tags',
        'status',
        'priority',
    ];

    protected $casts = [
        'dob' => 'date',
        'rating' => 'integer',
    ];

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-generate internal_id when creating a new client
        static::creating(function ($client) {
            if (empty($client->internal_id)) {
                $client->internal_id = 'CLT-' . strtoupper(uniqid());
            }
        });
    }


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

    /**
     * Get the office branch for the client.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(OfficeBranch::class, 'office_branch_id', 'office_branch_id');
    }

     /**
     * Scope a query to only include active clients.
     */
    public function scopeActive($query)
    {
        return $query->where('status', '!=', 'archived');
    }

    /**
     * Scope a query to filter by status.
     */
    public function scopeStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope a query to filter by assignee.
     */
    public function scopeAssignedTo($query, $userId)
    {
        return $query->where('assignee_id', $userId);
    }

    /**
     * Scope a query to filter by branch.
     */
    public function scopeBranch($query, $branchId)
    {
        return $query->where('office_branch_id', $branchId);
    }

    /**
     * Get the client's full name with ID.
     */
    public function getFullIdentifierAttribute(): string
    {
        return $this->name . ' (' . ($this->client_id ?? $this->internal_id) . ')';
    }

    /**
     * Get the client's tags as an array.
     */
    public function getTagsArrayAttribute(): array
    {
        return $this->tags ? explode(',', $this->tags) : [];
    }

    /**
     * Check if client has a specific tag.
     */
    public function hasTag(string $tag): bool
    {
        return in_array(trim($tag), $this->tags_array);
    }
}
