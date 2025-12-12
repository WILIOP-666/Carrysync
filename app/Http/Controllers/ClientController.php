<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Application;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return inertia::render('clients/index', []);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return inertia::render('clients/create');
        }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Client $client)
    {
        // Load the applications with their related models
        $client->load([
            'applications.workflow',
            'applications.partner',
            'applications.product'
        ]);
        
        return inertia('clients/detail', [
            'client' => [
                'id' => $client->client_id,
                'name' => $client->name,
                'email' => $client->email,
                'phone' => $client->phone ?? null,
            ],
            'applications' => $client->applications->map(function ($app) {
                return [
                    'id' => (string) $app->application_id,
                    'workflow' => $app->workflow->workflow_name ?? '',
                    'product' => $app->product->name ?? '',
                    'partner' => $app->partner->partner_name ?? '',
                    'partnerSubtext' => $app->partner->subtext ?? $app->partner->description ?? '',
                    'salesForecast' => $app->sales_forecast ? '$' . number_format($app->sales_forecast) : '',
                    'status' => $app->status,
                    'startedDate' => $app->started_date ? $app->started_date->format('M d, Y') : '',
                    'lastUpdated' => $app->updated_at ? $app->updated_at->format('M d, Y') : '',
                ];
            })
        ]);
    }

    /**
     * Format status from database enum to display format
     */
    private function formatStatus($status)
    {
        $statusMap = [
            'at_halt' => 'At halt',
            'in_progress' => 'In Progress',
            'discontinued' => 'Discontinued',
            'completed' => 'Completed',
        ];

        return $statusMap[$status] ?? ucfirst(str_replace('_', ' ', $status));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
