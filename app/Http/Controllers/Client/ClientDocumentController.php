<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Attachment;
use App\Models\WorkflowStages;
use App\Models\ApplicationStage;
use App\Models\Activity;
use App\Models\ActivityAttachment;
use App\Models\Document;
use App\Enums\ActivityType;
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

        // Ensure stages are initialized
        if (!ApplicationStage::where('application_id', $applicationId)->exists()) {
            (new \App\Services\WorkflowStageService())->initializeStages($application);
        }

        // Get all stages for this workflow with their required documents
        $workflowStages = WorkflowStages::where('workflow_id', $application->workflow_id)
            ->where('is_active', true)
            ->with(['documents.documentType'])
            ->orderBy('stage_order')
            ->get();

        // Fetch ALL attachments for this application upfront to avoid N+1
        $allAttachments = Attachment::where('application_id', $applicationId)
            ->with(['uploadedBy', 'stage'])
            ->get();

        $stages = $workflowStages->map(function ($stage) use ($applicationId, $allAttachments) {
            $stageId = $stage->workflow_stage_id;
            
            // Filter attachments for this stage
            $stageAttachments = $allAttachments->where('stages_id', $stageId);

            // 1. Get required documents from StagesDocument
            $requiredDocs = $stage->documents->map(function($sd) use ($stageAttachments) {
                $docName = $sd->documentType ? $sd->documentType->document_name : $sd->document_type;
                
                // Check if an attachment exists for this requirement in memory
                $attachment = $stageAttachments->firstWhere('checklist_item', $docName);
                    
                return [
                    'id' => $attachment ? (string)$attachment->attachment_id : 'req_' . $sd->stages_document_id,
                    'name' => $docName,
                    'completed' => (bool)$attachment,
                    'document_id' => $attachment ? (string)$attachment->attachment_id : null,
                    'mandatory' => (bool)$sd->mandatory,
                    'is_requirement' => true,
                ];
            });

            // 2. Get custom checklist items (uploaded but not in requirements)
            $requiredDocNames = $stage->documents->map(function($sd) {
                return $sd->documentType ? $sd->documentType->document_name : $sd->document_type;
            })->toArray();
            
            $customChecklists = $stageAttachments
                ->whereNotNull('checklist_item')
                ->filter(fn($att) => !in_array($att->checklist_item, $requiredDocNames))
                // Group by checklist_item and take max attachment_id (simulated)
                ->groupBy('checklist_item')
                ->map(function ($group) {
                    $document = $group->sortByDesc('attachment_id')->first();
                    return [
                        'id' => (string)$document->attachment_id,
                        'name' => $document->checklist_item,
                        'completed' => true,
                        'document_id' => (string)$document->attachment_id,
                        'mandatory' => false,
                        'is_requirement' => false,
                    ];
                })->values();

            $allChecklists = $requiredDocs->concat($customChecklists);

            return [
                'id' => (string)$stage->workflow_stage_id,
                'title' => $stage->stages_name,
                'checklists' => $allChecklists,
                'isExpanded' => $allChecklists->count() > 0,
            ];
        });

        // Use the already fetched attachments for the table, sorted by date
        $documentsList = $allAttachments->sortByDesc('created_at')->values()->map(function ($doc) {
            return [
                'id' => (string)$doc->attachment_id,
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

        // Stats
        $totalDocuments = $documentsList->count();
        $totalChecklistItems = $stages->sum(fn($stage) => count($stage['checklists']));
        $completedChecklists = $stages->sum(fn($stage) => collect($stage['checklists'])->where('completed', true)->count());

        return response()->json([
            'stages' => $stages->values()->all(),
            'documents' => $documentsList->values()->all(),
            'stats' => [
                'total_documents' => $totalChecklistItems > 0 ? $totalChecklistItems : $totalDocuments,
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

            $activity = Activity::logDocumentAction(
                $application->application_id,
                $request->stage_id ?? $currentStage?->stage_id,
                auth()->id(),
                ActivityType::DOCUMENT_UPLOADED,
                $file->getClientOriginalName(),
                "Uploaded: {$file->getClientOriginalName()}",
                [
                    'attachment_id' => $attachment->attachment_id,
                    'checklist_item' => $request->checklist_item,
                ]
            );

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

        DB::transaction(function () use ($document, $applicationId) {
            // Delete file from storage
            if (Storage::disk('public')->exists($document->url)) {
                Storage::disk('public')->delete($document->url);
            }

            $document->delete();

            // Log activity
            Activity::logDocumentAction(
                (int)$applicationId,
                $document->stages_id,
                auth()->id(),
                ActivityType::DOCUMENT_DELETED,
                $document->file_name,
                "Deleted: {$document->file_name}",
                [
                    'attachment_id' => $document->attachment_id,
                ]
            );
        });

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

    public function getClientDocuments(string $clientId)
    {
        $document = Document::where('client_id', $clientId)->with('uploadedBy')->get();

        $documentsList = $document->map(function ($doc) {
            return [
                'id' => (string)$doc->id,
                'document_name' => $doc->document_name,
                'file' => $doc->file ? asset('storage/' . $doc->file) : null,
                'uploaded_by' => $doc->uploadedBy ? $doc->uploadedBy->name : 'N/A',
                'created_at' => $doc->created_at,
            ];
        });

        return inertia('clients/documentsTab/index', [
            'documents' => $documentsList,
        ]);
    }

    // Document Store
    public function storeClientDocument(Request $request, string $clientId)
    {
        $request->validate([
            'document_name' => 'required|string|max:255',
            'file' => 'required|file|max:30720',
        ]);

        $path = $request->file('file')->store("clients/{$clientId}/documents", 'public');

        $document = Document::create([
            'user_id' => auth()->id(),
            'client_id' => $clientId,
            'document_name' => $request->document_name,
            'file' => $path,
        ]);

        return response()->json([
            'message' => 'Document created successfully',
            'document' => $document,
        ]);
    }

    // Document Delete
    public function destroyClientDocument(string $clientId, string $id)
    {
        $document = Document::where('client_id', $clientId)
            ->where('id', $id)
            ->firstOrFail();

        if ($document->file && Storage::disk('public')->exists($document->file)) {
            Storage::disk('public')->delete($document->file);
        }

        $document->delete();

        return back()->with('success', 'Document deleted successfully');
    }
}