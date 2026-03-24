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
        if (! Schema::hasColumn('attachments', 'partner_id')) {
            Schema::table('attachments', function (Blueprint $table) {
                $table->foreignId('partner_id')
                    ->nullable()
                    ->after('application_id')
                    ->constrained('partners', 'partner_id')
                    ->nullOnDelete();
            });
        }

        if (! Schema::hasColumn('appointments', 'partner_id')) {
            Schema::table('appointments', function (Blueprint $table) {
                $table->foreignId('partner_id')
                    ->nullable()
                    ->after('application_id')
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
        // run in environments where the columns already exist in the base schema.
    }
};
