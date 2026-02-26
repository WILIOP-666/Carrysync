<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Attachment;
use App\Models\WorkflowStages;
use App\Models\ApplicationStage;
use App\Models\Activity;
use App\Models\ActivityAttachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ClientDocumentController extends Controller
{
    /**
     * Get all documents for an application with checklist.
     */
    public function index(Request $request, string $applicationId)
    {
        $application = Application::with('workflow')->findOrFail($applicationId);

        // Debug: Check total attachments
        $totalAttachments = Attachment::where('application_id', $applicationId)->count();
        \Log::info('Fetching documents', [
            'application_id' => $applicationId,
            'total_attachments_in_db' => $totalAttachments,
        ]);

        // Get all stages for this workflow
        $stages = WorkflowStages::where('workflow_id', $application->workflow_id)
            ->where('is_active', true)
            ->orderBy('stage_order')
            ->get()
            ->map(function ($stage) use ($applicationId) {
                // Get checklist items for this stage
                $checklists = Attachment::where('application_id', $applicationId)
                    ->where('stages_id', $stage->workflow_stage_id)
                    ->whereNotNull('checklist_item')
                    ->select('checklist_item', DB::raw('MAX(attachment_id) as attachment_id'))
                    ->groupBy('checklist_item')
                    ->get()
                    ->map(function ($item) {
                        $document = Attachment::find($item->attachment_id);
                        return [
                            'id' => $document->attachment_id,
                            'name' => $item->checklist_item,
                            'completed' => true,
                            'document_id' => $document->attachment_id,
                        ];
                    });

                return [
                    'id' => $stage->workflow_stage_id,
                    'title' => $stage->stages_name,
                    'checklists' => $checklists,
                    'isExpanded' => $checklists->count() > 0,
                ];
            });

        // Get ALL documents (not just with checklist_item)
        $documents = Attachment::where('application_id', $applicationId)
            ->with(['uploadedBy', 'stage'])
            ->orderBy('created_at', 'desc')
            ->get();

        \Log::info('Documents fetched', [
            'count' => $documents->count(),
            'documents' => $documents->pluck('file_name'),
        ]);

        $documents = $documents->map(function ($doc) {
            return [
                'id' => $doc->attachment_id,
                'filename' => $doc->file_name,
                'size' => $doc->formatted_size,
                'stage' => $doc->stage ? $doc->stage->stages_name : 'No Stage',
                'addedBy' => [
                    'name' => $doc->uploadedBy->name,
                    'avatar' => strtoupper(substr($doc->uploadedBy->name, 0, 2)),
                ],
                'addedOn' => $doc->created_at->format('d-m-Y'),
                'type' => $doc->file_type,
                'download_url' => route('attachments.download', $doc->attachment_id),
            ];
        });

        // Get document count
        $totalDocuments = Attachment::where('application_id', $applicationId)->count();
        $completedChecklists = Attachment::where('application_id', $applicationId)
            ->whereNotNull('checklist_item')
            ->distinct('checklist_item')
            ->count();

        return response()->json([
            'stages' => $stages,
            'documents' => $documents,
            'stats' => [
                'total_documents' => $totalDocuments,
                'completed_checklists' => $completedChecklists,
            ],
        ]);
    }

    /**
     * Upload a document.
     */
    public function upload(Request $request, Application $application)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
            'stage_id' => 'nullable|exists:workflow_stages,workflow_stage_id',
            'checklist_item' => 'nullable|string|max:255',
        ]);


        return DB::transaction(function () use ($request, $application) {
            $file = $request->file('file');

            $currentStage = ApplicationStage::where('application_id', $application->application_id)
                ->where('status', 'in_progress')
                ->first();

            $path = $file->store("applications/{$application->application_id}/documents", 'public');

            $attachment = Attachment::create([
                'application_id' => $application->application_id,
                'stages_id' => $request->stage_id ?? $currentStage?->stage_id,
                'url' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_type' => $file->getClientOriginalExtension(),
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
                'users_id' => auth()->id(),
                'checklist_item' => $request->checklist_item,
            ]);

            $activity = Activity::create([
                'application_id' => $application->application_id,
                'stage_id' => $request->stage_id ?? $currentStage?->stage_id,
                'user_id' => auth()->id(),
                'activity_type' => 'document',
                'title' => 'Document uploaded',
                'description' => "Uploaded: {$file->getClientOriginalName()}",
                'metadata' => [
                    'attachment_id' => $attachment->attachment_id,
                    'checklist_item' => $request->checklist_item,
                ],
            ]);

            // Create activity attachment (for activities display)
            ActivityAttachment::create([
                'activity_id' => $activity->activity_id,
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $path,
                'file_type' => $file->getClientOriginalExtension(),
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
            ]);

            // Create Update for application updated_at
            Application::where('application_id', $application->application_id)->update([
                'updated_at' => now(),
            ]);

            return response()->json([
                'message' => 'Document uploaded successfully',
                'document' => [
                    'id' => $attachment->attachment_id,
                    'filename' => $attachment->file_name,
                    'activity_id' => $activity->activity_id,
                ],
            ], 201);
        });
    }

    /**
     * Delete a document.
     */
    public function destroy(Request $request, string $applicationId, string $documentId)
    {
        $document = Attachment::where('application_id', $applicationId)
            ->where('attachment_id', $documentId)
            ->firstOrFail();

        // Delete file from storage
        if (Storage::disk('public')->exists($document->url)) {
            Storage::disk('public')->delete($document->url);
        }

        $document->delete();

        return response()->json([
            'message' => 'Document deleted successfully',
        ]);
    }

    /**
     * Download a document.
     */
    public function download(string $documentId)
    {
        $document = Attachment::findOrFail($documentId);

        if (!Storage::disk('public')->exists($document->url)) {
            abort(404, 'File not found');
        }

        return Storage::disk('public')->download(
            $document->url,
            $document->file_name
        );
    }

    /**
     * Download multiple documents as ZIP.
     */
    public function downloadMultiple(Request $request, string $applicationId)
    {
        $request->validate([
            'document_ids' => 'required|array',
            'document_ids.*' => 'exists:attachments,attachment_id',
        ]);

        $documents = Attachment::where('application_id', $applicationId)
            ->whereIn('attachment_id', $request->document_ids)
            ->get();

        if ($documents->isEmpty()) {
            return response()->json(['error' => 'No documents found'], 404);
        }

        // Create a zip file
        $zipFileName = "application_{$applicationId}_documents.zip";
        $zipPath = storage_path("app/temp/{$zipFileName}");
        
        if (!file_exists(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $zip = new \ZipArchive();
        
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === TRUE) {
            foreach ($documents as $document) {
                $filePath = Storage::disk('public')->path($document->url);
                if (file_exists($filePath)) {
                    $zip->addFile($filePath, $document->file_name);
                }
            }
            $zip->close();
        }

        return response()->download($zipPath, $zipFileName)->deleteFileAfterSend(true);
    }
}