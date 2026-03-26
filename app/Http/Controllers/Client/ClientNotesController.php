<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationStage;
use App\Models\Activity; 
use App\Models\Notes;
use App\Enums\ActivityType;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ClientNotesController extends Controller
{
    /**
     * Get all notes for an application.
     */
    public function index(Request $request, Application $application)
    {
        $notes = Notes::where('application_id', $application->application_id)
            ->with('createdBy')
            ->orderBy('is_pinned', 'desc')
            ->orderBy('updated_at', 'desc')
            ->get()
            ->map(function ($note) {
                return [
                    'id' => $note->note_id,
                    'title' => $note->title,
                    'content' => $note->description,
                    'author' => $note->createdBy->name ?? 'Unknown',
                    'authorInitials' => $this->getInitials($note->createdBy->name ?? 'Unknown'),
                    'createdDate' => $note->created_at->format('d M Y, h:i A'),
                    'updatedDate' => $note->updated_at->format('d M Y, h:i A'),
                    'lastModified' => $note->updated_at->format('d-m-Y'),
                    'category' => $note->category ?? 'General',
                    'tags' => $note->tags ?? [],
                    'isPinned' => (bool) $note->is_pinned,
                ];
            });

        // Get categories
        $categories = Notes::where('application_id', $application->application_id)
            ->distinct()
            ->pluck('category')
            ->filter()
            ->values();

        // Get stats
        $stats = [
            'total_notes' => $notes->count(),
            'pinned_notes' => $notes->where('isPinned', true)->count(),
            'categories' => $categories->count(),
        ];

        return response()->json([
            'notes' => $notes->values(),
            'categories' => $categories,
            'stats' => $stats,
        ]);
    }

    /**
     * Store a new note.
     */
    /**
     * Store a new note (and create activity).
     */
    public function store(Request $request, Application $application)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'is_pinned' => 'nullable|boolean',
        ]);

        return DB::transaction(function () use ($validated, $application) {
            // Get current stage
            $currentStage = ApplicationStage::where('application_id', $application->application_id)
                ->where('status', 'in_progress')
                ->first();

            // Create the note
            $note = Notes::create([
                'application_id' => $application->application_id,
                'stages_id' => $currentStage?->stage_id,
                'created_by' => auth()->id(),
                'title' => $validated['title'],
                'description' => $validated['description'],
                'category' => $validated['category'] ?? 'General',
                'tags' => $validated['tags'] ?? [],
                'is_pinned' => $validated['is_pinned'] ?? false,
            ]);

            // Create corresponding activity
            $activity = Activity::logNoteAction(
                (int)$application->application_id,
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

            return response()->json([
                'message' => 'Note created successfully',
                'note' => [
                    'id' => $note->note_id,
                    'title' => $note->title,
                    'content' => $note->description,
                    'activity_id' => $activity->activity_id,
                ],
            ], 201);
        });
    }

    /**
     * Update a note.
     */
     public function update(Request $request, string $application, string $note)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'is_pinned' => 'nullable|boolean',
        ]);

        return DB::transaction(function () use ($validated, $application, $note) {
            $note = Notes::where('application_id', $application)
                ->where('note_id', $note)
                ->firstOrFail();

            // Update the note
            $note->update([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'category' => $validated['category'] ?? $note->category,
                'tags' => $validated['tags'] ?? $note->tags,
                'is_pinned' => $validated['is_pinned'] ?? $note->is_pinned,
            ]);

            // Log the update activity
            Activity::logNoteAction(
                (int)$application,
                $note->stages_id,
                auth()->id(),
                ActivityType::NOTE_UPDATED,
                $validated['title'],
                $validated['description'],
                [
                    'note_id' => $note->note_id,
                ]
            );

            return response()->json([
                'message' => 'Note updated successfully',
            ]);
        });
    }

    /**
     * Toggle pin status.
     */
    public function togglePin(Request $request, Application $application, string $noteId)
    {
        $note = Notes::where('application_id', $application->application_id)
            ->where('note_id', $noteId)
            ->firstOrFail();

        $note->update([
            'is_pinned' => !$note->is_pinned,
        ]);

        return response()->json([
            'message' => 'Pin status updated',
            'is_pinned' => $note->is_pinned,
        ]);
    }

    /**
     * Delete a note.
     */
     public function destroy(Request $request, string $applicationId, string $noteId)
    {
        return DB::transaction(function () use ($applicationId, $noteId) {
            $note = Notes::where('application_id', $applicationId)
                ->where('note_id', $noteId)
                ->firstOrFail();

            // Log the deletion activity (Audit log)
            Activity::logNoteAction(
                (int)$applicationId,
                $note->stages_id,
                auth()->id(),
                ActivityType::NOTE_DELETED,
                $note->title,
                "Note was deleted: {$note->title}",
                [
                    'note_id' => $note->note_id,
                ]
            );

            $note->delete();

            return response()->json([
                'message' => 'Note deleted successfully',
            ]);
        });
    }

    /**
     * Get initials from name.
     */
    private function getInitials(string $name): string
    {
        $words = explode(' ', trim($name));
        $initials = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $initials .= strtoupper(substr($word, 0, 1));
            }
        }
        
        return substr($initials, 0, 2) ?: 'NA';
    }
}