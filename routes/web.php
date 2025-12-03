<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

use App\Http\Controllers\ClientController;
use App\Http\Controllers\PartnersController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OfficeBranchController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::prefix('partners')->controller(PartnersController::class)->name('partners.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
    });

    Route::prefix('products')->controller(ProductController::class)->name('products.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
    });

    Route::prefix('workflows')->controller(WorkflowController::class)->name('workflows.')->group(function(){
        Route::get('/', 'index')->name('index');
        Route::patch('/{workflow}/toggle-status', 'toggleStatus')->name('toggle-status');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{workflow}/edit', 'edit')->name('edit');
        Route::put('/{workflow}', 'update')->name('update');
    });

    Route::prefix('companys')->controller(OfficeBranchController::class)->name('companys.')->group(function () {
        Route::get('/', 'index')->name('index');
    });

    Route::prefix('client')->controller(ClientController::class)->name('client.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
    });

});

require __DIR__.'/settings.php';
