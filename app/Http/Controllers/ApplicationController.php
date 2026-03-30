<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\OfficeBranch;
use App\Models\Workflow;
use App\Models\Partner;
use App\Models\Product;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use App\Models\Attachment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ApplicationController extends Controller
{
    private function validateApplication(Request $request, bool $requireClient = true, bool $requireApplicationName = true): array
    {
        $rules = [
            'workflow_id' => 'required|exists:workflows,workflow_id',
            'partner_id' => 'required|exists:partners,partner_id',
            'product_id' => 'required|exists:products,product_id',
            'sales_forecast' => 'nullable|numeric|min:0',
            'status' => 'required|in:at_halt,in_progress,discontinued,completed',
            'started_date' => 'nullable|date',
        ];

        if ($requireClient) {
            $rules['client_id'] = 'required|exists:clients,client_id';
        }

        if ($requireApplicationName) {
            $rules['application_name'] = 'required|string|max:255';
        }

        return Validator::make($request->all(), $rules)
            ->after(function ($validator) use ($request) {
                $productId = $request->input('product_id');
                $partnerId = $request->input('partner_id');

                if (!$productId || !$partnerId) {
                    return;
                }

                if (!Product::where('product_id', $productId)->exists()) {
                    return;
                }

                if (!Product::where('product_id', $productId)->where('partner_id', $partnerId)->exists()) {
                    $validator->errors()->add('product_id', 'The selected product does not belong to the selected partner.');
                }
            })
            ->validate();
    }

    /**
     * Resolve a date preset string into a [from, to] Carbon pair.
     * Returns null if the preset is unrecognised.
     */
    private function resolveDateRange(string $preset): ?array
    {
        $now = Carbon::now();
        return match ($preset) {
            'today'      => [$now->copy()->startOfDay(),  $now->copy()->endOfDay()],
            'yesterday'  => [$now->copy()->subDay()->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'this_week'  => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'last_week'  => [$now->copy()->subWeek()->startOfWeek(), $now->copy()->subWeek()->endOfWeek()],
            'this_month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            'last_month' => [$now->copy()->subMonth()->startOfMonth(), $now->copy()->subMonth()->endOfMonth()],
            default      => null,
        };
    }

    public function index(Request $request)
    {
        $branchId  = $request->query('branch');
        $datePreset = $request->query('date');
        $dateFrom  = $request->query('date_from');
        $dateTo    = $request->query('date_to');

        // ── Base query with eager loads ───────────────────────────────────────
        $query = Application::with([
            'workflow',
            'product',
            'partner',
            'client.assignee',
        ])->latest();

        // ── Branch filter ─────────────────────────────────────────────────────
        if ($branchId && $branchId !== 'all') {
            $query->whereHas('client.assignee', function ($q) use ($branchId) {
                $q->where('office_branch_id', $branchId);
            });
        }

        // ── Date filter (started_date) ────────────────────────────────────────
        if ($datePreset === 'custom' && $dateFrom && $dateTo) {
            $query->whereBetween('started_date', [$dateFrom, $dateTo]);
        } elseif ($datePreset && $datePreset !== 'custom') {
            $range = HeaderGlobalController::resolveDateRange($datePreset);
            if ($range) {
                $query->whereBetween('started_date', [$range[0]->toDateString(), $range[1]->toDateString()]);
            }
        }

        // ── Shape results ─────────────────────────────────────────────────────
        $applications = $query->get()->map(fn($app) => [
            'id'              => (string) $app->application_id,
            'clientName'      => $app->client?->name ?? '—',
            'clientId'        => $app->client?->client_id ?? '—',
            'applicationName' => $app->application_name ?? '—',
            'workflow'        => $app->workflow?->workflow_name ?? '—',
            'product'         => $app->product?->name ?? '—',
            'partner'         => $app->partner?->partner_name ?? '—',
            'salesForecast'   => number_format($app->sales_forecast ?? 0, 2) . ' AUD',
            'status'          => match($app->status) {
                'in_progress'  => 'In Progress',
                'at_halt'      => 'At halt',
                'discontinued' => 'Discontinued',
                'completed'    => 'Completed',
                default        => $app->status,
            },
            'startedDate'     => $app->started_date,
            'lastUpdatedDate' => $app->updated_at,
            // Add ID fields for edit modal
            'workflow_id'     => $app->workflow_id,
            'product_id'      => $app->product_id,
            'partner_id'      => $app->partner_id,
            'client_id'       => $app->client_id,
            'raw_status'      => $app->status,
            'raw_started_date' => $app->started_date,
            'sales_forecast'  => $app->sales_forecast,
        ]);

        return Inertia::render('applications/index', [
            'applications' => $applications,
            'branches'     => HeaderGlobalController::getBranches(),

            // Data for AddApplicationModal
            'workflows' => Workflow::select('workflow_id as id', 'workflow_name as name')->orderBy('name')->get(),
            'partners'  => Partner::select('partner_id as id', 'partner_name as name')->orderBy('name')->get(),
            'products'  => Product::select('product_id as id', 'name', 'partner_id')->orderBy('name')->get(),
            'clients'   => Client::select('client_id as id', 'name')->orderBy('name')->get(),

            // Echo active filter state
            'filters'      => HeaderGlobalController::getFilters($request),
        ]);
    }

    /**
     * Show the form for creating a new application.
     */
    public function create()
    {
        return Inertia::render('applications/create', [
            'workflows' => Workflow::all()->map(fn($w) => [
                'id' => $w->workflow_id,
                'name' => $w->workflow_name,
            ]),
            'partners' => Partner::all()->map(fn($p) => [
                'id' => $p->partner_id,
                'name' => $p->partner_name,
            ]),
            'products' => Product::all()->map(fn($p) => [
                'id' => $p->product_id,
                'name' => $p->name,
                'partner_id' => $p->partner_id,
            ]),
            'clients' => Client::all()->map(fn($c) => [
                'id' => $c->client_id,
                'name' => $c->name,
            ]),
        ]);
    }

    /**
     * Store a newly created application in storage.
     */
    public function store(Request $request)
    {
        $validated = $this->validateApplication($request);

        $application = Application::create($validated);

        return redirect()->route('clients.show', $validated['client_id'])
            ->with('success', 'Application created successfully.');
    }

    /**
     * Display the specified application.
     */
    public function show(string $id)
    {
        // $application = Application::with(['client', 'assignee', 'workflow', 'stages'])
        //     ->findOrFail($id);

        return Inertia::render('applications/detail', [
            // 'application' => $application,
        ]);
    }

    /**
     * Show the form for editing the specified application.
     */
    public function edit(string $id)
    {
        // $application = Application::findOrFail($id);

        return Inertia::render('applications/edit', [
            // 'application' => $application,
        ]);
    }

    /**
     * Update the specified application in storage.
     */
    public function update(Request $request, string $id)
    {
        $application = Application::findOrFail($id);
        $validated = $this->validateApplication($request, false);

        $application->update($validated);

        return redirect()->route('clients.show', $application->client_id)
            ->with('success', 'Application updated successfully.');
    }

    /**
     * Remove the specified application from storage.
     */
    
    public function destroy(string $id)
    {
        try {
            DB::transaction(function () use ($id) {
                $application = Application::findOrFail($id);

                $attachments = Attachment::where('application_id', $id)->get();
                foreach($attachments as $file) {
                    if ($file->url && Storage::disk('public')->exists($file->url)) {
                        Storage::disk('public')->delete($file->url);
                    }
                    $file->delete();
                }

                $application->delete();
            });

            return redirect()->route('applications.index')
                ->with('success', 'Application and its attachments deleted successfully.');
                
        } catch (\Exception $e) {
            return back()->withErrors(['action' => 'Failed to delete application: ' . $e->getMessage()]);
        }
    }

    /**
     * Remove multiple applications from storage (Bulk Delete).
     */

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids'   => 'required|array',
            'ids.*' => 'required|string',
        ]);

        try {
            DB::transaction(function () use ($validated) {
                $applications = Application::whereIn('application_id', $validated['ids'])->get();

                foreach ($applications as $app) {
                    $id = $app->application_id;

                    $attachments = Attachment::where('application_id', $id)->get();
                    foreach($attachments as $file) {
                        if ($file->url && Storage::disk('public')->exists($file->url)) {
                            Storage::disk('public')->delete($file->url);
                        }
                        $file->delete();
                    }

                    $app->delete();
                }
            });

            return back()->with('success', 'Selected applications deleted successfully.');
            
        } catch (\Exception $e) {
            return back()->withErrors(['action' => 'Failed to delete selected applications: ' . $e->getMessage()]);
        }
    }

    /**
     * Update the status of the specified application.
     */
    public function updateStatus(Request $request, string $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:Active,Completed,Pending,Rejected,On Hold',
        ]);

        // $application = Application::findOrFail($id);
        // $application->update(['status' => $validated['status']]);

        return back()->with('success', 'Status updated successfully.');
    }

    /**
     * Update the stage of the specified application.
     */
    public function updateStage(Request $request, string $id)
    {
        $validated = $request->validate([
            'current_stage' => 'required|string',
        ]);

        // $application = Application::findOrFail($id);
        // $application->update(['current_stage' => $validated['current_stage']]);

        return back()->with('success', 'Stage updated successfully.');
    }

    /**
     * Assign the application to a user.
     */
    public function assign(Request $request, string $id)
    {
        $application = Application::findOrFail($id);
        $clientId = $application->client_id;
        
        $application->delete();

        return redirect()->route('clients.show', $clientId)
            ->with('success', 'Application deleted successfully.');
    }
}
