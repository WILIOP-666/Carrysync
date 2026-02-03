<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Permission extends Model
{
     protected $fillable = [
        'permission_name',
        'resource',
        'action',
        'display_name',
        'description',
    ];

     /**
     * Get roles that have this permission
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(
            Role::class,
            'role_permission',
            'permission_id',
            'role_id'
        )->withTimestamps();
    }

    // Helper to group permissions by resource
    public static function groupedByResource()
    {
        return self::all()->groupBy('resource');
    }
}
