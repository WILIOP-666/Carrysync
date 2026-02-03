<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    protected $table = 'roles';
    protected $primaryKey = 'role_id';
    
    protected $fillable = [
        'role_name',
        'description',
    ];

    public function users() {
        return $this->hasMany(User::class, 'role_id', 'role_id');
    }

     /**
     * Get permissions for this role
     */
    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(
            Permission::class,
            'role_permission',
            'role_id',
            'permission_id'
        )->withTimestamps();
    }

    // Check if role has a specific permission
    public function hasPermission(string $permissionName): bool
    {
        return $this->permissions()
            ->where('permission_name', $permissionName)
            ->exists();
    }
    
    // Check if role can perform action on resource
    public function can(string $resource, string $action): bool
    {
        return $this->permissions()
            ->where('resource', $resource)
            ->where('action', $action)
            ->exists();
    }
}
