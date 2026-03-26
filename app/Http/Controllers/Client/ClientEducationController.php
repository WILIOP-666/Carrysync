<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\EducationBackground;

class ClientEducationController extends Controller
{
    public function storeEducation(Request $request, $id)
    {
        if ($request->filled('academic_score')) {
            $request->merge([
                'academic_score' => str_replace(',', '.', (string) $request->input('academic_score')),
            ]);
        }

        $validated = $request->validate([
            'degree_title'    => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id', // Relasi ke tabel degree_levels
            'institution'     => 'required|string|max:255',
            'subject_area_id' => 'required|exists:subject_areas,id', // Relasi ke tabel subject_areas
            'subject_id'      => 'required|exists:subjects,id',
            'course_start'    => 'required|date',
            'course_end'      => 'nullable|date',
            'academic_score'  => ['nullable', 'numeric', 'max:99'],
            'score_type_id'   => 'nullable|required_with:academic_score|exists:score_types,id',
        ]);

        // 2. Hubungkan dengan ID Client
        $validated['client_id'] = $id;
        if (!empty($validated['academic_score'])) {
            $validated['academic_score'] = str_replace(',', '.', $validated['academic_score']);
        }


        \App\Models\EducationBackground::create($validated);

        // 4. Redirect Back (Inertia akan otomatis memperbarui props 'educations' di frontend)
        return redirect()->back()->with('message', 'Education Background berhasil ditambahkan!');
    }

    public function updateEducation(Request $request, $id)
    {
        if ($request->filled('academic_score')) {
            $request->merge([
                'academic_score' => str_replace(',', '.', (string) $request->input('academic_score')),
            ]);
        }

        $validated = $request->validate([
            'degree_title'    => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id',
            'institution'     => 'required|string|max:255',
            'subject_area_id' => 'required|exists:subject_areas,id',
            'subject_id'      => 'required|exists:subjects,id',
            'course_start'    => 'required|date',
            'course_end'      => 'nullable|date',
            'academic_score'  => ['nullable', 'numeric', 'max:99'],
            'score_type_id'   => 'required_with:academic_score|exists:score_types,id',
        ]);

        $education = \App\Models\EducationBackground::findOrFail($id);
        if (!empty($validated['academic_score'])) {
            $validated['academic_score'] = str_replace(',', '.', $validated['academic_score']);
        }
        $education->update($validated);

        return redirect()->back()->with('message', 'Data berhasil diperbarui!');
    }

    public function updateEnglishScore(Request $request)
    {
        $normalizedScores = collect($request->input('scores', []))
            ->map(function ($score) {
                foreach (['listening', 'reading', 'writing', 'speaking', 'overall_score'] as $field) {
                    if (array_key_exists($field, $score) && $score[$field] !== '' && $score[$field] !== null) {
                        $score[$field] = str_replace(',', '.', (string) $score[$field]);
                    }
                }
                return $score;
            })
            ->all();
        $request->merge(['scores' => $normalizedScores]);

        $request->validate([
            'client_id' => 'required|exists:clients,client_id', 
            'scores' => 'required|array',
            'scores.*.english_test_id' => 'required|exists:master_english_tests,id',
            'scores.*.listening' => ['nullable', 'numeric', 'max:99'],
            'scores.*.reading' => ['nullable', 'numeric', 'max:99'],
            'scores.*.writing' => ['nullable', 'numeric', 'max:99'],
            'scores.*.speaking' => ['nullable', 'numeric', 'max:99'],
            'scores.*.overall_score' => ['nullable', 'numeric', 'max:99'],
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
                        'listening'     => $score['listening'] ?? null,
                        'reading'       => $score['reading'] ?? null,
                        'writing'       => $score['writing'] ?? null,
                        'speaking'      => $score['speaking'] ?? null,
                        'overall_score' => $score['overall_score'] ?? null,
                    ]
                );
            }
        }
        return back();
    }

    public function updateOtherScore(Request $request)
    {
        $normalizedScores = collect($request->input('scores', []))
            ->map(function ($score) {
                if (array_key_exists('score', $score) && $score['score'] !== '' && $score['score'] !== null) {
                    $score['score'] = str_replace(',', '.', (string) $score['score']);
                }
                return $score;
            })
            ->all();
        $request->merge(['scores' => $normalizedScores]);

        $request->validate([
            'client_id' => 'required|exists:clients,client_id', 
            'scores' => 'required|array',
            'scores.*.other_test_id' => 'required|exists:master_other_tests,id',
            'scores.*.score' => ['nullable', 'numeric', 'max:99'],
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

    public function destroyEducation($id)
    {
        $education = \App\Models\EducationBackground::findOrFail($id);
        $education->delete();

        return redirect()->back()->with('message', 'Data berhasil dihapus!');
    }
    
}
