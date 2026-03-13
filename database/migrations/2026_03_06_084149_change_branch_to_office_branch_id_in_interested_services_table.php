<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('interested_services', function (Blueprint $table) {
            // Check if branch column exists, if so drop it first to avoid conflicts in tests
            if (Schema::hasColumn('interested_services', 'branch')) {
                $table->dropColumn('branch');
            }

            if (!Schema::hasColumn('interested_services', 'office_branch_id')) {
                $table->unsignedBigInteger('office_branch_id')->nullable()->after('product_id');
                $table->foreign('office_branch_id')->references('office_branch_id')->on('office_branches')->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('interested_services', function (Blueprint $table) {
            if (Schema::hasColumn('interested_services', 'office_branch_id')) {
                $table->dropForeign(['office_branch_id']);
                $table->dropColumn('office_branch_id');
            }

            if (!Schema::hasColumn('interested_services', 'branch')) {
                $table->string('branch')->nullable()->after('product_id');
            }
        });
    }
};
