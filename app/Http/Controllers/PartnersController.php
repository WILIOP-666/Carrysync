<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Models\Workflow;
use App\Models\MasterCategory;
use App\Models\PartnerType;
use App\Models\PartnerBranch;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PartnersController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $partners = Partner::with(['workflows', 'partnerBranches', 'partnerType', 'masterCategory'])
            ->get()
            ->map(function ($partner) {
                return [
                    'partner_id' => $partner->partner_id,
                    'partner_name' => $partner->partner_name,
                    'email' => $partner->email,
                    'sync' => 'Auto Synced',
                    'workflows' => $partner->workflows,
                    'partner_type' => $partner->partnerType->type ?? 'N/A',
                    'country' => $partner->country,
                    'city' => $partner->city,
                    'products' => 0,
                    'enrolled' => 0,
                    'in_progress' => 0,
                    'added_from' => $partner->created_at->format('Y-m-d'),
                ];
            });

        $workflows = Workflow::where('is_active', true)
            ->get()
            ->map(fn($w) => [
                'value' => (string) $w->workflow_id,
                'label' => $w->workflow_name,
            ]);
        return Inertia::render('partners/index', [
            'partnersData' => $partners,
            'workflows' => $workflows,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        // Fetch workflows and format for SelectPills
        $workflows = Workflow::where('is_active', true)
            ->get()
            ->map(function ($workflow) {
                return [
                    'value' => (string) $workflow->workflow_id,
                    'label' => $workflow->workflow_name,
                ];
            });

        // Optional: Also fetch master categories and partner types if you want dropdowns for those
        $masterCategories = MasterCategory::all()->map(function ($category) {
            return [
                'value' => (string) $category->master_category_id,
                'label' => $category->category,
            ];
        });

        $partnerTypes = PartnerType::all()->map(function ($type) {
            return [
                'value' => (string) $type->partner_type_id,
                'label' => $type->type,
            ];
        });

        return Inertia::render('partners/create', [
            'workflows' => $workflows,
            'masterCategories' => $masterCategories,
            'partnerTypes' => $partnerTypes,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            
            //partner
            'files' => 'nullable|array',
            'files.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
            'master_category_id' => 'required|exists:master_categorys,master_category_id',
            'partner_type_id' => 'required|exists:partner_types,partner_type_id',
            'partner_name' => 'required|string|max:255',
            'workflows' => 'required|array|min:1',
            'workflows.*' => 'exists:workflows,workflow_id',
            'currency' => 'required|string|max:255' ,
            'bussiness_registration_number' => 'required|string|max:255',
	        'street'=> 'required|string|max:255',
	        'city' => 'required|string|max:255',
	        'state' => 'required|string|max:255',
	        'zip' => 'required|string|max:255',
	        'country' => 'required|string|max:255',
	        'phone' => 'required|string|max:255',
	        'email' => 'required|string|max:255',
	        'fax' => 'required|string|max:255',
	        'website' => 'required|string|max:255',

            //partner branch
	        'branches' => 'required|array|min:1',
            'branches.*.branch_name' => 'required|string|max:255',
            'branches.*.email' => 'required|email|max:255',
            'branches.*.country' => 'required|string|max:255',
            'branches.*.city' => 'required|string|max:255',
            
        ]);

        DB::transaction(function () use ($validated, $request) {
            // 1. Handle file uploads
            $filePath = null;
            if ($request->hasFile('files')) {
                $filePath = $request->file('files')[0]->store('partner-profiles', 'public');
            }
            
            // 2. Create partner
            $partner = Partner::create([
                'url' => $filePath,
                'master_category_id' => $validated['master_category_id'],
                'partner_type_id' => $validated['partner_type_id'],
                'partner_name' => $validated['partner_name'],
                'currency' => $validated['currency'],
                'bussiness_registration_number' => $validated['bussiness_registration_number'] ?? null,
                'street' => $validated['street'] ?? null,
                'city' => $validated['city'] ?? null,
                'state' => $validated['state'] ?? null,
                'zip' => $validated['zip'] ?? null,
                'country' => $validated['country'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'email' => $validated['email'],
                'fax' => $validated['fax'] ?? null,
                'website' => $validated['website'] ?? null,
            ]);

            // 3. Attach workflows (many-to-many)
            $partner->workflows()->attach($validated['workflows']);

             // 4. Create branches
            foreach ($validated['branches'] as $branchData) {
                $partner->partnerBranches()->create($branchData);
            }
        });
        return redirect()->route('partners.index')
            ->with('success', 'Partner added successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Inertia::render('partners/detail',[]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit($id)
    {
        $partner = Partner::with(['workflows', 'partnerBranches'])
            ->findOrFail($id);

        $workflows = Workflow::where('is_active', true)
            ->get()
            ->map(function ($workflow) {
                return [
                    'value' => (string) $workflow->workflow_id,
                    'label' => $workflow->workflow_name,
                ];
            });

        $masterCategories = MasterCategory::all()->map(function ($category) {
            return [
                'value' => (string) $category->master_category_id,
                'label' => $category->category,
            ];
        });

        $partnerTypes = PartnerType::all()->map(function ($type) {
            return [
                'value' => (string) $type->partner_type_id,
                'label' => $type->type,
            ];
        });

        return Inertia::render('partners/edit', [
            'partner' => $partner,
            'workflows' => $workflows,
            'masterCategories' => $masterCategories,
            'partnerTypes' => $partnerTypes,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'files' => 'nullable|array',
            'files.*' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
            'master_category_id' => 'required|exists:master_categorys,master_category_id',
            'partner_type_id' => 'required|exists:partner_types,partner_type_id',
            'partner_name' => 'required|string|max:255',
            'workflows' => 'required|array|min:1',
            'workflows.*' => 'exists:workflows,workflow_id',
            'currency' => 'required|string|max:255',
            'bussiness_registration_number' => 'required|string|max:255',
            'commission_report' => 'boolean',
            'street' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'state' => 'required|string|max:255',
            'zip' => 'required|string|max:255',
            'country' => 'required|string|max:255',
            'phone' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'fax' => 'required|string|max:255',
            'website' => 'required|string|max:255',
            'branches' => 'required|array|min:1',
            'branches.*.partner_branch_id' => 'nullable|exists:partner_branches,partner_branch_id',
            'branches.*.branch_name' => 'required|string|max:255',
            'branches.*.email' => 'required|email|max:255',
            'branches.*.country' => 'required|string|max:255',
            'branches.*.state' => 'nullable|string|max:255',  // ← added state
            'branches.*.city' => 'required|string|max:255',
        ]);

        DB::transaction(function () use ($validated, $request, $id) {
            $partner = Partner::findOrFail($id);

            // 1. Handle file uploads
            $filePath = $partner->url;
            if ($request->hasFile('files')) {
                if ($partner->url && Storage::disk('public')->exists($partner->url)) {
                    Storage::disk('public')->delete($partner->url);
                }
                $filePath = $request->file('files')[0]->store('partner-profiles', 'public');
            }

            // 2. Update partner
            $partner->update([
                'url' => $filePath,
                'master_category_id' => $validated['master_category_id'],
                'partner_type_id' => $validated['partner_type_id'],
                'partner_name' => $validated['partner_name'],
                'currency' => $validated['currency'],
                'bussiness_registration_number' => $validated['bussiness_registration_number'],
                'commission_report' => $validated['commission_report'] ?? false,
                'street' => $validated['street'],
                'city' => $validated['city'],
                'state' => $validated['state'],
                'zip' => $validated['zip'],
                'country' => $validated['country'],
                'phone' => $validated['phone'],
                'email' => $validated['email'],
                'fax' => $validated['fax'],
                'website' => $validated['website'],
            ]);

            // 3. Sync workflows
            $partner->workflows()->sync($validated['workflows']);

            // 4. Handle branches
            $existingBranchIds = [];

            foreach ($validated['branches'] as $branchData) {
                if (!empty($branchData['partner_branch_id'])) {
                    // Update existing branch
                    $branch = $partner->partnerBranches()->find($branchData['partner_branch_id']);
                    if ($branch) {
                        $branch->update([
                            'branch_name' => $branchData['branch_name'], // ← was 'name', now 'branch_name'
                            'email'       => $branchData['email'],
                            'country'     => $branchData['country'],
                            'state'       => $branchData['state'] ?? null, // ← added state
                            'city'        => $branchData['city'],
                        ]);
                        $existingBranchIds[] = $branchData['partner_branch_id'];
                    }
                } else {
                    // Create new branch
                    $newBranch = $partner->partnerBranches()->create([
                        'branch_name' => $branchData['branch_name'], // ← was 'name', now 'branch_name'
                        'email'       => $branchData['email'],
                        'country'     => $branchData['country'],
                        'state'       => $branchData['state'] ?? null, // ← added state
                        'city'        => $branchData['city'],
                    ]);
                    $existingBranchIds[] = $newBranch->partner_branch_id;
                }
            }

            // 5. Delete removed branches
            $partner->partnerBranches()
                ->whereNotIn('partner_branch_id', $existingBranchIds)
                ->delete();
        });

        return redirect()->route('partners.index')
            ->with('success', 'Partner updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $partner = Partner::findOrFail($id);

                // 1. Delete profile picture if exists
                if ($partner->url) {
                    Storage::disk('public')->delete($partner->url);
                }

                // 2. Detach all workflows (many-to-many relationship)
                $partner->workflows()->detach();

                // 3. Delete all partner branches (one-to-many relationship)
                $partner->partnerBranches()->delete();

                // 4. Delete the partner
                $partner->delete();
            });

            return redirect()->route('partners.index')
                ->with('success', 'Partner deleted successfully.');
                
        } catch (\Exception $e) {
            return redirect()->route('partners.index')
                ->with('error', 'Failed to delete partner: ' . $e->getMessage());
        }
    }
}
