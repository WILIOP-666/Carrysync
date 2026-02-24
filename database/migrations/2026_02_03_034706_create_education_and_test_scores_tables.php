<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        
        // --- 1. TABEL MASTER PENDIDIKAN (WAJIB ADA DULUAN) ---
        Schema::create('degree_levels', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('institutions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('subject_areas', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        // --- 2. TABEL MASTER TEST ---
        Schema::create('master_english_tests', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique(); 
            $table->timestamps();
        });

        Schema::create('master_other_tests', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        // --- 3. TABEL TRANSAKSI (MENGGUNAKAN FOREIGN KEY) ---

        // Education Background
        Schema::create('education_backgrounds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients', 'client_id')->onDelete('cascade');
            $table->foreignId('degree_level_id')->constrained('degree_levels');
            $table->foreignId('institution_id')->constrained('institutions');
            $table->foreignId('subject_area_id')->constrained('subject_areas');
            $table->string('degree_title');
            $table->date('course_start');
            $table->date('course_end')->nullable();
            $table->string('academic_score');
            $table->timestamps();
        });

        // English Test Scores
        Schema::create('english_test_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients', 'client_id')->onDelete('cascade');
            $table->foreignId('english_test_id')->constrained('master_english_tests');
            $table->decimal('listening', 4, 1)->default(0);
            $table->decimal('reading', 4, 1)->default(0);
            $table->decimal('writing', 4, 1)->default(0);
            $table->decimal('speaking', 4, 1)->default(0);
            $table->decimal('overall_score', 4, 1)->default(0);
            $table->timestamps();
        });

        // Other Test Scores
        Schema::create('other_test_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients', 'client_id')->onDelete('cascade');
            $table->foreignId('other_test_id')->constrained('master_other_tests');
            $table->integer('score');
            $table->timestamps();
        });
    }

    public function down(): void {
        Schema::dropIfExists('other_test_scores');
        Schema::dropIfExists('english_test_scores');
        Schema::dropIfExists('education_backgrounds');
        Schema::dropIfExists('master_other_tests');
        Schema::dropIfExists('master_english_tests');
        Schema::dropIfExists('subject_areas');
        Schema::dropIfExists('institutions');
        Schema::dropIfExists('degree_levels');
    }
};