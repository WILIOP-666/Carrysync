<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    // database/migrations/xxxx_make_english_scores_nullable.php
    public function up(): void
    {
        Schema::table('english_test_scores', function (Blueprint $table) {
            $table->decimal('listening', 8, 2)->nullable()->change();
            $table->decimal('reading', 8, 2)->nullable()->change();
            $table->decimal('writing', 8, 2)->nullable()->change();
            $table->decimal('speaking', 8, 2)->nullable()->change();
            $table->decimal('overall_score', 8, 2)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
