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

        $activities = Activity::where('application_id', $applicationId)
            ->with(['user', 'stage', 'attachments'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($activity) {
                return [
                    'id' => $activity->activity_id,
                    'type' => $activity->activity_type,
                    'title' => $activity->title,
                    'description' => $activity->description,
                    'user' => [
                        'id' => $activity->user->id,
                        'name' => $activity->user->name,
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

        return response()->json([
            'activities' => $activities,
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

            // Create the activity
            $activity = Activity::create([
                'application_id' => $applicationId,
                'stage_id' => $currentStage?->stage_id,
                'user_id' => auth()->id(),
                'activity_type' => 'note',
                'title' => $validated['title'],
                'description' => $validated['description'],
                'metadata' => json_encode([
                    'note_id' => $note->note_id,
                    'category' => $validated['category'] ?? 'General',
                    'tags' => $validated['tags'] ?? [],
                ]),
            ]);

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
            'content' => 'required|string', // Note: your request sends 'content'
        ]);

        return DB::transaction(function () use ($validated, $applicationId, $activityId) {
            $activity = Activity::where('application_id', $applicationId)
                ->where('activity_id', $activityId)
                ->where('activity_type', 'note')
                ->firstOrFail();

            // Update activity
            $activity->update([
                'title' => $validated['title'],
                'description' => $validated['content'],
            ]);

            // Update corresponding note if it exists
            $metadata = json_decode($activity->metadata, true);
            if (isset($metadata['note_id'])) {
                $note = Notes::find($metadata['note_id']);
                if ($note) {
                    $note->update([
                        'title' => $validated['title'],
                        'description' => $validated['content'],
                    ]);
                }
            }

            // Create Update for application updated_at
            Application::where('application_id', $applicationId)->update([
                'updated_at' => now(),
                'status' => 'in_progress',
            ]);

            return response()->json([
                'message' => 'Note updated successfully',
            ]);
        });
    }

    /**
     * Delete a note activity.
     */
    public function deleteNote(Request $request, string $applicationId, string $activityId)
    {
        return DB::transaction(function () use ($applicationId, $activityId) {
            $activity = Activity::where('application_id', $applicationId)
                ->where('activity_id', $activityId)
                ->where('activity_type', 'note')
                ->firstOrFail();

            // Delete corresponding note if it exists
            $metadata = json_decode($activity->metadata, true);
            if (isset($metadata['note_id'])) {
                Notes::where('note_id', $metadata['note_id'])->delete();
            }

            $activity->delete();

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

            // Create activity
            $activity = Activity::create([
                'application_id' => $applicationId,
                'stage_id' => $currentStage?->stage_id,
                'user_id' => auth()->id(),
                'activity_type' => 'document',
                'title' => count($files) . ' document(s) uploaded',
                'description' => 'Documents: ' . implode(', ', array_map(function($f) {
                    return $f['name'] . ($f['checklist_item'] ? " ({$f['checklist_item']})" : "");
                }, $files)),
                'metadata' => [
                    'attachment_ids' => array_column($files, 'attachment_id'),
                ],
            ]);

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
            'recipients' => 'required|array',
            'recipients.*' => 'required|email',
            'cc' => 'nullable|array',
            'cc.*' => 'email',
        ]);

        $application = Application::findOrFail($applicationId);
        
        // Get current stage
        $currentStage = ApplicationStage::where('application_id', $applicationId)
            ->where('status', 'in_progress')
            ->first();

        // TODO: Send actual email using Mail facade
        // Mail::to($validated['recipients'])
        //     ->cc($validated['cc'] ?? [])
        //     ->send(new ApplicationEmail($validated['subject'], $validated['body']));

        // Create activity log
        $activity = Activity::createEmail(
            $applicationId,
            $currentStage->stage_id,
            auth()->id(),
            $validated['subject'],
            $validated['body'],
            $validated['recipients'],
            $validated['cc'] ?? []
        );

        return response()->json([
            'message' => 'Email sent successfully',
            'activity' => [
                'id' => $activity->activity_id,
                'type' => $activity->activity_type,
                'title' => $activity->title,
                'created_at' => $activity->created_at->format('d D, M Y h:i A'),
            ],
        ]);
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

            return response()->json([
                'stages' => $stages,
                'current_stage' => $currentStage,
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