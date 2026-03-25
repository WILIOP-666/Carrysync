<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('score_types', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->foreignId('score_type_id')->nullable()->after('academic_score')->constrained('score_types');
        });

        $percentageId = DB::table('score_types')->insertGetId([
            'name' => 'Percentage',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('score_types')->insert([
            'name' => 'GPA',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('education_backgrounds')
            ->whereNotNull('academic_score')
            ->where('academic_score', '!=', '')
            ->update(['score_type_id' => $percentageId]);
    }

    public function down(): void
    {
        Schema::table('education_backgrounds', function (Blueprint $table) {
            $table->dropConstrainedForeignId('score_type_id');
        });

        Schema::dropIfExists('score_types');
    }
};
