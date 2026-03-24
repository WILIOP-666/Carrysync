<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $primaryKey = 'appointment_id';

    protected $fillable = [
        'partner_id',
        'application_id',
        'client_name',
        'title',
        'timezone',
        'date',
        'time',
        'description',
        'related_to',
        'assignee_id',
        'status',
        'status',
        'reschedule_reason',
        'invitees',
    ];

    protected $casts = [
        'invitees' => 'array',
        'date'     => 'date',
    ];

    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }
}
