<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\EducationBackground;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Validator;

class ClientEducationController extends Controller
{
    public function storeEducation(Request $request, $id)
    {
        $validated = $request->validate([
            'degree_title'    => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id', // Relasi ke tabel degree_levels
            'institution_id'  => 'required|exists:institutions,id',   // Relasi ke tabel institutions
            'subject_area_id' => 'required|exists:subject_areas,id', // Relasi ke tabel subject_areas
            'course_start'    => 'required|date',
            'course_end'      => 'nullable|date',
            'academic_score'  => 'nullable|numeric',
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
            'degree_title'    => 'required|string|max:255',
            'degree_level_id' => 'required|exists:degree_levels,id',
            'institution_id'  => 'required|exists:institutions,id',
            'subject_area_id' => 'required|exists:subject_areas,id',
            'course_start'    => 'required|date',
            'course_end'      => 'nullable|date',
            'academic_score'  => 'nullable|numeric',
        ]);

        $education = \App\Models\EducationBackground::findOrFail($id);
        $education->update($validated);

        return redirect()->back()->with('message', 'Data berhasil diperbarui!');
    }

    public function updateEnglishScore(Request $request)
    {
        $scoreFields = ['listening', 'reading', 'writing', 'speaking', 'overall_score'];

        $normalizedScores = collect($request->input('scores', []))
            ->map(function ($score) use ($scoreFields) {
                foreach ($scoreFields as $field) {
                    if (!array_key_exists($field, $score) || $score[$field] === '' || $score[$field] === null) {
                        $score[$field] = null;
                    }
                }

                return $score;
            })
            ->all();

        $request->merge([
            'scores' => $normalizedScores,
        ]);

        $request->validate([
            'client_id' => 'required|exists:clients,client_id', 
            'scores' => 'required|array',
            'scores.*.english_test_id' => 'required|exists:master_english_tests,id',
            'scores.*.listening' => 'nullable|decimal:0,2|gte:0|lte:999999.99',
            'scores.*.reading' => 'nullable|decimal:0,2|gte:0|lte:999999.99',
            'scores.*.writing' => 'nullable|decimal:0,2|gte:0|lte:999999.99',
            'scores.*.speaking' => 'nullable|decimal:0,2|gte:0|lte:999999.99',
            'scores.*.overall_score' => 'nullable|decimal:0,2|gte:0|lte:999999.99',
        ]);

        foreach ($request->scores as $index => $score) {
            $scoreValues = collect($score)->only($scoreFields);
            $hasAnyValue = $scoreValues->filter(fn($val) => $val !== '' && !is_null($val))->isNotEmpty();

            if (!$hasAnyValue) {
                continue;
            }

            foreach ($scoreFields as $field) {
                $value = $score[$field] ?? null;

                if ($value === null) {
                    continue;
                }

                $fieldValidator = Validator::make(
                    [$field => (string) $value],
                    [
                        $field => ['regex:/^\d{1,6}(\.\d{1,2})?$/'],
                    ],
                    [
                        "{$field}.regex" => ucfirst(str_replace('_', ' ', $field)) . ' must be a non-negative number with up to 6 digits and 2 decimals.',
                    ],
                );

                if ($fieldValidator->fails()) {
                    return back()->withErrors([
                        "scores.$index.$field" => $fieldValidator->errors()->first($field),
                    ]);
                }
            }

            try {
                \App\Models\EnglishTestScore::updateOrCreate(
                    [
                        'client_id' => $request->client_id,
                        'english_test_id' => $score['english_test_id'],
                    ],
                    [
                        'listening'     => $score['listening'] ?: null,
                        'reading'       => $score['reading'] ?: null,
                        'writing'       => $score['writing'] ?: null,
                        'speaking'      => $score['speaking'] ?: null,
                        'overall_score' => $score['overall_score'] ?: null,
                    ]
                );
            } catch (QueryException $exception) {
                report($exception);

                return back()->withErrors([
                    'scores' => 'English test scores must be between 0 and 999999.99 and cannot be negative.',
                ]);
            }
        }

        return back();
    }

    public function updateOtherScore(Request $request)
    {
        $normalizedScores = collect($request->input('scores', []))
            ->map(function ($score) {
                if (!array_key_exists('score', $score) || $score['score'] === '' || $score['score'] === null) {
                    $score['score'] = null;
                }

                return $score;
            })
            ->all();

        $request->merge([
            'scores' => $normalizedScores,
        ]);

        $request->validate([
            'client_id' => 'required|exists:clients,client_id', 
            'scores' => 'required|array',
            'scores.*.other_test_id' => 'required|exists:master_other_tests,id',
            'scores.*.score' => 'nullable|integer|gte:0|lte:2147483647',
        ]);

        foreach ($request->scores as $index => $score) {
            if ($score['score'] === '' || $score['score'] === null) {
                \App\Models\OtherTestScore::where('client_id', $request->client_id)
                    ->where('other_test_id', $score['other_test_id'])
                    ->delete();
            } else {
                $fieldValidator = Validator::make(
                    ['score' => (string) $score['score']],
                    [
                        'score' => ['regex:/^\d{1,10}$/'],
                    ],
                    [
                        'score.regex' => 'Score must be a non-negative whole number with up to 10 digits.',
                    ],
                );

                if ($fieldValidator->fails()) {
                    return back()->withErrors([
                        "scores.$index.score" => $fieldValidator->errors()->first('score'),
                    ]);
                }

                $numericScore = (int) $score['score'];

                if ($numericScore > 2147483647) {
                    return back()->withErrors([
                        "scores.$index.score" => 'Score must be between 0 and 2147483647.',
                    ]);
                }

                try {
                    \App\Models\OtherTestScore::updateOrCreate(
                        [
                            'client_id' => $request->client_id,
                            'other_test_id' => $score['other_test_id'], 
                        ],
                        [
                            'score' => $numericScore
                        ]
                    );
                } catch (QueryException $exception) {
                    report($exception);

                    return back()->withErrors([
                        'scores' => 'Other test scores must be between 0 and 2147483647 and cannot be negative.',
                    ]);
                }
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
