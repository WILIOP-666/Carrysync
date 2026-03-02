<?php

namespace App\Http\Controllers;

use App\Models\Workflow;
use App\Models\WorkflowStages;
use App\Models\OfficeBranch;
use App\Models\DocumentType;
use App\Models\StagesDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WorkflowController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Workflow/Index', [
            'workflows' => Workflow::select('workflow_id', 'workflow_name', 'is_active')->get(),
        ]);
    }

    /**
     * updating status on index page.
     */
    public function toggleStatus(Workflow $workflow)
    {
        $workflow->update([
            'is_active' => !$workflow->is_active
        ]);

        return back()->with('success', 'Workflow status updated successfully');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Workflow/Create', ['offices' => OfficeBranch::all(), 
        'documentTypes' => DocumentType::select('document_type_id','document_name')->get()]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'workflow_name' => 'required|string|max:255',
            'accessible_to' => 'required|in:all_offices,selected_offices',
            'selected_offices' => 'required_if:accessible_to,selected_offices|array',
            'selected_offices.*' => 'integer|exists:office_branches,office_branch_id',

            'stages'=>'required|array|min:1',
            'stages.*.stages_name'=> 'required|string|max:255',
            'stages.*.order'=> 'required|integer',
            'stages.*.is_win_stage'=> 'boolean',
            'stages.*.is_active'=> 'boolean',

            'stages.*.documents'=> 'array',
            'stages.*.documents.*.document_type'=> 'required|string|max:255',
            'stages.*.documents.*.document_type_id'=> 'nullable|integer',
            'stages.*.documents.*.description'=> 'nullable|string',
            'stages.*.documents.*.allow_client'=> 'boolean',
            'stages.*.documents.*.mandatory'=> 'boolean',
            'stages.*.documents.*.file'=> 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240',
        ]);

        DB::transaction(function () use ($request, $validated) {

            // 1. Create Workflow
            $workflow = Workflow::create([
                'workflow_name' => $validated['workflow_name'],
                'accessible_to' => $validated['accessible_to'],
                'is_active' => true,
            ]);

            // 2. Save selected offices
            if ($validated['accessible_to'] === "selected_offices" && 
                !empty($validated['selected_offices'])) 
            {
                $workflow->offices()->sync($validated['selected_offices']);
            }

            // 3. Save workflow stages
            if (!empty($validated['stages'])) {

                foreach ($validated['stages'] as $stageIndex => $stageData) {

                    $stage = WorkflowStages::create([
                        'stages_name'   => $stageData['stages_name'],
                        'workflow_id'  => $workflow->workflow_id,
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active'    => $stageData['is_active'] ?? true,
                        'stage_order'  => $stageData['order'],
                    ]);

                    // 4. Save documents inside each stage
                    if (!empty($stageData['documents'])) {

                        foreach ($stageData['documents'] as $docIndex => $doc) {
                            
                            // Handle file upload - FIXED PATH
                            $fileUrl = null;
                            if ($request->hasFile("stages.{$stageIndex}.documents.{$docIndex}.file")) {
                                $file = $request->file("stages.{$stageIndex}.documents.{$docIndex}.file");
                                
                                // Sanitize filename: replace spaces and special chars with underscore
                                $originalName = $file->getClientOriginalName();
                                $sanitizedName = preg_replace('/[^A-Za-z0-9\.\-\_]/', '_', $originalName);
                                $fileName = time() . '_' . $stageIndex . '_' . $docIndex . '_' . $sanitizedName;
                                
                                // Store in public/documents directory
                                $fileUrl = $file->storeAs('documents', $fileName, 'public');
                            }

                            StagesDocument::create([
                                'stages_id'         => $stage->workflow_stage_id,
                                'document_type_id'  => $doc['document_type_id'] ?? null,
                                'document_type'     => $doc['document_type'],
                                'description'       => $doc['description'] ?? null,
                                'allow_client'      => $doc['allow_client'] ?? false,
                                'mandatory'         => $doc['mandatory'] ?? false,
                                'url'               => $fileUrl,
                            ]);
                        }
                    }
                }
            }
        });

        return redirect()->route('workflows.index')->with('success', 'Workflow created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(Workflow $workflow)
    {
        //
    }

    
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Workflow $workflow)
    {
        $workflow->load(['offices', 'stages.documents']);

        return Inertia::render('Workflow/edit', [
            'workflow' => [
                'workflow_id' => $workflow->workflow_id,
                'workflow_name' => $workflow->workflow_name,
                'accessible_to' => $workflow->accessible_to,
                'selected_offices' => $workflow->offices->pluck('office_branch_id')->toArray(),
                'stages' => $workflow->stages->map(function($stage) {
                    return [
                        'workflow_stage_id' => $stage->workflow_stage_id, // Always use the real ID
                        'stages_name' => $stage->stages_name,
                        'is_active' => (bool) $stage->is_active,
                        'is_win_stage' => (bool) $stage->is_win_stage,
                        'order' => $stage->stage_order, // Make sure this matches your DB column
                        'can_delete' => $stage->can_delete ?? true,
                        'documents' => $stage->documents->map(function($doc) {
                            return [
                                'stages_document_id' => $doc->stages_document_id, // IMPORTANT: Include this
                                'document_type_id' => $doc->document_type_id,
                                'document_type' => $doc->document_type,
                                'description' => $doc->description,
                                'allow_client' => (bool) $doc->allow_client,
                                'mandatory' => (bool) $doc->mandatory,
                                'url' => $doc->url, // Include the file URL for preview
                            ];
                        })->toArray()
                    ];
                })->toArray()
            ],
            'offices' => OfficeBranch::select('office_branch_id', 'office_name')
                ->where('is_active', true)
                ->get(),
            'documentTypes' => DocumentType::select('document_type_id', 'document_name')
                ->where('status', true)
                ->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Workflow $workflow)
    {
        \Log::info('[WorkflowUpdate] Request received', [
            'method'        => $request->method(),
            '_method'       => $request->input('_method'),
            'workflow_id'   => $workflow->workflow_id,
            'workflow_name' => $request->input('workflow_name'),
            'stages_count'  => count($request->input('stages', [])),
            'files'         => array_keys($request->allFiles()),
        ]);

        $validated = $request->validate([
            'workflow_name' => 'required|string|max:255',
            'accessible_to' => 'required|in:all_offices,selected_offices',
            'selected_offices' => 'required_if:accessible_to,selected_offices|array',
            'selected_offices.*' => 'integer|exists:office_branches,office_branch_id',

            'stages' => 'required|array|min:1',
            'stages.*.workflow_stage_id' => 'nullable|integer|exists:workflow_stages,workflow_stage_id',
            'stages.*.stages_name' => 'required|string|max:255',
            'stages.*.order' => 'required|integer',
            'stages.*.is_win_stage' => 'nullable|boolean',
            'stages.*.is_active' => 'nullable|boolean',

            'stages.*.documents' => 'nullable|array',
            'stages.*.documents.*.stages_document_id' => 'nullable|integer|exists:stages_documents,stages_document_id',
            'stages.*.documents.*.document_type' => 'required|string|max:255',
            'stages.*.documents.*.document_type_id' => 'nullable|integer',
            'stages.*.documents.*.description' => 'nullable|string',
            'stages.*.documents.*.allow_client' => 'nullable|boolean',
            'stages.*.documents.*.mandatory' => 'nullable|boolean',
            'stages.*.documents.*.file' => 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240',
        ]);

        DB::transaction(function () use ($request, $validated, $workflow) {


            // 1. Update workflow
            $workflow->update([
                'workflow_name' => $validated['workflow_name'],
                'accessible_to' => $validated['accessible_to'],
            ]);

            // 2. Sync offices
            if ($validated['accessible_to'] === 'selected_offices' && !empty($validated['selected_offices'])) {
                $workflow->offices()->sync($validated['selected_offices']);
            } else {
                $workflow->offices()->sync([]);
            }

            // 3. Get existing stage IDs and submitted stage IDs
            $existingStageIds = $workflow->stages()->pluck('workflow_stage_id')->toArray();
            
            $submittedStageIds = collect($validated['stages'])
                ->pluck('workflow_stage_id')
                ->filter()
                ->toArray();

            // 4. Delete stages that are no longer in the submission
            $stagesToDelete = array_diff($existingStageIds, $submittedStageIds);
            
            if (!empty($stagesToDelete)) {
                // Optional: Check if stages have applicants before deleting
                // $stagesWithApplicants = WorkflowStages::whereIn('workflow_stage_id', $stagesToDelete)
                //     ->whereHas('applicants')
                //     ->pluck('stages_name');
                // 
                // if ($stagesWithApplicants->isNotEmpty()) {
                //     throw ValidationException::withMessages([
                //         'stages' => ["Cannot delete stages with applicants: " . $stagesWithApplicants->join(', ')]
                //     ]);
                // }
                
                // Delete associated documents and files
                $documentsToDelete = StagesDocument::whereIn('stages_id', $stagesToDelete)->get();
                foreach ($documentsToDelete as $doc) {
                    if ($doc->url) {
                        Storage::disk('public')->delete($doc->url);
                    }
                }
                
                WorkflowStages::whereIn('workflow_stage_id', $stagesToDelete)->delete();
            }

            // 5. Update or create stages
            foreach ($validated['stages'] as $stageIndex => $stageData) {
                
                if (!empty($stageData['workflow_stage_id'])) {
                    // UPDATE existing stage
                    $stage = WorkflowStages::findOrFail($stageData['workflow_stage_id']);
                    
                    $stage->update([
                        'stages_name' => $stageData['stages_name'],
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active' => $stageData['is_active'] ?? true,
                        'stage_order' => $stageData['order'],
                    ]);
                } else {
                    // CREATE new stage
                    $stage = WorkflowStages::create([
                        'stages_name' => $stageData['stages_name'],
                        'workflow_id' => $workflow->workflow_id,
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active' => $stageData['is_active'] ?? true,
                        'stage_order' => $stageData['order'],
                    ]);
                }

                // 6. Handle documents for this stage
                if (!empty($stageData['documents'])) {
                    
                    $existingDocIds = $stage->documents()->pluck('stages_document_id')->toArray();
                    
                    $submittedDocIds = collect($stageData['documents'])
                        ->pluck('stages_document_id')
                        ->filter()
                        ->toArray();
                    
                    // Delete documents that are no longer in the submission
                    $docsToDelete = array_diff($existingDocIds, $submittedDocIds);
                    
                    if (!empty($docsToDelete)) {
                        $documentsToDelete = StagesDocument::whereIn('stages_document_id', $docsToDelete)->get();
                        foreach ($documentsToDelete as $doc) {
                            if ($doc->url) {
                                Storage::disk('public')->delete($doc->url);
                            }
                        }
                        StagesDocument::whereIn('stages_document_id', $docsToDelete)->delete();
                    }

                    // Update or create documents
                    foreach ($stageData['documents'] as $docIndex => $docData) {
                        
                        $documentTypeName = $docData['document_type'];
                        if (!empty($docData['document_type_id'])) {
                            $docType = DocumentType::find($docData['document_type_id']);
                            if ($docType) {
                                $documentTypeName = $docType->document_name;
                            }
                        }

                        // Handle file upload
                        $fileUrl = null;
                        if ($request->hasFile("stages.{$stageIndex}.documents.{$docIndex}.file")) {
                            $file = $request->file("stages.{$stageIndex}.documents.{$docIndex}.file");
                            
                            // Sanitize filename: replace spaces and special chars with underscore
                            $originalName = $file->getClientOriginalName();
                            $sanitizedName = preg_replace('/[^A-Za-z0-9\.\-\_]/', '_', $originalName);
                            $fileName = time() . '_' . $stageIndex . '_' . $docIndex . '_' . $sanitizedName;
                            $fileUrl = $file->storeAs('documents', $fileName, 'public');
                            
                            // If updating, delete old file
                            if (!empty($docData['stages_document_id'])) {
                                $oldDoc = StagesDocument::find($docData['stages_document_id']);
                                if ($oldDoc && $oldDoc->url) {
                                    Storage::disk('public')->delete($oldDoc->url);
                                }
                            }
                        }

                        if (!empty($docData['stages_document_id'])) {
                            // UPDATE existing document
                            $updateData = [
                                'document_type_id' => $docData['document_type_id'] ?? null,
                                'document_type' => $documentTypeName,
                                'description' => $docData['description'] ?? null,
                                'allow_client' => $docData['allow_client'] ?? false,
                                'mandatory' => $docData['mandatory'] ?? false,
                            ];
                            
                            if ($fileUrl) {
                                $updateData['url'] = $fileUrl;
                            }
                            
                            StagesDocument::where('stages_document_id', $docData['stages_document_id'])
                                ->update($updateData);
                        } else {
                            // CREATE new document
                            StagesDocument::create([
                                'stages_id' => $stage->workflow_stage_id,
                                'document_type_id' => $docData['document_type_id'] ?? null,
                                'document_type' => $documentTypeName,
                                'description' => $docData['description'] ?? null,
                                'allow_client' => $docData['allow_client'] ?? false,
                                'mandatory' => $docData['mandatory'] ?? false,
                                'url' => $fileUrl,
                            ]);
                        }
                    }
                } else {
                    // If no documents submitted, delete all existing documents for this stage
                    $documentsToDelete = $stage->documents;
                    foreach ($documentsToDelete as $doc) {
                        if ($doc->url) {
                            Storage::disk('public')->delete($doc->url);
                        }
                    }
                    $stage->documents()->delete();
                }
            }
        });

        return redirect()->route('workflows.index')->with('success', 'Workflow updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Workflow $workflow)
    {
        //
    }
}
