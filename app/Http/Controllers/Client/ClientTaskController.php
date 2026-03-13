<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationStage;
use App\Models\WorkflowStages;
use App\Models\Task;
use App\Models\User;
use App\Models\Attachment;
use App\Models\Activity;
use App\Enums\ActivityType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ClientTaskController extends Controller
{
    /**
     * Get all tasks for an application grouped by stage.
     */
    public function index(Application $application)
    {
        try {
            \Log::info('=== TASKS INDEX DEBUG ===');
            \Log::info('Application ID: ' . $application->getKey());
            
            // Load workflow
            $workflow = $application->workflow;
            \Log::info('Workflow loaded: ' . ($workflow ? 'YES' : 'NO'));
            
            if (!$workflow) {
                return response()->json([
                    'stages' => [],
                    'message' => 'No workflow assigned to this application',
                ]);
            }

            \Log::info('Workflow ID: ' . $workflow->workflow_id);

            // Get all workflow stages using WorkflowStages model (add missing import!)
            $workflowStages = \App\Models\WorkflowStages::where('workflow_id', $workflow->workflow_id)
                ->where('is_active', true)
                ->orderBy('stage_order')
                ->get();

            \Log::info('Found stages: ' . $workflowStages->count());

            if ($workflowStages->isEmpty()) {
                return response()->json([
                    'stages' => [],
                    'message' => 'No stages found for this workflow',
                ]);
            }

            // Get application stages to check status
            $applicationStages = ApplicationStage::where('application_id', $application->getKey())
                ->get()
                ->keyBy('stage_id');

            // Fetch ALL tasks for this application upfront to avoid N+1
            $allTasks = Task::where('application_id', $application->getKey())
                ->with(['assignee', 'followers', 'attachments', 'application.client', 'application.product', 'stage', 'createdBy'])
                ->orderBy('created_at', 'desc')
                ->get();

            // Map stages with their tasks using in-memory collection
            $stages = $workflowStages->map(function ($stage) use ($application, $applicationStages, $allTasks) {
                $appStage = $applicationStages->get($stage->workflow_stage_id);
                
                // Filter tasks for this stage in memory
                $stageTasks = $allTasks->where('stage_id', $stage->workflow_stage_id)->map(function ($task) {
                    return $this->formatTask($task);
                })->values();

                return [
                    'id' => $stage->workflow_stage_id,
                    'title' => $stage->stage_name,
                    'completed' => $appStage && $appStage->status === 'completed',
                    'isExpanded' => $appStage && $appStage->status === 'in_progress',
                    'disabled' => !$appStage || $appStage->status === 'pending',
                    'hasAddTask' => true,
                    'tasks' => $stageTasks,
                ];
            });

            return response()->json([
                'stages' => $stages,
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Tasks index error: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'stages' => [],
                'error' => 'Failed to load tasks',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get details for a single task.
     */
    public function show(Application $application, Task $task)
    {
        // Verify task belongs to application
        if ($task->application_id != $application->getKey()) {
            return response()->json(['error' => 'Task not found'], 404);
        }

        $task->load(['assignee', 'followers', 'attachments', 'application.client', 'application.product', 'stage', 'createdBy']);

        return response()->json([
            'task' => $this->formatTask($task),
        ]);
    }

    /**
     * Store a new task.
     */
    public function store(Request $request, Application $application)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string',
            'assignee_id' => 'nullable|exists:users,id',
            'priority' => 'required|in:low,medium,high,urgent',
            'status' => 'nullable|in:to_do,in_progress,in_review,completed',
            'duedate' => 'nullable|date',
            'time' => 'nullable|date_format:H:i',
            'description' => 'nullable|string',
            'stage_id' => 'required|exists:workflow_stages,workflow_stage_id',
            'followers' => 'nullable|array',
            'followers.*' => 'exists:users,id',
            'send_via' => 'nullable|in:email,sms',
            'before' => 'nullable|string',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:10240',
        ]);

        return DB::transaction(function () use ($validated, $application, $request) {
            // Combine date and time
            $dueDateTime = null;
            if (!empty($validated['duedate'])) {
                $date = $validated['duedate'];
                $time = $validated['time'] ?? '00:00';
                $dueDateTime = date('Y-m-d H:i:s', strtotime("$date $time"));
            }

            // Create task
            $task = Task::create([
                'application_id' => $application->getKey(),
                'stage_id' => $validated['stage_id'],
                'created_by' => auth()->id(),
                'assignee_id' => $validated['assignee_id'] ?? null,
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'category' => $validated['category'],
                'priority' => $validated['priority'],
                'status' => $validated['status'] ?? 'to_do',
                'duedate' => $dueDateTime,
                'send_via' => $validated['send_via'] ?? 'email',
                'before' => $validated['before'] ?? null,
            ]);

            // Add followers
            if (!empty($validated['followers'])) {
                $task->followers()->attach($validated['followers']);
            }

            // Handle attachments
            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store("applications/{$application->getKey()}/tasks/{$task->task_id}", 'public');
                    
                    Attachment::create([
                        'task_id' => $task->task_id,
                        'application_id' => $application->getKey(),
                        'stages_id' => $validated['stage_id'],
                        'url' => $path,
                        'file_name' => $file->getClientOriginalName(),
                        'file_type' => $file->getClientOriginalExtension(),
                        'file_size' => $file->getSize(),
                        'mime_type' => $file->getMimeType(),
                        'users_id' => auth()->id(),
                    ]);
                }
            }

            // Create activity log
            Activity::logTaskAction(
                $application->getKey(),
                $validated['stage_id'],
                auth()->id(),
                ActivityType::TASK_CREATED,
                $validated['title'],
                $validated['description'],
                [
                    'task_id' => $task->task_id,
                    'status' => $task->status,
                    'priority' => $task->priority,
                    'assignee_id' => $task->assignee_id,
                    'duedate' => $task->duedate ? $task->duedate->toIso8601String() : null,
                ]
            );

            // Load relationships for response
            $task->load(['assignee', 'followers', 'attachments', 'application.client', 'application.product', 'stage', 'createdBy']);

            return response()->json([
                'message' => 'Task created successfully',
                'task' => $this->formatTask($task),
            ], 201);
        });
    }

    /**
     * Update a task.
     */
    public function update(Request $request, Application $application, Task $task)
    {
        // Verify task belongs to application
        if ($task->application_id != $application->getKey()) {
            return response()->json(['error' => 'Task not found'], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'category' => 'sometimes|required|string',
            'assignee_id' => 'nullable|exists:users,id',
            'priority' => 'sometimes|required|in:low,medium,high,urgent',
            'status' => 'sometimes|required|in:to_do,in_progress,in_review,completed',
            'duedate' => 'nullable|date',
            'time' => 'nullable|date_format:h:i A',
            'description' => 'nullable|string',
            'followers' => 'nullable|array',
            'followers.*' => 'exists:users,id',
            'send_via' => 'nullable|in:email,sms',
            'before' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $application, $task, $request) {
            // Combine date and time if provided
            if (isset($validated['duedate'])) {
                $date = $validated['duedate'];
                $time = $validated['time'] ?? $task->duedate->format('H:i');
                $validated['duedate'] = date('Y-m-d H:i:s', strtotime("$date $time"));
            }

            $task->update($validated);

            // Update followers if provided
            if (isset($validated['followers'])) {
                $task->followers()->sync($validated['followers']);
            }

            // Create activity log (Append-only)
            Activity::logTaskAction(
                $application->getKey(),
                $task->stage_id,
                auth()->id(),
                ActivityType::TASK_UPDATED,
                $task->title,
                "Status changed to " . str_replace('_', ' ', $task->status),
                [
                    'task_id' => $task->task_id,
                    'status' => $task->status,
                    'priority' => $task->priority,
                    'updated_fields' => array_keys($validated),
                    'duedate' => $task->duedate ? $task->duedate->toIso8601String() : null,
                ]
            );

            $task->load(['assignee', 'followers', 'attachments', 'application.client', 'application.product', 'stage', 'createdBy']);

            return response()->json([
                'message' => 'Task updated successfully',
                'task' => $this->formatTask($task),
            ]);
        });
    }

    /**
     * Delete a task.
     */
    public function destroy(Application $application, Task $task)
    {
        // Verify task belongs to application
        if ($task->application_id != $application->getKey()) {
            return response()->json(['error' => 'Task not found'], 404);
        }

        try {
            DB::transaction(function () use ($task, $application) {
                // 1. Delete attachment files from storage AND their DB records
                foreach ($task->attachments as $attachment) {
                    if (Storage::disk('public')->exists($attachment->url)) {
                        Storage::disk('public')->delete($attachment->url);
                    }
                    $attachment->delete();
                }

                // 2. Detach followers from pivot table to avoid FK constraint
                $task->followers()->detach();

                // 3. Now safe to delete the task itself
                $task->delete();

                // 4. Create activity log (Append-only)
                Activity::logTaskAction(
                    $application->getKey(),
                    $task->stage_id,
                    auth()->id(),
                    ActivityType::TASK_DELETED,
                    $task->title,
                    "Task was deleted.",
                    [
                        'task_id' => $task->task_id,
                    ]
                );
            });

            return response()->json([
                'message' => 'Task deleted successfully',
            ]);

        } catch (\Exception $e) {
            \Log::error('Task delete error: ' . $e->getMessage());
            return response()->json([
                'error' => 'Failed to delete task',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get available users for assignment.
     */
    public function getUsers(Application $application)
    {
        $users = User::select('id', 'name', 'email')
            ->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'avatar' => $user->avatar ?? "https://ui-avatars.com/api/?name=" . urlencode($user->name),
                ];
            });

        return response()->json([
            'users' => $users,
        ]);
    }

    /**
     * Upload attachment to existing task.
     */
    public function uploadAttachment(Request $request, Application $application, Task $task)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
        ]);

        $file = $request->file('file');
        $path = $file->store("applications/{$application->getKey()}/tasks/{$task->task_id}", 'public');
        
        $attachment = Attachment::create([
            'task_id' => $task->task_id,
            'application_id' => $application->getKey(),
            'stages_id' => $task->stage_id,
            'url' => $path,
            'file_name' => $file->getClientOriginalName(),
            'file_type' => $file->getClientOriginalExtension(),
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'users_id' => auth()->id(),
        ]);

        return response()->json([
            'message' => 'File uploaded successfully',
            'attachment' => [
                'id' => $attachment->attachment_id,
                'name' => $attachment->file_name,
                'size' => $this->formatFileSize($attachment->file_size),
                'type' => $attachment->file_type,
            ],
        ]);
    }

    /**
     * Delete attachment from task.
     */
    public function deleteAttachment(Application $application, Task $task, Attachment $attachment)
    {
        // Verify attachment belongs to task
        if ($attachment->task_id != $task->task_id) {
            return response()->json(['error' => 'Attachment not found'], 404);
        }

        // Delete file from storage
        if (Storage::disk('public')->exists($attachment->url)) {
            Storage::disk('public')->delete($attachment->url);
        }

        $attachment->delete();

        return response()->json([
            'message' => 'Attachment deleted successfully',
        ]);
    }

    // Helper methods
    private function formatTask($task)
    {
        return [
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
            'formatted_duedate' => $task->formatted_due_date,
            'time' => $task->formatted_due_time,
            'description' => $task->description,
            'sendVia' => $task->send_via,
            'before' => $task->before,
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
                    'size' => $this->formatFileSize($attachment->file_size),
                    'type' => $attachment->file_type,
                ];
            }),
        ];
    }

    private function getPriorityColor($priority)
    {
        return match($priority) {
            'urgent' => 'danger',
            'high' => 'warning',
            'medium' => 'primary',
            'low' => 'gray',
            default => 'gray',
        };
    }

    private function getStatusColor($status)
    {
        return match($status) {
            'completed' => 'success',
            'in_progress' => 'primary',
            'in_review' => 'gray',
            'to_do' => 'warning',
            default => 'gray',
        };
    }

    private function getStatusLabel($status)
    {
        return match($status) {
            'to_do' => 'To Do',
            'in_progress' => 'In Progress',
            'in_review' => 'In Review',
            'completed' => 'Completed',
            default => ucfirst($status),
        };
    }

    private function formatFileSize($bytes)
    {
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 2) . ' MB';
        } elseif ($bytes >= 1024) {
            return number_format($bytes / 1024, 2) . ' KB';
        }
        return $bytes . ' B';
    }
}