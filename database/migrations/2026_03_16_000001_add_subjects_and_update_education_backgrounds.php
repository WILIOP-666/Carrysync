<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_area_id')->constrained('subject_areas');
            $table->string('name');
            $table->timestamps();

            $table->unique(['subject_area_id', 'name']);
        });

        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->string('institution')->default('')->after('degree_level_id');
            $table->foreignId('subject_id')->nullable()->after('subject_area_id')->constrained('subjects');
        });

        $institutions = DB::table('institutions')->get(['id', 'name']);
        $subjectAreasById = DB::table('subject_areas')->get(['id', 'name'])->keyBy('id');
        $subjectAreasByName = DB::table('subject_areas')->get(['id', 'name'])->keyBy('name');

        $institutionNameById = $institutions->pluck('name', 'id');
        $subjectAreaIdByInstitutionId = [];

        foreach ($institutions as $institution) {
            $existing = $subjectAreasByName[$institution->name] ?? null;

            if ($existing) {
                $subjectAreaId = $existing->id;
            } else {
                $subjectAreaId = DB::table('subject_areas')->insertGetId([
                    'name' => $institution->name,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $subjectAreaIdByInstitutionId[$institution->id] = $subjectAreaId;
        }

        $educationRows = DB::table('education_backgrounds')->get();
        foreach ($educationRows as $row) {
            $institutionName = $institutionNameById[$row->institution_id] ?? '';
            $newSubjectAreaId = $subjectAreaIdByInstitutionId[$row->institution_id] ?? $row->subject_area_id;
            $oldSubjectAreaName = $subjectAreasById[$row->subject_area_id]->name ?? null;
            $subjectId = null;

            if ($oldSubjectAreaName && $newSubjectAreaId) {
                $existingSubject = DB::table('subjects')
                    ->where('subject_area_id', $newSubjectAreaId)
                    ->where('name', $oldSubjectAreaName)
                    ->first();

                if ($existingSubject) {
                    $subjectId = $existingSubject->id;
                } else {
                    $subjectId = DB::table('subjects')->insertGetId([
                        'subject_area_id' => $newSubjectAreaId,
                        'name' => $oldSubjectAreaName,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            DB::table('education_backgrounds')
                ->where('id', $row->id)
                ->update([
                    'institution' => $institutionName,
                    'subject_area_id' => $newSubjectAreaId,
                    'subject_id' => $subjectId,
                ]);
        }

        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->dropForeign(['institution_id']);
            $table->dropColumn('institution_id');
        });

        Schema::dropIfExists('institutions');
    }

    public function down(): void
    {
        Schema::create('institutions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->foreignId('institution_id')->nullable()->after('degree_level_id')->constrained('institutions');
        });

        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->dropConstrainedForeignId('subject_id');
            $table->dropColumn('institution');
        });

        Schema::dropIfExists('subjects');
    }
};
