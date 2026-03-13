<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Change activity_type from enum to string to support more flexible Enum types
        Schema::table('activities', function (Blueprint $table) {
            $table->string('activity_type')->change();
        });

        // Migrate existing legacy types to new Enum-compliant strings
        DB::table('activities')->where('activity_type', 'stage_move')->update(['activity_type' => 'stage_moved']);
        DB::table('activities')->where('activity_type', 'note')->update(['activity_type' => 'note_created']);
        DB::table('activities')->where('activity_type', 'document')->update(['activity_type' => 'document_uploaded']);
        DB::table('activities')->where('activity_type', 'email')->update(['activity_type' => 'email_sent']);
    }

    public function down(): void
    {
        Schema::table('activities', function (Blueprint $table) {
            $table->enum('activity_type', ['stage_move', 'note', 'document', 'email', 'comment', 'status_change'])->change();
        });
    }
};
