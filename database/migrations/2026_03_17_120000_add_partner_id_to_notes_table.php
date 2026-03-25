<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('notes', 'partner_id')) {
            Schema::table('notes', function (Blueprint $table) {
                $table->foreignId('partner_id')
                    ->nullable()
                    ->after('created_by')
                    ->constrained('partners', 'partner_id')
                    ->nullOnDelete();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // This migration is intentionally a no-op on rollback because it may
        // run in environments where the column already exists in the base schema.
    }
};
