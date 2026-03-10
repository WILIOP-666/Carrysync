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
use App\Models\Document;
use Illuminate\Support\Facades\DB;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
     public function index()
    {
        $clients = Client::with([
            'applications.workflow',
            'applications.partner',
            'applications.product',
            'applications.currentStage.stage',
            'assignee',
            'branch'
        ])->latest()->get();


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
                        'email' => $client->assignee->email ?? '',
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
                        'summary' => $this->getStatusSummary($client->applications),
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
            'assignees' => User::select('id', 'name', 'email')->get()->map(function($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ];
            }),
            'branches' => OfficeBranch::select('office_branch_id', 'office_name')
                ->where('is_active', true)
                ->get()
                ->map(function($branch) {
                    return [
                        'id' => $branch->office_branch_id,
                        'name' => $branch->office_name,
                    ];
                })
        ]);
    }


    /**
     * Map applications to frontend format
     */
    private function mapApplications($applications)
    {
        return $applications->sortByDesc('created_at')->values()->map(function ($app) {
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
     * Get status summary with counts
     */
    private function getStatusSummary($applications)
    {
        $statusMap = [
            'at_halt' => ['color' => 'red', 'label' => 'At halt'],
            'in_progress' => ['color' => 'orange', 'label' => 'In Progress'],
            'discontinued' => ['color' => 'gray', 'label' => 'Discontinued'],
            'completed' => ['color' => 'green', 'label' => 'Completed'],
            'pending' => ['color' => 'yellow', 'label' => 'Pending'],
            'active' => ['color' => 'blue', 'label' => 'Active'],
        ];

        $summary = [];
        foreach ($applications as $app) {
            $status = $app->status;
            if (!isset($summary[$status])) {
                $info = $statusMap[$status] ?? ['color' => 'gray', 'label' => ucfirst(str_replace('_', ' ', $status))];
                $summary[$status] = [
                    'color' => $info['color'],
                    'label' => $info['label'],
                    'count' => 0
                ];
            }
            $summary[$status]['count']++;
        }

        return array_values($summary);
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
            'assignees' => User::select('id', 'name', 'email')->get()->map(function($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ];
            }),
            'branches' => OfficeBranch::select('office_branch_id', 'office_name')
                ->where('is_active', true)
                ->get()
                ->map(function($branch) {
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
// public function storeEducation(Request $request, $id)
// {
//     $validated = $request->validate([
//         'degree_title'    => 'required|string|max:255',
//         'degree_level_id' => 'required|exists:degree_levels,id', // Relasi ke tabel degree_levels
//         'institution_id'  => 'required|exists:institutions,id',   // Relasi ke tabel institutions
//         'subject_area_id' => 'required|exists:subject_areas,id', // Relasi ke tabel subject_areas
//         'course_start'    => 'required|date',
//         'course_end'      => 'required|date',
//         'academic_score'  => 'required|numeric',
//     ]);

//     // 2. Hubungkan dengan ID Client
//     $validated['client_id'] = $id;


//     \App\Models\EducationBackground::create($validated);

//     // 4. Redirect Back (Inertia akan otomatis memperbarui props 'educations' di frontend)
//     return redirect()->back()->with('message', 'Education Background berhasil ditambahkan!');
// }

// public function updateEducation(Request $request, $id)
// {
//     $validated = $request->validate([
//         'degree_title'    => 'required|string|max:255',
//         'degree_level_id' => 'required|exists:degree_levels,id',
//         'institution_id'  => 'required|exists:institutions,id',
//         'subject_area_id' => 'required|exists:subject_areas,id',
//         'course_start'    => 'required|date',
//         'course_end'      => 'required|date',
//         'academic_score'  => 'required|numeric',
//     ]);

//     $education = \App\Models\EducationBackground::findOrFail($id);
//     $education->update($validated);

//     return redirect()->back()->with('message', 'Data berhasil diperbarui!');
// }

// public function destroyEducation($id)
// {
//     $education = \App\Models\EducationBackground::findOrFail($id);
//     $education->delete();

//     return redirect()->back()->with('message', 'Data berhasil dihapus!');
// }

    /**
     * Display the specified resource.
     */

    public function show(Request $request, $id)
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
        'documents.uploadedBy'
    ])->findOrFail($id);

    $perPage = (int) $request->integer('per_page', 5);
    $allowedPerPage = [5, 10, 15, 20, 50, 100];
    if (!in_array($perPage, $allowedPerPage, true)) {
        $perPage = 5;
    }

    return Inertia::render('clients/detail', [
        'client' => [
            'id' => $client->client_id,
            'name' => $client->name,
            'email' => $client->email,
            'phone' => $client->phone ?? null,
            'dob' => $client->dob ? $client->dob->format('d-m-Y') : '-',
        ],

        'appointments' => [
            [
                'id' => 1,
                'title' => 'Initial Counseling',
                'day' => '22 Wed',
                'time' => '09:00 AM',
                'date' => '22 Feb 2026',
                'description' => 'Dummy data: Discussion about university options.',
                'status' => 'scheduled'
            ],
            [
                'id' => 2,
                'title' => 'Document Verification',
                'day' => '25 Sat',
                'time' => '11:30 AM',
                'date' => '25 Feb 2026',
                'description' => 'Dummy data: Checking IELTS and Passport.',
                'status' => 'scheduled'
            ]
        ],
        
        // Data tabel Education yang baru
        'educations' => $client->educations()
                ->with(['degreeLevel', 'institution', 'subjectArea'])
                ->latest()
                ->paginate($perPage)
                ->withQueryString(), 
        
        // Data tabel Scores
        'english_scores' => $client->englishScores,
        'other_scores' => $client->otherScores,
        'documents' => $client->documents->map(function ($doc) {
            return [
                'id' => (string)$doc->id,
                'document_name' => $doc->document_name,
                'file' => $doc->file ? asset('storage/' . $doc->file) : null,
                'uploaded_by' => $doc->uploadedBy ? $doc->uploadedBy->name : 'N/A',
                'created_at' => $doc->created_at,
            ];
        }),
        'master_english_tests' => MasterEnglishTest::all(), 
        'master_other_tests'   => MasterOtherTest::all(),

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
            ]),
            'master_degree_levels' => \App\Models\DegreeLevel::all(['id', 'name']),
            'master_institutions'  => \App\Models\Institution::all(['id', 'name']),
            'master_subject_areas' => \App\Models\SubjectArea::all(['id', 'name']),
    ]);
        
}

