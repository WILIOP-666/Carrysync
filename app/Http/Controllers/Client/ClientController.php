<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Application;
use App\Models\OfficeBranch;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
use App\Models\EnglishTestScore;
use App\Models\OtherTestScore;
use Illuminate\Support\Facades\DB;
use App\Services\ClientFilterService;
use App\Models\SavedFilter;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Extract filters query parameter from request
        $filtersJson = $request->query('filters');
        
        // Start building the query
        $query = Client::query();
        
        // Apply filters if present
        if ($filtersJson) {
            $filterService = new ClientFilterService();
            $query = $filterService->applyFilters($query, $filtersJson);
        }
        
        // Load relationships and get clients
        $clients = $query->with([
            'applications.workflow',
            'applications.partner',
            'applications.product',
            'applications.currentStage.stage',
            'assignee',
            'branch'
        ])->get();

        // Fetch saved filters for current user
        $savedFilters = SavedFilter::forUser(auth()->id())->get();

        return Inertia::render('clients/index', [
            'clients' => $clients->map(function ($client) {
                return [
                    'id' => (string) $client->client_id,
                    'name' => $client->name,
                    'email' => $client->email,
                    'addedFrom' => $client->added_from ?? 'System',
                    'tags' => $client->tags ? json_decode($client->tags, true) : [],
                    'internalId' => $client->internal_id ?? '-',
                    'clientId' => $client->client_id ?? '-',
                    'phoneNo' => $client->phone ?? '-',
                    'phone' => $client->phone ?? '-',
                    'clientPortal' => ucfirst($client->client_portal ?? 'Deactivated'),
                    'assignee' => [
                        'name' => $client->assignee->name ?? 'Unassigned',
                        'company' => $client->assignee->company ?? '',
                        'avatar' => $client->assignee->avatar ?? null,
                    ],
                    'branch' => $client->branch ? [
                        'id' => $client->branch->office_branch_id,
                        'name' => $client->branch->office_name,
                    ] : null,
                    'followers' => [
                        'count' => $client->followers_count ?? 0,
                        'avatars' => []
                    ],
                    'status' => [
                        'colors' => $this->getStatusColors($client->applications),
                        'count' => $client->applications->count(),
                    ],
                    'application' => $client->applications->count(),
                    'lastUpdated' => $client->updated_at,
                    'avatar' => $client->avatar ?? null,
                    'applications' => $this->mapApplications($client->applications),
                    'assignee_id' => $client->assignee_id,
                    'office_branch_id' => $client->office_branch_id,
                    'notes' => $client->notes,
                    'priority' => $client->priority ?? 'medium',
                ];
            }),
            'assignees' => User::select('id', 'name', 'email')->get()->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ];
            }),
            'branches' => OfficeBranch::select('office_branch_id', 'office_name')
                ->where('is_active', true)
                ->get()
                ->map(function ($branch) {
                    return [
                        'id' => $branch->office_branch_id,
                        'name' => $branch->office_name,
                    ];
                }),
            'savedFilters' => $savedFilters,
            'filterColumns' => $this->getFilterColumns(),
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
                'currentState' => $app->currentStage?->stage?->stage_name ?? '-',
                'product' => $app->product->name ?? '',
                'partner' => $app->partner->partner_name ?? '',
                'partnerSubtext' => $app->partner->subtext ?? $app->partner->description ?? '',
                'salesForecast' => $app->sales_forecast ? number_format($app->sales_forecast, 2) . 'AUD' : '0.00AUD',
                'status' => $this->formatStatus($app->status),
                'startedDate' => $app->started_date,
                'createdAt' => $app->created_at ?? '',
                'lastUpdated' => $app->updated_at ?? '',

                // Add these for editing (raw values from database)
                'workflow_id' => $app->workflow_id,
                'partner_id' => $app->partner_id,
                'product_id' => $app->product_id,
                'client_id' => $app->client_id,
                'sales_forecast' => $app->sales_forecast,
                'raw_status' => $app->status,
                'raw_started_date' => $app->started_date ? $app->started_date->format('Y-m-d') : '',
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
        return array_values(array_unique($colors));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('clients/create', [
            'assignees' => User::select('id', 'name', 'email')->get()->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ];
            }),
            'branches' => OfficeBranch::select('office_branch_id', 'office_name')
                ->where('is_active', true)
                ->get()
                ->map(function ($branch) {
                    return [
                        'id' => $branch->office_branch_id,
                        'name' => $branch->office_name,
                    ];
                })
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:clients,email',
            'phone' => 'required|string|max:20',
            'addedFrom' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'clientId' => 'nullable|string|max:50',
            'clientPortal' => 'nullable|string|in:active,deactivated,Active,Deactivated',
            'tags' => 'nullable|string',
            'assignee_id' => 'required|exists:users,id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'status' => 'nullable|string|in:new,in_progress,completed,pending,at_halt',
            'priority' => 'nullable|string|in:low,medium,high,urgent',
            'source' => 'nullable|string|max:50',
        ]);

        try {
            DB::beginTransaction();

            // Process tags - convert comma-separated string to array
            $tags = [];
            if (!empty($validated['tags'])) {
                $tags = array_map('trim', explode(',', $validated['tags']));
            }

            // Generate internal ID
            $lastClient = Client::orderBy('client_id', 'desc')->first();
            $nextId = $lastClient ? $lastClient->client_id + 1 : 1;
            $internalId = 'INT-' . str_pad($nextId, 4, '0', STR_PAD_LEFT);

            // Create the client
            $client = Client::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'added_from' => $validated['addedFrom'] ?? 'system',
                'notes' => $validated['notes'] ?? null,
                'internal_id' => $internalId,
                'client_portal' => strtolower($validated['clientPortal'] ?? 'deactivated'),
                'tags' => !empty($tags) ? json_encode($tags) : null,
                'assignee_id' => $validated['assignee_id'],
                'office_branch_id' => $validated['office_branch_id'] ?? null,
                'status' => $validated['status'] ?? 'new',
                'priority' => $validated['priority'] ?? 'medium',
                'source' => $validated['source'] ?? null,
                'followers_count' => 0,
            ]);

            DB::commit();

            return redirect()
                ->route('clients.index')
                ->with('success', 'Prospect created successfully!');

        } catch (\Exception $e) {
            DB::rollBack();

            return back()
                ->withInput()
                ->withErrors(['error' => 'Failed to create prospect: ' . $e->getMessage()]);
        }
    }

    /**
     * Store a newly created education background in storage.
     */
    public function storeEducation(Request $request, $id)
    {
        $validated = $request->validate([
            'degree_title' => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id', // Relasi ke tabel degree_levels
            'institution_id' => 'required|exists:institutions,id',   // Relasi ke tabel institutions
            'subject_area_id' => 'required|exists:subject_areas,id', // Relasi ke tabel subject_areas
            'course_start' => 'required|date',
            'course_end' => 'required|date',
            'academic_score' => 'required|numeric',
        ]);

        // 2. Hubungkan dengan ID Client
        $validated['client_id'] = $id;


        \App\Models\EducationBackground::create($validated);

        // 4. Redirect Back (Inertia akan otomatis memperbarui props 'educations' di frontend)
        return redirect()->back()->with('message', 'Education Background berhasil ditambahkan!');
    }

    public function updateEducation(Request $request, $id)
    {
        $validated = $request->validate([
            'degree_title' => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id',
            'institution_id' => 'required|exists:institutions,id',
            'subject_area_id' => 'required|exists:subject_areas,id',
            'course_start' => 'required|date',
            'course_end' => 'required|date',
            'academic_score' => 'required|numeric',
        ]);

        $education = \App\Models\EducationBackground::findOrFail($id);
        $education->update($validated);

        return redirect()->back()->with('message', 'Data berhasil diperbarui!');
    }

    public function destroyEducation($id)
    {
        $education = \App\Models\EducationBackground::findOrFail($id);
        $education->delete();

        return redirect()->back()->with('message', 'Data berhasil dihapus!');
    }

    /**
     * Display the specified resource.
     */

    public function show($id)
    {
        // Mengambil data client
        $client = Client::with([
            'applications.workflow',
            'applications.partner',
            'applications.product',
            'assignee',
            'branch',
            'educations.degreeLevel',
            'educations.institution',
            'educations.subjectArea',
            'englishScores.masterTest',
            'otherScores.masterTest',
            'interestedServices.workflow',
            'interestedServices.partner',
            'interestedServices.product',
            'interestedServices.addedBy',
            'interestedServices.editedBy',
        ])->findOrFail($id);

        return Inertia::render('clients/detail', [
            'client' => [
                'id' => $client->client_id,
                'name' => $client->name,
                'email' => $client->email,
                'phone' => $client->phone ?? null,
                'dob' => $client->dob ? $client->dob->format('d-m-Y') : '-',
            ],
            // Data tabel Education yang baru
            'educations' => $client->educations()
                ->with(['degreeLevel', 'institution', 'subjectArea'])
                ->latest()
                ->paginate(5),

            // Data tabel Scores
            'english_scores' => $client->englishScores,
            'other_scores' => $client->otherScores,
            'master_english_tests' => MasterEnglishTest::all(),
            'master_other_tests' => MasterOtherTest::all(),

            'applications' => $this->mapApplications($client->applications),
            // Add these for the modal dropdowns
            'workflows' => \App\Models\Workflow::all()->map(fn($w) => [
                'id' => $w->workflow_id,
                'name' => $w->workflow_name,
            ]),
            'partners' => \App\Models\Partner::all()->map(fn($p) => [
                'id' => $p->partner_id,
                'name' => $p->partner_name,
            ]),
            'products' => \App\Models\Product::all()->map(fn($p) => [
                'id' => $p->product_id,
                'name' => $p->name,
                'partner_id' => $p->partner_id,
            ]),
            'master_degree_levels' => \App\Models\DegreeLevel::all(['id', 'name']),
            'master_institutions' => \App\Models\Institution::all(['id', 'name']),
            'master_subject_areas' => \App\Models\SubjectArea::all(['id', 'name']),
            'interestedServices' => $client->interestedServices->map(fn($s) => [
                'id' => $s->service_id,
                'workflow_id' => $s->workflow_id,
                'partner_id' => $s->partner_id,
                'product_id' => $s->product_id,
                'workflow' => $s->workflow->workflow_name ?? '-',
                'partner' => $s->partner->partner_name ?? '-',
                'product' => $s->product->name ?? '-',
                'branch' => $s->officeBranch->office_name ?? '-',
                'office_branch_id' => $s->office_branch_id,
                'status' => $s->status,
                'expected_start_date' => $s->expected_start_date?->format('Y-m-d'),
                'expected_win_date' => $s->expected_win_date?->format('Y-m-d'),
                'comment' => $s->comment,
                'created_at' => $s->created_at,
                'updated_at' => $s->updated_at,
                'added_by_name' => $s->addedBy?->name,
                'edited_by_name' => $s->editedBy?->name,
            ]),
            'officeBranches' => \App\Models\OfficeBranch::where('is_active', true)->get()->map(fn($b) => [
                'id' => $b->office_branch_id,
                'name' => $b->office_name,
            ]),
        ]);

    }

    public function updateEnglishScore(Request $request)
    {
        $request->validate([
            'client_id' => 'required|exists:clients,client_id',
            'scores' => 'required|array',
        ]);

        foreach ($request->scores as $score) {
            // Ambil hanya kolom nilai
            $scoreValues = collect($score)->only([
                'listening',
                'reading',
                'writing',
                'speaking',
                'overall_score'

            ]);

            // Cek apakah ada minimal satu kolom yang diisi user
            $hasAnyValue = $scoreValues->filter(fn($val) => $val !== '' && !is_null($val))->isNotEmpty();

            if ($hasAnyValue) {
                \App\Models\EnglishTestScore::updateOrCreate(
                    [
                        'client_id' => $request->client_id,
                        'english_test_id' => $score['english_test_id'],
                    ],
                    [
                        // Jika kosong, simpan sebagai null (agar muncul "-" di tabel nantinya)
                        'listening' => $score['listening'] ?: null,
                        'reading' => $score['reading'] ?: null,
                        'writing' => $score['writing'] ?: null,
                        'speaking' => $score['speaking'] ?: null,
                        'overall_score' => $score['overall_score'] ?: null,
                    ]
                );
            }
        }
        return back();
    }

    public function updateOtherScore(Request $request)
    {
        $request->validate([
            'client_id' => 'required|exists:clients,client_id',
            'scores' => 'required|array',
        ]);

        foreach ($request->scores as $score) {
            // LOGIKA UTAMA: Jika score dikosongkan ('' atau null), hapus dari database
            if ($score['score'] === '' || $score['score'] === null) {
                \App\Models\OtherTestScore::where('client_id', $request->client_id)
                    ->where('other_test_id', $score['other_test_id'])
                    ->delete();
            } else {
                // Jika ada isinya, update atau buat baru
                \App\Models\OtherTestScore::updateOrCreate(
                    [
                        'client_id' => $request->client_id,
                        'other_test_id' => $score['other_test_id'],
                    ],
                    [
                        'score' => $score['score']
                    ]
                );
            }
        }
        return back();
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
    public function edit(Client $client)
    {
        // Load assignees and branches for the edit form
        $assignees = User::select('id', 'name', 'email')
            ->orderBy('name')
            ->get();

        $branches = OfficeBranch::select('office_branch_id as id', 'office_name as name')
            ->where('is_active', true)
            ->orderBy('office_name')
            ->get();

        return Inertia::render('Clients/Edit', [
            'client' => [
                'id' => $client->client_id,
                'name' => $client->name,
                'email' => $client->email,
                'phoneNo' => $client->phone,
                'phone' => $client->phone,
                'addedFrom' => $client->added_from,
                'notes' => $client->notes,
                'clientId' => $client->client_id,
                'internalId' => $client->internal_id,
                'clientPortal' => ucfirst($client->client_portal),
                'tags' => $client->tags ? json_decode($client->tags, true) : [],
                'assignee_id' => $client->assignee_id,
                'office_branch_id' => $client->office_branch_id,
                'status' => $client->status,
                'priority' => $client->priority,
                // Include assignee info if needed
                'assignee' => $client->assignee ? [
                    'name' => $client->assignee->name,
                    'company' => $client->assignee->company ?? 'N/A',
                    'avatar' => $client->assignee->avatar,
                ] : null,
            ],
            'assignees' => $assignees,
            'branches' => $branches,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Client $client)
    {
        // Validate the incoming request - FIXED: Use client_id instead of id
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:clients,email,' . $client->client_id . ',client_id',
            'phone' => 'required|string|max:20',
            'addedFrom' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'clientId' => 'nullable|string|max:100',
            'clientPortal' => 'required|in:active,deactivated',
            'tags' => 'nullable|string',
            'assignee_id' => 'nullable|exists:users,id',
            'office_branch_id' => 'nullable|exists:office_branches,office_branch_id',
            'status' => 'nullable|in:new,in_progress,completed,pending,at_halt',
            'priority' => 'nullable|in:low,medium,high,urgent',
        ]);

        // Process tags
        $tags = null;
        if (!empty($validated['tags'])) {
            $tagsArray = array_map('trim', explode(',', $validated['tags']));
            $tags = json_encode($tagsArray);
        }

        // Update the client
        $client->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'added_from' => $validated['addedFrom'] ?? $client->added_from,
            'notes' => $validated['notes'] ?? null,
            'client_portal' => $validated['clientPortal'],
            'tags' => $tags,
            'assignee_id' => $validated['assignee_id'] ?? null,
            'office_branch_id' => $validated['office_branch_id'] ?? null,
            'status' => $validated['status'] ?? $client->status,
            'priority' => $validated['priority'] ?? $client->priority,
        ]);

        return redirect()->route('clients.index')
            ->with('success', 'Client updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Client $client)
    {
        try {
            $client->delete();

            return redirect()->route('clients.index')
                ->with('success', 'Client deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->route('clients.index')
                ->with('error', 'Failed to delete client: ' . $e->getMessage());
        }
    }

    public function destroyEnglishScore($id)
    {
        try {
            $score = \App\Models\EnglishTestScore::findOrFail($id);
            $score->delete();

            return back()->with('success', 'Score deleted successfully');
        } catch (\Exception $e) {
            return back()->with('error', 'Failed to delete score');
        }
    }

    /**
     * Get suggestions for text-based filter columns
     */
    public function getFilterSuggestions(Request $request)
    {
        $column = $request->query('column');
        $keyword = $request->query('keyword');

        if (!$column || !$keyword) {
            return response()->json([]);
        }

        $allowedColumns = ['name', 'email', 'phone', 'added_from'];
        if (!in_array($column, $allowedColumns)) {
            return response()->json([]);
        }

        $suggestions = Client::where($column, 'LIKE', "%{$keyword}%")
            ->whereNotNull($column)
            ->where($column, '!=', '')
            ->distinct()
            ->limit(10)
            ->pluck($column);

        return response()->json($suggestions->map(function ($val) {
            return [
                'value' => $val,
                'label' => $val,
            ];
        }));
    }

    /**
     * Search clients with rich data for autocomplete particular
     */
    public function searchParticular(Request $request)
    {
        $keyword = $request->query('keyword');

        if (!$keyword) {
            return response()->json([]);
        }

        $clients = Client::with(['branch'])
            ->where(function($q) use ($keyword) {
                $q->where('name', 'LIKE', "%{$keyword}%")
                  ->orWhere('email', 'LIKE', "%{$keyword}%")
                  ->orWhere('phone', 'LIKE', "%{$keyword}%")
                  ->orWhere('internal_id', 'LIKE', "%{$keyword}%")
                  ->orWhere('client_id', 'LIKE', "%{$keyword}%");
            })
            ->limit(5)
            ->get();

        return response()->json($clients->map(function ($client) {
            return [
                'id' => (string) $client->client_id,
                'name' => $client->name,
                'email' => $client->email,
                'phone' => $client->phone,
                'internal_id' => $client->internal_id,
                'avatar' => $client->avatar,
                'branch_name' => $client->branch->office_name ?? '',
            ];
        }));
    }

    /**
     * Get filter columns configuration for the client filter panel
     * 
     * @return array
     */
    private function getFilterColumns(): array
    {
        // Fetch dynamic options from database
        $assignees = User::select('id', 'name', 'avatar')
            ->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'value' => (string) $user->id,
                    'label' => $user->name,
                    'avatar' => $user->avatar ? asset('storage/' . $user->avatar) : null,
                ];
            })
            ->toArray();

        $branches = OfficeBranch::select('office_branch_id', 'office_name')
            ->where('is_active', true)
            ->orderBy('office_name')
            ->get()
            ->map(function ($branch) {
                return [
                    'value' => (string) $branch->office_branch_id,
                    'label' => $branch->office_name,
                ];
            })
            ->toArray();

        // Get unique tags from all clients
        $tags = Client::whereNotNull('tags')
            ->where('tags', '!=', '')
            ->pluck('tags')
            ->flatMap(function ($tagString) {
                $decoded = json_decode($tagString, true);
                return is_array($decoded) ? $decoded : [];
            })
            ->unique()
            ->sort()
            ->values()
            ->map(function ($tag) {
                return [
                    'value' => $tag,
                    'label' => $tag,
                ];
            })
            ->toArray();

        // Get unique statuses from all clients
        $statuses = Client::whereNotNull('status')
            ->where('status', '!=', '')
            ->distinct()
            ->pluck('status')
            ->map(function ($status) {
                return [
                    'value' => $status,
                    'label' => ucfirst(str_replace('_', ' ', $status)),
                ];
            })
            ->toArray();

        return [
            [
                'key' => 'name',
                'label' => 'Name',
                'type' => 'text',
            ],
            [
                'key' => 'added_from',
                'label' => 'Added From',
                'type' => 'text',
            ],
            [
                'key' => 'tags',
                'label' => 'Tags',
                'type' => 'multi-tag',
                'options' => $tags,
            ],
            [
                'key' => 'internal_id',
                'label' => 'Internal Id',
                'type' => 'text',
            ],
            [
                'key' => 'client_id',
                'label' => 'Client Id',
                'type' => 'text',
            ],
            [
                'key' => 'phone',
                'label' => 'Phone',
                'type' => 'text',
            ],
            [
                'key' => 'client_portal',
                'label' => 'Client Portal',
                'type' => 'select',
                'options' => [
                    ['value' => 'active', 'label' => 'Active'],
                    ['value' => 'deactivated', 'label' => 'Deactivated'],
                ],
            ],
            [
                'key' => 'followers',
                'label' => 'Followers',
                'type' => 'number',
            ],
            [
                'key' => 'status',
                'label' => 'Status',
                'type' => 'select',
                'options' => $statuses,
            ],
            [
                'key' => 'application',
                'label' => 'Application',
                'type' => 'text',
            ],
            [
                'key' => 'last_updated',
                'label' => 'Last Updated',
                'type' => 'date',
            ],
            [
                'key' => 'added_on',
                'label' => 'Added on',
                'type' => 'date',
            ],
            [
                'key' => 'current_city',
                'label' => 'Current City',
                'type' => 'text',
            ],
            [
                'key' => 'enquiry_email',
                'label' => 'Enquiry Email',
                'type' => 'text',
            ],
            [
                'key' => 'in_queue',
                'label' => 'In Queue',
                'type' => 'text',
            ],
            [
                'key' => 'preferred_intake',
                'label' => 'Preferred Intake',
                'type' => 'text',
            ],
            [
                'key' => 'preferred_office',
                'label' => 'Preferred Office',
                'type' => 'text',
            ],
            [
                'key' => 'rating',
                'label' => 'Rating',
                'type' => 'number',
            ],
            [
                'key' => 'visa_expiry_date',
                'label' => 'Visa Expiry date',
                'type' => 'date',
            ],
            // Additional existing database fields
            [
                'key' => 'email',
                'label' => 'Email',
                'type' => 'text',
            ],
            [
                'key' => 'priority',
                'label' => 'Priority',
                'type' => 'number',
            ],
            [
                'key' => 'created_date',
                'label' => 'Created Date',
                'type' => 'date',
            ],
            [
                'key' => 'assignee',
                'label' => 'Assignee',
                'type' => 'select',
                'options' => $assignees,
            ],
            [
                'key' => 'branch',
                'label' => 'Branch',
                'type' => 'select',
                'options' => $branches,
            ],
        ];
    }


}
