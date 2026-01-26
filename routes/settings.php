<?php

use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\TwoFactorAuthenticationController;
use App\Http\Controllers\ComposedEmailController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('auth')->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/password', [PasswordController::class, 'edit'])->name('user-password.edit');

    Route::put('settings/password', [PasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::get('settings/appearance', function () {
        return Inertia::render('settings/appearance');
    })->name('appearance.edit');

    // Route::get('settings/company', function () {
    //     return Inertia::render('settings/company');
    // })->name('company.edit');

    Route::get('settings/email', [ComposedEmailController::class, 'index'])
        ->name('email.edit');
    Route::post('settings/email', [ComposedEmailController::class, 'store'])
        ->name('email.store');
    Route::put('settings/email/{manageEmail}', [ComposedEmailController::class, 'update'])
        ->name('email.update');
    Route::delete('settings/email/{manageEmail}', [ComposedEmailController::class, 'destroy'])
        ->name('email.destroy');
    Route::patch('settings/email/{manageEmail}/toggle-status', [ComposedEmailController::class, 'toggleStatus'])
        ->name('email.toggle-status');

    Route::get('settings/two-factor', [TwoFactorAuthenticationController::class, 'show'])
        ->name('two-factor.show');
});
