<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\Client\ClientController;
use App\Http\Controllers\Client\ClientApplicationController;
use App\Http\Controllers\Client\ClientActivityController;
use App\Http\Controllers\Client\ClientDocumentController;
use App\Http\Controllers\Client\ClientNotesController;
use App\Http\Controllers\Client\ClientTaskController;
use App\Http\Controllers\PartnersController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OfficeBranchController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ComposedEmailController;
use App\Http\Controllers\RolesController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\ServiceSettingsController;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : Inertia::render('auth/login');
})->name('home');

// Invitation Routes (Guest accessible)
Route::controller(App\Http\Controllers\Auth\AcceptInvitationController::class)->group(function () {
    Route::get('/invitation/{user}', 'show')->name('invitation.accept');
    Route::post('/invitation/{user}', 'store')->name('invitation.store');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Users Management
    Route::prefix('users')->name('users.')->group(function () {
        Route::get('/', [App\Http\Controllers\UserTeamController::class, 'index'])->name('index');
        Route::post('/', [App\Http\Controllers\UserTeamController::class, 'store'])->name('store');
        Route::put('/{user}', [App\Http\Controllers\UserTeamController::class, 'update'])->name('update');
        Route::post('/{user}/resend', [App\Http\Controllers\UserTeamController::class, 'resendInvitation'])->name('resend');
        Route::delete('/{user}', [App\Http\Controllers\UserTeamController::class, 'destroy'])->name('destroy');
    });

    // Roles Management
    Route::prefix('roles')->name('roles.')->group(function () {
        Route::get('/', [RolesController::class, 'index'])->name('index');
        Route::post('/', [RolesController::class, 'store'])->name('store');
        Route::get('/{role}', [RolesController::class, 'show'])->name('show');
        Route::put('/{role}', [RolesController::class, 'update'])->name('update');
        Route::delete('/{role}', [RolesController::class, 'destroy'])->name('destroy');
        Route::post('/bulk-delete', [RolesController::class, 'bulkDestroy'])->name('bulkDestroy');
    });

    // Permissions Management
    Route::prefix('permissions')->name('permissions.')->group(function () {
        Route::get('/', [PermissionController::class, 'index'])->name('index');
        Route::post('/store', [PermissionController::class, 'store'])->name('store');
        Route::put('/{permission}', [PermissionController::class, 'update'])->name('update');
        Route::delete('/{permission}', [PermissionController::class, 'destroy'])->name('destroy');
        Route::post('/delete-resource', [PermissionController::class, 'destroyByResource'])->name('destroyResource');
    });

    Route::get('/templates', function () {
        return Inertia::render('templates/Index');
    })->name('templates.index');

    Route::prefix('partners')->controller(PartnersController::class)->name('partners.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{partner}/detail', 'show')->name('show');
        Route::get('/{partner}/edit', 'edit')->name('edit');
        Route::put('/{partner}', 'update')->name('update');
        Route::delete('/{partner}', 'destroy')->name('destroy');
    });

    Route::prefix('products')->controller(ProductController::class)->name('products.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{product}/edit', 'edit')->name('edit');
        Route::put('/{product}', 'update')->name('update');
        Route::delete('/{product}', 'destroy')->name('destroy');
    });

    Route::prefix('clients')->controller(ClientController::class)->name('clients.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{client}/detail', 'show')->name('show');
        Route::get('/{client}/edit', 'edit')->name('edit');
        Route::put('/{client}', 'update')->name('update');
        Route::delete('/{client}', 'destroy')->name('destroy');
    });

    Route::prefix('education')->controller(ClientController::class)->name('education.')->group(function () {
        Route::post('/store/{client}', 'storeEducation')->name('store');
        Route::put('/update/{id}', 'updateEducation')->name('update');
        Route::delete('/destroy/{id}', 'destroyEducation')->name('destroy');
        Route::post('/english-score/update', 'updateEnglishScore')->name('english-score.update');
        Route::delete('/english-score/destroy/{id}', 'destroyEnglishScore')->name('english-score.destroy');
        Route::post('/other-score/update', 'updateOtherScore')->name('other-score.update');
        Route::delete('/other-score/destroy/{id}', 'destroy')->name('other-score.destroy');
    });

    Route::prefix('education')->controller(ClientController::class)->name('education.')->group(function () {
        Route::post('/store/{client}', 'storeEducation')->name('store');
        Route::put('/update/{id}', 'updateEducation')->name('update');
        Route::delete('/destroy/{id}', 'destroyEducation')->name('destroy');
        Route::post('/english-score/update', 'updateEnglishScore')->name('english-score.update');
        Route::delete('/english-score/destroy/{id}', 'destroyEnglishScore')->name('english-score.destroy');
        Route::post('/other-score/update', 'updateOtherScore')->name('other-score.update');
        Route::delete('/other-score/destroy/{id}', 'destroy')->name('other-score.destroy');
    });

    Route::prefix('applications')->controller(ApplicationController::class)->name('applications.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{id}', 'show')->name('show');
        Route::get('/{id}/edit', 'edit')->name('edit');
        Route::put('/{id}', 'update')->name('update');
        Route::delete('/{id}', 'destroy')->name('destroy');
        Route::patch('/{id}/status', 'updateStatus')->name('updateStatus');
        Route::patch('/{id}/stage', 'updateStage')->name('updateStage');
        Route::patch('/{id}/assign', 'assign')->name('assign');
    });

    Route::prefix('workflows')->controller(WorkflowController::class)->name('workflows.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::patch('/{workflow}/toggle-status', 'toggleStatus')->name('toggle-status');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{workflow}/edit', 'edit')->name('edit');
        Route::put('/{workflow}', 'update')->name('update');
    });

    Route::prefix('manage-email')->controller(ComposedEmailController::class)->name('manage-email.')->group(function(){
        Route::get('/', 'index')->name('index');
    });

    Route::prefix('companys')->controller(OfficeBranchController::class)->name('companys.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store');
        Route::put('/{id}', 'update')->name('update');
        Route::delete('/{id}', 'destroy')->name('destroy');
    });

    Route::prefix('tasks')->controller(TaskController::class)->name('tasks.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{task}/detail', 'show')->name('show');
        Route::get('/{task}/edit', 'edit')->name('edit');
        Route::put('/{task}', 'update')->name('update');
        Route::delete('/{task}', 'destroy')->name('destroy');
    });

    Route::prefix('tags')->controller(TagController::class)->name('tags.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('/', 'store')->name('store');
        Route::put('/{id}', 'update')->name('update');
        Route::delete('/{tag}', 'destroy')->name('destroy');

        // --- ITEM ---
        Route::post('/item', 'storeItem')->name('item.store');
        Route::put('/item/{id}', 'updateItem')->name('item.update');

        // --- DELETE ITEM ---
        Route::delete('/item/{id}', 'destroyItem')->name('item.destroy');
    });

    Route::prefix('service-settings')->name('serviceSettings.')->group(function () {
        // Menampilkan halaman (Index)
        Route::get('/', [ServiceSettingsController::class, 'index'])->name('index');

        // Menyimpan data baru (Product Type / Partner Type / Discontinue)
        Route::post('/', [ServiceSettingsController::class, 'store'])->name('store');

        // Update data (Inline Edit & Status Toggle)
        Route::put('/{id}', [ServiceSettingsController::class, 'update'])->name('update');

        // Delete data
        Route::delete('/{id}', [ServiceSettingsController::class, 'destroy'])->name('destroy');
    });
});

require __DIR__ . '/settings.php';