// public function updateEnglishScore(Request $request)
// {
//     $request->validate([
//         'client_id' => 'required|exists:clients,client_id', 
//         'scores' => 'required|array',
//     ]);

//     foreach ($request->scores as $score) {
//         // Ambil hanya kolom nilai
//         $scoreValues = collect($score)->only([
//             'listening', 'reading', 'writing', 'speaking', 'overall_score'

//         ]);

//         // Cek apakah ada minimal satu kolom yang diisi user
//         $hasAnyValue = $scoreValues->filter(fn($val) => $val !== '' && !is_null($val))->isNotEmpty();

//         if ($hasAnyValue) {
//             \App\Models\EnglishTestScore::updateOrCreate(
//                 [
//                     'client_id' => $request->client_id,
//                     'english_test_id' => $score['english_test_id'], 
//                 ],
//                 [
//                     // Jika kosong, simpan sebagai null (agar muncul "-" di tabel nantinya)
//                     'listening'     => $score['listening'] ?: null,
//                     'reading'       => $score['reading'] ?: null,
//                     'writing'       => $score['writing'] ?: null,
//                     'speaking'      => $score['speaking'] ?: null,
//                     'overall_score' => $score['overall_score'] ?: null,
//                 ]
//             );
//         }
//     }
//     return back();
// }

// public function updateOtherScore(Request $request)
// {
//     $request->validate([
//         'client_id' => 'required|exists:clients,client_id', 
//         'scores' => 'required|array',
//     ]);

//     foreach ($request->scores as $score) {
//         // LOGIKA UTAMA: Jika score dikosongkan ('' atau null), hapus dari database
//         if ($score['score'] === '' || $score['score'] === null) {
//             \App\Models\OtherTestScore::where('client_id', $request->client_id)
//                 ->where('other_test_id', $score['other_test_id'])
//                 ->delete();
//         } else {
//             // Jika ada isinya, update atau buat baru
//             \App\Models\OtherTestScore::updateOrCreate(
//                 [
//                     'client_id' => $request->client_id,
//                     'other_test_id' => $score['other_test_id'], 
//                 ],
//                 [
//                     'score' => $score['score']
//                 ]
//             );
//         }
//     }
//     return back();
// }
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
                    'email' => $client->assignee->email ?? '',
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

//   public function destroyEnglishScore($id)
// {
//     try {
//         $score = \App\Models\EnglishTestScore::findOrFail($id);
//         $score->delete();

//         return back()->with('success', 'Score deleted successfully');
//     } catch (\Exception $e) {
//         return back()->with('error', 'Failed to delete score');
//     }
// }


}
