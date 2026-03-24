<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Workflow;
use App\Models\Partner;
use App\Models\Product;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class ClientApplicationController extends Controller
{
    private function validateApplication(Request $request, bool $requireClient = true): array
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
     * Display a listing of the resource.
     */
    public function index()
    {
        // You can add filtering, sorting, and pagination here
        // $applications = Application::with(['client', 'assignee', 'workflow'])
        //     ->latest()
        //     ->paginate(10);

        return Inertia::render('applications/index', [
            // 'applications' => $applications,
        ]);
    }

    /**
     * Show the form for creating a new resource.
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
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $this->validateApplication($request);

        $application = Application::create($validated);

        return redirect()->to(route('clients.show', $validated['client_id']) . '?tab=Applications')
            ->with('success', 'Application created successfully.');
    }

    /**
     * Display the specified resource (dedicated application-detail page).
     */
    public function show(string $id)
    {
        $application = Application::with(['client', 'workflow', 'partner', 'product'])
            ->findOrFail($id);

        $statusMap = [
            'at_halt'      => 'At halt',
            'in_progress'  => 'In Progress',
            'discontinued' => 'Discontinued',
            'completed'    => 'Completed',
        ];

        return Inertia::render('clients/applicationTab/applicationDetail/index', [
            'application' => [
                'id'             => (string) $application->application_id,
                'workflow'       => $application->workflow->workflow_name ?? '',
                'workflow_id'    => $application->workflow_id,
                'product'        => $application->product->name ?? '',
                'product_id'     => $application->product_id,
                'partner'        => $application->partner->partner_name ?? '',
                'partner_id'     => $application->partner_id,
                'partnerSubtext' => $application->partner->description ?? '',
                'salesForecast'  => $application->sales_forecast
                    ? number_format($application->sales_forecast, 2) . 'AUD'
                    : '0.00AUD',
                'status'         => $statusMap[$application->status]
                    ?? ucfirst(str_replace('_', ' ', $application->status ?? '')),
                'raw_status'     => $application->status,
                'startedDate'    => $application->started_date
                    ? $application->started_date->format('d-m-Y')
                    : '',
                'lastUpdated'    => $application->updated_at
                    ? $application->updated_at->format('d-m-Y')
                    : '',
                'client'         => [
                    'id'    => (string) $application->client->client_id,
                    'name'  => $application->client->name,
                    'email' => $application->client->email,
                ],
            ],
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        // $application = Application::findOrFail($id);

        return Inertia::render('applications/edit', [
            // 'application' => $application,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Application $application)
    {
        $validated = $this->validateApplication($request, false);

        $application->update($validated);

        return redirect()->to(route('clients.show', $application->client_id) . '?tab=Applications')
            ->with('success', 'Application updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Application $application)
    {
        $clientId = $application->client_id;
        
        $application->delete();

        return redirect()->route('clients.show', $clientId)
            ->with('success', 'Application deleted successfully.');
    }

    /**
     * Update the status of the specified application.
     */
    public function updateStatus(Request $request, Application $application)
    {
        $validated = $request->validate([
            'status' => 'required|in:at_halt,in_progress,discontinued,completed',
        ]);

        $application->update([
            'status' => $validated['status'],
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => 'Application status updated successfully',
            'status' => $application->status,
        ]);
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
        $clientId = $application->client_id;
        
        $application->delete();

        return redirect()->route('clients.show', $clientId)
            ->with('success', 'Application deleted successfully.');
    }
}
