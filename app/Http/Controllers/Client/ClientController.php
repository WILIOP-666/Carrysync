<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Application;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\MasterEnglishTest;
use App\Models\MasterOtherTest;
use App\Models\EnglishTestScore;
use App\Models\OtherTestScore;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {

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
                    'avatar' => 'https://i.pravatar.cc/150?img=3',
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
            
        ];

        // 3. KIRIM DATA DUMMY KE FRONTEND
        return Inertia::render('clients/index', [
            'clients' => $dummyClients,
        ]);

        return Inertia::render('clients/index', [
            'clients' => $clients->map(function ($client) {
                return [
                    // Primary table data (client info)
                    'id' => (string) $client->client_id,
                    'name' => $client->name,
                    'email' => $client->email,
                    'addedFrom' => $client->system ?? 'System',
                    'tags' => $client->tags ?? [],
                    'internalId' => $client->internal_id ?? '-',
                    'clientId' => $client->client_portal_id ?? '-',
                    'phoneNo' => $client->phone ?? '-',
                    'clientPortal' => $client->portal_status ?? 'Deactivated',
                    'assignee' => [
                        'name' => $client->assignee->name ?? 'Unassigned',
                        'company' => $client->assignee->company ?? '',
                        'avatar' => $client->assignee->avatar ?? null,
                    ],
                    'followers' => [
                        'count' => $client->followers_count ?? 0,
                        'avatars' => [] // Add logic to fetch follower avatars if needed
                    ],
                    'status' => [
                        'colors' => $this->getStatusColors($client->applications),
                        'count' => $client->applications->count(),
                    ],
                    'application' => $client->applications->count(),
                    'lastUpdated' => $client->updated_at ? $client->updated_at->format('d-m-Y') : '',
                    'avatar' => $client->avatar ?? null,
                    
                    // Secondary table data (applications) - SAME as show method
                    'applications' => $this->mapApplications($client->applications)
                ];
            })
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
 * Store a newly created education background in storage.
 */
public function storeEducation(Request $request, $id)
{
    $validated = $request->validate([
        'degree_title'    => 'required|string|max:255',
        'degree_level_id' => 'required|exists:degree_levels,id', // Relasi ke tabel degree_levels
        'institution_id'  => 'required|exists:institutions,id',   // Relasi ke tabel institutions
        'subject_area_id' => 'required|exists:subject_areas,id', // Relasi ke tabel subject_areas
        'course_start'    => 'required|date',
        'course_end'      => 'required|date',
        'academic_score'  => 'required|numeric',
    ]);

    // 2. Hubungkan dengan ID Client
    $validated['client_id'] = $id;

    // 3. Eksekusi simpan ke database
    // Pastikan Anda sudah mengimport Model EducationBackground di bagian atas controller
    \App\Models\EducationBackground::create($validated);

    // 4. Redirect Back (Inertia akan otomatis memperbarui props 'educations' di frontend)
    return redirect()->back()->with('message', 'Education Background berhasil ditambahkan!');
}

public function updateEducation(Request $request, $id)
{
    $validated = $request->validate([
        'degree_title'    => 'required|string|max:255',
        'degree_level_id' => 'required|exists:degree_levels,id',
        'institution_id'  => 'required|exists:institutions,id',
        'subject_area_id' => 'required|exists:subject_areas,id',
        'course_start'    => 'required|date',
        'course_end'      => 'required|date',
        'academic_score'  => 'required|numeric',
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
    // Mengambil data client asli beserta semua relasi yang baru kita buat
    $client = Client::with([
        'applications.product', 
        'applications.workflow', 
        'applications.partner',
        'educations.degreeLevel', 
        'educations.institution', 
        'educations.subjectArea', 
        'englishScores.masterTest',
        'otherScores.masterTest'
    ])->findOrFail($id);

    return Inertia::render('clients/detail', [
        'client' => [
            'id' => $client->client_id,
            'name' => $client->name,
            'email' => $client->email,
            'phone' => $client->phone ?? '-',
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
        'master_other_tests'   => MasterOtherTest::all(),

        // Data Applications (tetap menggunakan mapper agar formatnya sesuai frontend)
        'applications' => $this->mapApplications($client->applications),
        'master_degree_levels' => \App\Models\DegreeLevel::all(['id', 'name']),
        'master_institutions'  => \App\Models\Institution::all(['id', 'name']),
        'master_subject_areas' => \App\Models\SubjectArea::all(['id', 'name']),
        
        // Dropdown data (ambil dari DB asli jika sudah ada tabelnya, jika belum pakai dummy dulu)
        'workflows' => \App\Models\Workflow::all() ?? [], 
        'partners' => \App\Models\Partner::all() ?? [],
        'products' => \App\Models\Product::all() ?? [],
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
            'listening', 'reading', 'writing', 'speaking', 'overall_score'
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
                    'listening'     => $score['listening'] ?: null,
                    'reading'       => $score['reading'] ?: null,
                    'writing'       => $score['writing'] ?: null,
                    'speaking'      => $score['speaking'] ?: null,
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


}
