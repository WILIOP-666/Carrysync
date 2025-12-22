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
        'username',
        'name',
        'email',
        'password',
        'role_id',
        'office_branch_id'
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

    public function office_branch() {
        return $this->belongsTo(OfficeBranch::class, 'office_branch_id');
    }

    public function role() {
        return $this->belongsTo(Roles::class, 'role_id', 'role_id');
    }


    public function assignedClients() {
        return $this->hasMany(Client::class, 'assignee_id', 'id');
    }

    public function documentType() {
        return $this->hasMany(DocumentType::class, 'user_id');
    }

    public function tasks() {
        return $this->hasMany(Task::class, 'assignnee_id');
    }


    public function followers() {
        return $this->hasMany(TaskFollower::class, 'user_id');
    }
}
