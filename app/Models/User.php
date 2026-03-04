<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'title',
        'password',
        'avatar',
        'role_id',
        'office_branch_id',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    public function officeBranch() {
        return $this->belongsTo(OfficeBranch::class, 'office_branch_id');
    }

    public function roles() {
        return $this->belongsToMany(Role::class, 'user_teams', 'user_id', 'role_id')
                    ->withPivot('office_branch_id')
                    ->withTimestamps();
    }

    public function role() {
        return $this->belongsTo(Role::class, 'role_id', 'role_id');
    }


    public function assignedClients() {
        return $this->hasMany(Client::class, 'assignee_id', 'id');
    }

    public function documentType() {
        return $this->hasMany(DocumentType::class, 'user_id');
    }

    public function tasks() {
        return $this->hasMany(Task::class, 'assignee_id');
    }


    public function followers() {
        return $this->hasMany(TaskFollower::class, 'user_id');
    }

    public function socialAccounts(): HasMany
    {
        return $this->hasMany(SocialAccount::class);
    }

    /**
     * Get the connected Microsoft account
     */
    public function microsoftAccount(): ?SocialAccount
    {
        return $this->socialAccounts()->where('provider', 'azure')->first();
    }

    // /**
    //  * Check if user has a specific permission
    //  */
    // public function hasPermission(string $permissionName): bool
    // {
    //     return $this->role?->hasPermission($permissionName) ?? false;
    // }

    // /**
    //  * Check if user can perform action on resource
    //  */
    // public function can(string $action, string $resource = null): bool
    // {
    //     if (!$this->role) {
    //         return false;
    //     }

    //     $permission = $this->role->permissions()
    //         ->when($resource, fn($q) => $q->where('resource', $resource))
    //         ->first();

    //     if (!$permission) {
    //         return false;
    //     }

    //     return match($action) {
    //         'create' => $permission->can_create,
    //         'read' => $permission->can_read,
    //         'update' => $permission->can_update,
    //         'delete' => $permission->can_delete,
    //         default => false,
    //     };
    // }

    // /**
    //  * Get all permissions for this user
    //  */
    // public function getPermissions()
    // {
    //     return $this->role?->permissions ?? collect([]);
    // }
    /**
     * Send the password reset notification.
     *
     * @param  string  $token
     * @return void
     */
    public function sendPasswordResetNotification($token)
    {
        $this->notify(new \App\Notifications\ResetPasswordNotification($token));
    }
}
