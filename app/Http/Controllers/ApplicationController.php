<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Workflow;
use App\Models\Partner;
use App\Models\Product;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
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
        $validated = $request->validate([
            'workflow_id' => 'required|exists:workflows,workflow_id',
            'partner_id' => 'required|exists:partners,partner_id',
            'product_id' => 'required|exists:products,product_id',
            'client_id' => 'required|exists:clients,client_id',
            'sales_forecast' => 'nullable|numeric|min:0',
            'status' => 'required|in:at_halt,in_progress,discontinued,completed',
            'started_date' => 'nullable|date',
        ]);

        $application = Application::create($validated);

        return redirect()->route('clients.show', $validated['client_id'])
            ->with('success', 'Application created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Application $application)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Application $application)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Application $application)
    {
        $validated = $request->validate([
            'workflow_id' => 'required|exists:workflows,workflow_id',
            'partner_id' => 'required|exists:partners,partner_id',
            'product_id' => 'required|exists:products,product_id',
            'sales_forecast' => 'nullable|numeric|min:0',
            'status' => 'required|in:at_halt,in_progress,discontinued,completed',
            'started_date' => 'nullable|date',
        ]);

        $application->update($validated);

        return redirect()->route('clients.show', $application->client_id)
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
}
