<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class AttachmentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
            'application_id' => 'required|exists:applications,application_id',
            'stage_id' => 'nullable|exists:workflow_stages,workflow_stage_id',
        ]);

        return DB::transaction(function () use ($request) {
            $file = $request->file('file');
            $applicationId = $request->application_id;

            // Store file
            $path = $file->store("applications/{$applicationId}/attachments", 'public');

            // Create attachment record
            $attachment = Attachment::create([
                'application_id' => $applicationId,
                'stages_id' => $request->stage_id,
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
                    'size' => $attachment->formatted_size,
                    'type' => $attachment->file_type,
                    'download_url' => route('attachments.download', $attachment->attachment_id),
                ],
            ], 201);
        });
    }

    /**
     * Display the specified resource (view/preview).
     */
    public function show(string $attachmentId)
    {
        $attachment = Attachment::findOrFail($attachmentId);

        if (!Storage::disk('public')->exists($attachment->url)) {
            abort(404, 'File not found');
        }

        return response()->json([
            'id' => $attachment->attachment_id,
            'name' => $attachment->file_name,
            'size' => $attachment->formatted_size,
            'type' => $attachment->file_type,
            'mime_type' => $attachment->mime_type,
            'download_url' => route('attachments.download', $attachment->attachment_id),
            'uploaded_by' => $attachment->uploadedBy?->name,
            'uploaded_at' => $attachment->created_at->format('d M Y, h:i A'),
        ]);
    }

    /**
     * Download an attachment.
     */
    public function download(string $attachmentId)
    {
        $attachment = Attachment::findOrFail($attachmentId);

        if (!Storage::disk('public')->exists($attachment->url)) {
            abort(404, 'File not found');
        }

        return Storage::disk('public')->download(
            $attachment->url,
            $attachment->file_name
        );
    }

    /**
     * Download multiple attachments as ZIP.
     */
    public function downloadMultiple(Request $request)
    {
        $request->validate([
            'attachment_ids' => 'required|array',
            'attachment_ids.*' => 'exists:attachments,attachment_id',
        ]);

        $attachments = Attachment::whereIn('attachment_id', $request->attachment_ids)->get();

        if ($attachments->isEmpty()) {
            return response()->json(['error' => 'No attachments found'], 404);
        }

        // Create a zip file
        $zipFileName = 'attachments_' . time() . '.zip';
        $zipPath = storage_path("app/temp/{$zipFileName}");

        // Ensure temp directory exists
        if (!file_exists(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $zip = new \ZipArchive();

        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === TRUE) {
            foreach ($attachments as $attachment) {
                $filePath = Storage::disk('public')->path($attachment->url);
                if (file_exists($filePath)) {
                    // Add counter to filename if duplicate names exist
                    $fileName = $attachment->file_name;
                    $counter = 1;
                    while ($zip->locateName($fileName) !== false) {
                        $pathInfo = pathinfo($attachment->file_name);
                        $fileName = $pathInfo['filename'] . "_{$counter}." . $pathInfo['extension'];
                        $counter++;
                    }
                    $zip->addFile($filePath, $fileName);
                }
            }
            $zip->close();
        }

        return response()->download($zipPath, $zipFileName)->deleteFileAfterSend(true);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $attachmentId)
    {
        $request->validate([
            'file_name' => 'nullable|string|max:255',
            'stage_id' => 'nullable|exists:workflow_stages,workflow_stage_id',
        ]);

        $attachment = Attachment::findOrFail($attachmentId);

        $attachment->update([
            'file_name' => $request->file_name ?? $attachment->file_name,
            'stages_id' => $request->stage_id ?? $attachment->stages_id,
        ]);

        return response()->json([
            'message' => 'Attachment updated successfully',
            'attachment' => [
                'id' => $attachment->attachment_id,
                'name' => $attachment->file_name,
                'stage_id' => $attachment->stages_id,
            ],
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $attachmentId)
    {
        return DB::transaction(function () use ($attachmentId) {
            $attachment = Attachment::findOrFail($attachmentId);

            // Delete file from storage
            if (Storage::disk('public')->exists($attachment->url)) {
                Storage::disk('public')->delete($attachment->url);
            }

            // Delete database record
            $attachment->delete();

            return response()->json([
                'message' => 'Attachment deleted successfully',
            ]);
        });
    }

    /**
     * Get attachments for a specific application.
     */
    public function getByApplication(string $applicationId)
    {
        $attachments = Attachment::where('application_id', $applicationId)
            ->with(['uploadedBy', 'stage'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($attachment) {
                return [
                    'id' => $attachment->attachment_id,
                    'name' => $attachment->file_name,
                    'size' => $attachment->formatted_size,
                    'type' => $attachment->file_type,
                    'mime_type' => $attachment->mime_type,
                    'stage' => $attachment->stage?->stage_name ?? 'No Stage',
                    'uploaded_by' => $attachment->uploadedBy?->name ?? 'Unknown',
                    'uploaded_at' => $attachment->created_at->format('d M Y, h:i A'),
                    'download_url' => route('attachments.download', $attachment->attachment_id),
                ];
            });

        return response()->json([
            'attachments' => $attachments,
            'total' => $attachments->count(),
        ]);
    }

    /**
     * Get attachments for a specific stage.
     */
    public function getByStage(string $stageId)
    {
        $attachments = Attachment::where('stages_id', $stageId)
            ->with(['uploadedBy'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($attachment) {
                return [
                    'id' => $attachment->attachment_id,
                    'name' => $attachment->file_name,
                    'size' => $attachment->formatted_size,
                    'type' => $attachment->file_type,
                    'uploaded_by' => $attachment->uploadedBy?->name ?? 'Unknown',
                    'uploaded_at' => $attachment->created_at->format('d M Y, h:i A'),
                    'download_url' => route('attachments.download', $attachment->attachment_id),
                ];
            });

        return response()->json([
            'attachments' => $attachments,
            'total' => $attachments->count(),
        ]);
    }

    public function storeForPartner(Request $request, string $partnerId)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
        ]);

        return DB::transaction(function () use ($request, $partnerId) {
            $file = $request->file('file');

            $path = $file->store("partners/{$partnerId}/attachments", 'public');

            Attachment::create([
                'partner_id' => $partnerId,
                'url'        => $path,
                'file_name'  => $file->getClientOriginalName(),
                'file_type'  => $file->getClientOriginalExtension(),
                'file_size'  => $file->getSize(),
                'mime_type'  => $file->getMimeType(),
                'users_id'   => auth()->id(), // ← this might be the issue
            ]);

            return back()->with('success', 'Document uploaded.');
        });
    }

    public function destroyForPartner(string $partnerId, string $attachmentId)
    {
        $attachment = Attachment::where('partner_id', $partnerId)
            ->where('attachment_id', $attachmentId)
            ->firstOrFail();

        if (Storage::disk('public')->exists($attachment->url)) {
            Storage::disk('public')->delete($attachment->url);
        }

        $attachment->delete();

        return back()->with('success', 'Document deleted.');
    }

    public function downloadAllForPartner(string $partnerId)
    {
        $attachments = Attachment::where('partner_id', $partnerId)->get();

        if ($attachments->isEmpty()) {
            abort(404, 'No documents found.');
        }

        $zipFileName = "partner_{$partnerId}_documents_" . time() . '.zip';
        $zipPath = storage_path("app/temp/{$zipFileName}");

        if (!file_exists(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        $zip = new \ZipArchive();
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === true) {
            foreach ($attachments as $attachment) {
                $filePath = Storage::disk('public')->path($attachment->url);
                if (file_exists($filePath)) {
                    $zip->addFile($filePath, $attachment->file_name);
                }
            }
            $zip->close();
        }

        return response()->download($zipPath, $zipFileName)->deleteFileAfterSend(true);
    }
}