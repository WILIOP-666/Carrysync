<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\Client\ClientController;
use App\Http\Controllers\Client\ClientApplicationController;
use App\Http\Controllers\PartnersController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OfficeBranchController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ComposedEmailController;
use App\Models\Client;

Route::get('/', function () {
    return auth()->check() 
        ? redirect()->route('dashboard') 
        : Inertia::render('auth/login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('/users', function () {
        return Inertia::render('user');
    })->name('users');

    Route::get('/permission ', function () {
        return Inertia::render('permission');
    })->name('permission');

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

    Route::prefix('client-applications')->controller(ClientApplicationController::class)->name('client-applications.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{application}/detail', 'show')->name('show');
        Route::put('/{application}', 'update')->name('update');
        Route::delete('/{application}', 'destroy')->name('destroy');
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

    Route::prefix('workflows')->controller(WorkflowController::class)->name('workflows.')->group(function(){
        Route::get('/', 'index')->name('index');
        Route::patch('/{workflow}/toggle-status', 'toggleStatus')->name('toggle-status');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{workflow}/edit', 'edit')->name('edit');
        Route::put('/{workflow}', 'update')->name('update');
    });

    Route::prefix('composed-email')->controller(ComposedEmailController::class)->name('composed-email.')->group(function(){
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

});

require __DIR__.'/settings.php';
