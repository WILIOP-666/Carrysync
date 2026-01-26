<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Application;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    // public function index()
    // {
    //     $clients = Client::with([
    //         'applications.workflow',
    //         'applications.partner',
    //         'applications.product',
    //         'assignee'
    //     ])->get();

    //     return Inertia::render('clients/index', [
    //         'clients' => $clients->map(function ($client) {
    //             return [
    //                 // Primary table data (client info)
    //                 'id' => (string) $client->client_id,
    //                 'name' => $client->name,
    //                 'email' => $client->email,
    //                 'addedFrom' => $client->system ?? 'System',
    //                 'tags' => $client->tags ?? [],
    //                 'internalId' => $client->internal_id ?? '-',
    //                 'clientId' => $client->client_portal_id ?? '-',
    //                 'phoneNo' => $client->phone ?? '-',
    //                 'clientPortal' => $client->portal_status ?? 'Deactivated',
    //                 'assignee' => [
    //                     'name' => $client->assignee->name ?? 'Unassigned',
    //                     'company' => $client->assignee->company ?? '',
    //                     'avatar' => $client->assignee->avatar ?? null,
    //                 ],
    //                 'followers' => [
    //                     'count' => $client->followers_count ?? 0,
    //                     'avatars' => [] // Add logic to fetch follower avatars if needed
    //                 ],
    //                 'status' => [
    //                     'colors' => $this->getStatusColors($client->applications),
    //                     'count' => $client->applications->count(),
    //                 ],
    //                 'application' => $client->applications->count(),
    //                 'lastUpdated' => $client->updated_at ? $client->updated_at->format('d-m-Y') : '',
    //                 'avatar' => $client->avatar ?? null,

    //                 // Secondary table data (applications) - SAME as show method
    //                 'applications' => $this->mapApplications($client->applications)
    //             ];
    //         })
    //     ]);
    // }

    public function index()
    {
        // 1. KOMENTARI KODE LAMA (Database Query)
        // $clients = Client::with([...])->get();

        // 2. BUAT DATA HARDCODE (Dummy)
        // Struktur ini harus SAMA PERSIS dengan apa yang diharapkan oleh file index.tsx
        $dummyClients = [
            [
                'id' => '1',
                'name' => 'Nisha Giri',
                'email' => 'example@gmail.com',
                'addedFrom' => 'System',
                'tags' => ['VIP', 'New'],
                'internalId' => 'INT-001',
                'clientId' => 'CP-005',
                'phoneNo' => '+977 1234567894',
                'clientPortal' => 'Active',
                'assignee' => [
                    'name' => 'John Doe',
                    'company' => 'Interlace',
                    'avatar' => null,
                ],
                'followers' => [
                    'count' => 5,
                    'avatars' => [],
                ],
                'status' => [
                    'colors' => ['green', 'blue'],
                    'count' => 2,
                ],
                'application' => 3,
                'lastUpdated' => '12-01-2025',
                'avatar' => null,
                'applications' => [
                    [
                        'id' => '101',
                        'name' => 'Student Visa 500',
                        'workflow' => 'Visa Service',
                        'currentState' => 'Assessment',
                        'salesForecast' => '1500.00AUD',
                        'status' => 'In Progress',
                        'startedDate' => '01-01-2025',
                        'lastUpdated' => '10-01-2025'
                    ]
                ]
            ],
            // Silakan copy-paste array di atas untuk menambah baris ke-2, ke-3, ds
        ];

        // 3. KIRIM DATA DUMMY KE FRONTEND
        return Inertia::render('clients/index', [
            'clients' => $dummyClients,
        ]);
    }


    /**
     * Map applications to frontend format
     */
    private function mapApplications($applications)
    {
        return $applications->map(function ($app) {
            return [
                'id' => (string) $app->application_id,
                'name' => $app->product->name ?? '',
                'workflow' => $app->workflow->workflow_name ?? '',
                'currentState' => $app->workflow->current_state ?? '',
                'product' => $app->product->name ?? '',
                'partner' => $app->partner->partner_name ?? '',
                'partnerSubtext' => $app->partner->subtext ?? $app->partner->description ?? '',
                'salesForecast' => $app->sales_forecast ? number_format($app->sales_forecast, 2) . 'AUD' : '0.00AUD',
                'status' => $this->formatStatus($app->status), // For display
                'startedDate' => $app->started_date ? $app->started_date->format('d-m-Y') : '',
                'lastUpdated' => $app->updated_at ? $app->updated_at->format('d-m-Y') : '',

                // Add these for editing (raw values from database)
                'workflow_id' => $app->workflow_id,
                'partner_id' => $app->partner_id,
                'product_id' => $app->product_id,
                'client_id' => $app->client_id,
                'sales_forecast' => $app->sales_forecast,
                'raw_status' => $app->status, // Add raw status for form
                'raw_started_date' => $app->started_date ? $app->started_date->format('Y-m-d') : '', // Add ISO format for date input
            ];
        });
    }

    /**
     * Get status colors based on application statuses
     */
    private function getStatusColors($applications)
    {
        $colors = [];
        foreach ($applications as $app) {
            switch ($app->status) {
                case 'completed':
                    $colors[] = 'green';
                    break;
                case 'in_progress':
                    $colors[] = 'orange';
                    break;
                case 'at_halt':
                    $colors[] = 'red';
                    break;
                case 'pending':
                    $colors[] = 'yellow';
                    break;
            }
        }
        return array_unique($colors);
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
    // public function show(Client $client)
    // {
    //     // Load the applications with their related models
    //     $client->load([
    //         'applications.workflow',
    //         'applications.partner',
    //         'applications.product'
    //     ]);

    //     return Inertia('clients/detail', [
    //         'client' => [
    //             'id' => $client->client_id,
    //             'name' => $client->name,
    //             'email' => $client->email,
    //             'phone' => $client->phone ?? null,
    //         ],
    //         'applications' => $this->mapApplications($client->applications),

    //         // Add these for the modal dropdowns
    //         'workflows' => \App\Models\Workflow::all()->map(fn($w) => [
    //             'id' => $w->workflow_id,
    //             'name' => $w->workflow_name,
    //         ]),
    //         'partners' => \App\Models\Partner::all()->map(fn($p) => [
    //             'id' => $p->partner_id,
    //             'name' => $p->partner_name,
    //         ]),
    //         'products' => \App\Models\Product::all()->map(fn($p) => [
    //             'id' => $p->product_id,
    //             'name' => $p->name,
    //         ]),
    //     ]);
    // }

    /**
     * Display the specified resource.
     */
    // UBAH DARI: public function show(Client $client)
    // MENJADI: public function show($id)  <-- Agar tidak otomatis cari ke DB
    public function show($id)
    {
        // DATA DUMMY UNTUK DETAIL (Harus sesuai struktur Props di detail.tsx)
        
        // 1. Client Dummy
        $dummyClient = [
            'id' => 1,
            'name' => 'Nisha Giri',
            'email' => 'example@gmail.com',
            'phone' => '+977 1234567894',
            // Tambahkan field lain jika detail.tsx butuh (misal address, dll)
        ];

        // 2. Applications Dummy
        $dummyApplications = [
            [
                'id' => '101',
                'workflow' => 'Visa Service',
                'product' => 'Student Visa(Subclass 500)',
                'partner' => 'Depart. of home affairs',
                'partnerSubtext' => 'Doha',
                'salesForecast' => '1500.00AUD',
                'status' => 'In Progress',
                'startedDate' => '01-01-2025',
                'lastUpdated' => '10-01-2025',
                // Field raw untuk edit modal
                'workflow_id' => 1,
                'partner_id' => 1,
                'product_id' => 1,
                'client_id' => 1,
                'sales_forecast' => 1500,
                'raw_status' => 'in_progress',
                'raw_started_date' => '2025-01-01',
            ]
        ];

        // 3. Dropdown Data Dummies (Agar Modal Edit/Add tidak error)
        $dummyWorkflows = [ ['id' => 1, 'name' => 'Visa Service'] ];
        $dummyPartners = [ ['id' => 1, 'name' => 'Depart. of home affairs'] ];
        $dummyProducts = [ ['id' => 1, 'name' => 'Student Visa(Subclass 500)'] ];

        // RETURN KE INERTIA
        return Inertia::render('clients/detail', [
            'client' => $dummyClient,
            'applications' => $dummyApplications,
            'workflows' => $dummyWorkflows,
            'partners' => $dummyPartners,
            'products' => $dummyProducts,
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
            'pending' => 'Pending',
            'active' => 'Active',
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
