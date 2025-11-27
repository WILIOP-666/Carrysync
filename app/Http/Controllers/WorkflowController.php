<?php

namespace App\Http\Controllers;

use App\Models\Workflow;
use App\Models\WorkflowStages;
use App\Models\OfficeBranch;
use App\Models\DocumentType;
use App\Models\StagesDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
            //workflow
            'workflow_name' => 'required|string|max:255',
            'accessible_to' => 'required|in:all_offices,selected_offices',
            'selected_offices' => 'required_if:accessible_to,selected_office|array' ,
            'selected_offices.*' => 'integer|exists:office_branches,office_branch_id',

            //workflow stages
            'stages'=>'required|array|min:1',
            'stages.*.stages_name'=> 'required|string|max:255',
            'stages.*.order'=> 'required|integer',
            'stages.*.is_win_stage'=> 'boolean',
            'stages.*.is_active'=> 'boolean',

            //document checklist
            'stages.*.documents'=> 'array',
            'stages.*.documents.*.document_type'=> 'required|string|max:255',
            'stages.*.documents.*.document_type_id'=> 'nullable|integer',
            'stages.*.documents.*.description'=> 'nullable|string',
            'stages.*.documents.*.allow_client'=> 'boolean',
            'stages.*.documents.*.mandatory'=> 'boolean',
            
        ]);
        DB::transaction(function () use ($validated) {

            // 1. Create Workflow
            $workflow = Workflow::create([
                'workflow_name' => $validated['workflow_name'],
                'accessible_to' => $validated['accessible_to'],
                'is_active' => true,
            ]);

            // 2. Save selected offices (only if mode is selected_office)
            if ($validated['accessible_to'] === "selected_offices" && 
                !empty($validated['selected_offices'])) 
            {
                $workflow->offices()->sync($validated['selected_offices']);
            }

            // 3. Save workflow stages
            if (!empty($validated['stages'])) {

                foreach ($validated['stages'] as $stageData) {

                    $stage = WorkflowStages::create([
                        'stages_name'   => $stageData['stages_name'],
                        'workflow_id'  => $workflow->id,
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active'    => $stageData['is_active'] ?? true,
                        'stage_order'  => $stageData['order'],
                    ]);

                    // 4. Save documents inside each stage
                    if (!empty($stageData['documents'])) {

                        foreach ($stageData['documents'] as $doc) {

                            StagesDocument::create([
                                'stages_id'         => $stage->id,
                                'document_type_id'  => $doc['document_type_id'] ?? null,
                                'document_type'     => $doc['document_type'],
                                'description'       => $doc['description'] ?? null,
                                'allow_client'      => $doc['allow_client'] ?? false,
                                'mandatory'         => $doc['mandatory'] ?? false,
                            ]);
                        }
                    }
                }
            }
        });

        return redirect()->route('workflows.index')->with('sucess', 'Workflow created successfully');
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
    public function edit($id)
    {
        $workflow = Workflow::with([
            'offices',
            'stages.documents'
        ])->findOrFail($id);

        return Inertia::render('Workflow/Edit', [
            'workflow' => [
                'workflow_id' => $workflow->id,
                'workflow_name' => $workflow->workflow_name,
                'accessible_to' => $workflow->accessible_to,
                'selected_offices' => $workflow->offices->pluck('office_branch_id')->toArray(),
                'stages' => $workflow->stages->map(function($stage, $index) {
                    return [
                        'workflow_stages_id' => $stage->id ?? "stage-{$index}",
                        'stages_name' => $stage->stages_name,
                        'is_active' => $stage->is_active,
                        'is_win_stage' => $stage->is_win_stage,
                        'order' => $stage->order,
                        'can_delete' => $stage->can_delete ?? true,
                        'documents' => $stage->documents->map(function($doc) {
                            return [
                                'document_type_id' => $doc->document_type_id,
                                'document_type' => $doc->document_type,
                                'description' => $doc->description,
                                'allow_client' => $doc->allow_client,
                                'mandatory' => $doc->mandatory,
                            ];
                        })
                    ];
                })
            ],
            'offices' => OfficeBranch::all(),
            'documentTypes' => DocumentType::all(['document_type_id', 'document_name']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            //workflow
            'workflow_name' => 'required|string|max:255',
            'accessible_to' => 'required|in:all_offices,selected_offices',
            'selected_offices' => 'required_if:accessible_to,selected_office|array' ,
            'selected_offices.*' => 'integer|exists:office_branches,office_branch_id',

            //workflow stages
            'stages'=>'required|array|min:1',
            'stages.*.stages_name'=> 'required|string|max:255',
            'stages.*.order'=> 'required|integer',
            'stages.*.is_win_stage'=> 'boolean',
            'stages.*.is_active'=> 'boolean',

            //document checklist
            'stages.*.documents'=> 'array',
            'stages.*.documents.*.document_type'=> 'required|string|max:255',
            'stages.*.documents.*.document_type_id'=> 'nullable|integer',
            'stages.*.documents.*.description'=> 'nullable|string',
            'stages.*.documents.*.allow_client'=> 'boolean',
            'stages.*.documents.*.mandatory'=> 'boolean',
            
        ]);

        DB::transaction(function () use($validated, $id) {
            $workflow = Workflow::findOrFail($id);

            //Updated workflow
            $workflow->update([
                'workflow_name'->$validated['workflow_name'],
                'accesible_to'->$validated['accesible_to'],
            ]);

            //Sync office
            if($validated['accesible_to'] === 'selected_offices'){
                $workflow->offices()->sync($validated['selected_offices']);
            }else{
                $workflow->office()->detach();
            }

            $existingStages = WorkflowStages::where('workflow', $workflow->id)->get();

            $submittedStagesIds = collect($validated['stages'])
                ->pluck('stages_id')
                ->filter()
                ->toArray();

            //Delete existing stages
            $stagesToDelete = $existingStages->whereNotIn('id',$submittedStagesIds);

            foreach($stagesToDelete as $stage){
                //if stages has applicant
                if($stage->applicants()->exist()){
                    throw ValidationException::withMessages([
                        'stages' => ["Stage '{$stage->stages_name}' cannot be deleted because it already has an applicants."]
                    ]);
                }

                //if current stages is in-progress for applicant
                if($stage->applicants()->where('status', 'in_progress')->exist()){
                    throw ValidationException::withMessages([
                        'stages' => ["Stage '{$stage->stages_name}' is currently in progress and cannot be deleted."]
                    ]);
                }

                //if safe to delete
                $stages->documents()->deleted();
                $stage->deleted();
            }

            //Re-create update stages
            foreach($stagesToDelete as $stagesData){
                if(!empty($stageDate['stages_id'])){
                   $stages = WorkflowStages::find($stageData['stages_id']);

                    $stage->update([
                        'stages_name'   => $stageData['stages_name'],
                        'workflow_id'  => $workflow->id,
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active'    => $stageData['is_active'] ?? true,
                        'stage_order'  => $stageData['order'],
                    ]);

                    //delete old docs
                    $stage->documents()->delete();
                }else{
                    $stage = WorkflowStages::create([
                        'stages_name'   => $stageData['stages_name'],
                        'workflow_id'  => $workflow->id,
                        'is_win_stage' => $stageData['is_win_stage'] ?? false,
                        'is_active'    => $stageData['is_active'] ?? true,
                        'stage_order'  => $stageData['order'],
                    ]);
                }

                foreach($stageData['documents'] as $doc){
                    
                    //existing or new doc
                    if(!empty($doc['document_type_id'])){
                        $docType = DocumentType::find($doc['document_type_id']);
                        $docTypeId = $docType->document_type_id;
                        $docName = $docType->document_name;
                    } else {
                        $docTypeId = null;
                        $docName = $doc['document_type'];
                    }

                    StagesDocument::create([
                        'stages_id'         => $stage->id,
                        'document_type_id'  => $docTypeId,
                        'document_type'     => $docName,
                        'description'       => $doc['description'] ?? null,
                        'allow_client'      => $doc['allow_client'] ?? false,
                        'mandatory'         => $doc['mandatory'] ?? false,
                    ]);
                }
            }
        });

        return redirect()->route('workflows/index')->with('sucess', 'Workflow created successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Workflow $workflow)
    {
        //
    }
}
