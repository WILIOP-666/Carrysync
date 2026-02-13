<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Schedule the expiry check
use Illuminate\Support\Facades\Schedule;
Schedule::command('users:expire-pending')->hourly();
