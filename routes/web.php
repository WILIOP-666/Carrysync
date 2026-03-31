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
use App\Http\Controllers\Client\InterestedServiceController;
use App\Http\Controllers\Auth\AcceptInvitationController;
use App\Http\Controllers\Auth\MicrosoftAuthController;
use App\Http\Controllers\Client\ClientEducationController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\PartnersController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\OfficeBranchController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ComposedEmailController;
use App\Http\Controllers\RolesController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserTeamController;
use App\Http\Controllers\TagController;
use App\Http\Controllers\ServiceSettingsController;
use App\Http\Controllers\DocumentationController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\TeamDetailController;
use App\Http\Controllers\SavedFilterController;

Route::delete('/applications/bulk-delete', [\App\Http\Controllers\ApplicationController::class, 'bulkDestroy'])
    ->name('applications.bulk-destroy');

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : Inertia::render('auth/login');
})->name('home');

// Invitation Routes (Guest accessible)
Route::controller(AcceptInvitationController::class)->group(function () {
    Route::get('/invitation/{user}', 'show')->name('invitation.accept');
    Route::post('/invitation/{user}', 'store')->name('invitation.store');
});

// Microsoft Auth Routes
Route::prefix('auth/microsoft')->name('auth.microsoft.')->group(function () {
    Route::get('/redirect', [\App\Http\Controllers\Auth\MicrosoftAuthController::class, 'redirect'])->name('redirect');
    Route::get('/callback', [\App\Http\Controllers\Auth\MicrosoftAuthController::class, 'callback'])->name('callback');
});
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Users Management
    Route::prefix('users')->name('users.')->group(function () {
        Route::get('/export', [UserTeamController::class, 'export'])->name('export');
        Route::get('/', [UserTeamController::class, 'index'])->name('index');
        Route::post('/', [UserTeamController::class, 'store'])->name('store');
        Route::put('/{user}', [UserTeamController::class, 'update'])->name('update');
        Route::post('/{user}/resend', [UserTeamController::class, 'resendInvitation'])->name('resend');
        Route::delete('/{user}', [UserTeamController::class, 'destroy'])->name('destroy');
        Route::get('/user/detail', [TeamDetailController::class, 'show'])->name('show');
        Route::post('/{user}/avatar', [TeamDetailController::class, 'updateAvatar'])->name('avatar.update');
        Route::put('/{user}/reset-password', [UserController::class, 'resetPassword'])->name('reset-password');
    });

    Route::get('/team/user-detail', [TeamDetailController::class, 'show'])->name('team.user-detail');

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
        Route::post('/bulk-delete', 'bulkDestroy')->name('bulkDestroy');
        Route::post('/{partner}/agreement', 'storeAgreement')->name('agreement.store');
        Route::put('/{partner}/agreement', 'updateAgreement')->name('agreement.update');
        Route::post('/{partner}/contacts', 'storeContact')->name('contacts.store');
        Route::delete('/{partner}/contacts/{contact}', 'destroyContact')->name('contacts.destroy');
        Route::post('/{partner}/notes', 'storeNote')->name('notes.store');
        Route::put('/{partner}/notes/{note}', 'updateNote')->name('notes.update');
        Route::delete('/{partner}/notes/{note}', 'destroyNote')->name('notes.destroy');
        Route::post('/{partner}/documents', [AttachmentController::class, 'storeForPartner'])->name('documents.store');
        Route::delete('/{partner}/documents/{attachment}', [AttachmentController::class, 'destroyForPartner'])->name('documents.destroy');
        Route::get('/{partner}/documents/download-all', [AttachmentController::class, 'downloadAllForPartner'])->name('documents.download-all');
        Route::post('/{partner}/appointments', 'storeAppointment')->name('appointments.store');
        Route::put('/{partner}/appointments/{appointment}', 'updateAppointment')->name('appointments.update');
        Route::post('/{partner}/appointments/{appointment}/follow-up', 'storeFollowUp')->name('appointments.follow-up');
        Route::delete('/{partner}/appointments/{appointment}', 'destroyAppointment')->name('appointments.destroy');
        Route::post('/{partner}/tasks', 'storeTask')->name('tasks.store');
        Route::put('/{partner}/tasks/{task}', 'updateTask')->name('tasks.update');
        Route::delete('/{partner}/tasks/{task}', 'destroyTask')->name('tasks.destroy');
        Route::post('/{partner}/promotions', [PartnersController::class, 'storePromotion']);
        Route::put('/{partner}/promotions/{promotion}', [PartnersController::class, 'updatePromotion']);
        Route::delete('/{partner}/promotions/{promotion}', [PartnersController::class, 'destroyPromotion']);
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
        Route::get('/filter-suggestions', 'getFilterSuggestions')->name('filter-suggestions');
        Route::get('/search-particular', 'searchParticular')->name('search-particular');
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{client}/detail', 'show')->name('show');
        Route::get('/{client}/edit', 'edit')->name('edit');
        Route::put('/{client}', 'update')->name('update');
        Route::delete('/{client}', 'destroy')->name('destroy');
    });

    // Interested Services (nested under a client)
    Route::prefix('clients/{client}/interested-services')->name('clients.interested-services.')->group(function () {
        Route::post('/', [InterestedServiceController::class, 'store'])->name('store');
        Route::put('/{service}', [InterestedServiceController::class, 'update'])->name('update');
        Route::delete('/{service}', [InterestedServiceController::class, 'destroy'])->name('destroy');
    });

    // Client Documents
    Route::prefix('clients/{client}/documents')->name('clients.documents.')->group(function () {
        Route::get('/', [ClientDocumentController::class, 'getClientDocuments'])->name('index');
        Route::post('/', [ClientDocumentController::class, 'storeClientDocument'])->name('store');
        Route::delete('/{document}', [ClientDocumentController::class, 'destroyClientDocument'])->name('destroy');
    });

    Route::prefix('client-applications')->group(function () {
        Route::get('/', [ClientApplicationController::class, 'index'])->name('client-applications.index');
        Route::get('/create', [ClientApplicationController::class, 'create'])->name('client-applications.create');
        Route::post('/', [ClientApplicationController::class, 'store'])->name('client-applications.store');
        Route::get('/{application}/detail', [ClientApplicationController::class, 'show'])->name('client-applications.show');
        Route::put('/{application}', [ClientApplicationController::class, 'update'])->name('client-applications.update');
        Route::patch('/{application}/status', [ClientApplicationController::class, 'updateStatus'])->name('client-applications.updateStatus');
        Route::delete('/{application}', [ClientApplicationController::class, 'destroy'])->name('client-applications.destroy');

        // Get all activities
        Route::get('/{application}/activities', [ClientActivityController::class, 'index'])
            ->name('applications.activities.index');
        Route::get('/{application}/timeline-activities', [ClientActivityController::class, 'timelineActivities'])
            ->name('applications.timeline-activities');
        
        // Stage management
        Route::get('/{application}/stages', [ClientActivityController::class, 'getStages'])
            ->name('applications.stages.index');
        Route::post('/{application}/stages/next', [ClientActivityController::class, 'moveToNextStage'])
            ->name('applications.stages.next');
        Route::post('/{application}/stages/previous', [ClientActivityController::class, 'moveToPreviousStage'])
            ->name('applications.stages.previous');
        // Note activity management
        Route::post('/{application}/activitynotes', [ClientActivityController::class, 'createNote'])
            ->name('applications.activitynotes.create');
        Route::put('/{application}/activitynotes/{activity}', [ClientActivityController::class, 'updateNote'])
            ->name('applications.activitynotes.update');
        Route::delete('/{application}/activitynotes/{activity}', [ClientActivityController::class, 'deleteNote'])
            ->name('applications.activitynotes.delete');

        // Note management
        Route::get('/{application}/notes', [ClientNotesController::class, 'index'])
            ->name('applications.notes.index');
        Route::post('/{application}/notes', [ClientNotesController::class, 'store'])
            ->name('applications.notes.store');
        Route::put('/{application}/notes/{note}', [ClientNotesController::class, 'update'])
            ->name('applications.notes.update');
        Route::delete('/{application}/notes/{note}', [ClientNotesController::class, 'destroy'])
            ->name('applications.notes.delete');
        Route::post('/{application}/notes/{note}/toggle-pin', [ClientNotesController::class, 'togglePin'])
            ->name('applications.notes.toggle-pin');
        // Document management
        Route::get('/{application}/documents', [ClientDocumentController::class, 'index'])
            ->name('applications.documents.index');

        Route::post('/{application}/activitydocuments', [ClientActivityController::class, 'uploadDocuments'])
            ->name('applications.activitydocuments.upload');

        Route::post('/{application}/documents/upload', [ClientDocumentController::class, 'upload'])
            ->name('applications.documents.upload');

        Route::delete('/{application}/documents/{document}', [ClientDocumentController::class, 'destroy'])
            ->name('applications.documents.destroy');
        // Email
        Route::post('/{application}/emails', [ClientActivityController::class, 'sendEmail'])
            ->name('applications.emails.send');

        // Task management (for application workflow tabs)
        Route::get('/{application}/tasks', [ClientTaskController::class, 'index'])
            ->name('applications.tasks.index');
        Route::get('/{application}/tasks/{task}', [ClientTaskController::class, 'show'])
            ->name('applications.tasks.show');
        Route::post('/{application}/tasks', [ClientTaskController::class, 'store'])
            ->name('applications.tasks.store');
        Route::put('/{application}/tasks/{task}', [ClientTaskController::class, 'update'])
            ->name('applications.tasks.update');
        Route::delete('/{application}/tasks/{task}', [ClientTaskController::class, 'destroy'])
            ->name('applications.tasks.destroy');
        // Get users for task assignment dropdown
        Route::get('/{application}/tasks-users', [ClientTaskController::class, 'getUsers'])
            ->name('applications.tasks.users');
        // Task attachment management
        Route::post('/{application}/tasks/{task}/attachments', [ClientTaskController::class, 'uploadAttachment'])
            ->name('applications.tasks.attachments.upload');
        Route::delete('/{application}/tasks/{task}/attachments/{attachment}', [ClientTaskController::class, 'deleteAttachment'])
            ->name('applications.tasks.attachments.delete');
    });

    // Attachment downloads (outside application scope)
    Route::get('/attachments/{attachment}/download', [ClientActivityController::class, 'downloadAttachment'])
        ->name('attachments.download');
    Route::get('/activities/{activity}/attachments/download', [ClientActivityController::class, 'downloadAllAttachments'])
        ->name('activities.attachments.download-all');

    Route::prefix('education')->controller(ClientEducationController::class)->name('education.')->group(function () {
        Route::post('/store/{client}', 'storeEducation')->name('store');
        Route::put('/update/{id}', 'updateEducation')->name('update');
        Route::delete('/destroy/{id}', 'destroyEducation')->name('destroy');
        Route::post('/english-score/update', 'updateEnglishScore')->name('english-score.update');
        Route::delete('/english-score/destroy/{id}', 'destroyEnglishScore')->name('english-score.destroy');
        Route::post('/other-score/update', 'updateOtherScore')->name('other-score.update');
        Route::delete('/other-score/destroy/{id}', 'destroy')->name('other-score.destroy');
    });

    Route::post('/appointment', [AppointmentController::class, 'store'])->name('clients.appointment.store');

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

    Route::prefix('manage-email')->controller(ComposedEmailController::class)->name('manage-email.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/search-contacts', 'searchContacts')->name('search-contacts');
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

    Route::prefix('documentation')->controller(DocumentationController::class)->name('documentation.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/architecture', 'architecture')->name('architecture');
        Route::get('/structure', 'structure')->name('structure');
        Route::get('/data-models', 'dataModels')->name('data-models');
        Route::get('/api-routes', 'apiRoutes')->name('api-routes');
        Route::get('/frontend', 'frontend')->name('frontend');
        Route::get('/components', 'components')->name('components');
        Route::get('/ui-library', 'uiLibrary')->name('ui-library');
        Route::get('/style-guide', 'styleGuide')->name('style-guide');
        Route::get('/workflow-system', 'workflowSystem')->name('workflow-system');
        Route::get('/branch-guideline', 'branchGuideline')->name('branch-guideline');
        Route::get('/pr-guideline', 'prGuideline')->name('pr-guideline');
        Route::get('/qa-guideline', 'qaGuideline')->name('qa-guideline');
        Route::get('/social-auth', 'socialAuth')->name('social-auth');
        Route::get('/application-management', 'applicationManagement')->name('application-management');
        Route::get('/client-management', 'clientManagement')->name('client-management');
        Route::get('/partners', 'partners')->name('partners');
        Route::get('/team-permissions', 'teamPermissions')->name('team-permissions');
        Route::get('/company-branch', 'companyBranch')->name('company-branch');
        Route::get('/manage-tags', 'manageTags')->name('manage-tags');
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

        // Bulk Delete data
        Route::post('/bulk-delete', [ServiceSettingsController::class, 'bulkDestroy'])->name('bulkDestroy');

        // Update data (Inline Edit & Status Toggle)
        Route::put('/{id}', [ServiceSettingsController::class, 'update'])->name('update');

        // Delete data
        Route::delete('/{id}', [ServiceSettingsController::class, 'destroy'])->name('destroy');
    });

    // Saved Filters
    Route::prefix('saved-filters')->name('saved-filters.')->group(function () {
        Route::get('/', [SavedFilterController::class, 'index'])->name('index');
        Route::post('/', [SavedFilterController::class, 'store'])->name('store');
        Route::put('/{id}', [SavedFilterController::class, 'update'])->name('update');
        Route::delete('/{id}', [SavedFilterController::class, 'destroy'])->name('destroy');
    });

});

require __DIR__ . '/settings.php';
