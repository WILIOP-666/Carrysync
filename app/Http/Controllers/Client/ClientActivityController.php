<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Services\WorkflowStageService;
use App\Models\Activity;
use App\Models\ActivityAttachment;
use App\Models\Attachment;
use App\Models\Application;
use App\Models\ApplicationStage;
use App\Models\Notes;
use App\Models\WorkflowStages;
use App\Enums\ActivityType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;


class ClientActivityController extends Controller
{
    /**
     * Get all activities for an application.
     */
    public function index(Request $request, string $applicationId)
    {
        $application = Application::with(['workflow', 'client'])
            ->findOrFail($applicationId);

        $query = Activity::where('application_id', $applicationId)
            ->with(['user', 'stage', 'attachments']);

        // Filter by stage if provided (for per-stage pagination)
        if ($request->has('stage_id')) {
            $query->where('stage_id', $request->stage_id);
        }

        // Sort direction: 'asc' for oldest first, 'desc' for newest first (default)
        $direction = in_array($request->direction, ['asc', 'desc']) ? $request->direction : 'desc';
        $query->orderBy('created_at', $direction);

        // Pagination 5 as per user request
        $perPage = 5;
        $paginatedActivities = $query->paginate($perPage);

        $activities = collect($paginatedActivities->items())->map(function ($activity) {
            return [
                'id' => $activity->activity_id,
                'application_id' => $activity->application_id,
                'type' => $activity->activity_type->value ?? $activity->activity_type,
                'title' => $activity->title,
                'description' => $activity->description,
                'user' => [
                    'id' => $activity->user->id,
                    'name' => $activity->user->name,
                ],
                // ... rest of the map
                'stage' => $activity->stage ? [
                    'id' => $activity->stage->stage_id,
                    'name' => $activity->stage->stage_name,
                ] : null,
                'metadata' => $activity->metadata,
                'attachments' => $activity->attachments->map(fn($att) => [
                    'id' => $att->attachment_id,
                    'name' => $att->file_name,
                    'size' => $att->formatted_size,
                    'type' => $att->file_type,
                    'download_url' => $att->download_url,
                ]),
                'created_at' => $activity->created_at->format('d D, M Y h:i A'),
            ];
        });

        return response()->json([
            'activities' => $activities,
            'pagination' => [
                'current_page' => $paginatedActivities->currentPage(),
                'last_page' => $paginatedActivities->lastPage(),
                'total' => $paginatedActivities->total(),
                'has_more' => $paginatedActivities->hasMorePages(),
            ]
        ]);
    }

