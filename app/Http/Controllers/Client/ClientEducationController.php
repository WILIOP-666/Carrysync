<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\EducationBackground;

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
