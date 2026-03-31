<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Models\Workflow;
use App\Models\MasterCategory;
use App\Models\PartnerType;
use App\Models\PartnerBranch;
use App\Models\PartnerAgreement;
use App\Models\PartnerContact;
use App\Models\Application;
use App\Models\Product;
use App\Models\Attachment;
use App\Models\Appointment;
use App\Models\Notes;
use App\Models\User;
use App\Models\Task;
use App\Models\Promotion;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;

// TODO: refactor code to apply DRY on the code

class PartnersController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $partners = Partner::with(['workflows', 'partnerBranches', 'partnerType', 'masterCategory'])
            ->withCount([
                'products',
                'applications as enrolled'    => fn($q) => $q->where('status', 'enrolled'),
                'applications as in_progress' => fn($q) => $q->where('status', 'in_progress'),
            ])
            ->get()
            ->map(function ($partner) {
                return [
                    'partner_id'                      => $partner->partner_id,
                    'partner_name'                    => $partner->partner_name,
                    'email'                           => $partner->email,
                    'phone'                           => $partner->phone,
                    'currency'                        => $partner->currency,
                    'country'                         => $partner->country,
                    'state'                           => $partner->state,
                    'city'                            => $partner->city,
                    'street'                          => $partner->street,
                    'zip'                             => $partner->zip,
                    'fax'                             => $partner->fax,
                    'website'                         => $partner->website,
                    'master_category_id'              => (string) $partner->master_category_id,
                    'partner_type_id'                 => (string) $partner->partner_type_id,
                    'partner_type'                    => $partner->partnerType?->type,
                    'bussiness_registration_number'   => $partner->bussiness_registration_number,
                    'commission_report'               => (bool) $partner->commission_report,
                    'url'                             => $partner->url,
                    'sync'                            => $partner->sync,
                    'workflows'                       => $partner->workflows,
                    'partner_branches'                => $partner->partnerBranches,
                    'products'                        => $partner->products_count,
                    'enrolled'                        => $partner->enrolled,
                    'in_progress'                     => $partner->in_progress,
                    'added_from'                      => $partner->added_from,
                ];
            });

        $workflows = Workflow::where('is_active', true)
            ->get()
            ->map(fn($w) => [
                'value' => (string) $w->workflow_id,
                'label' => $w->workflow_name,
            ]);

        $masterCategories = MasterCategory::all()->map(fn($c) => [
            'value' => (string) $c->master_category_id,
            'label' => $c->category,
        ]);

        $partnerTypes = PartnerType::all()->map(fn($t) => [
            'value' => (string) $t->partner_type_id,
            'label' => $t->type,
        ]);

        $branches = PartnerBranch::select('partner_branch_id as id', 'branch_name as name')
            ->distinct()
            ->get();

        $filters = [
            'branch'    => $request->get('branch'),
            'date'      => $request->get('date'),
            'date_from' => $request->get('date_from'),
            'date_to'   => $request->get('date_to'),
        ];

        return Inertia::render('partners/index', [
            'partnersData'     => $partners,
            'workflows'        => $workflows,
            'masterCategories' => $masterCategories,
            'partnerTypes'     => $partnerTypes,
            'branches'         => $branches,
            'filters'          => $filters,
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
            'workflows' => 'nullable|array',
            'workflows.*' => 'exists:workflows,workflow_id',
            'currency' => 'required|string|max:255' ,
            'bussiness_registration_number' => 'required|string|max:255',
	        'street'=> 'required|string|max:255',
	        'city' => 'nullable|string|max:255',
	        'state' => 'nullable|string|max:255',
	        'zip' => 'required|string|max:255',
	        'country' => 'required|string|max:255',
	        'phone' => 'required|numeric',
	        'email' => 'required|string|max:255',
	        'fax' => 'nullable|numeric',
	        'website' => 'nullable|string|max:255',

            //partner branch
	        'branches' => 'nullable|array',
            'branches.*.branch_name' => 'required|string|max:255',
            'branches.*.email' => 'nullable|email|max:255',
            'branches.*.country' => 'required|string|max:255',
            'branches.*.state' => 'nullable|string|max:255',
            'branches.*.city' => 'nullable|string|max:255',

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

            // 3. Attach workflows (many-to-many) - optional
            if (!empty($validated['workflows'])) {
                $partner->workflows()->attach($validated['workflows']);
            }

             // 4. Create branches - optional
            if (!empty($validated['branches'])) {
                foreach ($validated['branches'] as $branchData) {
                    $partner->partnerBranches()->create($branchData);
                }
            }
        });
        return redirect()->route('partners.index')
            ->with('success', 'Partner added successfully.');
    }

    /**
     * Display the specified resource. 
     * Loads the partner with all related data needed for the detail page.
     */
    public function show(string $id)
    {
        $partner = Partner::with(['workflows', 'partnerBranches', 'partnerType', 'masterCategory','agreement', ])
            ->findOrFail($id);

        // Group by client — each row is a client, status dots = one per application they have with this partner
        $applications = Application::with([
                'client',
                'client.assignee',
                'product',
                'workflow',
                'currentStage.stage',
                'applicationStages' => fn($q) => $q->with('stage')->orderByDesc('started_at'),
            ])
            ->where('partner_id', $id)
            ->get()
            ->groupBy('client_id')
            ->map(function ($clientApps) {
                $firstApp = $clientApps->first();
                $client   = $firstApp->client;

                // Most recent stage across all this client's applications
                $stageName = $firstApp->currentStage?->stage?->stages_name
                    ?? $firstApp->applicationStages->first()?->stage?->stages_name
                    ?? 'N/A';

                // One workflow pill per unique workflow across all their applications
                $workflows = $clientApps
                    ->filter(fn($app) => $app->workflow)
                    ->map(fn($app) => $app->workflow->workflow_name)
                    ->unique()
                    ->values()
                    ->toArray();

                // One status dot per application — preserves the multi-circle UI
                $statuses = $clientApps
                    ->sortBy('created_at')
                    ->pluck('status')
                    ->map(fn($s) => $s ?? 'N/A')
                    ->values()
                    ->toArray();

                return [
                    'id'              => $client?->client_id ?? $firstApp->application_id,
                    'name'            => $client?->name ?? 'N/A',
                    'assignee'        => $client?->assignee?->name ?? 'Unassigned',
                    'assignee_avatar' => $client?->assignee?->avatar
                                            ? asset('storage/' . $client->assignee->avatar)
                                            : null,
                    'product'         => $firstApp->product?->name ?? 'N/A',
                    'workflow'        => $workflows,
                    'currentStage'    => $stageName,
                    'status'          => $statuses,   // array of status strings, one per application
                    'addedOn'         => $firstApp->created_at->format('m-d-Y'),
                    'lastUpdate'      => $clientApps->max('updated_at')?->format('m-d-Y') ?? 'N/A',
                ];
            })
            ->values();

        // Stats — count by Application.status directly (status field is on Application, not ApplicationStage)
        $statsCounts = Application::where('partner_id', $id)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $stats = [
            'in_progress'  => (int) ($statsCounts->get('in_progress')  ?? 0),
            'completed'    => (int) ($statsCounts->get('completed')     ?? 0),
            'discontinued' => (int) ($statsCounts->get('discontinued')  ?? 0),
            'enrolled'     => (int) ($statsCounts->get('enrolled')      ?? 0),
        ];

        // Yearly chart — group Application.status by month (using started_date or created_at)
        $currentYear = now()->year;
        $yearlyRaw = Application::where('partner_id', $id)
            ->whereYear('created_at', $currentYear)
            ->selectRaw('MONTH(created_at) as month, status, COUNT(*) as count')
            ->groupBy('month', 'status')
            ->get()
            ->groupBy('month');

        $chartData = collect(range(1, 12))->map(function ($month) use ($yearlyRaw) {
            $monthData = $yearlyRaw->get($month) ?? collect();
            $byStatus  = $monthData->keyBy('status');
            return [
                'month'        => date('M', mktime(0, 0, 0, $month, 1)),
                'inProgress'   => (int) ($byStatus->get('in_progress')?->count  ?? 0),
                'enrolled'     => (int) ($byStatus->get('enrolled')?->count     ?? 0),
                'completed'    => (int) ($byStatus->get('completed')?->count    ?? 0),
                'discontinued' => (int) ($byStatus->get('discontinued')?->count ?? 0),
            ];
        });

        return Inertia::render('partners/detail', [
            'partner'      => [
                'partner_id'   => $partner->partner_id,
                'partner_name' => $partner->partner_name,
                'email'        => $partner->email,
                'phone'        => $partner->phone,
                'website'      => $partner->website,
                'url'          => $partner->url ? Storage::url($partner->url) : null,
                'workflows'    => $partner->workflows->pluck('workflow_name')->toArray(),
                'partner_branches' => $partner->partnerBranches,
            ],
            'applications' => $applications,
            'stats'        => $stats,
            'chartData'    => $chartData,
            'products'     => $this->getProducts($id),
            'productStats' => $this->getProductStats($id),

            'superAgents' => User::all()->map(fn($u) => [
                'value' => (string) $u->id,
                'label' => $u->name,
            ]),

            'contacts' => $partner->contacts()->with('branch')->get()->map(fn($c) => [
                'contact_id'   => $c->contact_id,
                'first_name'   => explode(' ', $c->name, 2)[0],
                'last_name'    => explode(' ', $c->name, 2)[1] ?? '',
                'email'        => $c->email,
                'phone'        => $c->phone,
                'fax'          => $c->fax,
                'department'   => $c->department,
                'position'     => $c->position,
                'branch'       => $c->branch?->branch_name,
                'contact_type' => $c->is_primary ? 'Primary Contact' : 'Secondary',
            ]),

            'branchOptions' => $partner->partnerBranches->map(fn($b) => [
                'value' => (string) $b->partner_branch_id,
                'label' => $b->branch_name,
            ]),

            'agreement' => $partner->agreement ? [
                'contract_expiry_date'  => $partner->agreement->contract_expiry_date
                    ? Carbon::parse($partner->agreement->contract_expiry_date)->format('d-m-Y')
                    : '',
                'representing_regions'  => $partner->agreement->representing_regions ?? [],
                'commission_percentage' => $partner->agreement->commission_percentage ?? '0.00',
                'default_super_agent'   => (string) ($partner->agreement->default_super_agent_id ?? ''),
            ] : null,

            'notes' => $partner->notes()->with('createdBy')->get()->map(fn($n) => [
                'id'                        => $n->note_id,
                'title'                     => $n->title,
                'description'               => $n->description ?? '',
                'last_modified_by_initials' => $n->createdBy
                                                ? strtoupper(substr($n->createdBy->name, 0, 1))
                                                : 'U',
                'last_modified_at'          => $n->updated_at->format('d M Y'),
            ]), 

            'documents' => $partner->attachments()->get()->map(fn($a) => [
                'id'   => $a->attachment_id,
                'name' => $a->file_name,
                'size' => $a->formatted_size ?? number_format($a->file_size / 1024, 1) . ' KB',
                'url'  => Storage::url($a->url),
                'type' => $a->file_type,
            ]),

            'cloudDocuments' => [],

            'appointments' => $partner->appointments()->with('assignee')->get()->map(fn($a) => [
                'id'          => $a->appointment_id,
                'title'       => $a->title,
                'client_name' => $a->client_name,
                'related_to'  => ucfirst($a->related_to),
                'timezone'    => $a->timezone,
                'date'        => $a->date->format('Y-m-d'),
                'time'        => \Carbon\Carbon::parse($a->time)->format('H:i'),
                'status'      => ucfirst($a->status),
                'description' => $a->description ?? '',
                'meeting_url' => $a->meeting_url,
                'invitees'    => $a->invitees ?? [],
                'avatars'     => collect($a->invitees ?? [])
                                    ->map(fn($id) => strtoupper(substr(User::find($id)?->name ?? '?', 0, 1)))
                                    ->values()
                                    ->toArray(),
                'extra_count' => max(0, count($a->invitees ?? []) - 3),
            ]),

            'inviteeOptions' => User::all()->map(fn($u) => [
                'value' => (string) $u->id,
                'label' => $u->name,
            ]),

            'tasks' => $partner->tasks()->with(['assignee', 'attachments'])->get()->map(fn($t) => [
                'task_id'         => $t->task_id,
                'task_name'       => $t->title,
                'category'        => $t->category,
                'assignee_id'     => (string) ($t->assignee_id ?? ''), 
                'assignee_name'   => $t->assignee?->name ?? 'Unassigned',
                'assignee_avatar' => $t->assignee?->avatar ?? null,
                'priority'        => $t->priority,
                'status'          => $t->status,
                'description'     => $t->description ?? '',
                'due_date'        => $t->duedate?->format('d M Y') ?? '—',
                'attachments'     => $t->attachments->map(fn($a) => [
                    'name' => $a->file_name,
                    'size' => $a->file_size >= 1048576
                        ? number_format($a->file_size / 1048576, 2) . ' MB'
                        : number_format($a->file_size / 1024, 2) . ' KB',
                    'type' => $a->file_type,
                    'url'  => Storage::url($a->url),
                ])->toArray(),
            ]),

            'assigneeOptions' => User::select('id', 'name', 'avatar')
                ->orderBy('name')
                ->get()
                ->map(fn($u) => [
                    'value'  => (string) $u->id,
                    'label'  => $u->name,
                    'avatar' => $u->avatar ?? null,
                ])
                ->toArray(),

            'promotions' => $partner->promotions()->get()->map(fn($p) => [
                'id'          => $p->promotion_id,
                'title'       => $p->title,
                'description' => $p->description,
                'start_date'  => $p->start_date->format('Y-m-d'),
                'expiry_date' => $p->expiry_date->format('Y-m-d'),
                'related_to'  => $p->related_to,
                'products'    => $p->products ?? [],
            ]),

            'productOptions' => \App\Models\Product::where('partner_id', $id)
                ->get()
                ->map(fn($p) => [
                    'value' => (string) $p->product_id,
                    'label' => $p->name,
                ])
                ->values()
                ->toArray(),
            
        ]);
    }

    /**
     * Parse and format intake_month — handles JSON arrays, comma strings, or plain strings.
     * e.g. '["january","february","march"]' → "January, February, March"
     */
    private function formatIntakeMonth(?string $value): string
    {
        if (empty($value)) return '—';

        // Try to decode as JSON array first
        $decoded = json_decode($value, true);

        if (is_array($decoded)) {
            return collect($decoded)
                ->map(fn($m) => ucfirst(strtolower(trim($m))))
                ->join(', ');
        }

        // Fallback: treat as comma-separated plain string
        return collect(explode(',', $value))
            ->map(fn($m) => ucfirst(strtolower(trim($m))))
            ->filter()
            ->join(', ') ?: '—';
    }

    /**
     * Get products for a partner, formatted for the frontend.
     */
    private function getProducts(string $partnerId): array
    {
        $products = Product::with(['productType', 'branches'])
            ->where('partner_id', $partnerId)
            ->get();

        // Count real application statuses per product in one query
        $appCounts = Application::where('partner_id', $partnerId)
            ->whereIn('product_id', $products->pluck('product_id'))
            ->selectRaw('product_id, status, COUNT(*) as count')
            ->groupBy('product_id', 'status')
            ->get()
            ->groupBy('product_id')
            ->map(fn($rows) => $rows->keyBy('status'));

        return $products->map(function ($product) use ($appCounts) {
            $counts = $appCounts->get($product->product_id) ?? collect();

            return [
                'id'           => $product->product_id,
                'name'         => $product->name,
                'product_type' => $product->productType?->type ?? 'N/A',
                'revenue_type' => $product->revenue_type ?? 'N/A',
                'duration'     => $product->duration ?? '—',
                'intake_month' => $this->formatIntakeMonth($product->intake_month),
                'enrolled'     => (int) ($counts->get('enrolled')?->count    ?? 0),
                'in_progress'  => (int) ($counts->get('in_progress')?->count ?? 0),
                'branches'     => $product->branches->pluck('branch_name')->toArray(),
            ];
        })->toArray();
    }

    /**
     * Get product stat card totals for a partner.
     */
    private function getProductStats(string $partnerId): array
    {
        $products = Product::where('partner_id', $partnerId)->get();

        $appCounts = Application::where('partner_id', $partnerId)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        return [
            'total'       => $products->count(),
            'enrolled'    => (int) ($appCounts->get('enrolled')    ?? 0),
            'in_progress' => (int) ($appCounts->get('in_progress') ?? 0),
            'types'       => $products->pluck('product_type_id')->unique()->filter()->count(),
        ];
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
            'workflows' => 'nullable|array',
            'workflows.*' => 'exists:workflows,workflow_id',
            'currency' => 'required|string|max:255',
            'bussiness_registration_number' => 'required|string|max:255',
            'commission_report' => 'boolean',
            'street' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'zip' => 'required|string|max:255',
            'country' => 'required|string|max:255',
            'phone' => 'required|numeric',
            'email' => 'required|email|max:255',
            'fax' => 'nullable|numeric',
            'website' => 'nullable|string|max:255',
            'branches' => 'nullable|array',
            'branches.*.partner_branch_id' => 'nullable|exists:partner_branches,partner_branch_id',
            'branches.*.branch_name' => 'required|string|max:255',
            'branches.*.email' => 'nullable|email|max:255',
            'branches.*.country' => 'required|string|max:255',
            'branches.*.state' => 'nullable|string|max:255',
            'branches.*.city' => 'nullable|string|max:255',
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

            // 3. Sync workflows - optional
            if (!empty($validated['workflows'])) {
                $partner->workflows()->sync($validated['workflows']);
            } else {
                $partner->workflows()->detach();
            }

            // 4. Handle branches - optional
            $existingBranchIds = [];

            if (!empty($validated['branches'])) {
                foreach ($validated['branches'] as $branchData) {
                    if (!empty($branchData['partner_branch_id'])) {
                        // Update existing branch
                        $branch = $partner->partnerBranches()->find($branchData['partner_branch_id']);
                        if ($branch) {
                            $branch->update([
                                'branch_name' => $branchData['branch_name'],
                                'email'       => $branchData['email'],
                                'country'     => $branchData['country'],
                                'state'       => $branchData['state'] ?? null,
                                'city'        => $branchData['city'],
                            ]);
                            $existingBranchIds[] = $branchData['partner_branch_id'];
                        }
                    } else {
                        // Create new branch
                        $newBranch = $partner->partnerBranches()->create([
                            'branch_name' => $branchData['branch_name'],
                            'email'       => $branchData['email'],
                            'country'     => $branchData['country'],
                            'state'       => $branchData['state'] ?? null,
                            'city'        => $branchData['city'],
                        ]);
                        $existingBranchIds[] = $newBranch->partner_branch_id;
                    }
                }
            }

            // 5. Delete removed branches
            if (!empty($existingBranchIds)) {
                $partner->partnerBranches()
                    ->whereNotIn('partner_branch_id', $existingBranchIds)
                    ->delete();
            } else {
                // If no branches provided, delete all existing branches
                $partner->partnerBranches()->delete();
            }
        });

        return redirect()->route('partners.index')
            ->with('success', 'Partner updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {

        $isSuperAdmin = DB::table('user_teams')
            ->where('user_id', Auth::id())
            ->where('role_id', 1)
            ->exists();

        if (!$isSuperAdmin) {
            return back()->withErrors(['action' => 'Unauthorized. Only Super Admin can delete partners.']);
        }

        try {
            $partner = Partner::findOrFail($id);

            $appCount = Application::where('partner_id', $id)->count();
            $productCount = Product::where('partner_id', $id)->count();

            if ($appCount > 0 || $productCount > 0) {
                return back()->withErrors(['action' => "Cannot delete {$partner->partner_name}. It is currently linked to {$appCount} application(s) and {$productCount} product(s)."]);
            }

            DB::transaction(function () use ($partner, $id) {
                if ($partner->url && Storage::disk('public')->exists($partner->url)) {
                    Storage::disk('public')->delete($partner->url);
                }

                $partner->workflows()->detach();
                $partner->partnerBranches()->delete();
                PartnerContact::where('partner_id', $id)->delete();
                Notes::where('partner_id', $id)->delete();
                Appointment::where('partner_id', $id)->delete();
                PartnerAgreement::where('partner_id', $id)->delete();
                
                // Hapus file attachments fisik dan datanya
                $attachments = Attachment::where('partner_id', $id)->get();
                foreach($attachments as $file) {
                    if ($file->url && Storage::disk('public')->exists($file->url)) {
                        Storage::disk('public')->delete($file->url);
                    }
                    $file->delete();
                }

                $partner->delete();
            });

            return redirect()->route('partners.index')->with('success', 'Partner deleted successfully.');
                
        } catch (\Exception $e) {
            return back()->withErrors(['action' => 'Failed to delete partner: ' . $e->getMessage()]);
        }
    }

    private function deletePartner(Partner $partner): void
    {
        // Check if partner has any related data that would prevent deletion
        if ($partner->hasRelatedData()) {
            $relatedTables = $partner->getRelatedDataTables();
            throw new \Exception(
                'Cannot delete partner because it has related data in: ' .
                implode(', ', $relatedTables) .
                '. Please delete all related data first.'
            );
        }

        // If no related data, proceed with deletion
        if ($partner->url) {
            Storage::disk('public')->delete($partner->url);
        }

        $partner->workflows()->detach();
        $partner->delete();
    }

    public function storeAgreement(Request $request, string $partner)
    {
        dd($request->all());

        $validated = $request->validate([
            'contract_expiry_date'   => 'nullable|string',
            'representing_regions'   => 'nullable|array',
            'commission_percentage'  => 'nullable|numeric|min:0|max:100',
            'default_super_agent_id' => 'nullable|exists:users,id',
        ]);

        // ← Convert DD-MM-YYYY to YYYY-MM-DD before storing
        if (!empty($validated['contract_expiry_date'])) {
            $validated['contract_expiry_date'] = Carbon::createFromFormat('d-m-Y', $validated['contract_expiry_date'])->format('Y-m-d');
        }

        PartnerAgreement::updateOrCreate(
            ['partner_id' => $partner],
            $validated
        );

        return back()->with('success', 'Agreement saved.');
    }

    public function updateAgreement(Request $request, string $partner)
    {

        $validated = $request->validate([
            'contract_expiry_date'   => 'nullable|string',
            'representing_regions'   => 'nullable|array',
            'commission_percentage'  => 'nullable|numeric|min:0|max:100',
            'default_super_agent_id' => 'nullable|exists:users,id',
        ]);

        // ← Convert DD-MM-YYYY to YYYY-MM-DD before storing
        if (!empty($validated['contract_expiry_date'])) {
            $validated['contract_expiry_date'] = Carbon::createFromFormat('d-m-Y', $validated['contract_expiry_date'])->format('Y-m-d');
        }

        $result = PartnerAgreement::updateOrCreate(
            ['partner_id' => $partner],
            $validated
        );

        return back()->with('success', 'Agreement updated.');
    }

    public function storeContact(Request $request, string $partnerId)
    {
        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'required|email|max:255',
            'branch_id'  => 'required|exists:partner_branches,partner_branch_id',
            'phone'      => 'nullable|string|max:50',
            'fax'        => 'nullable|string|max:50',
            'department' => 'nullable|string|max:255',
            'position'   => 'nullable|string|max:255',
            'is_primary' => 'boolean',
        ]);

        // Demote existing primary before setting a new one
        if (!empty($validated['is_primary'])) {
            PartnerContact::where('partner_id', $partnerId)
                ->update(['is_primary' => false]);
        }

        PartnerContact::create([...$validated, 'partner_id' => $partnerId]);

        return back()->with('success', 'Contact added.');
    }

    public function destroyContact(string $partnerId, string $contactId)
    {
        PartnerContact::where('partner_id', $partnerId)
            ->where('contact_id', $contactId)
            ->delete();

        return back()->with('success', 'Contact deleted.');
    }

    public function storeNote(Request $request, string $partnerId)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        Notes::create([
            'partner_id'  => $partnerId,
            'title'       => $validated['title'],
            'description' => $validated['description'] ?? '',
            'created_by'  => auth()->id(),
        ]);

        return back()->with('success', 'Note added.');
    }

    public function updateNote(Request $request, string $partnerId, string $noteId)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        Notes::where('partner_id', $partnerId)
            ->where('note_id', $noteId)
            ->update($validated);

        return back()->with('success', 'Note updated.');
    }

    public function destroyNote(string $partnerId, string $noteId)
    {
        Notes::where('partner_id', $partnerId)
            ->where('note_id', $noteId)
            ->delete();

        return back()->with('success', 'Note deleted.');
    }

    public function storeAppointment(Request $request, string $partnerId)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'client_name' => 'required|string|max:255',
            'timezone'    => 'required|string|max:100',
            'date'        => 'required|date_format:Y-m-d',
            'time'        => 'required|date_format:H:i',
            'description' => 'nullable|string',
            'related_to'  => 'required|in:Client,Partner',
            'invitees'    => 'nullable|array',
            'invitees.*'  => 'exists:users,id',
            'meeting_url' => 'nullable|url',
        ]);

        Appointment::create([
            ...$validated,
            'partner_id'  => $partnerId,
            'assignee_id' => auth()->id(),
            'related_to'  => strtolower($validated['related_to']),
            'status'      => 'Upcoming',
        ]);

        return back()->with('success', 'Appointment created.');
    }

    public function storeFollowUp(Request $request, string $partnerId, string $appointmentId)
    {
        $validated = $request->validate([
            'type'     => 'required|in:immediate,monthly,quarterly,custom',
            'timezone' => 'required_if:type,custom|nullable|string|max:100',
            'date'     => 'required_if:type,custom|nullable|date_format:Y-m-d',
            'time'     => 'required_if:type,custom|nullable|date_format:H:i',
        ]);

        // Get the original appointment
        $original = Appointment::where('partner_id', $partnerId)
            ->where('appointment_id', $appointmentId)
            ->firstOrFail();

        // Calculate the follow-up date based on type
        $baseDate = \Carbon\Carbon::parse($original->date);

        $followUpDate = match($validated['type']) {
            'immediate'  => $baseDate->copy()->addWeek(),
            'monthly'    => $baseDate->copy()->addMonth(),
            'quarterly'  => $baseDate->copy()->addMonths(3),
            'custom'     => \Carbon\Carbon::parse($validated['date']),
            default      => $baseDate->copy()->addWeek(),
        };

        $followUpTime = $validated['type'] === 'custom'
            ? $validated['time']
            : $original->time;

        $followUpTimezone = $validated['type'] === 'custom'
            ? $validated['timezone']
            : $original->timezone;

        // Create a new appointment as the follow-up
        Appointment::create([
            'partner_id'   => $partnerId,
            'client_name'  => $original->client_name,
            'title'        => 'Follow-up: ' . $original->title,
            'timezone'     => $followUpTimezone,
            'date'         => $followUpDate->format('Y-m-d'),
            'time'         => $followUpTime,
            'description'  => 'Follow-up appointment for: ' . $original->title,
            'related_to'   => $original->related_to,
            'assignee_id'  => auth()->id(),
            'status'       => 'Upcoming',
            'invitees'     => $original->invitees,
        ]);

        // Mark original as having a follow-up (optional — update status if needed)
        return back()->with('success', 'Follow-up appointment scheduled.');
    }

    public function updateAppointment(Request $request, string $partnerId, string $appointmentId)
    {
        $validated = $request->validate([
            'title'       => 'sometimes|required|string|max:255',
            'client_name' => 'sometimes|required|string|max:255',
            'timezone'    => 'sometimes|required|string|max:100',
            'date'        => 'sometimes|required|date_format:Y-m-d',
            'time'        => 'sometimes|required|date_format:H:i',
            'description' => 'nullable|string',
            'status'      => 'sometimes|in:Upcoming,Completed,Cancelled',
            'invitees'    => 'nullable|array',
            'meeting_url' => 'nullable|url',
            'reschedule_reason' => 'sometimes|nullable|string',
        ]);

        // Extra check: if rescheduling, date+time must be in the future
        if (isset($validated['date']) && isset($validated['time'])) {
            $scheduled = \Carbon\Carbon::createFromFormat(
                'Y-m-d H:i',
                "{$validated['date']} {$validated['time']}"
            );
            if ($scheduled->isPast()) {
                return back()->withErrors(['date' => 'Rescheduled time must be in the future.']);
            }
        }

        Appointment::where('partner_id', $partnerId)
            ->where('appointment_id', $appointmentId)
            ->update($validated);

        return back()->with('success', 'Appointment updated.');
    }

    public function destroyAppointment(string $partnerId, string $appointmentId)
    {
        Appointment::where('partner_id', $partnerId)
            ->where('appointment_id', $appointmentId)
            ->delete();

        return back()->with('success', 'Appointment deleted.');
    }

    public function storeTask(Request $request, string $partnerId)
    {
        $validated = $request->validate([
            'title'         => 'required|string|max:255',
            'category'      => 'required|string|max:100',
            'assignee_id'   => 'nullable|exists:users,id',
            'priority'      => 'required|in:low,medium,high,urgent',
            'duedate'       => 'nullable|date_format:Y-m-d',
            'time'          => 'nullable|date_format:H:i',
            'description'   => 'nullable|string',
            'followers'     => 'nullable|array',
            'followers.*'   => 'exists:users,id',
            'attachments'   => 'nullable|array',
            'attachments.*' => 'file|max:10240',
        ]);

        DB::transaction(function () use ($validated, $partnerId, $request) {
            $dueDateTime = null;
            if (!empty($validated['duedate'])) {
                $time = $validated['time'] ?? '00:00';
                $dueDateTime = \Carbon\Carbon::createFromFormat(
                    'Y-m-d H:i', "{$validated['duedate']} {$time}"
                );
            }

            $task = Task::create([
                'partner_id'  => $partnerId,
                'title'       => $validated['title'],
                'category'    => $validated['category'],
                'assignee_id' => $validated['assignee_id'] ?? null,
                'priority'    => $validated['priority'],
                'status'      => 'to_do',
                'duedate'     => $dueDateTime,
                'description' => $validated['description'] ?? null,
                'created_by'  => auth()->id(),
                'send_via'    => 'email',
            ]);

            if (!empty($validated['followers'])) {
                $task->followers()->attach($validated['followers']);
            }

            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $path = $file->store("partners/{$partnerId}/tasks/{$task->task_id}", 'public');
                    Attachment::create([
                        'task_id'   => $task->task_id,
                        'url'       => $path,
                        'file_name' => $file->getClientOriginalName(),
                        'file_type' => $file->getClientOriginalExtension(),
                        'file_size' => $file->getSize(),
                        'mime_type' => $file->getMimeType(),
                        'users_id'  => auth()->id(),
                    ]);
                }
            }
        });

        // ← return is here, outside the closure, so Laravel actually sends it
        return back()->with('success', 'Task created.');
    }

    public function updateTask(Request $request, string $partnerId, string $taskId)
    {
        $validated = $request->validate([
            'title'       => 'sometimes|required|string|max:255',
            'category'    => 'sometimes|required|string|max:100',
            'assignee_id' => 'nullable|exists:users,id',
            'priority'    => 'sometimes|required|in:low,medium,high,urgent',
            'status'      => 'sometimes|in:to_do,in_progress,in_review,completed',
            'duedate'     => 'nullable|date_format:Y-m-d',
            'time'        => 'nullable|date_format:H:i',
            'description' => 'nullable|string',
            'followers'   => 'nullable|array',
            'followers.*' => 'exists:users,id',
        ]);

        return DB::transaction(function () use ($validated, $partnerId, $taskId) {
            $task = Task::where('partner_id', $partnerId)
                ->where('task_id', $taskId)
                ->firstOrFail();

            if (!empty($validated['duedate'])) {
                $time = $validated['time']
                    ?? ($task->duedate ? $task->duedate->format('H:i') : '00:00');
                $validated['duedate'] = \Carbon\Carbon::createFromFormat(
                    'Y-m-d H:i', "{$validated['duedate']} {$time}"
                );
            }

            unset($validated['time']);
            $task->update($validated);

            if (isset($validated['followers'])) {
                $task->followers()->sync($validated['followers']);
            }

            return back()->with('success', 'Task updated.');
        });
    }

    public function destroyTask(string $partnerId, string $taskId)
    {
        return DB::transaction(function () use ($partnerId, $taskId) {
            $task = Task::where('partner_id', $partnerId)
                ->where('task_id', $taskId)
                ->with('attachments')
                ->firstOrFail();

            foreach ($task->attachments as $attachment) {
                if (Storage::disk('public')->exists($attachment->url)) {
                    Storage::disk('public')->delete($attachment->url);
                }
                $attachment->delete();
            }

            $task->followers()->detach();
            $task->delete();

            return back()->with('success', 'Task deleted.');
        });
    }

    public function storePromotion(Request $request, string $partnerId)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string',
            'start_date'  => 'required|date_format:Y-m-d',
            'expiry_date' => 'required|date_format:Y-m-d|after_or_equal:start_date',
            'related_to'  => 'required|in:all,selected',
            'products'    => 'nullable|array',
            'products.*'  => 'string',
        ]);

        Promotion::create([
            ...$validated,
            'partner_id' => $partnerId,
            'products'   => $validated['products'] ?? [],
        ]);

        return back()->with('success', 'Promotion created.');
    }

    public function updatePromotion(Request $request, string $partnerId, string $promotionId)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string',
            'start_date'  => 'required|date_format:Y-m-d',
            'expiry_date' => 'required|date_format:Y-m-d|after_or_equal:start_date',
            'related_to'  => 'required|in:all,selected',
            'products'    => 'nullable|array',
            'products.*'  => 'string',
        ]);

        Promotion::where('partner_id', $partnerId)
            ->where('promotion_id', $promotionId)
            ->update([
                ...$validated,
                'products' => $validated['products'] ?? [],
            ]);

        return back()->with('success', 'Promotion updated.');
    }

    public function destroyPromotion(string $partnerId, string $promotionId)
    {
        Promotion::where('partner_id', $partnerId)
            ->where('promotion_id', $promotionId)
            ->delete();

        return back()->with('success', 'Promotion deleted.');
    }
}
