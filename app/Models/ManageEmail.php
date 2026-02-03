<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManageEmail extends Model
{
    protected $table = 'manage_emails';

    protected $fillable = [
        'email_id',
        'display_name',
        'nipuna_email',
        'incoming_rule',
        'shared_users',
        'email_signature',
        'is_active',
        'created_by',
    ];

    protected $casts = [
        'shared_users' => 'array',
        'is_active' => 'boolean',
    ];
}