    /**
     * Move to the next stage.
     */
    public function moveToNextStage(Request $request, string $applicationId)
    {
        return DB::transaction(function () use ($request, $applicationId) {
            $application = Application::findOrFail($applicationId);
            
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $applicationId)
                ->where('status', 'in_progress')
                ->with('stage')
                ->firstOrFail();

            // Validate that current stage can be completed
            $this->validateStageCompletion($currentStage);

            // Get next stage
            $nextStage = $currentStage->stage->nextStage();
            
            if (!$nextStage) {
                return response()->json([
                    'error' => 'This is the last stage. Application can be marked as completed.',
                ], 422);
            }

            // Complete current stage
            $currentStage->markAsCompleted(auth()->id());

            // Create or update next stage as in_progress
            $nextApplicationStage = ApplicationStage::firstOrCreate(
                [
                    'application_id' => $applicationId,
                    'stage_id' => $nextStage->stage_id,
                ],
                [
                    'status' => 'pending',
                ]
            );
            
            $nextApplicationStage->markAsInProgress();

            // Create activity log
            Activity::createStageMove(
                $applicationId,
                $currentStage->stage_id,
                $nextStage->stage_id,
                auth()->id()
            );

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Successfully moved to next stage',
                'current_stage' => [
                    'id' => $nextStage->stage_id,
                    'name' => $nextStage->stage_name,
                    'order' => $nextStage->stage_order,
                ],
            ]);
        });
    }

    /**
     * Move to the previous stage.
     */
    public function moveToPreviousStage(Request $request, string $applicationId)
    {
        return DB::transaction(function () use ($request, $applicationId) {
            $application = Application::findOrFail($applicationId);
            
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $applicationId)
                ->where('status', 'in_progress')
                ->with('stage')
                ->firstOrFail();

            // Get previous stage
            $previousStage = $currentStage->stage->previousStage();
            
            if (!$previousStage) {
                return response()->json([
                    'error' => 'This is the first stage. Cannot move backward.',
                ], 422);
            }

            // Mark current stage as pending again
            $currentStage->update([
                'status' => 'pending',
                'started_at' => null,
            ]);

            // Get or create previous stage and mark as in_progress
            $previousApplicationStage = ApplicationStage::where('application_id', $applicationId)
                ->where('stage_id', $previousStage->stage_id)
                ->first();

            if ($previousApplicationStage) {
                $previousApplicationStage->update([
                    'status' => 'in_progress',
                    'completed_at' => null,
                    'completed_by' => null,
                ]);
            }

            // Create activity log
            Activity::createStageMove(
                $applicationId,
                $currentStage->stage_id,
                $previousStage->stage_id,
                auth()->id()
            );

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Successfully moved to previous stage',
                'current_stage' => [
                    'id' => $previousStage->stage_id,
                    'name' => $previousStage->stage_name,
                    'order' => $previousStage->stage_order,
                ],
            ]);
        });
    }

    /**
     * Create a note activity.
     */
    public function createNote(Request $request, string $applicationId)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
            'tags' => 'nullable|array',
        ]);

        return DB::transaction(function () use ($validated, $applicationId) {
            $application = Application::findOrFail($applicationId);
            
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $applicationId)
                ->where('status', 'in_progress')
                ->first();

            // Create the note record
            $note = Notes::create([
                'application_id' => $applicationId,
                'stages_id' => $currentStage?->stage_id,
                'created_by' => auth()->id(),
                'title' => $validated['title'],
                'description' => $validated['description'],
                'category' => $validated['category'] ?? 'General',
                'tags' => $validated['tags'] ?? [],
                'is_pinned' => false,
            ]);

            // Create the activity (Append-only)
            $activity = Activity::logNoteAction(
                $applicationId,
                $currentStage?->stage_id,
                auth()->id(),
                ActivityType::NOTE_CREATED,
                $validated['title'],
                $validated['description'],
                [
                    'note_id' => $note->note_id,
                    'category' => $validated['category'] ?? 'General',
                    'tags' => $validated['tags'] ?? [],
                ]
            );

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Note created successfully',
                'activity' => [
                    'id' => $activity->activity_id,
                    'type' => $activity->activity_type,
                    'title' => $activity->title,
                    'description' => $activity->description,
                    'created_at' => $activity->created_at->format('d D, M Y h:i A'),
                    'note_id' => $note->note_id,
                ],
            ]);
        });
    }

    /**
     * Update a note activity.
     */
    public function updateNote(Request $request, string $applicationId, string $activityId)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
        ]);

        try {
            return DB::transaction(function () use ($validated, $applicationId, $activityId) {
                // Find the activity record by its primary key
                $originalActivity = Activity::findOrFail($activityId);

                $metadata = $originalActivity->metadata;
                $noteId = $metadata['note_id'] ?? null;

                if ($noteId) {
                    $note = Notes::find($noteId);
                    if ($note) {
                        $note->update([
                            'title' => $validated['title'],
                            'description' => $validated['content'],
                        ]);
                    }
                }

                // Sanitize stage_id — legacy notes may have stored the literal string "undefined"
                $rawStageId = $originalActivity->stage_id ?? null;
                if (!$rawStageId || $rawStageId === 'undefined') {
                    $currentStage = \App\Models\ApplicationStage::where('application_id', $applicationId)
                        ->where('status', 'in_progress')
                        ->first();
                    $stageId = $currentStage?->stage_id ?? null;
                } else {
                    $stageId = $rawStageId;
                }

                // Create a NEW activity for the update (Append-only)
                $activity = Activity::logNoteAction(
                    $applicationId,
                    $stageId,
                    auth()->id(),
                    ActivityType::NOTE_UPDATED,
                    $validated['title'],
                    $validated['content'] ?? '',
                    [
                        'note_id' => $noteId,
                        'previous_activity_id' => $activityId,
                    ]
                );

                // Create Update for application updated_at
                Application::where('application_id', $applicationId)->update([
                    'updated_at' => now(),
                    'status' => 'in_progress',
                ]);

                return response()->json([
                    'message' => 'Note updated successfully',
                    'activity' => [
                        'id' => $activity->activity_id,
                        'type' => $activity->activity_type->value,
                        'title' => $activity->title,
                    ]
                ]);
            });
        } catch (\Exception $e) {
            \Log::error('updateNote error: ' . $e->getMessage(), [
                'applicationId' => $applicationId,
                'activityId' => $activityId,
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json([
                'error' => 'Failed to update note: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a note activity.
     */
    public function deleteNote(Request $request, string $applicationId, string $activityId)
    {
        return DB::transaction(function () use ($applicationId, $activityId) {
            // Find the activity record by its primary key
            $originalActivity = Activity::findOrFail($activityId);

            // Delete corresponding note if it exists
            $metadata = $originalActivity->metadata;
            $noteId = $metadata['note_id'] ?? null;
            
            if ($noteId) {
                Notes::where('note_id', $noteId)->delete();
            }

            // Sanitize stage_id — legacy notes may have stored the literal string "undefined"
            $rawStageId = $originalActivity->stage_id ?? null;
            if (!$rawStageId || $rawStageId === 'undefined') {
                $currentStage = \App\Models\ApplicationStage::where('application_id', $applicationId)
                    ->where('status', 'in_progress')
                    ->first();
                $stageId = $currentStage?->stage_id ?? null;
            } else {
                $stageId = $rawStageId;
            }

            // Create a NEW activity for the deletion (Append-only)
            Activity::logNoteAction(
                $applicationId,
                $stageId,
                auth()->id(),
                ActivityType::NOTE_DELETED,
                $originalActivity->title,
                "Note was deleted.",
                ['note_id' => $noteId, 'deleted_activity_id' => $activityId]
            );

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Note deleted successfully',
            ]);
        });
    }

    /**
     * Upload documents for an activity.
     */
    public function uploadDocuments(Request $request, string $applicationId)
    {
        $request->validate([
            'documents' => 'required|array',
            'documents.*' => 'required|file|max:10240',
            'checklist_items' => 'nullable|array',
            'checklist_items.*' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($request, $applicationId) {
            $application = Application::findOrFail($applicationId);
            
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $applicationId)
                ->where('status', 'in_progress')
                ->first();

            $files = [];
            $activityAttachments = [];

            // Store each file and create Attachment record
            foreach ($request->file('documents') as $index => $file) {
                $path = $file->store("applications/{$applicationId}/documents", 'public');
                
                $checklistItem = null;
                if ($request->has('checklist_items') && isset($request->checklist_items[$index])) {
                    $checklistItem = $request->checklist_items[$index];
                }

                // Create attachment record in attachments table
                $attachment = Attachment::create([
                    'application_id' => $applicationId,
                    'stages_id' => $currentStage?->stage_id,
                    'url' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_type' => $file->getClientOriginalExtension(),
                    'file_size' => $file->getSize(),
                    'mime_type' => $file->getMimeType(),
                    'users_id' => auth()->id(),
                    'checklist_item' => $checklistItem,
                ]);

                $files[] = [
                    'name' => $file->getClientOriginalName(),
                    'path' => $path,
                    'size' => $file->getSize(),
                    'type' => $file->getClientOriginalExtension(),
                    'mime' => $file->getMimeType(),
                    'attachment_id' => $attachment->attachment_id,
                    'checklist_item' => $checklistItem,
                ];
            }

            // Create activity (Append-only)
            $activity = Activity::logDocumentAction(
                $applicationId,
                $currentStage?->stage_id,
                auth()->id(),
                ActivityType::DOCUMENT_UPLOADED,
                count($files) . ' document(s) uploaded',
                'Documents: ' . implode(', ', array_map(function($f) {
                    return $f['name'] . ($f['checklist_item'] ? " ({$f['checklist_item']})" : "");
                }, $files)),
                ['attachment_ids' => array_column($files, 'attachment_id')]
            );

            // Create activity attachments (links to activity_attachments table)
            foreach ($files as $file) {
                $activityAttachment = ActivityAttachment::create([
                    'activity_id' => $activity->activity_id,
                    'file_name' => $file['name'],
                    'file_path' => $file['path'],
                    'file_type' => $file['type'],
                    'file_size' => $file['size'],
                    'mime_type' => $file['mime'],
                ]);

                $activityAttachments[] = [
                    'id' => $activityAttachment->attachment_id,
                    'name' => $activityAttachment->file_name,
                    'download_url' => route('attachments.download', $activityAttachment->attachment_id),
                ];
            }

            // Log for debugging
            \Log::info('Documents uploaded', [
                'application_id' => $applicationId,
                'attachments_created' => count($files),
                'attachment_ids' => array_column($files, 'attachment_id'),
            ]);

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Documents uploaded successfully',
                'activity' => [
                    'id' => $activity->activity_id,
                    'attachments' => $activityAttachments,
                ],
            ]);
        });
    }

    /**
     * Send an email and log it as activity.
     */
    public function sendEmail(Request $request, string $applicationId)
    {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'body' => 'required|string',
            'to_recipients' => 'required|json',
            'cc_recipients' => 'nullable|json',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:10240', // 10MB limit
        ]);

        return DB::transaction(function () use ($validated, $request, $applicationId) {
            $application = Application::findOrFail($applicationId);
            
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $applicationId)
                ->where('status', 'in_progress')
                ->first();

            $toRecipients = json_decode($validated['to_recipients'], true);
            $ccRecipients = json_decode($validated['cc_recipients'] ?? '[]', true);

            // TODO: Send actual email using Mail facade
            // Mail::to(array_column($toRecipients, 'email'))
            //     ->cc(array_column($ccRecipients, 'email'))
            //     ->send(new ApplicationEmail($validated['subject'], $validated['body']));

            // Create activity log
            $activity = Activity::createEmail(
                $applicationId,
                $currentStage?->stage_id,
                auth()->id(),
                $validated['subject'],
                $validated['body'],
                $toRecipients,
                $ccRecipients
            );

            // Handle Attachments
            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store("applications/{$applicationId}/emails/{$activity->activity_id}", 'public');
                    
                    ActivityAttachment::create([
                        'activity_id' => $activity->activity_id,
                        'file_name' => $file->getClientOriginalName(),
                        'file_path' => $path,
                        'file_type' => $file->getClientOriginalExtension(),
                        'file_size' => $file->getSize(),
                        'mime_type' => $file->getMimeType(),
                    ]);
                }
            }

            // Create Update for application updated_at
            $application->update(['updated_at' => now()]);

            return response()->json([
                'message' => 'Email sent successfully',
                'activity' => [
                    'id' => $activity->activity_id,
                    'type' => $activity->activity_type,
                    'title' => $activity->title,
                    'created_at' => $activity->created_at->format('d D, M Y h:i A'),
                ],
            ]);
        });
    }

    /**
     * Download an attachment.
     */
    public function downloadAttachment(string $attachmentId)
    {
        $attachment = ActivityAttachment::findOrFail($attachmentId);

        if (!Storage::disk('public')->exists($attachment->file_path)) {
            abort(404, 'File not found');
        }

        return Storage::disk('public')->download(
            $attachment->file_path,
            $attachment->file_name
        );
    }

    /**
     * Download all attachments from an activity.
     */
    public function downloadAllAttachments(string $activityId)
    {
        $activity = Activity::with('attachments')->findOrFail($activityId);

        if ($activity->attachments->isEmpty()) {
            return response()->json(['error' => 'No attachments found'], 404);
        }

        // Create a zip file
        $zipFileName = "activity_{$activityId}_attachments.zip";
        $zipPath = storage_path("app/temp/{$zipFileName}");
        
        // Ensure temp directory exists
        if (!file_exists(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $zip = new \ZipArchive();
        
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === TRUE) {
            foreach ($activity->attachments as $attachment) {
                $filePath = Storage::disk('public')->path($attachment->file_path);
                if (file_exists($filePath)) {
                    $zip->addFile($filePath, $attachment->file_name);
                }
            }
            $zip->close();
        }

        return response()->download($zipPath, $zipFileName)->deleteFileAfterSend(true);
    }

    /**
     * Get current stage and all stages for an application.
     */
    public function getStages(string $applicationId)
    {
        try {
            $application = Application::with('workflow')->findOrFail($applicationId);
            
            // Check if application stages have been initialized
            $hasApplicationStages = ApplicationStage::where('application_id', $applicationId)->exists();
            
            // If not initialized, initialize them now
            if (!$hasApplicationStages) {
                $workflowService = new WorkflowStageService();
                $workflowService->initializeStages($application);
            }
            
            $allStages = WorkflowStages::where('workflow_id', $application->workflow_id)
                ->where('is_active', true)
                ->orderBy('stage_order')
                ->get();

            if ($allStages->isEmpty()) {
                return response()->json([
                    'stages' => [],
                    'current_stage' => null,
                    'message' => 'No stages found for this workflow. Please add stages to the workflow first.',
                ], 200);
            }

            $applicationStages = ApplicationStage::where('application_id', $applicationId)
                ->get()
                ->keyBy('stage_id');

            $stages = $allStages->map(function ($stage) use ($applicationStages) {
                $appStage = $applicationStages->get($stage->workflow_stage_id);
                
                return [
                    'id' => $stage->workflow_stage_id,
                    'name' => $stage->stages_name,
                    'description' => $stage->stage_description ?? null,
                    'order' => $stage->stage_order,
                    'is_required' => $stage->is_required ?? true,
                    'status' => $appStage ? $appStage->status : 'pending',
                    'started_at' => $appStage?->started_at?->format('Y-m-d H:i:s'),
                    'completed_at' => $appStage?->completed_at?->format('Y-m-d H:i:s'),
                    'is_current' => $appStage && $appStage->status === 'in_progress',
                ];
            });

            $currentStage = $stages->firstWhere('is_current', true);
            $initialActivities = [];
            $pagination = null;

            if ($currentStage) {
                $activityQuery = Activity::where('application_id', $applicationId)
                    ->where('stage_id', $currentStage['id'])
                    ->with(['user', 'stage', 'attachments'])
                    ->orderBy('created_at', 'desc');

                $paginatedActivities = $activityQuery->paginate(5);

                $initialActivities = collect($paginatedActivities->items())->map(function ($activity) {
                    return [
                        'id' => $activity->activity_id,
                        'type' => $activity->activity_type->value ?? $activity->activity_type,
                        'title' => $activity->title,
                        'description' => $activity->description,
                        'user' => [
                            'id' => $activity->user->id ?? null,
                            'name' => $activity->user->name ?? 'System',
                        ],
                        'stage' => $activity->stage ? [
                            'id' => $activity->stage->stage_id,
                            'name' => $activity->stage->stage_name,
                        ] : null,
                        'metadata' => $activity->metadata,
                        'attachments' => $activity->attachments->map(fn($att) => [
                            'id' => $att->attachment_id,
                            'name' => $att->file_name,
                            'size' => $att->formatted_size,
                            'type' => $att->file_type,
                            'download_url' => $att->download_url,
                        ]),
                        'created_at' => $activity->created_at->format('d D, M Y h:i A'),
                    ];
                });

                $pagination = [
                    'current_page' => $paginatedActivities->currentPage(),
                    'last_page' => $paginatedActivities->lastPage(),
                    'total' => $paginatedActivities->total(),
                    'has_more' => $paginatedActivities->hasMorePages(),
                ];
            }

            return response()->json([
                'stages' => $stages,
                'current_stage' => $currentStage,
                'initial_activities' => $initialActivities,
                'pagination' => $pagination,
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error in getStages: ' . $e->getMessage(), [
                'application_id' => $applicationId,
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'error' => 'Failed to load stages',
                'message' => $e->getMessage(),
                'debug' => config('app.debug') ? $e->getTraceAsString() : null,
            ], 500);
        }
    }

    /**
     * Get all activities for an application without pagination (suitable for timeline).
     */
    public function timelineActivities(string $applicationId)
    {
        $activities = Activity::where('application_id', $applicationId)
            ->with(['user', 'stage'])
            ->orderBy('created_at', 'asc') // Timeline usually moves forward
            ->get()
            ->map(function ($activity) {
                // Determine end date for tasks to show as bars
                $end = null;
                $fullTask = null;

                if ($activity->activity_type === ActivityType::TASK_CREATED || 
                    $activity->activity_type === ActivityType::TASK_UPDATED) {
                    
                    $taskId = $activity->metadata['task_id'] ?? $activity->subject_id;
                    
                    if ($taskId) {
                        $task = \App\Models\Task::with(['assignee', 'followers', 'application.client', 'application.product', 'stage', 'attachments', 'createdBy'])->find($taskId);
                        if ($task) {
                            $end = $task->duedate;
                            
                            // Format full task data for instant modal opening
                            $fullTask = [
                                'id' => $task->task_id,
                                'title' => $task->title,
                                'category' => $task->category,
                                'assignee_id' => $task->assignee_id,
                                'assignee' => $task->assignee ? [
                                    'name' => $task->assignee->name,
                                    'avatar' => $task->assignee->avatar ?? "https://ui-avatars.com/api/?name=" . urlencode($task->assignee->name),
                                ] : null,
                                'priority' => $task->priority,
                                'status' => $task->status,
                                'duedate' => $task->duedate ? $task->duedate->format('Y-m-d') : null,
                                'formatted_due_date' => $task->formatted_due_date,
                                'time' => $task->formatted_due_time,
                                'description' => $task->description,
                                'client_name' => $task->application->client->name ?? 'N/A',
                                'client_avatar' => $task->application->client->avatar ?? null,
                                'product_name' => $task->application->product->name ?? 'N/A',
                                'stage_title' => $task->stage->stages_name ?? 'N/A',
                                'creator_name' => $task->createdBy->name ?? 'System',
                                'creator_avatar' => $task->createdBy->avatar ?? null,
                                'followers' => $task->followers->map(function ($follower) {
                                    return [
                                        'id' => $follower->id,
                                        'name' => $follower->name,
                                        'avatar' => $follower->avatar ?? "https://ui-avatars.com/api/?name=" . urlencode($follower->name),
                                    ];
                                }),
                                'attachments' => $task->attachments->map(function ($attachment) {
                                    return [
                                        'id' => $attachment->attachment_id,
                                        'name' => $attachment->file_name,
                                        'type' => $attachment->file_type,
                                    ];
                                }),
                            ];
                        }
                    }
                }

                return [
                    'id' => $activity->activity_id,
                    'type' => $activity->activity_type->value,
                    'title' => $activity->title,
                    'start' => $activity->created_at->toIso8601String(),
                    'end' => $end ? \Carbon\Carbon::parse($end)->toIso8601String() : null,
                    'metadata' => $activity->metadata,
                    'user_name' => $activity->user->name ?? 'System',
                    'full_task' => $fullTask,
                ];
            });

        return response()->json([
            'activities' => $activities,
        ]);
    }

    /**
     * Validate if a stage can be completed.
     */
    private function validateStageCompletion(ApplicationStage $applicationStage): void
    {
        $stage = $applicationStage->stage;
        
        // Check if all required documents are uploaded
        if ($stage->required_documents && !empty($stage->required_documents)) {
            $uploadedDocuments = Activity::where('application_id', $applicationStage->application_id)
                ->where('stage_id', $stage->stage_id)
                ->where('activity_type', 'document')
                ->exists();

            if (!$uploadedDocuments) {
                throw new \Exception('Required documents are missing for this stage.');
            }
        }
    }
}